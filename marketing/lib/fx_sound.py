"""Sounds fuer Hook-Schlag und Abspann. Aufruf: python3 fx_sound.py <zielordner>"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from synth import *
out = sys.argv[1]
h = buf(1.6)
add(h, impact(1.6, 1.0), 0.0, 0.9); add(h, sub_hit(1.2, 38), 0.0, 0.8); add(h, whoosh(0.4), 1.05, 0.35)
master(reverb(h, 1.4, 0.2), os.path.join(out, 'hook.wav'))
o = buf(2.6)
add(o, whoosh(0.4), 0.0, 0.4); add(o, impact(1.8, 0.7), 0.05, 0.6)
add(o, drone([50, 57, 62], 2.6, 900), 0.0, 0.5)
add(o, tick_hat(0.05), 1.25, 1.0); add(o, sub_hit(0.6, 60), 1.27, 0.5)
master(reverb(o, 1.8, 0.3), os.path.join(out, 'outro.wav'))
print('ok')
