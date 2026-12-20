"""Ton fuer E3 Anhalteweg (ohne Sprecher): Spannung, Alarm bei GEFAHR, Bremsen, Einschlag."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D, A0, B0, C0 = 31.0, 3.0, 13.4, 19.8
B = 60 / 96
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[47, 50, 54], [43, 47, 50], [45, 48, 52], [42, 45, 49]]
roots = [35, 31, 33, 30]
t, bar = 0.0, 0
while t < D:
    ch = bar % 4
    add(mus, drone(chords[ch], 4 * B + 0.4, 600), t, 0.8)
    if 2.8 < t < 26.8 and not (A0 + 0.6 < t < A0 + 6.0):
        add(drums, bass808(roots[ch], B * 1.6), t, 0.42)
        for k in range(4):
            if k in (0, 2): add(drums, heavy_kick(), t + k * B, 0.42)
            if k in (1, 3): add(drums, big_snare(), t + k * B, 0.2)
            add(drums, tick_hat(), t + k * B + B / 2, 0.18, pan=0.3)
    t += 4 * B; bar += 1
add(sfx, impact(2.5, 0.9), 0.0, 0.5)
add(sfx, moto_engine(4.0, 6000, 6200), A0, 0.2)
add(sfx, impact(1.4, 0.7), A0 + 0.8, 0.7)
for k in range(4): add(sfx, beep(1400, 0.1), A0 + 0.85 + k * 0.22, 0.25)
add(sfx, screech(2.4), A0 + 3.2, 0.3)
add(sfx, sub_hit(1.4, 44), A0 + 6.4, 0.7)
add(sfx, impact(2.0, 0.8), A0 + 6.4, 0.7)
for i in range(3): add(sfx, whoosh(0.35), B0 + 0.55 + i * 1.1, 0.25); add(sfx, chime([79, 83]), B0 + 1.6 + i * 1.1, 0.15)
add(sfx, moto_engine(3.0, 5000, 3000), C0 + 0.8, 0.18)
add(sfx, screech(2.6), C0 + 1.2, 0.25)
add(sfx, crash(1.4), C0 + 3.6, 0.5)
add(sfx, impact(2.2, 1.0), C0 + 3.6, 0.8)
add(sfx, riser(1.0), 25.8, 0.3)
add(sfx, impact(2.5, 0.8), 26.8, 0.55)
mix = reverb(mus, 2.6, 0.4) * 0.45 + drums * 0.55 + reverb(sfx, 1.3, 0.22) * 0.8
master(mix, sys.argv[1])
print("ok")
