"""Ton fuer F1 Regen (ohne Sprecher): Regenrauschen, dunkler Beat, Akzente pro Punkt."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D, T0, STEP, N = 26.0, 2.6, 1.1, 3
OUT = 21.4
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
for i in range(N):
    a = T0 + i * STEP
    add(sfx, whoosh(0.45), a - 0.15, 0.35)
    add(sfx, impact(1.4, 0.6), a, 0.4)
    add(sfx, chime([76, 79, 83]), a + 3.6, 0.2)
for x in (6.8, 7.8, 8.8): add(sfx, beep(880, 0.15), x, 0.3)
for r in range(3): add(sfx, impact(1.6, 0.8 if r < 2 else 0.5), 10.2 + r * 3.6, 0.6); add(sfx, chime([76, 79, 83]) if r == 2 else sub_hit(1.0, 44), 10.2 + r * 3.6, 0.4)
add(sfx, riser(1.2), OUT - 1.2, 0.35)
add(sfx, impact(2.5, 0.8), OUT, 0.6)
mix = reverb(mus, 2.6, 0.4) * 0.45 + drums * 0.55 + reverb(sfx, 1.4, 0.25) * 0.8
master(mix, sys.argv[1])
print("ok")
