"""Ton fuer C1 "Mythos oder Fakt?": ruhiger Beat, Ticken im Ratefenster, Stempel-Schlag. Aufruf: python3 sound.py out.wav voice.wav"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D, T0, STEP, N = 37.5, 4.7, 5.4, 5
OUT = T0 + STEP * N + 0.1
B = 60 / 96
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
roots = [38, 34, 31, 33]
t, bar = 0.0, 0
while t < D:
    ch = (bar // 2) % 4
    add(mus, drone(chords[ch], 4 * B + 0.4, 700), t, 0.8)
    if T0 - 0.2 < t < OUT:
        add(drums, bass808(roots[ch], B * 1.5), t, 0.4)
        for k in range(4):
            if k in (0, 2): add(drums, heavy_kick(), t + k * B, 0.4)
            add(drums, tick_hat(), t + k * B + B / 2, 0.22, pan=0.3)
    t += 4 * B; bar += 1
add(sfx, impact(2.5, 0.8), 0.1, 0.5)
for i in range(N):
    a = T0 + i * STEP
    add(sfx, whoosh(0.4), a - 0.1, 0.3)
    for k in range(6):                      # Ticken im Ratefenster
        add(sfx, tick_hat(0.04), a + 0.45 + k * 0.27, 0.7, pan=-0.2)
    add(sfx, impact(1.6, 0.6), a + 2.0, 0.75)  # Stempel
    add(sfx, sub_hit(0.8, 46), a + 2.0, 0.6)
add(sfx, riser(1.0), OUT - 1.0, 0.35)
add(sfx, impact(2.5, 0.8), OUT, 0.6)
mix = reverb(mus, 2.6, 0.4) * 0.4 + drums * 0.5 + reverb(sfx, 1.6, 0.25) * 0.8
mix = duck_and_mix(mix, voice_track(sys.argv[2], D), amount=0.6, gain=1.9)
master(mix, sys.argv[1])
print("ok")
