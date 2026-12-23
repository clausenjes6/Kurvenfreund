// Video F1: "Es regnet. 4 Dinge, die du jetzt anders machst." – Regen-Look, ohne Sprecher
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 30;
  const RED = '#FF3B30', CY = '#5ac8ff';
  const T0 = 2.6, STEP = 6.2, OUT = T0 + 4 * STEP;
  const ITEMS = [
    { t: ['WEISSE LINIEN &', 'GULLIDECKEL'], tip: ['Bei Nässe glatt wie Eis.', 'Aufrecht drüber – nie drauf bremsen.'] },
    { t: ['DOPPELTER', 'ABSTAND'], tip: ['Der Bremsweg wird deutlich länger.', 'Mehr Platz = mehr Zeit.'] },
    { t: ['ALLES', 'SANFTER'], tip: ['Gas, Bremse, Lenken:', 'weich statt ruckartig.'] },
    { t: ['ERSTER REGEN', '= SCHMIERFILM'], tip: ['Nach langer Trockenheit: Staub + Öl', '+ Wasser. Am Anfang extra glatt.'] },
  ];
  function txt(ctx, s, x, y, size, color, alpha = 1) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = `800 ${size}px Inter`; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
  }
  function rain(ctx, t) {
    ctx.save(); ctx.strokeStyle = 'rgba(170,200,255,0.28)'; ctx.lineWidth = 3;
    for (let i = 0; i < 140; i++) {
      const sp = 1500 + hash(i) * 900, x0 = hash(i * 3.3) * (W + 300), y = ((hash(i * 7.1) * H + t * sp) % (H + 200)) - 100;
      const x = (x0 - (y * 0.18)) % (W + 300);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y + 60); ctx.stroke();
    }
    ctx.restore();
  }
  function bg(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141b26'); g.addColorStop(1, '#0a0e14');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // Illustrationen (Bereich y 700..1380)
  function ill0(ctx, t, a, k) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#23272d'; ctx.fillRect(240, 640, 600, 760);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(240,240,240,0.85)'; ctx.fillRect(270 + i * 95, 760, 60, 150); }
    ctx.fillStyle = '#4a4e55'; ctx.beginPath(); ctx.arc(640, 1160, 70, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2c2f34'; ctx.lineWidth = 6; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(580, 1160 + i * 22); ctx.lineTo(700, 1160 + i * 22); ctx.stroke(); }
    // Glanz
    const s = 0.5 + 0.5 * Math.sin(t * 6);
    ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.25 * s})`; ctx.fillRect(270, 770, 600 - 60, 12);
    ctx.restore();
    if (k > 0.35) { tag(ctx, 'RUTSCHIG', 540, 700, RED, a * seg(k, 0.35, 0.45), 30); tag(ctx, 'RUTSCHIG', 640, 1270, RED, a * seg(k, 0.45, 0.55), 30); }
    // Linie drumherum
    const path = s2 => [420 - 40 * Math.sin(s2 * Math.PI), 1390 - s2 * 760];
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = LIME; ctx.lineWidth = 10; ctx.shadowColor = LIME; ctx.shadowBlur = 18; ctx.beginPath();
    const N = 60, kk = easeInOut(seg(k, 0.55, 0.95));
    for (let i = 0; i <= N * kk; i++) { const [x, y] = path(i / N); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
    const [bx, by] = path(Math.max(0.01, kk)); MOTO.drawBike(ctx, bx, by, 0, LIME, { scale: 0.55, light: 0.5 });
  }
  function ill1(ctx, t, a, k) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#23272d'; ctx.fillRect(300, 640, 480, 760);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.setLineDash([40, 34]); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540, 640); ctx.lineTo(540, 1400); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    const gap = lerp(170, 380, easeInOut(seg(k, 0.4, 0.75)));
    const fy = 760, by = fy + 140 + gap;
    MOTO.drawBike(ctx, 540, fy, 0, '#cfd3da', { scale: 0.6, light: 0 });
    MOTO.drawBike(ctx, 540, Math.min(by, 1330), 0, LIME, { scale: 0.6, light: 0.4 });
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = k < 0.45 ? '#ffffff' : CY; ctx.fillRect(820, fy + 60, 14, Math.min(by, 1330) - fy - 120); ctx.restore();
    const lab = k < 0.45 ? 'TROCKEN' : 'NASS: 2X';
    title(ctx, lab, 850, (fy + Math.min(by, 1330)) / 2, 48, k < 0.45 ? '#fff' : CY, { alpha: a * seg(k, 0.05, 0.12), align: 'left' });
  }
  function ill2(ctx, t, a, k) {
    ['GAS', 'BREMSE', 'LENKEN'].forEach((lab, i) => {
      const y = 760 + i * 210;
      title(ctx, lab, 160, y, 50, '#fff', { alpha: a, align: 'left' });
      const x0 = 400, x1 = 960;
      ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // ruckartig (rot)
      const rk = seg(k, 0.1 + i * 0.05, 0.4 + i * 0.05);
      ctx.strokeStyle = 'rgba(255,59,48,0.9)'; ctx.beginPath();
      for (let j = 0; j <= 40 * rk; j++) { const u = j / 40, x = lerp(x0, x1, u), yy = y + 40 - (u > 0.3 ? 80 : 0) + (u > 0.55 && u < 0.62 ? 60 : 0); j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
      ctx.stroke();
      // weich (lime)
      const sk = seg(k, 0.5 + i * 0.05, 0.85 + i * 0.05);
      ctx.strokeStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 14; ctx.beginPath();
      for (let j = 0; j <= 40 * sk; j++) { const u = j / 40, x = lerp(x0, x1, u), sm = u * u * (3 - 2 * u), yy = y + 40 - 80 * sm; j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
      ctx.stroke(); ctx.restore();
    });
  }
  function ill3(ctx, t, a, k) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#23272d'; ctx.fillRect(240, 640, 600, 760);
    // Oelschlieren (Regenbogenfilm)
    for (let i = 0; i < 9; i++) {
      const cx = 300 + hash(i) * 480, cy = 700 + hash(i * 3.7) * 640, r = 60 + hash(i * 5.3) * 90;
      const g = ctx.createRadialGradient(cx, cy, 5, cx, cy, r);
      const h = (i * 47 + t * 40) % 360;
      g.addColorStop(0, `hsla(${h},90%,60%,${0.35 * seg(k, 0.2, 0.6)})`); g.addColorStop(0.6, `hsla(${(h + 120) % 360},90%,55%,${0.25 * seg(k, 0.2, 0.6)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    }
    ctx.restore();
    const wob = Math.sin(t * 14) * 0.12 * seg(k, 0.5, 0.6);
    MOTO.drawBike(ctx, 540, lerp(1350, 950, easeInOut(seg(k, 0.25, 0.7))), wob, '#cfd3da', { scale: 0.6, light: 0.4 });
    if (k > 0.55) tag(ctx, 'EXTRA GLATT', 540, 760, RED, a * seg(k, 0.55, 0.65), 32);
  }
  const ILL = [ill0, ill1, ill2, ill3];
  function block(ctx, t, i) {
    const it = ITEMS[i], a0 = T0 + i * STEP, b = a0 + STEP;
    if (t < a0 || t > b) return;
    const out = 1 - seg(t, b - 0.35, b), k = seg(t, a0 + 0.5, a0 + 4.2);
    title(ctx, String(i + 1), 160, 400, 260, CY, { alpha: out * seg(t, a0, a0 + 0.15), scale: back(seg(t, a0, a0 + 0.35)) });
    it.t.forEach((l, j) => title(ctx, l, 640, 340 + j * 125, 104, '#fff', { alpha: out * seg(t, a0 + 0.15 + j * 0.12, a0 + 0.35 + j * 0.12) }));
    ILL[i](ctx, t, out, k);
    const ta = seg(t, a0 + 3.6, a0 + 3.9) * out;
    if (ta > 0) {
      ctx.save(); ctx.globalAlpha = ta; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 70, 1440, W - 140, 210, 24); ctx.fill(); ctx.strokeStyle = CY; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      it.tip.forEach((l, j) => txt(ctx, l, 115, 1505 + j * 72, 46, '#fff', ta));
    }
  }
  function render(ctx, t) {
    bg(ctx, t); rain(ctx, t);
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      title(ctx, 'ES REGNET.', W / 2, 640, 210, CY, { alpha: ia, scale: (1.2 - 0.2 * easeOut(seg(t, 0, 0.3))) });
      title(ctx, '4 DINGE, DIE DU', W / 2, 880, 110, '#fff', { alpha: ia * seg(t, 0.2, 0.35) });
      title(ctx, 'JETZT ANDERS MACHST', W / 2, 1010, 110, '#fff', { alpha: ia * seg(t, 0.4, 0.55) });
      title(ctx, 'SONST LIEGST DU.', W / 2, 1200, 96, RED, { alpha: ia * seg(t, 1.2, 1.4), scale: back(seg(t, 1.2, 1.5)) });
    }
    for (let i = 0; i < 4; i++) block(ctx, t, i);
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      title(ctx, 'SPEICHERN', W / 2, 600, 180, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'FÜR DEN NÄCHSTEN', W / 2, 790, 100, '#fff', { alpha: seg(t, OUT + 0.2, OUT + 0.45) });
      title(ctx, 'REGEN', W / 2, 990, 200, CY, { alpha: seg(t, OUT + 0.45, OUT + 0.7), scale: back(seg(t, OUT + 0.45, OUT + 0.8)) });
      const c = seg(t, OUT + 1.2, OUT + 1.5);
      if (c > 0) { ctx.save(); ctx.globalAlpha = c; ctx.fillStyle = LIME; ctx.beginPath(); ctx.moveTo(480, 1170); ctx.lineTo(600, 1170); ctx.lineTo(600, 1340); ctx.lineTo(540, 1290); ctx.lineTo(480, 1340); ctx.closePath(); ctx.fill(); ctx.restore(); }
      title(ctx, 'UND SCHICK\'S DEINEM KUMPEL', W / 2, 1450, 64, LIME, { alpha: seg(t, OUT + 1.6, OUT + 1.9) });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
