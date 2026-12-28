// Viral V2: "WER IST SCHULD? #2" Vorfahrt vs. zu schnell – 14 s, Action ab Frame 0, Streitfrage, Loop zurueck zum Anfang
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 14;
  const RED = '#FF3B30', YEL = '#FFC21A', BLUE = '#3d6fd8';
  const FZ = 4.25, RW0 = 12.9, RW1 = 14.0;   // Freeze, Rueckspulen
  // Szenenzeit: laeuft bis FZ, steht, spult am Ende zurueck auf 0 (Loop)
  function st(t) { if (t < FZ) return t; if (t < RW0) return FZ; return FZ * (1 - easeInOut(seg(t, RW0, RW1 - 0.05))); }
  function bg(ctx) {
    ctx.fillStyle = '#17301b'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2a2d31'; ctx.fillRect(300, 0, 480, H);
    ctx.fillRect(780, 560, 300, 200);                       // Seitenstrasse rechts
    ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { ctx.fillRect(800 + i * 18, 760, 10, 10); }
    ctx.fillStyle = '#d8d8d8'; ctx.fillRect(306, 0, 6, 560); ctx.fillRect(306, 560, 6, H); ctx.fillRect(768, 0, 6, 560); ctx.fillRect(768, 760, 6, H);
    ctx.fillStyle = '#e8e8e8'; for (let y = 0; y < H; y += 140) ctx.fillRect(537, y, 6, 70);
  }
  function carPath(s) {                                     // fuehrendes Auto: bremst, biegt links ab
    const k = seg(s, 2.4, 6.4);
    const P0 = [1000, 660], P1 = [560, 660], P2 = [430, 300];
    const u = 1 - k;
    const x = u * u * P0[0] + 2 * u * k * P1[0] + k * k * P2[0], y = u * u * P0[1] + 2 * u * k * P1[1] + k * k * P2[1];
    const dx = 2 * u * (P1[0] - P0[0]) + 2 * k * (P2[0] - P1[0]), dy = 2 * u * (P1[1] - P0[1]) + 2 * k * (P2[1] - P1[1]);
    return [x, y - (1 - seg(s, 0, 2.7)) * 0 , Math.atan2(dx, -dy)];
  }
  function render(ctx, t) {
    const s = st(t);
    bg(ctx);
    // Kolonne rechts (rollt langsam)
    
    const [cx, cy, cr] = carPath(s);
    CAR.draw(ctx, cx, cy, cr, BLUE, { blink: Math.floor(s * 3) % 2 ? -1 : 0 });
    // Motorrad ueberholt auf der Gegenspur
    const by = 1900 - 270 * s;
    MOTO.drawBike(ctx, 660, by, 0, LIME, { scale: 0.62, light: 0.6 });
    // Freeze-Look
    const fz = t >= FZ && t < RW0 ? 1 : 0;
    if (fz) {
      MOTO.flash(ctx, 660, 720, t - FZ);
      ctx.save(); ctx.globalAlpha = 0.45 * clamp((t - FZ) * 4); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 10);
      ctx.beginPath(); ctx.arc(660, 740, 120 + 6 * Math.sin(t * 8), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (t >= RW0) {   // Rueckspul-Optik
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff';
      for (let i = 0; i < 6; i++) ctx.fillRect(0, hash(Math.floor(t * 30) + i) * H, W, 3 + hash(i * 9) * 6);
      ctx.restore();
      mono(ctx, '◀◀', W / 2, 960, 120, '#fff', { alpha: 0.8, align: 'center' });
    }
    // Ueberschrift ab Frame 0
    const pulse = 1 + 0.035 * Math.sin(t * 7);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 150, W, 250); ctx.restore();
    title(ctx, 'WER IST SCHULD? #2', W / 2, 275, 112, '#fff', { scale: (t < 0.25 ? 1.08 - 0.32 * t : 1) * (fz ? pulse : 1) });
    // kleine Hinweise waehrend der Fahrt
    if (t < FZ) {
      tag(ctx, 'HAT VORFAHRT ACHTEN', 900, 520, YEL, seg(t, 0.4, 0.7), 26);
      tag(ctx, '78 KM/H · ERLAUBT 50', 660, by + 150, RED, seg(t, 0.8, 1.1) * (1 - seg(t, 3.4, 3.7)), 28);
    }
    // Abstimmung
    if (fz) {
      const a = seg(t, FZ + 0.5, FZ + 0.8), b = seg(t, FZ + 0.8, FZ + 1.1);
      const box = (x, col, label, sub, k) => {
        if (k <= 0) return;
        const sc = back(k) * (1 + 0.03 * Math.sin(t * 6 + x));
        ctx.save(); ctx.globalAlpha = k; ctx.translate(x, 1330); ctx.scale(sc, sc);
        ctx.fillStyle = 'rgba(8,10,12,0.94)'; rr(ctx, -195, -140, 390, 280, 30); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
        title(ctx, label, x, 1300, 110, col, { alpha: k, scale: sc });
        title(ctx, sub, x, 1410, 44, '#fff', { alpha: k, scale: sc });
      };
      box(275, LIME, 'BIKER', 'ZU SCHNELL', a);
      title(ctx, 'ODER', W / 2, 1330, 40, '#fff', { alpha: b });
      box(805, BLUE === '#3d6fd8' ? '#6fa0ff' : BLUE, 'AUTO', 'NIMMT VORFAHRT', b);
      const c = seg(t, FZ + 1.6, FZ + 1.9);
      title(ctx, 'SCHREIB ES IN DIE KOMMENTARE', W / 2, 1530, 56, YEL, { alpha: c, scale: 1 + 0.03 * Math.sin(t * 8) });
      const d = seg(t, FZ + 3.2, FZ + 3.5);
      ctx.save(); ctx.globalAlpha = d; ctx.fillStyle = RED; rr(ctx, 170, 1590, W - 340, 74, 37); ctx.fill(); ctx.restore();
      title(ctx, 'AUFLÖSUNG? ABONNIEREN!', W / 2, 1629, 46, '#fff', { alpha: d, stroke: false });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
