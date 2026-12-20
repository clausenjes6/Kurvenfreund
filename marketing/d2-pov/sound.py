"""Ton fuer D2 POV-Sturz: Motor bei Nacht, harter Aufprall, Stille, Herzschlag im Countdown, dann ruhige Musik. Aufruf: python3 sound.py out.wav voice.wav"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *
D = 19.0
CRASH, PH, NOT, MSG, END = 3.7, 5.2, 10.0, 13.5, 15.4
mus, sfx = buf(D), buf(D)
# Motor bis zum Sturz
add(sfx, moto_engine(CRASH + 0.05, 5200, 6800), 0.0, 0.45)
add(mus, drone([38, 45, 50], CRASH + 0.2, 500), 0.0, 0.6)
add(sfx, riser(1.4), CRASH - 1.4, 0.3)
# Aufprall
add(sfx, impact(3.5, 1.0), CRASH, 1.0)
add(sfx, sub_hit(1.8, 34), CRASH, 0.9)
add(sfx, whoosh(0.6), CRASH - 0.1, 0.5)
# Herzschlag waehrend des Countdowns
t = PH + 0.4
while t < NOT - 0.2:
    add(sfx, sub_hit(0.35, 48), t, 0.55); add(sfx, sub_hit(0.3, 44), t + 0.22, 0.35)
    t += 0.85
for k in range(14):
    add(sfx, tick_hat(0.04), PH + 0.9 + k * 0.33, 0.6, pan=-0.2)
add(mus, drone([33, 40, 45], NOT - PH, 400), PH, 0.5)
# Notruf: Puls
add(sfx, whoosh(0.35), NOT, 0.35)
add(sfx, impact(1.6, 0.6), NOT + 0.4, 0.5)
# ruhige, ernste Akkorde ab der Botschaft
chords = [[50, 53, 57], [46, 50, 53], [48, 52, 55]]
for i, a in enumerate([MSG, MSG + 1.9, END + 1.0]):
    add(mus, drone(chords[i % 3], 2.6, 900), a, 0.8)
add(sfx, impact(2.5, 0.8), MSG + 0.2, 0.6)
add(sfx, impact(2.5, 0.8), END, 0.6)
mix = reverb(mus, 2.8, 0.45) * 0.45 + reverb(sfx, 1.6, 0.25) * 0.85
mix = duck_and_mix(mix, voice_track(sys.argv[2], D), amount=0.6, gain=1.9)
master(mix, sys.argv[1])
print("ok")
