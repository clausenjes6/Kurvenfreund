"""Tonspur fuer A1 "4 Biker" – ernst/filmisch (dunkler Trap-Beat, Einschlaege, Sub-Bass).
Aufruf: python3 sound.py <ausgabe.wav> [sprecher.wav]
Zeiten sind Videozeiten (Szene ist um SHIFT nach hinten verschoben, siehe scene.js)."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *

SHIFT = 1.0                 # Intro um 1 s verlaengert fuer den gesprochenen Hook
D = 23.5 + SHIFT
T_GO = 1.6 + SHIFT
s = lambda t: t + SHIFT     # Szenenzeit (nach dem Intro) -> Videozeit

BPM = 140
B = 60 / BPM
BAR = 4 * B
mus = buf(D)
drums = buf(D)
sfx = buf(D)

# D-Moll: Dm - Bb - Gm - A
roots = [38, 34, 31, 33]          # 808-Grundtoene
chords = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
lead = [74, 72, 70, 69]

# ---------- Intro: Drone, Herzschlag-Subs auf den Ampel-Lichtern, Riser ----------
add(mus, drone([38, 45, 50], T_GO + 0.5, 380), 0.0, 1.3)
for tl in [0.4, 1.15, 1.9]:                     # Lichter (Szenenzeit*1.6/2.6 gestreckt)
    add(sfx, sub_hit(1.0, 40), tl, 0.9)
add(sfx, riser(1.4), T_GO - 1.4, 0.55)
add(sfx, reverse_swell(0.8), T_GO - 0.8, 0.6)

# ---------- Hauptteil: halbtaktiger dunkler Beat ----------
end_main = s(15.9)
add(sfx, impact(3.0), T_GO, 1.0)
t = T_GO
bar = 0
while t < end_main:
    ch = bar % 4
    add(mus, drone(chords[ch], BAR + 0.3, 700), t, 1.0)
    # 808: Grundton auf 1, Wiederholung auf "3 und"
    add(drums, bass808(roots[ch], B * 2.2, glide_from=roots[(ch - 1) % 4] if bar else None), t, 0.75)
    add(drums, bass808(roots[ch], B * 1.2), t + 2.5 * B, 0.6)
    for beat in range(4):
        tb = t + beat * B
        if tb >= end_main:
            break
        if beat == 0 or (beat == 2 and bar % 2):
            add(drums, heavy_kick(), tb, 0.85)
        if beat == 2:
            add(drums, big_snare(), tb, 0.7)
        # Hi-Hats: Achtel, am Taktende 16tel-Rolle
        for k in range(2 if beat < 3 or bar % 2 == 0 else 4):
            add(drums, tick_hat(), tb + k * B / (2 if beat < 3 or bar % 2 == 0 else 4), 0.5, pan=0.25)
    # langsame Melodie, nur jeder zweite Takt
    if bar % 2 == 1:
        add(mus, dark_lead(lead[ch], BAR * 0.9), t, 0.9, pan=-0.1)
    t += BAR
    bar += 1

# ---------- Stuerze: Musik bricht weg, Einschlag ----------
def dropout(track, a, b, fade=0.05):
    i, j, f = int(a * SR), int(b * SR), int(fade * SR)
    track[i:j] *= 0.0
    track[j : j + f] *= np.linspace(0, 1, f)[:, None]
    track[i - f : i] *= np.linspace(1, 0, f)[:, None]

raser_hit = s(5.45)
dropout(drums, raser_hit - 0.02, raser_hit + 0.85)
add(sfx, impact(3.0), raser_hit, 1.0, pan=0.3)
add(sfx, reverse_swell(0.6), raser_hit - 0.6, 0.5)

angeber_hit = s(9.0)
dropout(drums, angeber_hit - 0.02, angeber_hit + 0.6)
add(sfx, impact(2.5, 0.8), angeber_hit, 0.9, pan=0.2)

# Tank leer: alles wird dumpf, Motor stirbt
a, b = s(10.9), s(12.7)
cut = np.full(int(D * SR), 20000.0)
i, j = int(a * SR), int(b * SR)
cut[i:j] = np.linspace(20000, 350, j - i)
k = int((b + 0.5) * SR)
cut[j:k] = np.linspace(350, 20000, k - j)
mus = varlowpass_stereo(mus, cut)
drums = varlowpass_stereo(drums, cut)
add(sfx, moto_engine(1.8, 3200, 600, 0.6), a, 0.5, pan=-0.1)

# Motorgeraeusche, dezent
add(sfx, moto_engine(1.6, 1200, 5200, 1.5), T_GO - 0.7, 0.45)
add(sfx, moto_engine(2.0, 4000, 7500, 0.8), s(2.2), 0.3, pan=0.4)
add(sfx, moto_engine(1.8, 3500, 6500, 0.7), s(7.0), 0.35, pan=0.2)

# Ziel: Einschlag + offene Flaeche
add(sfx, riser(1.2), s(16.0) - 1.2, 0.45)
add(sfx, impact(3.0), s(16.0), 0.9)
add(mus, drone([50, 57, 62, 64], 1.6, 1500), s(16.0), 1.4)

# ---------- Outro: Stille, Sub-Schlaege auf den Textzeilen ----------
add(mus, drone([38, 45, 50], 3.2, 450), s(16.9), 1.3)
for tl in [17.2, 18.2]:
    add(sfx, sub_hit(1.4, 38), s(tl), 1.0)
add(sfx, reverse_swell(0.7), s(19.9) - 0.7, 0.6)
add(sfx, impact(2.5, 0.9), s(19.9), 0.8)

t = s(19.9)
bar = 0
while t < D:
    ch = bar % 4
    add(mus, drone(chords[ch], BAR + 0.3, 600), t, 0.9)
    add(drums, bass808(roots[ch], B * 2.2), t, 0.65)
    for beat in range(4):
        tb = t + beat * B
        if tb >= D:
            break
        if beat == 0:
            add(drums, heavy_kick(), tb, 0.75)
        if beat == 2:
            add(drums, big_snare(), tb, 0.55)
        add(drums, tick_hat(), tb, 0.35, pan=0.25)
        add(drums, tick_hat(), tb + B / 2, 0.35, pan=0.25)
    t += BAR
    bar += 1

mix = reverb(mus, 2.8, 0.45) * 0.55 + drums * 0.7 + reverb(sfx, 2.2, 0.3)

# Sprecher (optional): Musik darunter absenken
if len(sys.argv) > 2:
    import wave as _w
    with _w.open(sys.argv[2]) as w:
        v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
        if w.getnchannels() == 2:
            v = v.reshape(-1, 2)
        else:
            v = np.stack([v, v], axis=1)
    v = v[: len(mix)]
    level = lowpass(np.abs(v[:, 0]), 8)
    duck = 1 - 0.55 * np.clip(level / (level.max() * 0.15 + 1e-9), 0, 1)
    mix[: len(v)] *= duck[:, None]
    mix[: len(v)] += v * 1.6

master(mix, sys.argv[1])
print("ok")
