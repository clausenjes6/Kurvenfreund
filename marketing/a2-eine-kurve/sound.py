"""Tonspur fuer A2 "Eine Kurve" – ernst, gleicher Stil wie A1. Aufruf: python3 sound.py <out.wav> [voice.wav]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *

D = 29.5
T_GO = 4.1
R1_HIT = 5.33 + 0.35      # Sturzzeit aus der Szene + Aufprall
R2_HIT = 9.15
R3_SWERVE = 13.65
OK_T = 18.7

BPM = 140
B = 60 / BPM
BAR = 4 * B
mus, drums, sfx = buf(D), buf(D), buf(D)
roots = [38, 34, 31, 33]
chords = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
lead = [74, 72, 70, 69]

def beat_section(t, end, full=True):
    bar = 0
    while t < end:
        ch = bar % 4
        add(mus, drone(chords[ch], BAR + 0.3, 700 if full else 600), t, 1.0 if full else 0.9)
        add(drums, bass808(roots[ch], B * 2.2, glide_from=roots[(ch - 1) % 4] if bar and full else None), t, 0.75 if full else 0.65)
        if full:
            add(drums, bass808(roots[ch], B * 1.2), t + 2.5 * B, 0.6)
        for beat in range(4):
            tb = t + beat * B
            if tb >= end:
                break
            if beat == 0 or (full and beat == 2 and bar % 2):
                add(drums, heavy_kick(), tb, 0.85)
            if beat == 2:
                add(drums, big_snare(), tb, 0.7 if full else 0.55)
            roll = full and beat == 3 and bar % 2 == 0
            for k in range(4 if roll else 2):
                add(drums, tick_hat(), tb + k * B / (4 if roll else 2), 0.5 if full else 0.35, pan=0.25)
        if full and bar % 2 == 1:
            add(mus, dark_lead(lead[ch], BAR * 0.9), t, 0.9, pan=-0.1)
        t += BAR
        bar += 1

def dropout(track, a, b, fade=0.05):
    i, j, f = int(a * SR), int(b * SR), int(fade * SR)
    track[i:j] *= 0.0
    track[j:j + f] *= np.linspace(0, 1, f)[:, None]
    track[i - f:i] *= np.linspace(1, 0, f)[:, None]

# Intro
add(mus, drone([38, 45, 50], T_GO + 0.5, 380), 0.0, 1.3)
for tl in [0.1, 1.43, 2.36]:
    add(sfx, sub_hit(1.0, 40), tl, 0.9)
add(sfx, riser(1.6), T_GO - 1.6, 0.55)
add(sfx, reverse_swell(0.8), T_GO - 0.8, 0.6)
add(sfx, impact(3.0), T_GO, 1.0)

beat_section(T_GO, 21.6)
add(sfx, impact(2.5, 0.7), 19.6, 0.6)
add(sfx, sub_hit(1.2, 40), 20.1, 0.7)

# Fahrer 1: zu schnell
add(sfx, moto_engine(1.5, 2500, 7800, 0.8), T_GO, 0.45, pan=-0.3)
dropout(drums, R1_HIT - 0.02, R1_HIT + 0.8)
add(sfx, reverse_swell(0.5), R1_HIT - 0.5, 0.5)
add(sfx, impact(3.0), R1_HIT, 1.0, pan=-0.3)
# Fahrer 2: bremst in Schraeglage
add(sfx, moto_engine(1.2, 2500, 7000, 0.8), 7.6, 0.4, pan=-0.3)
add(sfx, screech(0.65), 8.5, 0.35, pan=-0.1)
dropout(drums, R2_HIT - 0.02, R2_HIT + 0.6)
add(sfx, impact(2.5, 0.8), R2_HIT, 0.9)
# Fahrer 3: falsche Linie, Gegenverkehr
add(sfx, moto_engine(1.6, 2500, 6000, 0.8), 11.2, 0.4, pan=-0.3)
add(sfx, car_pass(2.4, 1.3), 12.55, 0.8, pan=0.4)
add(sfx, screech(0.7), R3_SWERVE, 0.4, pan=0.3)
cut = np.full(int(D * SR), 20000.0)
i, j = int(13.2 * SR), int(13.8 * SR)
cut[i:j] = np.linspace(20000, 500, j - i)
k = int(14.8 * SR)
cut[j:k] = np.linspace(500, 20000, k - j)
mus = varlowpass_stereo(mus, cut)
drums = varlowpass_stereo(drums, cut)
add(sfx, impact(2.0, 0.6), R3_SWERVE + 0.6, 0.7, pan=0.2)
# Fahrer 4: sauber
add(sfx, moto_engine(4.2, 2200, 6500, 1.6), 15.2, 0.35, pan=-0.2)
add(sfx, riser(1.2), OK_T - 1.2, 0.45)
add(sfx, impact(3.0), OK_T, 0.9)
add(mus, drone([50, 57, 62, 64], 1.6, 1500), OK_T, 1.4)

# Outro
add(mus, drone([38, 45, 50], 4.6, 450), 21.6, 1.3)
for tl in [22.0, 24.2]:
    add(sfx, sub_hit(1.4, 38), tl, 1.0)
add(sfx, reverse_swell(0.7), 26.0 - 0.7, 0.6)
add(sfx, impact(2.5, 0.9), 26.0, 0.8)
beat_section(26.0, D, full=False)

mix = reverb(mus, 2.8, 0.45) * 0.55 + drums * 0.7 + reverb(sfx, 2.2, 0.3)
if len(sys.argv) > 2:
    mix = duck_and_mix(mix, voice_track(sys.argv[2], D))
master(mix, sys.argv[1])
print("ok")
