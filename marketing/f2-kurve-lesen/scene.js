// Video F2: "Macht die Kurve zu? So erkennst du es." – Fluchtpunkt-Trick, Perspektive, ohne Sprecher
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 26;
  const RED = '#FF3B30', YEL = '#FFC21A', HZ = 820;
  const T0 = 2.6, A0 = 7.2, B0 = 14.2, OUT = 21.6;
  function txt(ctx, s, x, y, size, color, alpha = 1) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = `800 ${size}px Inter`; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
  }
  function scenery(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, '#0d1420'); g.addColorStop(1, '#2a3346');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ);
    // Huegel
    ctx.fillStyle = '#18221c'; ctx.beginPath(); ctx.moveTo(0, HZ);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, HZ - 60 - 50 * Math.sin(x / 170) - 30 * Math.sin(x / 61));
    ctx.lineTo(W, HZ); ctx.fill();
    const g2 = ctx.createLinearGradient(0, HZ, 0, H); g2.addColorStop(0, '#1a2a1d'); g2.addColorStop(1, '#0f1a11');
    ctx.fillStyle = g2; ctx.fillRect(0, HZ, W, H - HZ);
  }
  // Strasse von unten zu V, gekruemmt nach rechts
  function road(ctx, V, a = 1) {
    const B = [540, 1960], C = [500, lerp(1960, V[1], 0.55)];
    const N = 80, L = [], R = [], M = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N, u = 1 - s;
      const x = u * u * B[0] + 2 * u * s * C[0] + s * s * V[0], y = u * u * B[1] + 2 * u * s * C[1] + s * s * V[1];
      const dx = 2 * u * (C[0] - B[0]) + 2 * s * (V[0] - C[0]), dy = 2 * u * (C[1] - B[1]) + 2 * s * (V[1] - C[1]);
      const l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, w = 1000 * Math.pow(u, 1.6) + 6;
      L.push([x - nx * w / 2, y - ny * w / 2]); R.push([x + nx * w / 2, y + ny * w / 2]); M.push([x, y, w]);
    }
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#2b2e33'; ctx.beginPath(); L.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = '#e6e6e6';
    [L, R].forEach(E => { ctx.beginPath(); E.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); });
    for (let i = 2; i < N - 4; i += 6) { ctx.lineWidth = Math.max(1, M[i][2] * 0.012); ctx.beginPath(); ctx.moveTo(M[i][0], M[i][1]); ctx.lineTo(M[i + 3][0], M[i + 3][1]); ctx.stroke(); }
    ctx.restore();
  }
  function point(ctx, V, col, a, t) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.shadowColor = col; ctx.shadowBlur = 20;
    const r = 34 + 8 * Math.sin(t * 8); ctx.beginPath(); ctx.arc(V[0], V[1], r, 0, 7); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(V[0], V[1], 10, 0, 7); ctx.fill(); ctx.restore();
  }
  function dist(ctx, V, col, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([18, 14]);
    ctx.beginPath(); ctx.moveTo(540, 1640); ctx.lineTo(V[0], V[1] + 40); ctx.stroke(); ctx.restore();
  }
  function box(ctx, l1, l2, col, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 70, 250, W - 140, 300, 26); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
    title(ctx, l1, W / 2, 335, 74, '#fff', { alpha: a, stroke: false });
    title(ctx, l2, W / 2, 455, 92, col, { alpha: a, stroke: false });
  }
  function render(ctx, t) {
    scenery(ctx, t);
    // Fluchtpunkt-Position je Phase
    let V = [800, 1000];
    if (t >= A0 && t < B0) { const k = easeInOut(seg(t, A0 + 0.4, A0 + 3.4)); V = [lerp(800, 900, k), lerp(1000, HZ + 20, k)]; }
    if (t >= B0) { const k = easeInOut(seg(t, B0 + 0.4, B0 + 3.4)); V = [lerp(800, 700, k), lerp(1000, 1270, k)]; }
    road(ctx, V);
    MOTO.drawBike(ctx, 540, 1680, 0, LIME, { scale: 1.15, light: 0.6 });
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      ctx.save(); ctx.globalAlpha = ia * 0.7; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'MACHT DIE', W / 2, 620, 190, '#fff', { alpha: ia, scale: (1.2 - 0.2 * easeOut(seg(t, 0, 0.3))) });
      title(ctx, 'KURVE ZU?', W / 2, 820, 220, RED, { alpha: ia * seg(t, 0.15, 0.3), scale: back(seg(t, 0.15, 0.5)) });
      title(ctx, 'SO SIEHST DU ES', W / 2, 1060, 104, '#fff', { alpha: ia * seg(t, 0.6, 0.8) });
      title(ctx, 'BEVOR DU EINLENKST.', W / 2, 1180, 92, LIME, { alpha: ia * seg(t, 0.9, 1.1) });
    }
    // Erklaerung
    const e = seg(t, T0, T0 + 0.3) * (1 - seg(t, A0 - 0.2, A0));
    if (e > 0) {
      point(ctx, V, YEL, seg(t, T0 + 0.6, T0 + 0.9), t);
      tag(ctx, 'FLUCHTPUNKT', V[0] - 120, V[1] - 90, YEL, seg(t, T0 + 0.9, T0 + 1.1), 34);
      box(ctx, 'SCHAU, WO SICH DIE', 'RÄNDER TREFFEN.', YEL, seg(t, T0 + 1.4, T0 + 1.7) * e);
    }
    // A: oeffnet
    const a = seg(t, A0, A0 + 0.2) * (1 - seg(t, B0 - 0.2, B0));
    if (a > 0) {
      point(ctx, V, LIME, a, t); dist(ctx, V, LIME, a * seg(t, A0 + 0.4, A0 + 0.8));
      if (t > A0 + 1.5) mono(ctx, '▲', V[0] + 70, V[1] + 10, 60, LIME, { alpha: a * (0.5 + 0.5 * Math.sin(t * 10)), align: 'center' });
      box(ctx, 'PUNKT WANDERT WEG', 'KURVE ÖFFNET → GAS', LIME, seg(t, A0 + 3.4, A0 + 3.7) * a);
    }
    // B: macht zu
    const b = seg(t, B0, B0 + 0.2) * (1 - seg(t, OUT - 0.2, OUT));
    if (b > 0) {
      point(ctx, V, RED, b, t); dist(ctx, V, RED, b * seg(t, B0 + 0.4, B0 + 0.8));
      if (t > B0 + 1.5) mono(ctx, '▼', V[0] + 70, V[1] + 10, 60, RED, { alpha: b * (0.5 + 0.5 * Math.sin(t * 10)), align: 'center' });
      box(ctx, 'PUNKT KOMMT NÄHER', 'KURVE MACHT ZU!', RED, seg(t, B0 + 3.4, B0 + 3.7) * b);
      const c = seg(t, B0 + 4.6, B0 + 4.9) * b;
      if (c > 0) { ctx.save(); ctx.globalAlpha = c; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 120, 600, W - 240, 120, 22); ctx.fill(); ctx.restore();
        title(ctx, 'TEMPO RAUS · BLICK REIN', W / 2, 660, 62, '#fff', { alpha: c, stroke: false }); }
    }
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      ctx.save(); ctx.globalAlpha = o * 0.75; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'KANNTEST DU', W / 2, 640, 170, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'DEN TRICK?', W / 2, 830, 200, YEL, { alpha: seg(t, OUT + 0.25, OUT + 0.5), scale: back(seg(t, OUT + 0.25, OUT + 0.6)) });
      title(ctx, 'JA ODER NEIN', W / 2, 1060, 96, LIME, { alpha: seg(t, OUT + 0.9, OUT + 1.2) });
      title(ctx, 'IN DIE KOMMENTARE', W / 2, 1170, 80, '#fff', { alpha: seg(t, OUT + 1.1, OUT + 1.4) });
      mono(ctx, '▼', W / 2, 1290, 56, LIME, { alpha: seg(t, OUT + 1.4, OUT + 1.6) * (0.5 + 0.5 * Math.sin(t * 10)), align: 'center' });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
