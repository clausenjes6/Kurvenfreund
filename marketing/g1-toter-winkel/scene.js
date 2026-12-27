// Video G1: "Hier sieht dich der Autofahrer NICHT." – toter Winkel, von oben, ohne Sprecher
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 27;
  const RED = '#FF3B30', YEL = '#FFC21A';
  const T0 = 2.6, A0 = 2.6, B0 = 10.0, C0 = 16.6, OUT = 22.6;
  const L1 = 400, L2 = 700;            // zwei Fahrspuren gleiche Richtung
  function bg(ctx, t, sp) {
    ctx.fillStyle = '#17301b'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2a2d31'; ctx.fillRect(250, 0, 600, H);
    ctx.fillStyle = '#d8d8d8'; ctx.fillRect(258, 0, 6, H); ctx.fillRect(836, 0, 6, H);
    const off = (t * sp) % 140; ctx.fillStyle = '#e8e8e8';
    for (let y = -140 + off; y < H; y += 140) ctx.fillRect(547, y, 6, 70);
  }
  function zones(ctx, cx, cy, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    // Spiegel-Sichtfeld (gruen) hinten
    ctx.fillStyle = 'rgba(200,255,30,0.16)'; ctx.beginPath(); ctx.moveTo(cx - 40, cy + 120); ctx.lineTo(cx - 170, cy + 700); ctx.lineTo(cx + 170, cy + 700); ctx.lineTo(cx + 40, cy + 120); ctx.fill();
    // toter Winkel links hinten (rot)
    const pulse = 0.28 + 0.12 * Math.sin(Date.now ? 0 : 0);
    ctx.fillStyle = 'rgba(255,59,48,0.35)'; ctx.beginPath(); ctx.moveTo(cx - 80, cy - 40); ctx.lineTo(cx - 330, cy + 20); ctx.lineTo(cx - 330, cy + 330); ctx.lineTo(cx - 170, cy + 300); ctx.lineTo(cx - 80, cy + 120); ctx.fill();
    ctx.restore();
  }
  function txt(ctx, s, x, y, size, color, alpha = 1) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = `800 ${size}px Inter`; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
  }
  function tipbox(ctx, lines, col, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,10,12,0.92)'; rr(ctx, 70, 1470, W - 140, 200, 24); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    lines.forEach((l, j) => txt(ctx, l, 115, 1535 + j * 68, 48, '#fff', a));
  }
  function render(ctx, t) {
    bg(ctx, t, 700);
    const cx = L2, cy = 820;
    // Auto rechts, Spurwechsel nach links in Phase B
    let carX = cx, carRot = 0, blink = 0;
    if (t > B0 + 1.2 && t < C0) { blink = -1; const k = easeInOut(seg(t, B0 + 2.2, B0 + 3.6)); carX = lerp(L2, L2 - 150, k); carRot = -0.25 * Math.sin(k * Math.PI); }
    // Motorrad-Position
    let bx = L1, by = 1450, col = LIME;
    if (t >= A0 && t < B0) { const k = easeInOut(seg(t, A0 + 1.0, A0 + 4.5)); by = lerp(1450, 1080, k); if (k > 0.6) col = RED; }
    if (t >= B0 && t < C0) { by = 1080; col = RED; if (t > B0 + 3.4) bx = lerp(L1, L1 - 90, easeOut(seg(t, B0 + 3.4, B0 + 3.8))); }
    if (t >= C0) { const k = easeInOut(seg(t, C0 + 0.6, C0 + 2.4)); by = lerp(1080, 1500, k); col = LIME; }
    zones(ctx, carX, cy, seg(t, A0 + 0.3, A0 + 0.8) * (1 - seg(t, OUT - 0.3, OUT)));
    CAR.draw(ctx, carX, cy, carRot, '#3d6fd8', { blink: blink && Math.floor(t * 3) % 2 ? blink : 0 });
    MOTO.drawBike(ctx, bx, by, 0, col, { scale: 0.62, light: 0.4 });
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      ctx.save(); ctx.globalAlpha = ia * 0.72; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'HIER SIEHT', W / 2, 620, 190, '#fff', { alpha: ia, scale: (1.2 - 0.2 * easeOut(seg(t, 0, 0.3))) });
      title(ctx, 'DICH KEINER.', W / 2, 820, 190, RED, { alpha: ia * seg(t, 0.15, 0.3), scale: back(seg(t, 0.15, 0.5)) });
      title(ctx, 'DER TOTE WINKEL', W / 2, 1050, 110, '#fff', { alpha: ia * seg(t, 0.8, 1.0) });
    }
    const a = seg(t, A0, A0 + 0.3) * (1 - seg(t, B0 - 0.2, B0));
    if (a > 0) {
      title(ctx, 'TOTER WINKEL', W / 2, 360, 140, RED, { alpha: a });
      tag(ctx, 'SPIEGEL SIEHT DICH', 700, 1400, LIME, a * seg(t, A0 + 0.8, A0 + 1.1) * (1 - seg(t, A0 + 3.2, A0 + 3.5)), 26);
      tag(ctx, 'UNSICHTBAR', 330, 960, RED, a * seg(t, A0 + 4.0, A0 + 4.3), 32);
      tipbox(ctx, ['Schräg hinter dem Auto bist du', 'weder im Spiegel noch im Blick.'], RED, seg(t, A0 + 4.8, A0 + 5.1) * a);
    }
    const b = seg(t, B0, B0 + 0.2) * (1 - seg(t, C0 - 0.2, C0));
    if (b > 0) {
      title(ctx, 'SPURWECHSEL', W / 2, 360, 140, YEL, { alpha: b });
      if (t > B0 + 3.3) MOTO.flash(ctx, (carX + bx) / 2, 1000, t - B0 - 3.3);
      title(ctx, 'KNAPP!', W / 2, 1250, 150, RED, { alpha: seg(t, B0 + 3.5, B0 + 3.7) * b, scale: back(seg(t, B0 + 3.5, B0 + 3.9)) });
    }
    const c = seg(t, C0, C0 + 0.2) * (1 - seg(t, OUT - 0.2, OUT));
    if (c > 0) {
      title(ctx, 'SO GEHT\'S', W / 2, 360, 140, LIME, { alpha: c });
      tipbox(ctx, ['Nie neben dem Auto hängen bleiben:', 'zügig vorbei – oder zurück.'], LIME, seg(t, C0 + 2.4, C0 + 2.7) * c);
    }
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      ctx.save(); ctx.globalAlpha = o * 0.78; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'WAR DAS SCHON', W / 2, 640, 150, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'MAL KNAPP?', W / 2, 820, 190, RED, { alpha: seg(t, OUT + 0.25, OUT + 0.5), scale: back(seg(t, OUT + 0.25, OUT + 0.6)) });
      title(ctx, 'ERZÄHL\'S IN DEN KOMMENTAREN', W / 2, 1060, 66, LIME, { alpha: seg(t, OUT + 0.9, OUT + 1.2) });
      mono(ctx, '▼', W / 2, 1170, 56, LIME, { alpha: seg(t, OUT + 1.2, OUT + 1.4) * (0.5 + 0.5 * Math.sin(t * 10)), align: 'center' });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
