  const HELM = (p, s) => ({ x: p.x + Math.cos(p.a) * 0 , y: p.y }); // Helm sitzt im Drehpunkt des Motorrads

  S.hook = (ctx, t) => {
    curveRoad(ctx);
    const l0 = L[0], l1 = L[1];
    const s = 620 + 150 * t;
    const p = laneP(s), q = laneP(s + 520);
    gaze(ctx, p.x, p.y, q.x, q.y, LIME, seg(t, wordT(0, 'hinschaust'), wordT(0, 'hinschaust') + 0.3), t);
    bikeTop(ctx, p.x, p.y, p.rot, 1.7, 0);
    eye(ctx, q.x, q.y - 80, 0.6, LIME, seg(t, wordT(0, 'hinschaust'), wordT(0, 'hinschaust') + 0.3) * (1 - seg(t, l1.start, l1.start + 0.3)));
    const o = seg(t, l1.start, l1.start + 0.3);
    if (o > 0) {
      ctx.fillStyle = `rgba(8,9,10,${0.62 * o})`; ctx.fillRect(0, 0, W, H);
      title(ctx, 'KEIN', W / 2, 880, 170, '#fff', { alpha: o, scale: back(o) });
      title(ctx, 'SPRUCH.', W / 2, 1050, 170, LIME, { alpha: seg(t, wordT(1, 'ist'), wordT(1, 'ist') + 0.25), glow: 24 });
      label(ctx, 'HÄUFIGE UNFALLURSACHE IN KURVEN', seg(t, wordT(1, 'kurvenunfälle'), wordT(1, 'kurvenunfälle') + 0.3), RED, 1250);
    }
  };

  const TREE = { x: 350, y: 440, r: 64 };
  S.fix = (ctx, t) => {
    curveRoad(ctx);
    const l2 = L[2], l3 = L[3], T0 = l2.start;
    const tB = wordT(2, 'baum'), tS = wordT(3, 'starrst'), tZ = l3.end;
    tree(ctx, TREE.x, TREE.y, TREE.r, seg(t, tB, tB + 0.3));
    const sOf = tt => 640 + 95 * (tt - T0);
    let p;
    if (t < tS) p = laneP(sOf(t));
    else {
      const p0 = laneP(sOf(tS));
      const dx = TREE.x - p0.x, dy = TREE.y - p0.y, d = Math.hypot(dx, dy);
      const stop = { x: TREE.x - dx / d * 150, y: TREE.y - dy / d * 150 };
      const k = easeInOut(seg(t, tS, tZ));
      const dirA = Math.atan2(dy, dx);
      const rotTo = dirA + Math.PI / 2;
      let dr = rotTo - p0.rot; while (dr > Math.PI) dr -= 2 * Math.PI; while (dr < -Math.PI) dr += 2 * Math.PI;
      p = { x: lerp(p0.x, stop.x, k), y: lerp(p0.y, stop.y, k), rot: p0.rot + dr * easeOut(seg(t, tS, tS + 1.0)), a: p0.a };
    }
    const ga = seg(t, tB, tB + 0.3);
    if (ga <= 0) { const q = laneP(sOf(t) + 480); gaze(ctx, p.x, p.y, q.x, q.y, LIME, 0.6, t); }
    gaze(ctx, p.x, p.y, TREE.x, TREE.y, RED, ga, t);
    bikeTop(ctx, p.x, p.y, p.rot, 1.6, 0, { color: t > tS ? RED : LIME });
    title(ctx, 'BAUM', 175, TREE.y + 190, 74, RED, { alpha: ga, glow: 16 });
    redPulse(ctx, seg(t, tS, tS + 0.3), t);
    flashAt(ctx, p.x, p.y, t - tZ + 0.15, 200);
    label(ctx, t < tS ? 'DER BLICK BLEIBT HÄNGEN' : 'DAS MOTORRAD FOLGT', seg(t, tB + 0.3, tB + 0.6), t < tS ? '#fff' : RED, 1600);
  };

  S.term = (ctx, t) => {
    bg(ctx);
    const l = L[4], a = seg(t, l.start, l.start + 0.3), tZ = wordT(4, 'zielfixierung');
    // Zielscheibe
    for (let k = 3; k >= 1; k--) {
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = k === 1 ? RED : '#3a3d42'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(W / 2, 830, 70 * k * back(a), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    eye(ctx, W / 2, 830, 1.1, '#fff', a);
    const b = seg(t, tZ, tZ + 0.3);
    title(ctx, 'ZIEL-', W / 2, 1140, 150, '#fff', { alpha: b, scale: back(b) });
    title(ctx, 'FIXIERUNG', W / 2, 1290, 150, RED, { alpha: b, scale: back(b), glow: 24 });
  };

  S.chain = (ctx, t) => {
    bg(ctx);
    const l5 = L[5], l6 = L[6];
    const items = [
      ['AUGEN', wordT(5, 'augen')], ['KOPF', wordT(6, 'kopf')], ['SCHULTERN', wordT(6, 'schultern')],
      ['HÄNDE', wordT(6, 'hände')], ['MOTORRAD', wordT(6, 'blick')],
    ];
    items.forEach(([n, ti], i) => {
      const y = 640 + i * 210, on = seg(t, ti, ti + 0.25), a = Math.max(0.25, on) * seg(t, l5.start, l5.start + 0.4);
      const col = i === 4 ? LIME : '#fff';
      ctx.save(); ctx.globalAlpha = a;
      rr(ctx, W / 2 - 290, y - 70, 580, 140, 26); ctx.fillStyle = on > 0 ? 'rgba(200,255,30,0.10)' : 'rgba(255,255,255,0.04)'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = on > 0 ? LIME : '#3a3d42'; if (on > 0) { ctx.shadowColor = LIME; ctx.shadowBlur = 18; } ctx.stroke();
      ctx.restore();
      if (i === 0) eye(ctx, W / 2 - 200, y, 0.6, on > 0 ? LIME : '#888', a);
      title(ctx, n, W / 2 + (i === 0 ? 40 : 0), y, 80, on > 0 ? col : '#777', { alpha: a, stroke: false, scale: 1 + 0.08 * (1 - clamp((t - ti) / 0.3)) * on });
      if (i < 4) arrow(ctx, W / 2, y + 74, W / 2, y + 136, LIME, 8, seg(t, items[i + 1][1] - 0.2, items[i + 1][1]) * a);
    });
    label(ctx, 'ALLES FOLGT DEM BLICK', seg(t, wordT(6, 'alles'), wordT(6, 'alles') + 0.3), LIME, 1600);
  };

  S.rule = (ctx, t) => {
    bg(ctx);
    const l7 = L[7], l8 = L[8];
    const panel = (y0, good, a) => {
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a;
      rr(ctx, 70, y0, W - 140, 520, 30); ctx.fillStyle = '#16191c'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = good ? LIME : RED; ctx.stroke();
      ctx.beginPath(); rr(ctx, 70, y0, W - 140, 520, 30); ctx.clip();
      ctx.fillStyle = '#2a2c30'; ctx.fillRect(330, y0, 420, 520);
      ctx.fillStyle = 'rgba(235,235,235,0.55)'; for (let y = y0 + 10; y < y0 + 520; y += 80) ctx.fillRect(537, y, 6, 44);
      // Hindernis rechts oben, Luecke links
      ctx.fillStyle = '#6b5d4a'; ctx.beginPath(); ctx.ellipse(640, y0 + 150, 80, 48, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const bx = 560, by = y0 + 400;
      const tx = good ? 430 : 640, ty = y0 + 150;
      gaze(ctx, bx, by - 20, tx, ty, good ? LIME : RED, a, t);
      ctx.save(); ctx.beginPath(); rr(ctx, 70, y0, W - 140, 520, 30); ctx.clip();
      bikeTop(ctx, bx, by, good ? -0.25 : 0.12, 1.2, 0, { color: good ? LIME : RED });
      ctx.restore();
      if (good) check(ctx, 200, y0 + 260, 70, a); else cross(ctx, 200, y0 + 260, 60, a);
      title(ctx, good ? 'HINWILLST' : 'VERMEIDEN', 870, y0 + 470, 54, good ? LIME : RED, { alpha: a, stroke: false });
    };
    panel(520, false, seg(t, l7.start, l7.start + 0.3));
    panel(1100, true, seg(t, l8.start, l8.start + 0.3));
  };

  S.far = (ctx, t) => {
    curveRoad(ctx);
    const l9 = L[9], l10 = L[10], T0 = l9.start;
    const s = 900 + 40 * (t - T0);
    const p = laneP(s), q = laneP(1800);
    const tK = wordT(9, 'kurvenausgang'), tD = wordT(9, 'kopf');
    gaze(ctx, p.x, p.y, q.x, q.y, LIME, seg(t, tD, tD + 0.4), t);
    title(ctx, 'KURVENAUSGANG', q.x - 120, q.y - 110, 62, LIME, { alpha: seg(t, tK, tK + 0.3), glow: 14 });
    const n = laneP(s + 190), ra = seg(t, l10.start, l10.start + 0.3);
    gaze(ctx, p.x, p.y, n.x, n.y, RED, ra, t);
    cross(ctx, n.x, n.y, 44, ra);
    bikeTop(ctx, p.x, p.y, p.rot, 1.7, 0);
    label(ctx, t < l10.start ? 'KOPF DREHEN · WEIT SCHAUEN' : 'NICHT VORS VORDERRAD', seg(t, T0 + 0.3, T0 + 0.6), t < l10.start ? LIME : RED, 1600);
  };

  S.lines = (ctx, t) => {
    bg(ctx);
    const l11 = L[11], l12 = L[12], T0 = l11.start;
    const draw = (cx, good, a) => {
      if (a <= 0) return;
      const pts = []; for (let y = 1500; y > 560; y -= 20) pts.push({ x: cx + 110 * Math.sin((y - 560) / 300), y });
      ctx.save(); ctx.globalAlpha = a; roadAlong(ctx, pts, 120); ctx.restore();
      const k = easeInOut(seg(t, T0 + 0.3, T0 + 3.0));
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = good ? LIME : RED; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.shadowColor = good ? LIME : RED; ctx.shadowBlur = 14;
      ctx.beginPath();
      let last = null;
      for (let y = 1500; y > 1500 - 940 * k; y -= 8) {
        const base = cx + 110 * Math.sin((y - 560) / 300);
        const wob = good ? 0 : 45 * Math.sin(y / 38) * Math.sin(y / 170);
        const x = base + wob;
        y === 1500 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); last = { x, y };
      }
      ctx.stroke(); ctx.restore();
      if (last) bikeTop(ctx, last.x, last.y, 0, 0.9, 0, { color: good ? LIME : RED, light: 0 });
      mono(ctx, good ? 'WEITER BLICK' : 'KURZER BLICK', cx, 1590, 28, good ? LIME : RED, { align: 'center', alpha: a, spacing: 3 });
    };
    draw(290, false, seg(t, T0, T0 + 0.3));
    draw(790, true, seg(t, T0 + 0.2, T0 + 0.5));
    const b = seg(t, l12.start, l12.start + 0.3);
    if (b > 0) {
      ctx.fillStyle = `rgba(8,9,10,${0.55 * b})`; ctx.fillRect(0, 0, W, H);
      title(ctx, 'IMMER', W / 2, 920, 170, '#fff', { alpha: b, scale: back(b) });
      title(ctx, 'WIEDER.', W / 2, 1090, 170, LIME, { alpha: seg(t, wordT(12, 'immer'), wordT(12, 'immer') + 0.3), glow: 24 });
      label(ctx, 'SO TRAINIEREN PROFIS', b, '#fff', 1300);
    }
  };

  S.gap = (ctx, t) => {
    ctx.fillStyle = '#0B140F'; ctx.fillRect(0, 0, W, H);
    const pts = []; for (let y = 2100; y > -100; y -= 20) pts.push({ x: W / 2, y });
    roadAlong(ctx, pts, 190);
    const l = L[13], T0 = l.start, tL = wordT(13, 'lücke'), tH = wordT(13, 'hindernis');
    // Auto steht quer in der rechten Haelfte
    car(ctx, W / 2 + 120, 760, Math.PI / 2 - 0.2, '#8f96a0');
    const gx = W / 2 - 120, gy = 760;
    const y = 1750 - 300 * (t - T0);
    const off = -200 * easeInOut(clamp((1750 - y) / 600));
    const yA = y + 10, offA = -200 * easeInOut(clamp((1750 - yA) / 600));
    const x = W / 2 + 70 + off;
    gaze(ctx, x, y, gx, gy, LIME, seg(t, tL, tL + 0.3) * (y > gy + 120 ? 1 : 0), t);
    const ra = seg(t, tH, tH + 0.3) * (y > gy + 120 ? 1 : 0);
    gaze(ctx, x, y, W / 2 + 120, 760, RED, ra * 0.8, t);
    cross(ctx, W / 2 + 120, 600, 40, ra);
    title(ctx, 'LÜCKE', gx - 60, gy - 300, 70, LIME, { alpha: seg(t, tL, tL + 0.3), glow: 14 });
    bikeTop(ctx, x, y, Math.atan2(off - offA, 10), 1.6, 0);
    label(ctx, 'BLICK AUF DIE LÜCKE', seg(t, T0 + 0.3, T0 + 0.6), LIME, 1600);
  };

  S.practice = (ctx, t) => {
    ctx.fillStyle = '#0B140F'; ctx.fillRect(0, 0, W, H);
    const l = L[14];
    const k = (t - l.start);
    const fx = y => W / 2 + 140 * Math.sin((y + k * 200) / 380);
    const pts = []; for (let y = 2100; y > -100; y -= 20) pts.push({ x: fx(y), y });
    roadAlong(ctx, pts, 160);
    const yb = 1300, xb = fx(yb), xb2 = fx(yb - 10);
    const yq = 620, xq = fx(yq);
    gaze(ctx, xb, yb, xq, yq, LIME, seg(t, l.start + 0.2, l.start + 0.5), t);
    bikeTop(ctx, xb, yb, Math.atan2(xb2 - xb, 10), 1.7, 0);
    label(ctx, 'KURVE FÜR KURVE', seg(t, wordT(14, 'kurve'), wordT(14, 'kurve') + 0.3), LIME, 1600);
  };

