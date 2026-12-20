// Video E1: "3 Fehler, die jeder Anfaenger in Kurven macht" – ohne Sprecher, Strassen-Grafik von oben
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 30;
  const RED = '#FF3B30', ASPH = '#2a2d31';
  const T0 = 2.6, STEP = 7.4, OUT = T0 + 3 * STEP;
  const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const bump = (s, c, w) => Math.exp(-Math.pow((s - c) / w, 2));
  const ideal = s => 30 + 100 * bump(s, 0.62, 0.2);
  const ITEMS = [
    { n: 3, t: ['ZU SPÄT', 'GEBREMST'], bad: 'BREMST IN DER KURVE',
      wrong: s => ideal(s) - 240 * sm(0.5, 0.9, s), stop: 0.9, mark: 0.5,
      tip: ['VOR der Kurve bremsen.', 'In der Kurve nur rollen.'], brakeAt: 0.08 },
    { n: 2, t: ['AUF DEN RAND', 'GESTARRT'], bad: 'DU FÄHRST, WO DU HINSCHAUST',
      wrong: s => 30 + 210 * sm(0.25, 0.75, s), stop: 0.78, mark: 0.3,
      tip: ['Blick weit voraus', 'zum Kurvenausgang.'] },
    { n: 1, t: ['ZU FRÜH', 'EINGELENKT'], bad: 'GEGENVERKEHR!',
      wrong: s => 30 + 100 * bump(s, 0.3, 0.16) - 175 * sm(0.5, 0.95, s), stop: 0.97, mark: 0.85,
      tip: ['Außen bleiben,', 'spät einlenken.'] },
  ];
  // Rechtskurve als Bezier
  const P0 = [270, 1450], P1 = [270, 760], P2 = [1180, 740];
  function bz(s) {
    const u = 1 - s;
    const x = u * u * P0[0] + 2 * u * s * P1[0] + s * s * P2[0];
    const y = u * u * P0[1] + 2 * u * s * P1[1] + s * s * P2[1];
    let dx = 2 * u * (P1[0] - P0[0]) + 2 * s * (P2[0] - P1[0]);
    let dy = 2 * u * (P1[1] - P0[1]) + 2 * s * (P2[1] - P1[1]);
    const l = Math.hypot(dx, dy); dx /= l; dy /= l;
    return { x, y, dx, dy };
  }
  const pt = (s, off) => { const b = bz(s); return [b.x - b.dy * off, b.y + b.dx * off, Math.atan2(b.dy, b.dx) + Math.PI / 2]; };
  function road(ctx) {
    const edge = (off, w, col, dash) => {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.lineCap = 'butt';
      ctx.beginPath(); for (let i = -2; i <= 62; i++) { const [x, y] = pt(i / 60, off); i === -2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
    };
    edge(0, 330, ASPH); edge(-150, 6, '#d8d8d8'); edge(150, 6, '#d8d8d8'); edge(0, 6, '#e8e8e8', [40, 34]);
    // Gegenverkehr-Hinweis
    const [ax, ay] = pt(0.12, -75); mono(ctx, '↓', ax, ay, 46, 'rgba(255,255,255,0.25)', { align: 'center' });
    const [bx, by] = pt(0.12, 75); mono(ctx, '↑', bx, by, 46, 'rgba(255,255,255,0.25)', { align: 'center' });
  }
  function line(ctx, f, k, col, glow) {
    if (k <= 0) return;
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = glow;
    ctx.beginPath(); const N = Math.max(2, Math.floor(80 * k));
    for (let i = 0; i <= N; i++) { const s = k * i / N, [x, y] = pt(s, f(s)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
  }
  function block(ctx, t, i) {
    const it = ITEMS[i], a = T0 + i * STEP, b = a + STEP;
    if (t < a || t > b) return;
    const out = 1 - seg(t, b - 0.35, b);
    ctx.save(); ctx.globalAlpha = out;
    // Nummer + Titel
    const na = back(seg(t, a, a + 0.35));
    title(ctx, '#' + it.n, 170, 415, 280, RED, { scale: na, alpha: seg(t, a, a + 0.15) });
    it.t.forEach((l, k) => title(ctx, l, 680, 350 + k * 130, 112, '#fff', { alpha: seg(t, a + 0.15 + k * 0.12, a + 0.35 + k * 0.12) }));
    road(ctx);
    // Falsch
    const wk = easeInOut(seg(t, a + 0.7, a + 2.9)) * it.stop;
    line(ctx, it.wrong, wk, RED, 16);
    if (it.brakeAt !== undefined) {}
    const s = Math.max(0.001, wk), [x, y, r] = pt(s, it.wrong(s));
    const ok = t > a + 3.4;
    if (!ok) MOTO.drawBike(ctx, x, y, r, RED, { scale: 0.62, light: 0.6 });
    if (t > a + 2.9 && !ok) MOTO.flash(ctx, x, y, t - a - 2.9);
    const ma = seg(t, a + 0.7 + 2.2 * it.mark, a + 0.95 + 2.2 * it.mark) * (1 - seg(t, a + 3.3, a + 3.5));
    if (ma > 0) { const [mx, my] = pt(it.mark * it.stop, it.wrong(it.mark * it.stop)); tag(ctx, it.bad, clamp(mx, 300, 780), my - 110, RED, ma, 30); }
    const fa = seg(t, a + 2.9, a + 3.05) * (1 - seg(t, a + 3.3, a + 3.45));
    title(ctx, 'FALSCH', W / 2, 1000, 200, RED, { alpha: fa, scale: back(seg(t, a + 2.9, a + 3.2)) });
    // Richtig
    if (ok) {
      line(ctx, it.wrong, it.stop, 'rgba(255,59,48,0.25)', 0);
      const rk = easeInOut(seg(t, a + 3.5, a + 5.4));
      line(ctx, ideal, rk, LIME, 22);
      if (it.brakeAt !== undefined && rk > it.brakeAt) { const [bx, by] = pt(it.brakeAt, ideal(it.brakeAt)); tag(ctx, 'HIER BREMSEN', bx + 170, by, LIME, seg(t, a + 3.6, a + 3.8), 30); }
      const s2 = Math.max(0.001, rk), [x2, y2, r2] = pt(s2, ideal(s2));
      MOTO.drawBike(ctx, x2, y2, r2, LIME, { scale: 0.62 });
      const ta = seg(t, a + 4.2, a + 4.5);
      if (ta > 0) {
        ctx.save(); ctx.globalAlpha = ta * out; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 70, 1450 + (1 - easeOut(ta)) * 30, W - 140, 210, 24); ctx.fill();
        ctx.strokeStyle = LIME; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
        mono(ctx, 'SO GEHT\'S', 120, 1492, 30, LIME, { alpha: ta * out, spacing: 4 });
        it.tip.forEach((l, k) => { ctx.save(); ctx.globalAlpha = ta * out; ctx.font = '800 50px Inter'; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(l, 120, 1555 + k * 64); ctx.restore(); });
      }
    }
    ctx.restore();
  }
  function render(ctx, t) {
    ctx.fillStyle = '#16301c'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(0,0,0,${0.15 + hash(i) * 0.2})`; ctx.beginPath(); ctx.arc(hash(i * 2.3) * W, hash(i * 5.1) * H, 20 + hash(i * 9.7) * 50, 0, 7); ctx.fill(); }
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      title(ctx, '3', W / 2, 600, 520, RED, { alpha: ia, scale: back(seg(t, 0, 0.35)) });
      title(ctx, 'FEHLER', W / 2, 960, 210, '#fff', { alpha: ia * seg(t, 0.35, 0.5) });
      title(ctx, 'DIE JEDER ANFÄNGER', W / 2, 1160, 88, '#fff', { alpha: ia * seg(t, 0.9, 1.05) });
      title(ctx, 'IN KURVEN MACHT', W / 2, 1265, 88, LIME, { alpha: ia * seg(t, 1.1, 1.25) });
    }
    for (let i = 0; i < 3; i++) block(ctx, t, i);
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      title(ctx, 'WELCHEN', W / 2, 560, 190, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'FEHLER', W / 2, 760, 190, '#fff', { alpha: seg(t, OUT + 0.2, OUT + 0.45) });
      title(ctx, 'MACHST DU?', W / 2, 960, 190, RED, { alpha: seg(t, OUT + 0.45, OUT + 0.7), scale: back(seg(t, OUT + 0.45, OUT + 0.8)) });
      ['#3', '#2', '#1'].forEach((s, k) => {
        const ka = seg(t, OUT + 1.0 + k * 0.15, OUT + 1.2 + k * 0.15), x = W / 2 + (k - 1) * 260;
        if (ka <= 0) return;
        ctx.save(); ctx.globalAlpha = ka; ctx.fillStyle = 'rgba(8,10,12,0.9)'; rr(ctx, x - 110, 1110, 220, 160, 22); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
        title(ctx, s, x, 1192, 110, '#fff', { alpha: ka, stroke: false });
      });
      const c = seg(t, OUT + 1.8, OUT + 2.1);
      title(ctx, 'EHRLICH IN DIE KOMMENTARE', W / 2, 1400, 72, LIME, { alpha: c, scale: 1 + 0.03 * Math.sin(t * 8) });
      mono(ctx, '▼', W / 2, 1500, 56, RED, { alpha: c * (0.5 + 0.5 * Math.sin(t * 10)), align: 'center' });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
