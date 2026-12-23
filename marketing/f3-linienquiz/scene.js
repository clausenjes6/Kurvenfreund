// Video F3: "Welche Linie ist richtig? A, B oder C" – Quiz, Strasse von oben, ohne Sprecher
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 26;
  const RED = '#FF3B30', ORA = '#FF9F0A', ASPH = '#2a2d31';
  const T0 = 2.6, CD = 6.8, RV = 10.2, OUT = 21.4;
  const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const bump = (s, c, w) => Math.exp(-Math.pow((s - c) / w, 2));
  const LINES = [
    { k: 'A', col: '#4CC9F0', f: s => 30 + 105 * bump(s, 0.36, 0.16) - 150 * sm(0.55, 0.95, s), bad: true, res: RED,
      why: ['Zu früh eingelenkt:', 'trägt dich raus – Gegenverkehr.'] },
    { k: 'B', col: '#BF5AF2', f: s => 30 + 100 * bump(s, 0.62, 0.2), bad: false, res: LIME,
      why: ['Außen bleiben, spät einlenken:', 'beste Sicht, Platz am Ausgang.'] },
    { k: 'C', col: '#FFD60A', f: s => 30 + 100 * sm(0.0, 0.2, s), bad: true, res: ORA,
      why: ['Innen kleben:', 'du siehst nicht in die Kurve.'] },
  ];
  const P0 = [270, 1500], P1 = [270, 800], P2 = [1180, 780];
  function bz(s) {
    const u = 1 - s;
    const x = u * u * P0[0] + 2 * u * s * P1[0] + s * s * P2[0], y = u * u * P0[1] + 2 * u * s * P1[1] + s * s * P2[1];
    let dx = 2 * u * (P1[0] - P0[0]) + 2 * s * (P2[0] - P1[0]), dy = 2 * u * (P1[1] - P0[1]) + 2 * s * (P2[1] - P1[1]);
    const l = Math.hypot(dx, dy); return { x, y, dx: dx / l, dy: dy / l };
  }
  const pt = (s, off) => { const b = bz(s); return [b.x - b.dy * off, b.y + b.dx * off, Math.atan2(b.dy, b.dx) + Math.PI / 2]; };
  function road(ctx) {
    const edge = (off, w, col, dash) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
      ctx.beginPath(); for (let i = -2; i <= 62; i++) { const [x, y] = pt(i / 60, off); i === -2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); };
    edge(0, 330, ASPH); edge(-150, 6, '#d8d8d8'); edge(150, 6, '#d8d8d8'); edge(0, 6, '#e8e8e8', [40, 34]);
    // Sichtbehinderung innen (Wald)
    for (let i = 0; i < 14; i++) { const [x, y] = pt(0.25 + i * 0.045, 260 + hash(i) * 60); ctx.fillStyle = '#0e2412'; ctx.beginPath(); ctx.arc(x, y, 60 + hash(i * 3) * 30, 0, 7); ctx.fill(); }
  }
  function line(ctx, f, k, col, glow, w = 12, alpha = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = glow;
    ctx.beginPath(); const N = Math.max(2, Math.floor(80 * k));
    for (let i = 0; i <= N; i++) { const s = k * i / N, [x, y] = pt(s, f(s)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
  }
  function label(ctx, L, a, col) {
    const [x, y] = pt(0.93, L.f(0.93));
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - 20, y - 70, 46, 0, 7); ctx.fill(); ctx.restore();
    title(ctx, L.k, x - 20, y - 68, 64, '#000', { alpha: a, stroke: false });
  }
  function render(ctx, t) {
    ctx.fillStyle = '#16301c'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(0,0,0,${0.15 + hash(i) * 0.2})`; ctx.beginPath(); ctx.arc(hash(i * 2.3) * W, hash(i * 5.1) * H, 20 + hash(i * 9.7) * 50, 0, 7); ctx.fill(); }
    road(ctx);
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      ctx.save(); ctx.globalAlpha = ia * 0.75; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'WELCHE LINIE', W / 2, 640, 170, '#fff', { alpha: ia, scale: (1.2 - 0.2 * easeOut(seg(t, 0, 0.3))) });
      title(ctx, 'IST RICHTIG?', W / 2, 830, 190, LIME, { alpha: ia * seg(t, 0.15, 0.3), scale: back(seg(t, 0.15, 0.5)) });
      title(ctx, 'SCHAU GENAU HIN.', W / 2, 1060, 96, RED, { alpha: ia * seg(t, 1.0, 1.2) });
    }
    if (t >= T0) {
      title(ctx, 'A, B ODER C?', W / 2, 360, 150, '#fff', { alpha: seg(t, T0, T0 + 0.3) * (1 - seg(t, RV - 0.2, RV)) });
      LINES.forEach((L, i) => {
        const k = easeInOut(seg(t, T0 + 0.4 + i * 1.1, T0 + 1.6 + i * 1.1));
        let col = L.col, alpha = 1, w = 12;
        const rIdx = [0, 2, 1].indexOf(i), rt = RV + rIdx * 3.6;
        if (t > rt) { col = L.res; }
        if (t > RV && t < rt) alpha = 0.25;
        if (t > RV + 3 * 3.6) alpha = L.bad ? 0.2 : 1;
        line(ctx, L.f, k, col, t > rt && !L.bad ? 24 : 10, w, alpha);
        if (k > 0.95) label(ctx, L, alpha * seg(t, T0 + 1.6 + i * 1.1, T0 + 1.8 + i * 1.1), col);
      });
    }
    // Countdown
    if (t > CD && t < RV) {
      const n = 3 - Math.floor(t - CD), f = (t - CD) % 1;
      title(ctx, String(Math.max(1, n)), W / 2, 1120, 360, '#fff', { alpha: 1 - f * 0.6, scale: back(Math.min(1, f * 3)) });
      title(ctx, 'KOMMENTIER, BEVOR DU\'S SIEHST', W / 2, 1560, 54, LIME, { alpha: seg(t, CD, CD + 0.3) });
    }
    // Aufloesung: A, C, dann B
    [0, 2, 1].forEach((i, r) => {
      const L = LINES[i], rt = RV + r * 3.6;
      const a = seg(t, rt, rt + 0.3) * (1 - seg(t, rt + 3.3, rt + 3.6));
      if (a <= 0) return;
      const s = easeInOut(seg(t, rt, rt + 2.2)), [x, y, rot] = pt(Math.max(0.001, s * 0.97), L.f(s * 0.97));
      MOTO.drawBike(ctx, x, y, rot, L.res, { scale: 0.58, light: 0.6 });
      title(ctx, L.k + (L.bad ? ' – FALSCH' : ' – RICHTIG!'), W / 2, 360, 150, L.res, { alpha: a, scale: back(seg(t, rt, rt + 0.35)) });
      const ta = seg(t, rt + 0.6, rt + 0.9) * a;
      if (ta > 0) {
        ctx.save(); ctx.globalAlpha = ta; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 70, 1470, W - 140, 200, 24); ctx.fill(); ctx.strokeStyle = L.res; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
        L.why.forEach((l, j) => { ctx.save(); ctx.globalAlpha = ta; ctx.font = '800 48px Inter'; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(l, 115, 1535 + j * 68); ctx.restore(); });
      }
    });
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      ctx.save(); ctx.globalAlpha = o * 0.78; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'HATTEST DU', W / 2, 640, 180, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'B?', W / 2, 860, 260, LIME, { alpha: seg(t, OUT + 0.25, OUT + 0.5), scale: back(seg(t, OUT + 0.25, OUT + 0.6)) });
      title(ctx, 'DEINE ANTWORT IN DIE KOMMENTARE', W / 2, 1100, 60, '#fff', { alpha: seg(t, OUT + 0.9, OUT + 1.2) });
      mono(ctx, '▼', W / 2, 1210, 56, LIME, { alpha: seg(t, OUT + 1.2, OUT + 1.4) * (0.5 + 0.5 * Math.sin(t * 10)), align: 'center' });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
