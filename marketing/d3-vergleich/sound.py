"""Ton fuer D3 Vergleich: treibender Beat, Wisch beim Reinfahren, Zaehl-Ticks, Schlag bei den Stickern. Aufruf: python3 sound.py out.wav voice.wav"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D = 17.0
IN, ST1, ST2, CTA, END = 1.8, 5.6, 9.4, 11.6, 13.3
B = 60 / 104
mus, drums, sfx = buf(D), buf(D), buf(D)
chords = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 48, 52]]
roots = [38, 34, 36, 33]
t, bar = 0.0, 0
while t < D:
    ch = bar % 4
    add(mus, drone(chords[ch], 4 * B + 0.4, 900), t, 0.75)
    if IN - 0.1 < t < END + 2.6:
        add(drums, bass808(roots[ch], B * 1.6), t, 0.45)
        for k in range(4):
            if k in (0, 2) or (k == 3 and bar % 2): add(drums, heavy_kick(), t + k * B, 0.45)
            if k in (1, 3): add(drums, big_snare(), t + k * B, 0.28)
            add(drums, tick_hat(), t + k * B + B / 2, 0.2, pan=0.3)
    t += 4 * B; bar += 1
add(sfx, impact(2.5, 0.8), 0.1, 0.5)
add(sfx, impact(1.6, 0.6), 0.75, 0.45)
add(sfx, riser(1.2), 0.6, 0.25)
add(sfx, whoosh(0.5), IN, 0.5)
add(sfx, whoosh(0.5), IN + 0.1, 0.4)
for a in (ST1, ST2):
    for k in range(8): add(sfx, tick_hat(0.03), a + 0.2 + k * 0.13, 0.7, pan=0.2)
add(sfx, impact(2.2, 0.8), ST1 + 1.6, 0.8); add(sfx, sub_hit(1.0, 40), ST1 + 1.6, 0.6)
add(sfx, impact(2.2, 0.8), ST2 + 1.2, 0.8); add(sfx, sub_hit(1.0, 40), ST2 + 1.2, 0.6)
add(sfx, whoosh(0.35), CTA, 0.35)
add(sfx, riser(1.0), END - 1.0, 0.35)
add(sfx, impact(2.5, 0.8), END, 0.7)
mix = reverb(mus, 2.6, 0.4) * 0.4 + drums * 0.5 + reverb(sfx, 1.6, 0.25) * 0.8
mix = duck_and_mix(mix, voice_track(sys.argv[2], D), amount=0.6, gain=1.9)
master(mix, sys.argv[1])
print("ok")
