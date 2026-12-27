// Video G3 (Teil 2): "Mythos oder Fakt?" – heller Papier-Look, 1080x1920
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, win, hash, rr, title, mono, brand } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 37.5;
  const INK = '#111214', PAPER = '#ECE8DF', RED = '#E2342B', GREEN = '#17A24A';
  const T0 = 4.7, STEP = 5.4;
  const ITEMS = [
    { s: ['KALTE REIFEN', 'HABEN SOFORT', 'VOLLEN GRIP.'], fakt: false, e: ['Kalt = weniger Grip.', 'Erste Kilometer sanft.'] },
    { s: ['NEUE REIFEN', 'MUSS MAN', 'EINFAHREN.'], fakt: true, e: ['Die Oberfläche ist glatt.', 'Erste ~100 km vorsichtig.'] },
    { s: ['NASSES LAUB', 'IST AUF DER', 'STRASSE HARMLOS.'], fakt: false, e: ['Nasses Laub ist', 'glatt wie Schmierseife.'] },
    { s: ['EIN LAUTER', 'AUSPUFF', 'RETTET LEBEN.'], fakt: false, e: ['Der Schall geht nach hinten.', 'Gesehen werden zählt.'] },
    { s: ['SCHUTZKLEIDUNG', 'BRAUCHT MAN NUR', 'BEI HOHEM TEMPO.'], fakt: false, e: ['Auch langsam schleifst du.', 'Jeans ist schnell durch.'] },
  ];
  const OUT = T0 + STEP * ITEMS.length + 0.1;

  function txt(ctx, s, x, y, size, color, opts = {}) {
    const { align = 'center', alpha = 1, font = 'Anton', scale = 1, rot = 0 } = opts;
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
    ctx.font = font === 'Anton' ? `${size}px Anton` : `800 ${size}px Inter`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
    ctx.fillText(s, 0, 0); ctx.restore();
  }

  function paper(ctx, t) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    // feine Papierstruktur
    for (let i = 0; i < 380; i++) {
      ctx.fillStyle = `rgba(80,70,50,${0.03 + hash(i) * 0.05})`;
      ctx.fillRect(hash(i * 3.3) * W, hash(i * 7.1) * H, 2 + hash(i * 1.7) * 3, 2);
    }
    // Kopf- und Fussleiste
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, 200); ctx.fillRect(0, 1650, W, H - 1650);
  }

  function stamp(ctx, fakt, x, y, k, rot) {
    if (k <= 0) return;
    const c = fakt ? GREEN : RED, s = lerp(1.8, 1, easeOut(clamp(k * 1.4)));
    ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.strokeStyle = c; ctx.lineWidth = 12; rr(ctx, -240, -84, 480, 168, 18); ctx.stroke();
    ctx.lineWidth = 4; rr(ctx, -222, -66, 444, 132, 12); ctx.stroke();
    ctx.font = '128px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = c;
    ctx.fillText(fakt ? 'FAKT' : 'MYTHOS', 0, 6);
    ctx.restore();
  }

  function card(ctx, t, i) {
    const it = ITEMS[i], a = T0 + i * STEP, b = a + STEP;
    if (t < a - 0.05 || t > b) return;
    const inK = easeOut(seg(t, a, a + 0.35)), outK = easeInOut(seg(t, b - 0.35, b));
    const x = W / 2 + (1 - inK) * 900 - outK * 1100, rot = (i % 2 ? 1 : -1) * 0.025;
    ctx.save(); ctx.translate(x, 860); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; rr(ctx, -430 + 14, -330 + 20, 860, 660, 26); ctx.fill();
    ctx.fillStyle = '#fff'; rr(ctx, -430, -330, 860, 660, 26); ctx.fill();
    // Klebestreifen
    ctx.fillStyle = 'rgba(200,255,30,0.75)'; ctx.save(); ctx.rotate(-0.08); ctx.fillRect(-90, -360, 180, 54); ctx.restore();
    txt(ctx, '#' + (i + 1), -370, -250, 64, '#b9b4a8', { align: 'left' });
    it.s.forEach((l, k) => txt(ctx, l, 0, -150 + k * 118, 104, INK));
    // Timer
    const tk = seg(t, a + 0.4, a + 2.0);
    if (t < a + 2.05) {
      ctx.fillStyle = '#e4e0d6'; rr(ctx, -340, 230, 680, 22, 11); ctx.fill();
      ctx.fillStyle = INK; rr(ctx, -340, 230, 680 * (1 - tk), 22, 11); ctx.fill();
      ctx.font = '700 30px "Space Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = '#8d887c';
      ctx.fillText('MYTHOS ODER FAKT?', 0, 190);
    }
    stamp(ctx, it.fakt, 110, 250, seg(t, a + 2.0, a + 2.35), (i % 2 ? 0.16 : -0.14));
    ctx.restore();
    // Erklaerung
    const e = seg(t, a + 2.5, a + 2.8) * (1 - outK);
    if (e > 0) {
      const y = 1330 + (1 - easeOut(e)) * 40;
      ctx.save(); ctx.globalAlpha = e; ctx.fillStyle = INK; rr(ctx, 90, y - 20, W - 180, 230, 22); ctx.fill(); ctx.restore();
      txt(ctx, it.e[0], W / 2, y + 50, 54, '#fff', { alpha: e, font: 'Inter' });
      txt(ctx, it.e[1], W / 2, y + 125, 54, it.fakt ? LIME : LIME, { alpha: e, font: 'Inter' });
    }
  }

  function render(ctx, t) {
    paper(ctx, t);
    // Intro
    const ia = 1 - seg(t, T0 - 0.35, T0);
    if (ia > 0) {
      txt(ctx, 'MYTHOS', W / 2, 620, 240, RED, { alpha: ia * seg(t, 0.1, 0.25), scale: back(seg(t, 0.1, 0.4)), rot: -0.04 });
      txt(ctx, 'ODER', W / 2, 820, 90, INK, { alpha: ia * seg(t, 0.6, 0.75) });
      txt(ctx, 'FAKT?', W / 2, 1010, 240, GREEN, { alpha: ia * seg(t, 1.05, 1.2), scale: back(seg(t, 1.05, 1.35)), rot: 0.03 });
      const sa = ia * seg(t, 1.9, 2.2);
      if (sa > 0) { ctx.save(); ctx.globalAlpha = sa; ctx.fillStyle = INK; rr(ctx, 140, 1240, 800, 120, 60); ctx.fill(); ctx.restore(); }
      txt(ctx, 'TEIL 2 · 5 NEUE SÄTZE', W / 2, 1302, 50, LIME, { alpha: sa });
    }
    for (let i = 0; i < ITEMS.length; i++) card(ctx, t, i);
    // Fortschritt in der Fussleiste
    if (t > T0 && t < OUT) {
      const i = Math.min(ITEMS.length - 1, Math.floor((t - T0) / STEP));
      for (let k = 0; k < ITEMS.length; k++) {
        ctx.fillStyle = k < i ? LIME : k === i ? '#fff' : '#3a3c40';
        ctx.beginPath(); ctx.arc(110 + k * 50, 1720, 13, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Outro
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      txt(ctx, 'WIE VIELE', W / 2, 520, 170, INK, { alpha: o, scale: back(o) });
      txt(ctx, 'HATTEST DU', W / 2, 690, 170, INK, { alpha: seg(t, OUT + 0.25, OUT + 0.5) });
      txt(ctx, 'RICHTIG?', W / 2, 870, 200, RED, { alpha: seg(t, OUT + 0.6, OUT + 0.85), scale: back(seg(t, OUT + 0.6, OUT + 0.95)), rot: -0.03 });
      for (let k = 0; k <= 5; k++) {
        const ta = OUT + 1.2 + k * 0.12, a = seg(t, ta, ta + 0.2);
        if (a <= 0) continue;
        const x = W / 2 + (k - 2.5) * 150, y = 1120, s = back(a) * (1 + 0.05 * Math.sin(t * 6 + k));
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        txt(ctx, String(k), x, y + 2, 80, k === 5 ? LIME : '#fff', { alpha: a, scale: s });
      }
      const c = seg(t, OUT + 2.2, OUT + 2.5);
      txt(ctx, 'SCHREIB DIE ZAHL', W / 2, 1330, 100, INK, { alpha: c, scale: 1 + 0.03 * Math.sin(t * 8) });
      txt(ctx, 'IN DIE KOMMENTARE', W / 2, 1450, 100, INK, { alpha: c, scale: 1 + 0.03 * Math.sin(t * 8) });
      txt(ctx, '▼', W / 2, 1565, 60, RED, { alpha: c * (0.5 + 0.5 * Math.sin(t * 10)) });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
