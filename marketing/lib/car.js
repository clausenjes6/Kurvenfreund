// Auto von oben (fuer G-Videos)
const CAR = (() => {
  const { rr } = KF;
  function draw(ctx, x, y, rot, color = '#3d6fd8', opts = {}) {
    const { blink = 0, scale = 1 } = opts;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, -62, -118, 132, 248, 30); ctx.fill();
    ctx.fillStyle = color; rr(ctx, -66, -125, 132, 250, 32); ctx.fill();
    ctx.fillStyle = '#0d1117'; rr(ctx, -52, -72, 104, 52, 12); ctx.fill(); rr(ctx, -50, 52, 100, 38, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, -46, -14, 92, 60, 10); ctx.fill();
    ctx.fillStyle = color; ctx.fillRect(-82, -62, 18, 12); ctx.fillRect(64, -62, 18, 12);   // Spiegel
    ctx.fillStyle = '#fff6c8'; ctx.fillRect(-56, -126, 26, 8); ctx.fillRect(30, -126, 26, 8);
    ctx.fillStyle = '#ff2a2a'; ctx.fillRect(-56, 118, 26, 8); ctx.fillRect(30, 118, 26, 8);
    if (blink) { ctx.fillStyle = '#ffb000'; ctx.shadowColor = '#ffb000'; ctx.shadowBlur = 20;
      const s = blink > 0 ? 1 : -1; ctx.fillRect(s * 54 - 8, -124, 16, 10); ctx.fillRect(s * 54 - 8, 114, 16, 10); }
    ctx.restore();
  }
  return { draw };
})();
