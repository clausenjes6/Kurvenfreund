"""Baut aus Satz-Aufnahmen eine Sprecherspur + Wort-Zeiten (data.js) fuer Erklaervideos.
Aufruf: python3 timing.py <ordner> <text.json>
text.json: {"lines": ["Satz 1", ...], "gaps": {"1": 0.3, ...}, "lead": 0.3, "tail": 2.5}
Erwartet <ordner>/voice/l00.mp3 ... und schreibt <ordner>/voice/voice.wav und <ordner>/data.js"""
import json, os, re, subprocess, sys

folder, spec = sys.argv[1], json.load(open(sys.argv[2]))
lines = spec["lines"]
gaps = {int(k): v for k, v in spec.get("gaps", {}).items()}
lead, tail = spec.get("lead", 0.3), spec.get("tail", 2.5)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True).stdout
    return float(out)


def silences(path):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "silencedetect=n=-35dB:d=0.08", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", err)]
    return list(zip(st, en))


def word_times(text, dur, sil):
    words = text.split()
    speech_end = dur
    if sil and sil[-1][1] >= dur - 0.02:
        speech_end = sil[-1][0]
        sil = sil[:-1]
    speech_start = 0.0
    if sil and sil[0][0] < 0.03:
        speech_start = sil[0][1]
        sil = sil[1:]
    # Phrasengrenzen = Woerter mit Satzzeichen am Ende (ausser dem letzten)
    breaks = [i for i, w in enumerate(words[:-1]) if re.search(r"[,.;:!?–]$", w)]
    chosen = sorted(sorted(sil, key=lambda s: s[1] - s[0], reverse=True)[: len(breaks)])
    if len(chosen) != len(breaks):
        breaks, chosen = [], []
    # Phrasen bilden
    spans, prev_w, prev_t = [], 0, speech_start
    for b, (s0, s1) in zip(breaks, chosen):
        spans.append((prev_w, b + 1, prev_t, s0))
        prev_w, prev_t = b + 1, s1
    spans.append((prev_w, len(words), prev_t, speech_end))
    res = []
    for w0, w1, t0, t1 in spans:
        weights = [len(re.sub(r"[^\wäöüÄÖÜß]", "", w)) + 1.5 for w in words[w0:w1]]
        tot, acc = sum(weights), t0
        for w, k in zip(words[w0:w1], weights):
            d = (t1 - t0) * k / tot
            res.append({"w": w, "t0": round(acc, 3), "t1": round(acc + d, 3)})
            acc += d
    return res


data, t, inputs, filters = [], lead, [], []
for i, text in enumerate(lines):
    path = os.path.join(folder, "voice", f"l{i:02d}.mp3")
    dur = probe(path)
    words = word_times(text, dur, silences(path))
    for w in words:
        w["t0"] = round(w["t0"] + t, 3)
        w["t1"] = round(w["t1"] + t, 3)
    data.append({"i": i, "start": round(t, 3), "end": round(t + dur, 3), "text": text, "words": words})
    inputs += ["-i", path]
    filters.append(f"[{i}]aresample=44100,pan=mono|c0=c0,adelay={int(t * 1000)}[a{i}]")
    t += dur + gaps.get(i, 0.0)
total = round(t + tail, 2)

mix = ";".join(filters) + ";" + "".join(f"[a{i}]" for i in range(len(lines))) + \
      f"amix=inputs={len(lines)}:normalize=0:duration=longest,apad=whole_dur={total}"
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", mix, "-ac", "2", "-t", str(total),
                os.path.join(folder, "voice", "voice.wav")], check=True)
with open(os.path.join(folder, "data.js"), "w") as f:
    f.write("// automatisch erzeugt von lib/timing.py\nconst TIMING = " + json.dumps({"total": total, "lines": data}, ensure_ascii=False) + ";\n")
print("Gesamtlaenge", total)
