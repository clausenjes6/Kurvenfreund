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
