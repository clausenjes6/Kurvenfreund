"""Kleiner Synthesizer fuer Musik und Geraeusche (nur numpy). Alles selbst erzeugt, keine fremden Samples."""
import numpy as np
import wave

SR = 44100
rng = np.random.default_rng(7)


def buf(seconds):
    return np.zeros((int(seconds * SR), 2))


def add(track, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= len(track):
        return
    sig = sig[: len(track) - i]
    if sig.ndim == 1:
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        track[i : i + len(sig), 0] += sig * gain * l * 1.414
        track[i : i + len(sig), 1] += sig * gain * r * 1.414
    else:
        track[i : i + len(sig)] += sig * gain


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(d, a=0.005, decay=None, sustain=1.0, release=0.05):
    n = int(d * SR)
    e = np.ones(n) * sustain
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    if decay:
        k = np.exp(-np.arange(n - na) / (decay * SR))
        e[na:] = sustain + (1 - sustain) * k if sustain < 1 else k
    nr = min(n, int(release * SR))
    e[n - nr :] *= np.linspace(1, 0, nr)
    return e


def lowpass(x, cutoff):
    # einfacher Einpol-Tiefpass (cutoff kann Array sein)
    a = np.exp(-2 * np.pi * np.asarray(cutoff) / SR) * np.ones(len(x))
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def saw(freq, d):
    ph = np.cumsum(np.ones(int(d * SR)) * freq / SR) if np.isscalar(freq) else np.cumsum(freq / SR)
    return 2 * (ph % 1) - 1


def square(freq, d, duty=0.5):
    ph = np.cumsum(np.ones(int(d * SR)) * freq / SR) if np.isscalar(freq) else np.cumsum(freq / SR)
    return np.where(ph % 1 < duty, 1.0, -1.0)


def sine(freq, d):
    ph = np.cumsum(np.ones(int(d * SR)) * freq / SR) if np.isscalar(freq) else np.cumsum(freq / SR)
    return np.sin(2 * np.pi * ph)


def noise(d):
    return rng.uniform(-1, 1, int(d * SR))


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


# ---------- Instrumente ----------
def kick(d=0.45):
    tt = t_(d)
    f = 45 + 110 * np.exp(-tt * 30)
    return sine(f, d) * np.exp(-tt * 7) * 1.0 + noise(d) * np.exp(-tt * 200) * 0.15


def snare(d=0.3):
    tt = t_(d)
    return highpass(noise(d), 1500) * np.exp(-tt * 18) * 0.7 + sine(190, d) * np.exp(-tt * 25) * 0.4


def clap(d=0.3):
    tt = t_(d)
    n = highpass(noise(d), 1200)
    e = np.exp(-tt * 22) + 0.6 * np.exp(-np.maximum(tt - 0.012, 0) * 40) * (tt > 0.012)
    return n * e * 0.6


def hat(d=0.06, open_=False):
    d = 0.25 if open_ else d
    tt = t_(d)
    return highpass(noise(d), 7000) * np.exp(-tt * (12 if open_ else 70)) * 0.35


def bass(note, d):
    f = midi(note)
    x = saw(f, d) * 0.6 + square(f / 2, d) * 0.4
    x = lowpass(x, 300 + 900 * np.exp(-t_(d) * 14))
    return x * env(d, 0.003, release=0.03)


def pluck(note, d=0.25):
    f = midi(note)
    x = saw(f, d) + saw(f * 1.006, d)
    x = lowpass(x, 800 + 5000 * np.exp(-t_(d) * 18))
    return x * env(d, 0.002, decay=0.12, sustain=0.0, release=0.03) * 0.35


def pad(notes, d):
    x = sum(saw(midi(n), d) + saw(midi(n) * 1.004, d) for n in notes)
    x = lowpass(x, 1200)
    return x * env(d, 0.4, release=0.6) * 0.08


# ---------- Effekte ----------
def beep(freq, d=0.18):
    return square(freq, d, 0.5) * env(d, 0.002, release=0.02) * 0.25


def engine_rev(d, f0, f1, rough=0.3):
    tt = t_(d)
    f = f0 + (f1 - f0) * (1 - np.exp(-tt * 3 / d)) / (1 - np.exp(-3))
    pulse = 1 + rough * square(f / 2, d)
    x = saw(f, d) * pulse + 0.4 * square(f * 0.5, d)
    x = lowpass(x, 900)
    return x * env(d, 0.05, release=0.25) * 0.35


def whoosh(d=0.5, up=True):
    tt = t_(d)
    cut = (300 + 5000 * (tt / d)) if up else (5000 - 4700 * (tt / d))
    x = lowpass(noise(d), cut)
    e = np.sin(np.pi * tt / d) ** 2
    return x * e * 0.9


def crash(d=1.2):
    tt = t_(d)
    thud = sine(55 + 60 * np.exp(-tt * 20), d) * np.exp(-tt * 6)
    scrape = highpass(noise(d), 2500) * np.exp(-tt * 3.5) * (0.6 + 0.4 * np.sin(tt * 90))
    crunch = lowpass(noise(d), 1500) * np.exp(-tt * 10)
    return thud * 0.9 + scrape * 0.35 + crunch * 0.7


def sputter(d=1.6):
    tt = t_(d)
    x = np.zeros(len(tt))
    # unregelmaessige Zuendungen, die ausduennen
    pos = 0.0
    while pos < d:
        gap = 0.06 + 0.25 * (pos / d) ** 1.5 + rng.uniform(0, 0.05)
        add_d = 0.07
        seg = sine(70 + rng.uniform(-10, 10), add_d) * np.exp(-t_(add_d) * 40) + lowpass(noise(add_d), 600) * np.exp(-t_(add_d) * 50)
        i = int(pos * SR)
        x[i : i + len(seg)] += seg[: len(x) - i] * (1 - 0.6 * pos / d)
        pos += gap
    return x * 0.8


def chime(notes, step=0.09):
    out = np.zeros(int((step * len(notes) + 1.2) * SR))
    for k, n in enumerate(notes):
        d = 1.0
        f = midi(n)
        s = (sine(f, d) + 0.4 * sine(2 * f, d) + 0.15 * sine(3 * f, d)) * np.exp(-t_(d) * 4) * 0.3
        i = int(k * step * SR)
        out[i : i + len(s)] += s
    return out


def master(track, path, target_peak=0.95):
    # sanfte Saettigung + Normalisierung
    track = np.tanh(track * 1.2)
    track /= np.max(np.abs(track)) / target_peak
    pcm = (track * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ---------- Ernster / filmischer Baukasten ----------
def reverb(x, seconds=2.2, wet=0.35, tone=3000):
    """Faltungshall per FFT (mono oder stereo)."""
    n = int(seconds * SR)
    ir_t = np.arange(n) / SR
    out = []
    xs = x if x.ndim == 2 else x[:, None]
    for ch in range(xs.shape[1]):
        ir = rng.uniform(-1, 1, n) * np.exp(-ir_t * 6.9 / seconds)
        ir = lowpass(ir, tone)
        ir /= np.sqrt(np.sum(ir ** 2))
        L = len(xs) + n
        nfft = 1 << (L - 1).bit_length()
        y = np.fft.irfft(np.fft.rfft(xs[:, ch], nfft) * np.fft.rfft(ir, nfft), nfft)[: len(xs)]
        out.append(xs[:, ch] * (1 - wet) + y * wet * 0.6)
    y = np.stack(out, axis=1)
    return y if x.ndim == 2 else y[:, 0]


def impact(d=3.0, depth=1.0):
    """Tiefer filmischer Einschlag."""
    tt = t_(d)
    boom = sine(32 + 110 * np.exp(-tt * 9), d) * np.exp(-tt * 1.6)
    body = lowpass(noise(d), 400) * np.exp(-tt * 5) * 1.2
    crack = highpass(noise(d), 1800) * np.exp(-tt * 40) * 0.5
    return (boom * 1.1 * depth + body + crack) * 0.9


def sub_hit(d=1.4, f=42):
    tt = t_(d)
    return sine(f + 40 * np.exp(-tt * 25), d) * np.exp(-tt * 2.8) + lowpass(noise(d), 200) * np.exp(-tt * 12) * 0.4


def riser(d=1.5):
    tt = t_(d)
    x = tt / d
    n = lowpass(noise(d), 200 + 6000 * x ** 2) * x ** 2
    tone = sum(sine(55 * 2 ** k * (1 + 0.5 * x), d) for k in range(3)) * x ** 3 * 0.15
    return (n * 0.8 + tone)


def reverse_swell(d=1.0):
    return impact(d)[::-1] * np.linspace(0, 1, int(d * SR)) ** 2 * 0.6


def heavy_kick(d=0.6):
    tt = t_(d)
    f = 38 + 140 * np.exp(-tt * 35)
    return np.tanh(sine(f, d) * np.exp(-tt * 5) * 2.2) * 0.8 + noise(d) * np.exp(-tt * 300) * 0.12


def big_snare(d=0.6):
    tt = t_(d)
    body = sine(180 + 40 * np.exp(-tt * 40), d) * np.exp(-tt * 18) * 0.5
    n = lowpass(highpass(noise(d), 900), 7000) * np.exp(-tt * 9) * 0.8
    return body + n


def tick_hat(d=0.05):
    tt = t_(d)
    return highpass(noise(d), 8000) * np.exp(-tt * 90) * 0.25


def bass808(note, d, glide_from=None):
    tt = t_(d)
    f = midi(note) * np.ones(len(tt))
    if glide_from is not None:
        f = midi(note) + (midi(glide_from) - midi(note)) * np.exp(-tt * 18)
    x = np.tanh(sine(f, d) * 2.0) * 0.9
    return x * env(d, 0.004, release=0.08)


def drone(notes, d, cutoff=500):
    x = sum(saw(midi(n), d) * 0.5 + saw(midi(n) * 1.003, d) * 0.5 + saw(midi(n) * 0.997, d) * 0.5 for n in notes)
    x = lowpass(lowpass(x, cutoff), cutoff)
    return x * env(d, 1.0, release=1.0) * 0.06


def dark_lead(note, d):
    tt = t_(d)
    f = midi(note) * (1 + 0.006 * np.sin(2 * np.pi * 5 * tt) * np.minimum(tt * 3, 1))
    x = sine(f, d) + 0.25 * sine(2 * f, d) + 0.1 * saw(f, d)
    return lowpass(x, 2200) * env(d, 0.06, release=0.4) * 0.22


def moto_engine(d, rpm0, rpm1, curve=1.0):
    """Zweizylinder-artiger Motor: Zuendimpulse + Obertoene, gefiltert."""
    tt = t_(d)
    x = (tt / d) ** curve
    rpm = rpm0 + (rpm1 - rpm0) * x
    f = rpm / 60.0  # Zuendfrequenz grob
    ph = np.cumsum(f / SR)
    fire = np.exp(-((ph % 1) * 9)) * (1 + 0.15 * rng.standard_normal(len(tt)))
    harm = sum(np.sin(2 * np.pi * ph * k + k) / k for k in range(1, 6))
    sig = lowpass(fire * 0.9 + harm * 0.25, 1400) + lowpass(noise(d), 700) * 0.15
    return highpass(sig, 50) * env(d, 0.08, release=0.3) * 0.5


def varlowpass_stereo(track, cutoff_curve):
    out = np.empty_like(track)
    for ch in range(2):
        out[:, ch] = lowpass(track[:, ch], cutoff_curve)
    return out


def screech(d=0.8):
    """Reifenquietschen: schmalbandiges Rauschen um 2-3 kHz mit Flattern."""
    tt = t_(d)
    n = noise(d)
    band = highpass(lowpass(n, 3200), 1800)
    tone = sine(2300 + 200 * np.sin(2 * np.pi * 7 * tt), d) * 0.25
    return (band * 1.6 + tone) * env(d, 0.03, release=0.15) * (0.8 + 0.2 * np.sin(2 * np.pi * 23 * tt))


def car_pass(d=2.0, t_close=1.2):
    """Vorbeifahrendes Auto: tiefer Motor, Doppler, Lautstaerke-Huegel."""
    tt = t_(d)
    dist = np.abs(tt - t_close) * 18 + 1.5
    f = 70 * (1 + 0.08 * np.tanh((t_close - tt) * 3))
    sig = lowpass(saw(f, d) + 0.5 * saw(f * 1.5, d), 700) + lowpass(noise(d), 900) * 0.6
    return sig / dist * 2.5


def voice_track(path, length):
    import wave as _w
    with _w.open(path) as w:
        v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
        v = v.reshape(-1, 2) if w.getnchannels() == 2 else np.stack([v, v], axis=1)
    out = np.zeros((int(length * SR), 2))
    out[: min(len(v), len(out))] = v[: len(out)]
    return out


def duck_and_mix(mix, voice, amount=0.55, gain=1.6):
    level = lowpass(np.abs(voice[:, 0]), 8)
    duck = 1 - amount * np.clip(level / (level.max() * 0.15 + 1e-9), 0, 1)
    return mix * duck[:, None] + voice * gain
