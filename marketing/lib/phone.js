// Handy-Rahmen mit Screenshot (780x1688) – geteilt von den App-Videos
const PHONE = (() => {
  const SW = 780, SH = 1688;
  // drawScreen(ctx) zeichnet in Screenshot-Koordinaten 0..780 x 0..1688
  function draw(ctx, x, y, scale, rot, drawScreen) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(scale, scale);
    const bw = SW + 46, bh = SH + 46;
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 100; ctx.shadowOffsetY = 40;
    ctx.fillStyle = '#050505'; KF.rr(ctx, -bw / 2, -bh / 2, bw, bh, 105); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#3a3a3c'; ctx.lineWidth = 7; KF.rr(ctx, -bw / 2, -bh / 2, bw, bh, 105); ctx.stroke();
    ctx.save(); KF.rr(ctx, -SW / 2, -SH / 2, SW, SH, 82); ctx.clip();
    ctx.translate(-SW / 2, -SH / 2); ctx.fillStyle = '#121212'; ctx.fillRect(0, 0, SW, SH);
    drawScreen(ctx); ctx.restore();
    ctx.fillStyle = '#000'; KF.rr(ctx, -95, -SH / 2 + 24, 190, 52, 26); ctx.fill();
    ctx.restore();
  }
  // Bild mit Zoom um (zx,zy)
  function shot(ctx, img, k = 1, zx = 390, zy = 844, dx = 0) {
    if (!img) return;
    ctx.save(); ctx.translate(dx, 0); ctx.translate(zx, zy); ctx.scale(k, k); ctx.translate(-zx, -zy);
    ctx.drawImage(img, 0, 0, SW, SH); ctx.restore();
  }
  function ring(ctx, x, y, w, h, alpha, color = KF.LIME) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = 10;
    KF.rr(ctx, x - w / 2, y - h / 2, w, h, 30); ctx.stroke(); ctx.restore();
  }
  // Abschluss-Karte: Icon, Name, Untertitel, LINK IN DER BIO
  function endCard(ctx, t, a0, W, sub, fine) {
    const { seg, back } = KF;
    const a = seg(t, a0, a0 + 0.4), s = back(a) * (1 + 0.02 * Math.sin(t * 3));
    const ic = IMG.icon;
    if (ic && a > 0) {
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 640); ctx.scale(s, s);
      ctx.shadowColor = 'rgba(255,90,31,0.6)'; ctx.shadowBlur = 90;
      KF.rr(ctx, -170, -170, 340, 340, 76); ctx.clip(); ctx.drawImage(ic, -170, -170, 340, 340); ctx.restore();
    }
    txt(ctx, 'KURVENFREUND', W / 2, 960, 150, '#fff', { alpha: seg(t, a0 + 0.3, a0 + 0.6) });
    txt(ctx, sub, W / 2, 1075, 52, '#bbb', { alpha: seg(t, a0 + 0.5, a0 + 0.8), font: 'Inter' });
    const c = seg(t, a0 + 0.9, a0 + 1.2), pu = 1 + 0.04 * Math.sin(t * 7);
    if (c > 0) {
      ctx.save(); ctx.globalAlpha = c; ctx.translate(W / 2, 1290); ctx.scale(back(c) * pu, back(c) * pu);
      ctx.fillStyle = '#FF5A1F'; KF.rr(ctx, -330, -85, 660, 170, 85); ctx.fill(); ctx.restore();
      txt(ctx, 'LINK IN DER BIO', W / 2, 1294, 96, '#fff', { alpha: c, scale: back(c) * pu });
    }
    if (fine) txt(ctx, fine, W / 2, 1480, 36, '#888', { alpha: seg(t, a0 + 1.6, a0 + 1.9), font: 'Inter' });
  }
  function txt(ctx, s, x, y, size, color, o = {}) {
    const { align = 'center', alpha = 1, scale = 1, font = 'Anton', rot = 0 } = o;
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
    ctx.font = font === 'Anton' ? `${size}px Anton` : `800 ${size}px Inter`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, 0, 0); ctx.restore();
  }
  // Text mit farbigem Balken dahinter
  function band(ctx, s, x, y, size, bg, color, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = `${size}px Anton`;
    const w = ctx.measureText(s).width + size * 0.45, e = KF.easeOut(a);
    ctx.fillStyle = bg; KF.rr(ctx, x - w / 2 * e, y - size * 0.62, w * e, size * 1.2, 14); ctx.fill(); ctx.restore();
    txt(ctx, s, x, y + 4, size, color, { alpha: a, scale: KF.lerp(0.85, 1, e) });
  }
  return { draw, shot, ring, endCard, txt, band, SW, SH };
})();
