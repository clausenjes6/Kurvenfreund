"""Ton fuer E2 Checkliste (ohne Sprecher): ruhiger, druckvoller Beat, Haken-Klick pro Punkt."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D, T0, STEP, N = 27.0, 2.8, 3.1, 6
OUT = T0 + STEP * N
B = 60 / 92
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]]
roots = [36, 33, 29, 31]
t, bar = 0.0, 0
while t < D:
    ch = bar % 4
    add(mus, drone(chords[ch], 4 * B + 0.4, 800), t, 0.7)
    for k in range(4):
        add(mus, pluck(chords[ch][k % 3] + 24, 0.3), t + k * B, 0.05, pan=(-0.3 if k % 2 else 0.3))
    if T0 - 0.1 < t < OUT + 1:
        add(drums, bass808(roots[ch], B * 1.6), t, 0.4)
        for k in range(4):
            if k in (0, 2): add(drums, heavy_kick(), t + k * B, 0.42)
            if k in (1, 3): add(drums, clap(), t + k * B, 0.18)
            add(drums, tick_hat(), t + k * B + B / 2, 0.18, pan=0.3)
    t += 4 * B; bar += 1
add(sfx, impact(2.2, 0.8), 0.0, 0.5)
add(sfx, sub_hit(1.0, 46), 0.4, 0.5)
for i in range(N):
    a = T0 + i * STEP
    add(sfx, whoosh(0.3), a - 0.05, 0.22)
    add(sfx, snare(0.12), a + 1.7, 0.25)          # Haken setzen
    add(sfx, chime([84, 88]), a + 1.75, 0.18)
add(sfx, riser(1.0), OUT - 1.0, 0.3)
add(sfx, impact(2.5, 0.8), OUT + 0.1, 0.55)
mix = reverb(mus, 2.4, 0.35) * 0.45 + drums * 0.55 + reverb(sfx, 1.2, 0.2) * 0.8
master(mix, sys.argv[1])
print("ok")
