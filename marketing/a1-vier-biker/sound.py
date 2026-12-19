"""Tonspur fuer A1 "4 Biker" (23,5 s). Aufruf: python3 sound.py <ausgabe.wav>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
from synth import *

D = 23.5
T_GO = 1.6
BPM = 128
B = 60 / BPM          # Viertel
BAR = 4 * B
mus = buf(D)
sfx = buf(D)

# Akkordfolge Am - F - C - G (Grundtoene)
roots = [45, 41, 48, 43]
arp = [[69, 72, 76, 72], [65, 69, 72, 69], [67, 72, 76, 72], [67, 71, 74, 71]]

# Intro: gefilterter Puls
for i in range(int(T_GO / (B / 2))):
    add(mus, bass(33, B / 2 * 0.9), i * B / 2, 0.35)

# Hauptteil
end_main = 16.9
n_bars = int((end_main - T_GO) / BAR) + 1
for bar in range(n_bars):
    t0 = T_GO + bar * BAR
    ch = bar % 4
    for beat in range(4):
        tb = t0 + beat * B
        if tb >= end_main:
            break
        add(mus, kick(), tb, 0.9)
        if beat in (1, 3):
            add(mus, clap(), tb, 0.55)
        add(mus, hat(), tb + B / 2, 0.5, pan=0.3)
        add(mus, hat(), tb + B / 4, 0.18, pan=-0.3)
        add(mus, hat(), tb + 3 * B / 4, 0.18, pan=-0.3)
        for k in range(2):
            add(mus, bass(roots[ch] + (12 if k else 0), B / 2 * 0.85), tb + k * B / 2, 0.5)
        for k in range(2):
            add(mus, pluck(arp[ch][(beat * 2 + k) % 4], B / 2), tb + k * B / 2, 0.45, pan=0.2 if k else -0.2)

# Breakdown mit Flaeche
add(mus, pad([57, 60, 64, 69], 3.2), 16.85, 1.0)
for i in range(3):
    add(mus, kick(), 17.2 + i * 2 * B, 0.5)

# Schluss: Groove zurueck, leichter
t = 19.9
bar = 0
while t < D:
    ch = bar % 4
    for beat in range(4):
        tb = t + beat * B
        if tb >= D:
            break
        add(mus, kick(), tb, 0.75)
        if beat in (1, 3):
            add(mus, clap(), tb, 0.4)
        add(mus, hat(), tb + B / 2, 0.4, pan=0.3)
        add(mus, bass(roots[ch], B * 0.9), tb, 0.35)
        add(mus, pluck(arp[ch][beat % 4] + 12, B / 2), tb, 0.3)
    t += BAR
    bar += 1

# ---------- Geraeusche ----------
for i, tb in enumerate([0.25, 0.7, 1.15]):
    add(sfx, beep(440), tb, 0.6)
add(sfx, beep(880, 0.4), T_GO, 0.7)
add(sfx, engine_rev(1.6, 60, 210, 0.4), 1.15, 0.9, pan=0.1)
add(sfx, engine_rev(2.6, 160, 330, 0.2), 2.2, 0.55, pan=0.5)      # Raser zieht davon
add(sfx, crash(), 5.45, 1.0, pan=0.5)                                # Raser fliegt ab
add(sfx, engine_rev(1.6, 150, 300, 0.5), 7.0, 0.6, pan=0.2)        # Wheelie
add(sfx, crash(), 9.0, 0.9, pan=0.3)                                 # Angeber stuerzt
add(sfx, sputter(1.7), 10.9, 0.9, pan=-0.1)                          # Tank leer
add(sfx, engine_rev(2.0, 170, 280, 0.1), 14.0, 0.4, pan=-0.3)      # Endspurt
add(sfx, chime([72, 76, 79, 84]), 16.0, 0.9)                         # angekommen
for tc in [5.7, 9.5, 12.5, 14.4]:
    add(sfx, whoosh(0.3), tc - 0.1, 0.35)
add(sfx, whoosh(0.6), 16.6, 0.6)
add(sfx, whoosh(0.5), 19.6, 0.5)

master(mus * 0.55 + sfx, sys.argv[1])
print("ok")
