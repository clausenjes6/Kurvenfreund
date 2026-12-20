"""Ton fuer E1 (ohne Sprecher): dunkler Beat, Einschlag bei FALSCH, heller Akzent bei RICHTIG."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D, T0, STEP, N = 30.0, 2.6, 7.4, 3
OUT = T0 + STEP * N
B = 60 / 100
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[45, 48, 52], [41, 45, 48], [43, 47, 50], [40, 44, 47]]
roots = [33, 29, 31, 28]
t, bar = 0.0, 0
while t < D:
    ch = bar % 4
    add(mus, drone(chords[ch], 4 * B + 0.4, 650), t, 0.8)
    add(mus, dark_lead(chords[ch][2] + 12, B * 1.5), t + 2 * B, 0.12)
    if T0 - 0.1 < t < OUT + 2:
        add(drums, bass808(roots[ch], B * 1.6), t, 0.45)
        for k in range(4):
            if k in (0, 2): add(drums, heavy_kick(), t + k * B, 0.45)
            if k in (1, 3): add(drums, big_snare(), t + k * B, 0.22)
            add(drums, tick_hat(), t + k * B + B / 2, 0.2, pan=0.3)
    t += 4 * B; bar += 1
add(sfx, impact(2.5, 0.9), 0.0, 0.5)
for i in range(N):
    a = T0 + i * STEP
    add(sfx, whoosh(0.45), a - 0.15, 0.35)
    add(sfx, moto_engine(2.2, 3000, 6500), a + 0.7, 0.18)
    add(sfx, screech(0.8), a + 2.4, 0.22)
    add(sfx, impact(1.8, 0.8), a + 2.9, 0.8)
    add(sfx, sub_hit(1.0, 44), a + 2.9, 0.6)
    add(sfx, reverse_swell(0.8), a + 2.7, 0.2)
    add(sfx, chime([76, 79, 83]), a + 3.5, 0.25)
    add(sfx, moto_engine(1.9, 2500, 5000), a + 3.5, 0.14)
add(sfx, riser(1.2), OUT - 1.2, 0.35)
add(sfx, impact(2.5, 0.8), OUT, 0.6)
mix = reverb(mus, 2.6, 0.4) * 0.45 + drums * 0.55 + reverb(sfx, 1.4, 0.25) * 0.8
master(mix, sys.argv[1])
print("ok")
