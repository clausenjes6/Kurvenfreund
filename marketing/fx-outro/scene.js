// Abspann "Abonnieren / Folgen fuer mehr" mit Tipp-Animation. PARAMS: { pf: 'yt' | 'tt' }
const SCENE = (() => {
  const { LIME, seg, easeOut, easeInOut, back, lerp } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 2.6;
  const yt = (window.PARAMS || {}).pf === 'yt';
  const BTN = yt ? 'ABONNIEREN' : 'FOLGEN', DONE = yt ? 'ABONNIERT' : 'GEFOLGT';
  function txt(ctx, s, x, y, size, color, a = 1, sc = 1, font = 'Anton') {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.font = font === 'Anton' ? `${size}px Anton` : `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = color; ctx.fillText(s, 0, 0); ctx.restore();
  }
  function render(ctx, t) {
    ctx.fillStyle = '#0B0B0C'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, 1000, 40, W / 2, 1000, 900);
    g.addColorStop(0, 'rgba(255,90,31,0.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const a = seg(t, 0, 0.2);
    txt(ctx, 'MEHR DAVON?', W / 2, 640, 150, '#fff', a, back(seg(t, 0, 0.3)));
    txt(ctx, 'Neue Biker-Videos jede Woche', W / 2, 770, 50, '#bbb', seg(t, 0.2, 0.4), 1, 'Inter');
    // Knopf
    const tap = 1.25, done = t >= tap + 0.08;
    const press = t > tap && t < tap + 0.16 ? 0.92 : 1;
    const b = seg(t, 0.3, 0.55), s = back(b) * press * (done ? 1 : 1 + 0.03 * Math.sin(t * 9));
    if (b > 0) {
      ctx.save(); ctx.globalAlpha = b; ctx.translate(W / 2, 1010); ctx.scale(s, s);
      ctx.fillStyle = done ? '#3a3a3d' : (yt ? '#E62117' : '#FF5A1F'); KF.rr(ctx, -360, -95, 720, 190, 95); ctx.fill();
      ctx.restore();
      txt(ctx, done ? DONE + ' ✓' : (yt ? '' : '+ ') + BTN, W / 2, 1014, 104, '#fff', b, s);
    }
    // Glocke (YouTube) / Herz-Pop (TikTok) nach dem Tipp
    if (done) {
      const p = seg(t, tap + 0.1, tap + 0.45);
      ctx.save(); ctx.globalAlpha = p; ctx.translate(W / 2, 1230); ctx.scale(back(p), back(p));
      ctx.strokeStyle = LIME; ctx.fillStyle = LIME; ctx.lineWidth = 12; ctx.lineJoin = 'round';
      if (yt) { // Glocke
        ctx.rotate(Math.sin(t * 22) * 0.25 * (1 - seg(t, tap + 0.3, tap + 1.0)));
        ctx.beginPath(); ctx.moveTo(-55, 30); ctx.quadraticCurveTo(-50, -60, 0, -65); ctx.quadraticCurveTo(50, -60, 55, 30); ctx.lineTo(70, 45); ctx.lineTo(-70, 45); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 62, 14, 0, Math.PI * 2); ctx.fill();
      } else { // Herz
        ctx.beginPath(); ctx.moveTo(0, 50); ctx.bezierCurveTo(-90, -10, -50, -80, 0, -35); ctx.bezierCurveTo(50, -80, 90, -10, 0, 50); ctx.fill();
      }
      ctx.restore();
    }
    // Finger-Tipp
    const fi = seg(t, 0.7, 1.2), fo = seg(t, tap + 0.35, tap + 0.6);
    if (fi > 0 && fo < 1) {
      const fx = lerp(W / 2 + 330, W / 2 + 140, easeInOut(fi)), fy = lerp(1330, 1060, easeInOut(fi));
      ctx.save(); ctx.globalAlpha = fi * (1 - fo); ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath(); ctx.arc(fx, fy, t > tap && t < tap + 0.2 ? 30 : 38, 0, Math.PI * 2); ctx.fill();
      if (t > tap) { const r = seg(t, tap, tap + 0.4); ctx.strokeStyle = `rgba(255,255,255,${1 - r})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(fx, fy, 40 + r * 70, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    }
    txt(ctx, 'KURVENFREUND.', W / 2, 1480, 70, LIME, seg(t, 0.5, 0.8));
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
