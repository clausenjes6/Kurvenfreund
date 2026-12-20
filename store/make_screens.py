"""Store-Screenshots aus echten App-Bildern: Ueberschrift oben, Handy-Bild darunter.
Erzeugt Apple 6.9" (1320x2868) und Google Play (1080x1920) sowie die Play-Feature-Grafik (1024x500)."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(H, '..', 'marketing')
ANTON = os.path.join(M, 'fonts', 'Anton-Regular.ttf')
BG, AC = (14, 14, 15), (255, 90, 31)
SHOTS = [
    ('../store/app-shots/curvy.png', ['KURVEN', 'STATT AUTOBAHN'], 1),
    ('../store/app-shots/06-sturz.png', ['MERKT,', 'WENN DU STÜRZT'], 1),
    ('../store/app-shots/notruf.png', ['SOS MIT', 'DEINEM STANDORT'], 1),
    ('../store/app-shots/08-tacho.png', ['JEDE FAHRT', 'AUFGEZEICHNET'], 1),
    ('../store/app-shots/03-fahrten.png', ['DEINE KILOMETER.', 'DEINE STATISTIK.'], 0),
    ('../store/app-shots/04-unterwegs.png', ['WERKSTATT · TANKEN', 'PANNENHILFE'], 1),
]
def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
    out = Image.new('RGBA', im.size); out.paste(im, (0, 0), m); return out
def make(src, lines, hi, W, Hh, name):
    c = Image.new('RGB', (W, Hh), BG); d = ImageDraw.Draw(c)
    g = Image.new('RGB', (W, Hh), BG); gd = ImageDraw.Draw(g)
    gd.ellipse([W * 0.1, Hh * 0.35, W * 0.9, Hh * 0.95], fill=(90, 35, 15)); g = g.filter(ImageFilter.GaussianBlur(W // 6)); c.paste(g)
    d = ImageDraw.Draw(c); size = int(W * 0.105); f = ImageFont.truetype(ANTON, size)
    y = int(Hh * 0.045)
    for i, s in enumerate(lines):
        w = d.textlength(s, font=f); x = (W - w) / 2
        if i == hi: d.rounded_rectangle([x - size * 0.25, y + size * 0.05, x + w + size * 0.25, y + size * 1.32], 18, fill=AC)
        d.text((x, y), s, font=f, fill=(255, 255, 255)); y += int(size * 1.4)
    shot = Image.open(os.path.join(M, src)).convert('RGB')
    pw = int(W * 0.78); ph = int(pw * shot.height / shot.width)
    top = y + int(Hh * 0.03); ph = min(ph, Hh - top + int(Hh * 0.2))
    s2 = shot.resize((pw, int(pw * shot.height / shot.width)), Image.LANCZOS)
    frame = Image.new('RGB', (pw + 36, s2.height + 36), (5, 5, 5)); frame = rounded(frame, 90)
    frame.paste(rounded(s2, 72), (18, 18), rounded(s2, 72))
    c.paste(frame, ((W - frame.width) // 2, top), frame)
    c.save(name, quality=92)
os.makedirs(os.path.join(H, 'screenshots/apple'), exist_ok=True); os.makedirs(os.path.join(H, 'screenshots/google'), exist_ok=True)
for i, (src, lines, hi) in enumerate(SHOTS, 1):
    make(src, lines, hi, 1320, 2868, os.path.join(H, f'screenshots/apple/{i:02d}.png'))
    make(src, lines, hi, 1080, 1920, os.path.join(H, f'screenshots/google/{i:02d}.png'))
# Feature-Grafik
fg = Image.new('RGB', (1024, 500), BG); d = ImageDraw.Draw(fg)
ic = Image.open(os.path.join(H, '..', 'icon-512.png')).convert('RGBA').resize((280, 280), Image.LANCZOS)
fg.paste(rounded(ic, 60), (70, 110), rounded(ic, 60))
d.text((400, 120), 'KURVENFREUND', font=ImageFont.truetype(ANTON, 96), fill=(255, 255, 255))
d.text((404, 260), 'Kurvige Routen · Sturzerkennung · SOS', font=ImageFont.truetype(ANTON, 38), fill=AC)
fg.save(os.path.join(H, 'screenshots/google/feature-grafik.png'))
print('ok')
