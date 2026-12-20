"""Ton fuer C2 Quiz: Nachtstimmung, Countdown-Ticks, Aufloesungs-Akzent. Aufruf: python3 sound.py out.wav voice.wav"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D, T0, STEP, N = 35.0, 4.4, 8.0, 3
OUT = T0 + STEP * N + 0.1
B = 60 / 84
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[45, 52, 57], [41, 48, 53], [43, 50, 55], [40, 47, 52]]
roots = [33, 29, 31, 28]
t, bar = 0.0, 0
while t < D:
    ch = bar % 4
    add(mus, drone(chords[ch], 4 * B + 0.4, 600), t, 0.85)
    add(drums, bass808(roots[ch], B * 2), t, 0.35)
    for k in range(4):
        if k == 0: add(drums, heavy_kick(), t, 0.35)
        add(drums, tick_hat(), t + k * B + B / 2, 0.18, pan=0.3)
    t += 4 * B; bar += 1
add(sfx, impact(2.5, 0.8), 0.1, 0.5)
for i in range(N):
    a = T0 + i * STEP
    add(sfx, whoosh(0.45), a - 0.15, 0.3)
    for k in range(3):                      # 3-2-1
        add(sfx, sub_hit(0.5, 60), a + 1.2 + k, 0.55)
        add(sfx, tick_hat(0.05), a + 1.2 + k, 0.9)
    add(sfx, reverse_swell(0.6), a + 4.2 - 0.6, 0.4)
    add(sfx, impact(1.8, 0.6), a + 4.2, 0.7)
add(sfx, riser(1.0), OUT - 1.0, 0.35)
add(sfx, impact(2.5, 0.8), OUT, 0.6)
mix = reverb(mus, 2.8, 0.45) * 0.4 + drums * 0.45 + reverb(sfx, 1.6, 0.25) * 0.8
mix = duck_and_mix(mix, voice_track(sys.argv[2], D), amount=0.6, gain=1.9)
master(mix, sys.argv[1])
print("ok")
