// Video G2: "Er biegt ab. Du bist schon da." – Linksabbieger, Kreuzung von oben, ohne Sprecher
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 27;
  const RED = '#FF3B30', YEL = '#FFC21A';
  const T0 = 2.6, A0 = 2.6, B0 = 10.6, OUT = 22.4;
  const IY = 900;                       // Kreuzungsmitte y, Strasse vertikal x 300..780, quer y 660..1140
  function bg(ctx) {
    ctx.fillStyle = '#17301b'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2a2d31'; ctx.fillRect(300, 0, 480, H); ctx.fillRect(0, IY - 240, W, 480);
    ctx.fillStyle = '#e8e8e8';
    for (let y = 0; y < H; y += 140) if (y < IY - 260 || y > IY + 240) ctx.fillRect(537, y, 6, 70);
    for (let x = 0; x < W; x += 140) if (x < 280 || x > 780) ctx.fillRect(x, IY - 3, 70, 6);
    // Haltelinien
    ctx.fillRect(300, IY + 250, 240, 10); ctx.fillRect(540, IY - 260, 240, 10);
  }
  function txt(ctx, s, x, y, size, color, alpha = 1) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = `800 ${size}px Inter`; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
  }
  function tipbox(ctx, lines, col, a, y = 1470) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 70, y, W - 140, 64 + lines.length * 68, 24); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    lines.forEach((l, j) => txt(ctx, l, 115, y + 66 + j * 68, 46, '#fff', a));
  }
  // Abbiegebogen Auto: von oben kommend (faehrt nach unten, Spur x=660), biegt links ab (aus Fahrersicht) = nach rechts im Bild? 
  // Auto kommt entgegen (faehrt nach unten), Linksabbiegen aus seiner Sicht = Richtung Bild-rechts.
  function carPos(k) {
    const sx = 660, sy = IY - 330, ex = 1150, ey = IY + 120;
    if (k <= 0) return [sx, sy, Math.PI];
    const u = 1 - k, cxp = 660, cyp = IY + 120;
    const x = u * u * sx + 2 * u * k * cxp + k * k * ex, y = u * u * sy + 2 * u * k * cyp + k * k * ey;
    const dx = 2 * u * (cxp - sx) + 2 * k * (ex - cxp), dy = 2 * u * (cyp - sy) + 2 * k * (ey - cyp);
    return [x, y, Math.atan2(dy, dx) + Math.PI / 2];
  }
  function render(ctx, t) {
    bg(ctx);
    let ck = 0, bx = 420, by = 1750, col = LIME;
    if (t >= A0 && t < B0) {
      by = lerp(1750, IY + 160, easeOut(seg(t, A0 + 0.5, A0 + 3.6)));
      ck = easeInOut(seg(t, A0 + 2.2, A0 + 4.6)) * 0.42;
      col = t > A0 + 2.6 ? RED : LIME;
    }
    if (t >= B0) {
      by = lerp(1750, IY + 300, easeOut(seg(t, B0 + 0.5, B0 + 3.0)));
      ck = easeInOut(seg(t, B0 + 2.6, B0 + 5.4));
    }
    const [cx, cy, cr] = carPos(ck);
    CAR.draw(ctx, cx, cy, cr, '#d0d4da', { blink: (t > A0 && Math.floor(t * 3) % 2) ? 1 : 0 });
    MOTO.drawBike(ctx, bx, by, 0, col, { scale: 0.62, light: 0.5 });
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      ctx.save(); ctx.globalAlpha = ia * 0.72; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'ER BIEGT AB.', W / 2, 640, 190, '#fff', { alpha: ia, scale: (1.2 - 0.2 * easeOut(seg(t, 0, 0.3))) });
      title(ctx, 'DU BIST', W / 2, 840, 170, '#fff', { alpha: ia * seg(t, 0.2, 0.35) });
      title(ctx, 'SCHON DA.', W / 2, 1020, 190, RED, { alpha: ia * seg(t, 0.4, 0.55), scale: back(seg(t, 0.4, 0.7)) });
    }
    const a = seg(t, A0, A0 + 0.3) * (1 - seg(t, B0 - 0.2, B0));
    if (a > 0) {
      title(ctx, 'DER KLASSIKER', W / 2, 360, 140, RED, { alpha: a });
      tag(ctx, 'SIEHT DICH NICHT', cx, cy - 170, RED, a * seg(t, A0 + 2.0, A0 + 2.3), 28);
      if (t > A0 + 4.0) MOTO.flash(ctx, (cx + bx) / 2, (cy + by) / 2, t - A0 - 4.0);
      title(ctx, 'ZU SPÄT.', W / 2, 1290, 150, RED, { alpha: seg(t, A0 + 4.2, A0 + 4.4) * a, scale: back(seg(t, A0 + 4.2, A0 + 4.6)) });
      tipbox(ctx, ['Einer der häufigsten Motorradunfälle:', 'du wirst übersehen – oder unterschätzt.'], RED, seg(t, A0 + 5.0, A0 + 5.3) * a);
    }
    const b = seg(t, B0, B0 + 0.2) * (1 - seg(t, OUT - 0.2, OUT));
    if (b > 0) {
      title(ctx, 'SO SCHÜTZT DU DICH', W / 2, 360, 120, LIME, { alpha: b });
      const items = ['Tempo raus vor Kreuzungen', 'Finger an der Bremse', 'Blickkontakt heißt nichts', 'Rechne mit dem Fehler'];
      items.forEach((s, i) => {
        const ia2 = seg(t, B0 + 1.0 + i * 0.9, B0 + 1.3 + i * 0.9) * b;
        if (ia2 <= 0) return;
        ctx.save(); ctx.globalAlpha = ia2; ctx.fillStyle = 'rgba(8,10,12,0.9)'; rr(ctx, 70, 1300 + i * 100, W - 140, 84, 18); ctx.fill(); ctx.restore();
        title(ctx, '✓', 120, 1342 + i * 100, 50, LIME, { alpha: ia2, stroke: false });
        txt(ctx, s, 170, 1342 + i * 100, 44, '#fff', ia2);
      });
      if (t > B0 + 3.0) tag(ctx, 'BREMSBEREIT', bx, by - 120, LIME, b * seg(t, B0 + 3.0, B0 + 3.3), 26);
    }
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      ctx.save(); ctx.globalAlpha = o * 0.78; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'SCHICK DAS', W / 2, 640, 180, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'JEDEM BIKER,', W / 2, 840, 170, '#fff', { alpha: seg(t, OUT + 0.2, OUT + 0.45) });
      title(ctx, 'DEN DU KENNST.', W / 2, 1030, 150, LIME, { alpha: seg(t, OUT + 0.45, OUT + 0.7), scale: back(seg(t, OUT + 0.45, OUT + 0.8)) });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
