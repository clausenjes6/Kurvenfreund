// Video E2: "Winterpause vorbei? Check das zuerst." – Werkstatt-Checkliste, ohne Sprecher
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 27;
  const YEL = '#FFC21A', INK = '#0d0e10';
  const T0 = 2.8, STEP = 3.1;
  const ITEMS = [
    ['FAHRTRAINING', 'Einmal im Jahr – macht dich sicherer'],
    ['VOLLE MONTUR', 'Auch für die kurze Runde zum Bäcker'],
    ['BLICK NACH VORNE', 'Dahin schauen, wo du hinwillst'],
    ['KEIN GRUPPENDRUCK', 'Dein Tempo, deine Linie'],
    ['PAUSEN MACHEN', 'Müde reagierst du viel zu spät'],
    ['GESUND HEIMKOMMEN', 'Das einzige Ziel, das zählt'],
  ];
  const OUT = T0 + STEP * ITEMS.length;
  function bg(ctx, t) {
    ctx.fillStyle = '#1b1d20'; ctx.fillRect(0, 0, W, H);
    // Lochwand
    for (let y = 40; y < H; y += 60) for (let x = 30 + ((y / 60) % 2) * 30; x < W; x += 60) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
    }
    // Warnstreifen oben
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 64); ctx.clip();
    for (let x = -100; x < W + 100; x += 80) { ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x - 24, 64); ctx.lineTo(x - 64, 64); ctx.fill(); }
    ctx.restore();
  }
  function txt(ctx, s, x, y, size, color, alpha = 1, font = 'Inter', weight = 800) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = font === 'Anton' ? `${size}px Anton` : `${weight} ${size}px Inter`;
    ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
  }
  function render(ctx, t) {
    bg(ctx, t);
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      title(ctx, '2027:', W / 2, 640, 170, '#fff', { alpha: ia, scale: (1.2 - 0.2 * easeOut(seg(t, 0, 0.3))) });
      title(ctx, '6 VORSÄTZE', W / 2, 830, 210, YEL, { alpha: ia * seg(t, 0.15, 0.3), scale: back(seg(t, 0.15, 0.5)) });
      title(ctx, 'FÜR JEDEN BIKER.', W / 2, 1060, 100, '#fff', { alpha: ia * seg(t, 0.6, 0.8) });
      const sa = ia * seg(t, 1.7, 1.95);
      if (sa > 0) { ctx.save(); ctx.globalAlpha = sa; ctx.fillStyle = LIME; rr(ctx, 250, 1190, 580, 100, 50); ctx.fill(); ctx.restore(); }
      mono(ctx, 'WELCHEN HÄLTST DU?', W / 2, 1241, 36, INK, { alpha: sa, align: 'center' });
    }
    const la = seg(t, T0 - 0.2, T0 + 0.2) * (1 - seg(t, OUT, OUT + 0.3));
    if (la > 0) {
      ctx.save(); ctx.globalAlpha = la;
      // Klemmbrett
      ctx.fillStyle = '#f1efe9'; rr(ctx, 60, 210, W - 120, 1360, 26); ctx.fill();
      ctx.fillStyle = '#9aa0a6'; rr(ctx, W / 2 - 150, 180, 300, 70, 16); ctx.fill();
      ctx.restore();
      txt(ctx, 'VORSÄTZE 2027', 110, 320, 64, INK, la, 'Anton');
      mono(ctx, `${Math.min(ITEMS.length, Math.max(0, Math.floor((t - T0) / STEP) + (t > T0 ? 1 : 0)))}/6`, W - 110, 322, 40, '#777', { alpha: la, align: 'right' });
      ITEMS.forEach(([h, d], i) => {
        const a = T0 + i * STEP, y = 470 + i * 182;
        const ap = seg(t, a, a + 0.3), done = seg(t, a + 1.7, a + 1.9), cur = t >= a && t < a + STEP;
        if (ap <= 0) return;
        const x0 = 110 + (1 - easeOut(ap)) * 60, al = la * ap;
        if (cur) { ctx.save(); ctx.globalAlpha = al * 0.9; ctx.fillStyle = 'rgba(255,194,26,0.28)'; rr(ctx, 80, y - 78, W - 160, 164, 18); ctx.fill(); ctx.restore(); }
        // Kaestchen
        ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = INK; ctx.lineWidth = 7; rr(ctx, x0, y - 42, 84, 84, 14); ctx.stroke();
        if (done > 0) {
          ctx.strokeStyle = '#17A24A'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(x0 + 14, y); const p1 = [x0 + 36, y + 24], p2 = [x0 + 92, y - 44];
          const k1 = clamp(done * 2), k2 = clamp(done * 2 - 1);
          ctx.lineTo(lerp(x0 + 14, p1[0], k1), lerp(y, p1[1], k1));
          if (k2 > 0) ctx.lineTo(lerp(p1[0], p2[0], k2), lerp(p1[1], p2[1], k2));
          ctx.stroke();
        }
        ctx.restore();
        txt(ctx, h, x0 + 120, y - 18, 72, done > 0 && !cur ? '#8a8c90' : INK, al, 'Anton');
        txt(ctx, d, x0 + 122, y + 46, 34, '#55585e', al * seg(t, a + 0.25, a + 0.5), 'Inter', 700);
      });
    }
    // Outro
    const o = seg(t, OUT + 0.1, OUT + 0.4);
    if (o > 0) {
      title(ctx, 'WELCHER', W / 2, 620, 200, YEL, { alpha: o, scale: back(o) });
      title(ctx, 'IST DEINER?', W / 2, 810, 140, '#fff', { alpha: seg(t, OUT + 0.3, OUT + 0.55) });
      title(ctx, '👇', W / 2, 970, 170, '#fff', { alpha: seg(t, OUT + 0.5, OUT + 0.75) });
      // Lesezeichen-Symbol
      const ba = seg(t, OUT + 0.9, OUT + 1.2), bs = back(ba) * (1 + 0.04 * Math.sin(t * 7));
      if (ba > 0) {
        ctx.save(); ctx.globalAlpha = ba; ctx.translate(-9999, 1200); ctx.scale(bs, bs); ctx.fillStyle = YEL;
        ctx.beginPath(); ctx.moveTo(-55, -80); ctx.lineTo(55, -80); ctx.lineTo(55, 80); ctx.lineTo(0, 40); ctx.lineTo(-55, 80); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      const c = seg(t, OUT + 1.6, OUT + 1.9);
      title(ctx, 'SCHREIB DIE NUMMER IN DIE KOMMENTARE', W / 2, 1420, 54, LIME, { alpha: c });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
