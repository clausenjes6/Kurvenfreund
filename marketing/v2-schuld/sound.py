"""Ton V1 "Wer ist schuld?": Motor ab Frame 0, Quietschen, harter Schlag + Stille, Spannungs-Ticken, Rueckspulen."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D, FZ, RW0 = 14.0, 4.25, 12.9
B = 60 / 100
mus, drums, sfx = buf(D), buf(D), buf(D)
add(sfx, moto_engine(FZ, 4200, 7800), 0.0, 0.5)
add(sfx, whoosh(0.4), 3.0, 0.25)
add(sfx, screech(0.8), 3.4, 0.45)
add(sfx, impact(3.0, 1.0), FZ, 0.9); add(sfx, sub_hit(1.6, 38), FZ, 0.8)
t = 0.0
while t < FZ:
    add(drums, heavy_kick(), t, 0.35); add(drums, tick_hat(), t + B / 2, 0.15, pan=0.3); t += B
add(mus, drone([38, 45, 50], RW0 - FZ - 0.3, 420), FZ + 0.3, 0.7)
t = FZ + 0.6
while t < RW0:
    add(sfx, tick_hat(0.04), t, 0.55, pan=-0.2); t += 0.5
add(sfx, impact(1.4, 0.5), FZ + 0.55, 0.35); add(sfx, impact(1.4, 0.5), FZ + 0.85, 0.35)
add(sfx, whoosh(1.0, up=False), RW0, 0.6); add(sfx, riser(1.0), RW0, 0.3)
mix = reverb(mus, 2.6, 0.4) * 0.5 + drums * 0.5 + reverb(sfx, 1.4, 0.2) * 0.85
master(mix, sys.argv[1])
print("ok")
