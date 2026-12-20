// Video E3: "100 km/h – wie weit bis zum Stillstand?" – Messband-Look, ohne Sprecher
// Faustformel Fahrschule: Reaktionsweg = (v/10)*3, Bremsweg (Gefahrbremsung) = (v/10)^2 / 2
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 31;
  const RED = '#FF3B30', YEL = '#FFC21A', BG = '#0b1626';
  const reac = v => v / 10 * 3, brk = v => Math.pow(v / 10, 2) / 2;
  const Y0 = 1540, PXM = 12.6;          // 0 m bei Y0, 12,6 px pro Meter (bis ~85 m)
  const ym = m => Y0 - m * PXM;
  const fmt = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
  function grid(ctx) {
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(120,170,255,0.07)'; ctx.lineWidth = 2;
    for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }
  function ruler(ctx, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#20262e'; ctx.fillRect(430, ym(86), 220, Y0 - ym(86) + 40);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.setLineDash([30, 26]); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(540, Y0 + 40); ctx.lineTo(540, ym(86)); ctx.stroke(); ctx.setLineDash([]);
    for (let m = 0; m <= 80; m += 10) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(340, ym(m) - 2, 60, 4);
      ctx.font = '700 30px "Space Mono"'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(m + ' m', 325, ym(m));
    }
    ctx.restore();
  }
  function bar(ctx, x, m0, m1, col, a, label) {
    if (a <= 0 || m1 <= m0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 20;
    ctx.fillRect(x - 22, ym(m1), 44, (m1 - m0) * PXM); ctx.restore();
  }
  // Szene A: 100 km/h
  const A0 = 3.0;
  function sceneA(ctx, t) {
    const a = seg(t, A0, A0 + 0.3) * (1 - seg(t, 13.2, 13.5));
    if (a <= 0) return;
    ruler(ctx, a);
    const R = reac(100), Bw = brk(100);
    const kR = easeInOut(seg(t, A0 + 1.4, A0 + 2.6)), kB = easeOut(seg(t, A0 + 3.2, A0 + 5.6));
    const pos = kR * R + kB * Bw;
    bar(ctx, 700, 0, kR * R, YEL, a);
    bar(ctx, 700, R, R + kB * Bw, RED, a);
    MOTO.drawBike(ctx, 540, ym(pos), 0, '#ffffff', { scale: 0.75, light: 1 - kB * 0.5 });
    const g = seg(t, A0 + 0.8, A0 + 1.0) * (1 - seg(t, A0 + 1.7, A0 + 1.9));
    title(ctx, 'GEFAHR!', W / 2, 820, 180, RED, { alpha: g, scale: back(seg(t, A0 + 0.8, A0 + 1.1)) });
    const l1 = seg(t, A0 + 2.4, A0 + 2.7) * a;
    if (l1 > 0) { tag(ctx, 'REAKTION · 1 SEK', 880, ym(R / 2) - 30, YEL, l1, 28); title(ctx, fmt(R) + ' M', 880, ym(R / 2) + 40, 70, YEL, { alpha: l1 }); }
    const l2 = seg(t, A0 + 5.4, A0 + 5.7) * a;
    if (l2 > 0) { tag(ctx, 'BREMSEN', 880, ym(R + Bw / 2) - 30, RED, l2, 28); title(ctx, fmt(Bw) + ' M', 880, ym(R + Bw / 2) + 40, 70, RED, { alpha: l2 }); }
    title(ctx, '100 KM/H', W / 2, 310, 130, '#fff', { alpha: a });
    const tot = seg(t, A0 + 6.4, A0 + 6.8) * a;
    if (tot > 0) {
      ctx.save(); ctx.globalAlpha = tot; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'ANHALTEWEG', W / 2, 760, 110, '#fff', { alpha: tot });
      title(ctx, fmt(R + Bw) + ' METER', W / 2, 920, 190, RED, { alpha: tot, scale: back(seg(t, A0 + 6.4, A0 + 6.9)) });
      title(ctx, 'FAST EIN FUSSBALLFELD', W / 2, 1090, 72, '#fff', { alpha: seg(t, A0 + 7.3, A0 + 7.6) * a });
    }
  }
  // Szene B: Vergleich
  const B0 = 13.4, SPEEDS = [50, 70, 100];
  function sceneB(ctx, t) {
    const a = seg(t, B0, B0 + 0.3) * (1 - seg(t, 19.6, 19.9));
    if (a <= 0) return;
    const PB = 9.5;
    title(ctx, 'UND LANGSAMER?', W / 2, 310, 110, '#fff', { alpha: a });
    SPEEDS.forEach((v, i) => {
      const x = 250 + i * 290, d = reac(v) + brk(v), k = easeOut(seg(t, B0 + 0.6 + i * 1.1, B0 + 1.6 + i * 1.1));
      const top = Y0 - d * k * PB;
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = YEL; ctx.fillRect(x - 70, Y0 - Math.min(reac(v), d * k) * PB, 140, Math.min(reac(v), d * k) * PB);
      if (d * k > reac(v)) { ctx.fillStyle = RED; ctx.fillRect(x - 70, top, 140, (d * k - reac(v)) * PB); }
      ctx.restore();
      title(ctx, v + ' KM/H', x, Y0 + 70, 62, '#fff', { alpha: a });
      if (k > 0.98) title(ctx, fmt(d) + ' M', x, top - 60, 76, v === 100 ? RED : '#fff', { alpha: a * seg(t, B0 + 1.5 + i * 1.1, B0 + 1.7 + i * 1.1) });
    });
    const m = seg(t, B0 + 4.4, B0 + 4.7) * a;
    if (m > 0) {
      ctx.save(); ctx.globalAlpha = m; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 70, 410, W - 140, 170, 24); ctx.fill(); ctx.strokeStyle = LIME; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      title(ctx, 'DOPPELT SO SCHNELL =', W / 2, 462, 64, '#fff', { alpha: m, stroke: false });
      title(ctx, '4X SO LANGER BREMSWEG', W / 2, 532, 64, LIME, { alpha: m, stroke: false });
    }
  }
  // Szene C: Hindernis in 50 m
  const C0 = 19.8;
  function sceneC(ctx, t) {
    const a = seg(t, C0, C0 + 0.3) * (1 - seg(t, 26.6, 26.9));
    if (a <= 0) return;
    title(ctx, 'HINDERNIS IN 50 M', W / 2, 310, 100, '#fff', { alpha: a });
    ctx.save(); ctx.globalAlpha = a;
    [[300, 70], [780, 100]].forEach(([x, v]) => {
      ctx.fillStyle = '#20262e'; ctx.fillRect(x - 110, ym(62), 220, Y0 - ym(62) + 40);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.setLineDash([26, 22]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, Y0 + 40); ctx.lineTo(x, ym(62)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ff8a00'; ctx.fillRect(x - 110, ym(50) - 16, 220, 32);
      for (let s = 0; s < 220; s += 44) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 110 + s, ym(50) - 16, 22, 32); }
    });
    ctx.restore();
    const k = easeInOut(seg(t, C0 + 0.8, C0 + 3.6));
    const d70 = reac(70) + brk(70), p70 = Math.min(d70, k * d70);
    // 100 km/h erreicht 50 m mit Restgeschwindigkeit
    const a100 = Math.pow(100 / 3.6, 2) / (2 * brk(100)), vr = Math.sqrt(Math.pow(100 / 3.6, 2) - 2 * a100 * (50 - reac(100))) * 3.6;
    const p100 = Math.min(50, k * 50 * 1.0);
    MOTO.drawBike(ctx, 300, ym(p70), 0, LIME, { scale: 0.6 });
    MOTO.drawBike(ctx, 780, ym(p100), 0, RED, { scale: 0.6 });
    if (k >= 1) MOTO.flash(ctx, 780, ym(50), t - C0 - 3.6);
    title(ctx, '70 KM/H', 300, Y0 + 80, 60, '#fff', { alpha: a });
    title(ctx, '100 KM/H', 780, Y0 + 80, 60, '#fff', { alpha: a });
    const r = seg(t, C0 + 3.7, C0 + 4.0) * a;
    if (r > 0) {
      tag(ctx, 'STEHT NACH ' + fmt(d70) + ' M', 300, 520, LIME, r, 28);
      tag(ctx, 'AUFPRALL', 780, 520, RED, r, 28);
      title(ctx, 'MIT ' + Math.round(vr) + ' KM/H', 780, 610, 80, RED, { alpha: r, scale: back(seg(t, C0 + 3.7, C0 + 4.1)) });
    }
    const f = seg(t, C0 + 5.0, C0 + 5.3) * a;
    if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 70, 700, W - 140, 150, 24); ctx.fill(); ctx.restore();
      title(ctx, '30 KM/H UNTERSCHIED.', W / 2, 775, 74, '#fff', { alpha: f, stroke: false }); }
  }
  function render(ctx, t) {
    grid(ctx);
    const ia = 1 - seg(t, A0 - 0.3, A0);
    if (ia > 0) {
      title(ctx, '100 KM/H', W / 2, 640, 230, '#fff', { alpha: ia, scale: (1.2 - 0.2 * easeOut(seg(t, 0, 0.3))) });
      title(ctx, 'WIE WEIT BIS', W / 2, 860, 120, '#fff', { alpha: ia * seg(t, 0.15, 0.3) });
      title(ctx, 'ZUM STILLSTAND?', W / 2, 990, 120, YEL, { alpha: ia * seg(t, 0.35, 0.5) });
      title(ctx, 'SCHÄTZ MAL.', W / 2, 1200, 90, LIME, { alpha: ia * seg(t, 1.6, 1.8) * (0.6 + 0.4 * Math.sin(t * 9)) });
    }
    sceneA(ctx, t); sceneB(ctx, t); sceneC(ctx, t);
    const o = seg(t, 26.8, 27.1);
    if (o > 0) {
      title(ctx, 'HÄTTEST DU', W / 2, 560, 170, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'RICHTIG', W / 2, 740, 170, '#fff', { alpha: seg(t, 27.0, 27.25) });
      title(ctx, 'GESCHÄTZT?', W / 2, 920, 170, YEL, { alpha: seg(t, 27.25, 27.5), scale: back(seg(t, 27.25, 27.6)) });
      title(ctx, 'SCHREIB DEINEN TIPP IN DIE KOMMENTARE', W / 2, 1120, 52, LIME, { alpha: seg(t, 27.8, 28.1) });
      mono(ctx, 'Faustformel Fahrschule – echte Werte hängen von', W / 2, 1300, 32, '#b8c6da', { alpha: seg(t, 28.0, 28.3), align: 'center' });
      mono(ctx, 'Reifen, Straße und Können ab.', W / 2, 1348, 32, '#b8c6da', { alpha: seg(t, 28.0, 28.3), align: 'center' });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
