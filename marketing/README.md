# Kurvenfreund – Social-Media-Videos

Animationen in Canvas, Frame für Frame mit Playwright gerendert, Musik und Geräusche selbst erzeugt (numpy). Keine fremden Grafiken, Samples oder Songs.

## Neu rendern
```
cd marketing
python3 a1-vier-biker/sound.py /tmp/a1.wav a1-vier-biker/voice/voice.wav
node lib/render.js a1-vier-biker --audio /tmp/a1.wav --out out/A1_4-Biker_9x16.mp4
# Einzelbilder zur Kontrolle:
node lib/render.js a1-vier-biker --preview 1,5,10 --out /tmp/prev
```
Schriften: Anton und Space Mono (SIL Open Font License, aus google/fonts).
