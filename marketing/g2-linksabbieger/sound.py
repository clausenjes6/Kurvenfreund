"""Ton (ohne Sprecher): dunkler Beat, Akzente pro Abschnitt."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D, T0, STEP, N = 27.0, 2.6, 8, 2
OUT = 22.4
B = 60 / 92
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[45, 48, 52], [41, 45, 48], [48, 52, 55], [43, 47, 50]]
roots = [33, 29, 36, 31]
t, bar = 0.0, 0
while t < D:
    ch = bar % 4
    add(mus, drone(chords[ch], 4 * B + 0.4, 520), t, 0.8)
    add(mus, pluck(chords[ch][1] + 24, 0.6), t + B, 0.08)
    if T0 - 0.1 < t < OUT + 2:
        add(drums, bass808(roots[ch], B * 1.6), t, 0.42)
        for k in range(4):
            if k in (0, 2): add(drums, heavy_kick(), t + k * B, 0.4)
            if k in (1, 3): add(drums, big_snare(), t + k * B, 0.2)
            add(drums, tick_hat(), t + k * B + B / 2, 0.16, pan=0.3)
    t += 4 * B; bar += 1
# Regen: gefiltertes Rauschen
rng = np.random.default_rng(3)
n = rng.standard_normal((len(sfx), 2)) * 0.06
n = np.stack([lowpass(n[:, 0], 3500), lowpass(n[:, 1], 3500)], 1)
sfx += n * 0.0
add(sfx, impact(2.5, 0.9), 0.0, 0.5)
add(sfx, sub_hit(1.2, 40), 1.2, 0.5)
for a in [2.6, 10.6]:
    add(sfx, whoosh(0.45), a - 0.15, 0.35)
    add(sfx, impact(1.4, 0.6), a, 0.4)
add(sfx, screech(1.0), 5.8, 0.35)
add(sfx, crash(1.2), 6.6, 0.5)
add(sfx, impact(2.0, 0.9), 6.6, 0.6)
[add(sfx, chime([76, 79, 83]), 11.6 + i * 0.9, 0.12) for i in range(4)]
add(sfx, riser(1.2), OUT - 1.2, 0.35)
add(sfx, impact(2.5, 0.8), OUT, 0.6)
mix = reverb(mus, 2.6, 0.4) * 0.45 + drums * 0.55 + reverb(sfx, 1.4, 0.25) * 0.8
master(mix, sys.argv[1])
print("ok")
