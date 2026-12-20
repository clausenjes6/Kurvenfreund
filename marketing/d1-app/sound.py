"""Ton fuer D1 App-Werbung: dunkler treibender Beat, Wisch-Sounds bei jedem Screen, Alarm-Schlag beim Sturz. Aufruf: python3 sound.py out.wav voice.wav"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D = 26.5
CUTS = [3.55, 9.2, 11.4, 13.6, 15.8, 18.0]
CRASH, LIST_A, END_A = 6.3, 20.2, 22.6
B = 60 / 100
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 48, 52]]
roots = [38, 34, 36, 33]
t, bar = 0.0, 0
while t < D:
    ch = bar % 4
    add(mus, drone(chords[ch], 4 * B + 0.4, 900), t, 0.75)
    if 1.9 < t < END_A + 2.4 and not (CRASH - 0.1 < t < CRASH + 1.0):
        add(drums, bass808(roots[ch], B * 1.6), t, 0.45)
        for k in range(4):
            if k in (0, 2) or (k == 3 and bar % 2): add(drums, heavy_kick(), t + k * B, 0.45)
            if k in (1, 3): add(drums, big_snare(), t + k * B, 0.28)
            add(drums, tick_hat(), t + k * B + B / 2, 0.2, pan=0.3)
    t += 4 * B; bar += 1
add(sfx, impact(2.5, 0.8), 0.1, 0.5)
add(sfx, riser(1.6), 0.4, 0.3)
add(sfx, whoosh(0.5), 1.9, 0.5)
add(sfx, sub_hit(1.2, 40), 2.0, 0.6)
for c in CUTS:
    add(sfx, whoosh(0.35), c - 0.05, 0.35)
add(sfx, impact(2.5, 0.9), CRASH, 0.9)
add(sfx, sub_hit(1.4, 36), CRASH, 0.8)
for k in range(3):
    add(sfx, tick_hat(0.05), CRASH + 0.3 + k * 1.0, 0.9, pan=-0.2)
for i in range(5):
    add(sfx, tick_hat(0.04), LIST_A + 0.4 + i * 0.28, 0.8, pan=0.2)
add(sfx, riser(1.0), END_A - 1.0, 0.35)
add(sfx, impact(2.5, 0.8), END_A, 0.7)
mix = reverb(mus, 2.6, 0.4) * 0.4 + drums * 0.5 + reverb(sfx, 1.6, 0.25) * 0.8
mix = duck_and_mix(mix, voice_track(sys.argv[2], D), amount=0.6, gain=1.9)
master(mix, sys.argv[1])
print("ok")
