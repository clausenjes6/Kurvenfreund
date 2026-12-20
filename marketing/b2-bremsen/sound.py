"""Ruhige, ernste Musik unter dem Erklaervideo B2. Aufruf: python3 sound.py <out.wav> <voice.wav> <data.js>"""
import sys, os, json, re
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *

data = json.loads(re.search(r"const TIMING = (.*);", open(sys.argv[3]).read()).group(1))
D = data["total"]
L = data["lines"]
BPM = 90
B = 60 / BPM
BAR = 4 * B
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
roots = [38, 34, 31, 33]

t, bar = 0.0, 0
while t < D:
    ch = (bar // 2) % 4
    add(mus, drone(chords[ch], BAR + 0.5, 650), t, 0.9)
    add(drums, bass808(roots[ch], B * 1.6), t, 0.4)
    for beat in range(4):
        tb = t + beat * B
        if tb >= D:
            break
        if beat in (0, 2):
            add(drums, heavy_kick(), tb, 0.45)
        if beat == 2 and bar % 2:
            add(drums, big_snare(), tb, 0.25)
        add(drums, tick_hat(), tb + B / 2, 0.25, pan=0.3)
    t += BAR
    bar += 1

# Akzente an Szenenwechseln
scene_starts = [0, 2, 3, 7, 8, 9, 10, 13, 14, 15]
for i in scene_starts:
    ts = L[i]["start"]
    add(sfx, whoosh(0.45), max(0, ts - 0.35), 0.25)
    add(sfx, sub_hit(1.0, 40), ts, 0.45)
# Schreck: Einschlag
add(sfx, impact(2.5, 0.8), L[1]["end"] - 0.6, 0.6)
add(sfx, impact(2.0, 0.7), L[7]["start"] + 0.8, 0.4)
# Ende: Riser + Einschlag zum Logo
end = L[-1]["end"] + 0.2
add(sfx, riser(1.2), end - 1.2, 0.4)
add(sfx, impact(3.0), end, 0.7)

mix = reverb(mus, 2.8, 0.45) * 0.45 + drums * 0.45 + reverb(sfx, 2.0, 0.3) * 0.8
mix = duck_and_mix(mix, voice_track(sys.argv[2], D), amount=0.6, gain=1.9)
master(mix, sys.argv[1])
print("ok")
