// Video F4: "In der Gruppe: So fährst du richtig." – versetzt fahren, von oben, ohne Sprecher
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, title, mono, brand, tag } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 28;
  const RED = '#FF3B30', YEL = '#FFC21A', CY = '#5ac8ff';
  const T0 = 2.6, A0 = 2.6, B0 = 10.4, C0 = 18.0, OUT = 23.6;
  const RL = 260, RR = 820, MID = 540;           // Strasse, Mittellinie 540, eigene Spur 540..820
  const LX = 610, RX = 750;                       // versetzt: links / rechts in der Spur
  function bg(ctx, t, speed = 900) {
    ctx.fillStyle = '#17301b'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const y = (hash(i * 5.1) * H + t * speed) % H; ctx.fillStyle = `rgba(0,0,0,${0.15 + hash(i) * 0.2})`; ctx.beginPath(); ctx.arc(hash(i * 2.3) < 0.5 ? hash(i * 2.3) * 400 : 700 + hash(i * 2.3) * 380, y, 20 + hash(i * 9.7) * 40, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2a2d31'; ctx.fillRect(RL, 0, RR - RL, H);
    ctx.fillStyle = '#d8d8d8'; ctx.fillRect(RL + 10, 0, 6, H); ctx.fillRect(RR - 16, 0, 6, H);
    const off = (t * speed) % 140; ctx.fillStyle = '#e8e8e8';
    for (let y = -140 + off; y < H; y += 140) ctx.fillRect(MID - 3, y, 6, 70);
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
    bg(ctx, t, t > C0 ? 600 : 900);
    // Intro
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      [0, 1, 2, 3].forEach(i => MOTO.drawBike(ctx, i % 2 ? RX : LX, 1500 - i * 260, 0, '#cfd3da', { scale: 0.6, light: 0.3 }));
      ctx.save(); ctx.globalAlpha = ia * 0.72; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'GRUPPENAUSFAHRT?', W / 2, 640, 140, '#fff', { alpha: ia, scale: (1.2 - 0.2 * easeOut(seg(t, 0, 0.3))) });
      title(ctx, 'SO FÄHRST DU', W / 2, 840, 150, '#fff', { alpha: ia * seg(t, 0.2, 0.35) });
      title(ctx, 'RICHTIG.', W / 2, 1010, 190, LIME, { alpha: ia * seg(t, 0.4, 0.55), scale: back(seg(t, 0.4, 0.7)) });
    }
    // A: in einer Reihe -> Auffahrgefahr
    const a = seg(t, A0, A0 + 0.3) * (1 - seg(t, B0 - 0.3, B0));
    if (a > 0) {
      title(ctx, 'IN EINER REIHE', W / 2, 360, 130, RED, { alpha: a });
      const brake = seg(t, A0 + 2.2, A0 + 3.0), hit = t > A0 + 3.6;
      const ys = [800, 1030, 1260, 1490];
      let prev = 0;
      ys.forEach((y, i) => {
        let yy = i === 0 ? y : Math.max(prev + 125, y - brake * 200 * i);
        prev = yy;
        MOTO.drawBike(ctx, 680, yy, 0, i === 0 ? '#cfd3da' : RED, { scale: 0.6, light: 0.3 });
      });
      if (t > A0 + 2.2) tag(ctx, 'BREMST!', 860, 800, YEL, a * seg(t, A0 + 2.2, A0 + 2.4), 30);
      if (hit) MOTO.flash(ctx, 680, 920, t - A0 - 3.6);
      if (t > A0 + 0.8 && t < A0 + 2.2) tag(ctx, 'KEIN PLATZ ZUM AUSWEICHEN', MID + 10, 1150, RED, a * seg(t, A0 + 0.8, A0 + 1.0), 26);
      tipbox(ctx, ['Alle in einer Spur, dicht dran:', 'einer bremst – alle krachen rein.'], RED, seg(t, A0 + 4.2, A0 + 4.5) * a);
    }
    // B: versetzt
    const b = seg(t, B0, B0 + 0.3) * (1 - seg(t, C0 - 0.3, C0));
    if (b > 0) {
      title(ctx, 'VERSETZT FAHREN', W / 2, 360, 130, LIME, { alpha: b });
      const P = [[LX, 720], [RX, 900], [LX, 1080], [RX, 1260], [LX, 1440]];
      P.forEach(([x, y], i) => MOTO.drawBike(ctx, x, y, 0, i === 2 ? LIME : '#cfd3da', { scale: 0.56, light: 0.3 }));
      const s1 = seg(t, B0 + 1.0, B0 + 1.3) * b, s2 = seg(t, B0 + 2.4, B0 + 2.7) * b;
      if (s1 > 0) { ctx.save(); ctx.globalAlpha = s1; ctx.strokeStyle = YEL; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(LX + 20, 1030); ctx.lineTo(RX - 20, 960); ctx.stroke(); ctx.restore();
        tag(ctx, 'SCHRÄG: 1 SEK', 900, 990, YEL, s1, 26); }
      if (s2 > 0) { ctx.save(); ctx.globalAlpha = s2; ctx.fillStyle = CY; ctx.fillRect(LX - 80, 790, 10, 230); ctx.restore();
        tag(ctx, 'GERADE: 2 SEK', 400, 900, CY, s2, 26); }
      tipbox(ctx, ['Links, rechts, links: jeder hat', 'eigenen Bremsweg und Ausweichraum.'], LIME, seg(t, B0 + 3.8, B0 + 4.1) * b);
    }
    // C: in der Kurve aufloesen
    const c = seg(t, C0, C0 + 0.3) * (1 - seg(t, OUT - 0.3, OUT));
    if (c > 0) {
      title(ctx, 'UND IN DER KURVE?', W / 2, 360, 120, YEL, { alpha: c });
      const k = easeInOut(seg(t, C0 + 0.6, C0 + 2.0));
      [0, 1, 2, 3].forEach(i => { const x = lerp(i % 2 ? RX : LX, 690, k); MOTO.drawBike(ctx, x, 760 + i * 230 + k * i * 40, 0, LIME, { scale: 0.56, light: 0.3 }); });
      tipbox(ctx, ['Versatz auflösen, Abstand lassen –', 'jeder fährt seine eigene Linie.'], YEL, seg(t, C0 + 2.2, C0 + 2.5) * c);
    }
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      ctx.save(); ctx.globalAlpha = o * 0.78; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      title(ctx, 'SCHICK\'S', W / 2, 640, 200, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'DEINER', W / 2, 840, 200, '#fff', { alpha: seg(t, OUT + 0.2, OUT + 0.45) });
      title(ctx, 'GRUPPE.', W / 2, 1040, 220, LIME, { alpha: seg(t, OUT + 0.45, OUT + 0.7), scale: back(seg(t, OUT + 0.45, OUT + 0.8)) });
      title(ctx, 'BEVOR IHR WIEDER LOSFAHRT', W / 2, 1250, 64, '#fff', { alpha: seg(t, OUT + 1.1, OUT + 1.4) });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
