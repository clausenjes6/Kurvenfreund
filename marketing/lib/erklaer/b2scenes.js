  // Reibungskreis: lat = Kurve (rechts), lon = Bremsen (oben), Einheit = Kreisradius
  function gripCircle(ctx, cx, cy, R, lat, lon, opts = {}) {
    const { showLat = 1, showLon = 1, a = 1, t = 0, labels = 1 } = opts;
    const mag = Math.hypot(lat, lon), over = mag > 1.001;
    ctx.save();
    ctx.globalAlpha = a;
    // Flaeche
    ctx.fillStyle = over ? 'rgba(255,59,59,0.10)' : 'rgba(200,255,30,0.07)';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = over ? RED : '#e6e8ea'; ctx.lineWidth = over ? 10 + 3 * Math.sin(t * 14) : 7;
    if (over) { ctx.shadowColor = RED; ctx.shadowBlur = 30; }
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    // Achsen
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - R - 40, cy); ctx.lineTo(cx + R + 40, cy); ctx.moveTo(cx, cy + R + 40); ctx.lineTo(cx, cy - R - 40); ctx.stroke();
    ctx.restore();
    if (labels) {
      mono(ctx, 'KURVE', cx + R + 20, cy + 50, 28, '#bbb', { align: 'center', alpha: a, spacing: 3 });
      mono(ctx, 'BREMSEN', cx, cy - R - 60, 28, '#bbb', { align: 'center', alpha: a, spacing: 3 });
    }
    const col = over ? RED : LIME;
    if (showLat > 0 && lat > 0.02) arrow(ctx, cx, cy, cx + lat * R, cy, '#9aa0a6', 10, a * showLat * (lon > 0.02 ? 0.7 : 1));
    if (showLon > 0 && lon > 0.02) arrow(ctx, cx, cy, cx, cy - lon * R, '#9aa0a6', 10, a * showLon * (lat > 0.02 ? 0.7 : 1));
    if (lat > 0.02 && lon > 0.02) {
      ctx.save(); ctx.globalAlpha = a * 0.5; ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
      ctx.beginPath(); ctx.moveTo(cx + lat * R, cy); ctx.lineTo(cx + lat * R, cy - lon * R); ctx.lineTo(cx, cy - lon * R); ctx.stroke(); ctx.restore();
    }
    if (mag > 0.02) arrow(ctx, cx, cy, cx + lat * R, cy - lon * R, col, 16, a);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
    title(ctx, Math.round(mag * 100) + ' %', cx, cy + R + 120, 110, col, { alpha: a, stroke: false, glow: 16 });
  }

  // Bremsanzeige (Balken)
  function brakeBar(ctx, x, y, v, a = 1, color = RED) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    rr(ctx, x, y, 360, 34, 17); ctx.fillStyle = '#2b2e33'; ctx.fill();
    if (v > 0.01) { rr(ctx, x, y, 360 * clamp(v), 34, 17); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 16; ctx.fill(); }
    ctx.restore();
    mono(ctx, 'BREMSE', x, y - 30, 24, '#aaa', { alpha: a, spacing: 3 });
  }

  // Splitt auf der Fahrbahn
  function gravel(ctx, x, y, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < 70; i++) {
      const r = 70 * Math.sqrt(hash(i * 1.3)), ang = hash(i * 2.7) * Math.PI * 2;
      ctx.fillStyle = i % 3 ? '#8d8476' : '#b3a998';
      ctx.beginPath(); ctx.arc(x + Math.cos(ang) * r * 1.4, y + Math.sin(ang) * r, 4 + hash(i) * 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  S.hook = (ctx, t) => {
    curveRoad(ctx);
    const tP = wordT(0, 'plötzlich'), tB = wordT(1, 'bremse'), tS = wordT(1, 'sekunde'), tL = wordT(1, 'liegst');
    const G = laneP(1380);
    gravel(ctx, G.x, G.y, seg(t, tP, tP + 0.4));
    title(ctx, 'SPLITT', G.x - 150, G.y - 120, 70, AMBER, { alpha: seg(t, tP + 0.3, tP + 0.6), glow: 14 });
    // Fahrt: langsam auf der Kurve, ab Rutschen tangential nach aussen
    const sOf = tt => 700 + 95 * Math.min(tt, tS);
    let x, y, rot, col = LIME;
    if (t < tS) { const p = laneP(sOf(t)); x = p.x; y = p.y; rot = p.rot; }
    else {
      const p = laneP(sOf(tS)), tau = t - tS, d = 260 * (1 - Math.exp(-tau * 1.8));
      const dir = p.a - 0.35;
      x = p.x + Math.cos(dir) * d; y = p.y + Math.sin(dir) * d; rot = p.rot - 1.6 * easeOut(seg(tau, 0, 0.9));
      col = RED;
      if (tau < 0.8) {
        ctx.save(); ctx.strokeStyle = 'rgba(20,20,20,0.9)'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
      }
    }
    bikeTop(ctx, x, y, rot, 1.7, 0, { color: col, light: t < tS ? 1 : 0 });
    flashAt(ctx, x, y, t - tL);
    // Schraeglage-Anzeige + Bremse
    mono(ctx, 'SCHRÄGLAGE 40°', 70, 1480, 30, '#ddd', { alpha: seg(t, 0.4, 0.8) * (1 - seg(t, tS, tS + 0.3)), spacing: 3 });
    brakeBar(ctx, 70, 1560, easeOut(seg(t, tB, tB + 0.25)), seg(t, tB - 0.2, tB) * (1 - seg(t, tL + 0.6, tL + 1)));
    redPulse(ctx, seg(t, tS, tS + 0.2), t);
    if (t > tL) title(ctx, 'STURZ', W / 2, 1000, 200, RED, { alpha: seg(t, tL, tL + 0.2), scale: back(seg(t, tL, tL + 0.3)), glow: 30 });
  };

  S.tire = (ctx, t) => {
    bg(ctx);
    ground(ctx, 1380);
    const l = L[2], tG = wordT(2, 'grip');
    bikeRear(ctx, W / 2, 1380, 1.55, 0.6, { patch: 0.5 + 0.5 * seg(t, tG, tG + 0.3) * (0.7 + 0.3 * Math.sin(t * 8)) });
    const a = seg(t, tG, tG + 0.3);
    arrow(ctx, W / 2 + 380, 1560, W / 2 + 60, 1400, LIME, 10, a);
    title(ctx, 'GRIP', W / 2 + 330, 1640, 90, LIME, { alpha: a, glow: 18 });
    label(ctx, 'NUR DIESE KLEINE FLÄCHE HÄLT DICH', seg(t, l.start + 0.4, l.start + 0.7), '#fff', 560);
  };

  S.circle = (ctx, t) => {
    bg(ctx);
    const l3 = L[3], l4 = L[4], l5 = L[5], l6 = L[6];
    const draw = easeOut(seg(t, wordT(3, 'kreis'), wordT(3, 'kreis') + 0.6));
    const lat = 0.85 * easeInOut(seg(t, wordT(4, 'ganzen') - 0.3, wordT(4, 'ganzen') + 0.6));
    const lon = 0.75 * easeInOut(seg(t, wordT(5, 'hart'), wordT(5, 'hart') + 0.8));
    ctx.save();
    ctx.translate(W / 2, 1050); ctx.scale(draw, draw); ctx.translate(-W / 2, -1050);
    gripCircle(ctx, W / 2, 1050, 330, lat, lon, { t, a: seg(t, l3.start, l3.start + 0.3) });
    ctx.restore();
    const lbl = t < l4.start ? 'DER REIBUNGSKREIS' : t < l5.start ? 'KURVE ALLEIN: 85 %' : t < l6.start ? 'KURVE + BREMSE' : 'ÜBER DEM LIMIT';
    label(ctx, lbl, seg(t, l3.start + 0.4, l3.start + 0.7), t >= l6.start ? RED : LIME, 1600);
    redPulse(ctx, seg(t, wordT(6, 'mehr'), wordT(6, 'mehr') + 0.2), t);
  };

  S.slide = (ctx, t) => {
    bg(ctx);
    const l = L[7], tR = wordT(7, 'rutscht'), tV = wordT(7, 'vorwarnung');
    const k = easeOut(seg(t, tR, tR + 1.2));
    // Strasse
    ctx.fillStyle = '#2a2c30'; ctx.fillRect(160, 0, 760, H);
    ctx.fillStyle = 'rgba(235,235,235,0.6)'; for (let y = -80; y < H; y += 86) ctx.fillRect(W / 2 - 3, y + (t * 300) % 86, 6, 46);
    const x = W / 2 + 40 - 260 * k, y = 1150 - 120 * k;
    // Rutschspur
    if (k > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(10,10,10,0.9)'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W / 2 + 40, 900); ctx.quadraticCurveTo(W / 2 + 20, 870, x - 60, y - 190); ctx.stroke(); ctx.restore();
    }
    bikeTop(ctx, x, y, -0.15 - 1.1 * k, 3.0, 0.5 * k, { color: k > 0.1 ? RED : LIME, hiFront: seg(t, tR, tR + 0.3) });
    const a = seg(t, tR, tR + 0.3);
    title(ctx, 'VORDERRAD', W / 2 + 230, 640, 90, RED, { alpha: a, glow: 18 });
    title(ctx, 'WEG.', W / 2 + 230, 750, 90, RED, { alpha: a, glow: 18 });
    label(ctx, 'OHNE VORWARNUNG', seg(t, tV, tV + 0.3), RED, 1600);
    redPulse(ctx, a * 0.8, t);
  };

  S.standup = (ctx, t) => {
    bg(ctx);
    ground(ctx, 1380);
    const l = L[8], tB = wordT(8, 'bremsen'), tS = wordT(8, 'stellt');
    const lean = 0.65 - 0.5 * easeInOut(seg(t, tS, tS + 1.1));
    bikeRear(ctx, W / 2, 1380, 1.45, lean, { patch: 0.7 });
    brakeBar(ctx, 70, 1560, easeOut(seg(t, tB, tB + 0.3)), seg(t, tB - 0.2, tB));
    arcArrow(ctx, W / 2, 1380, 760, -Math.PI / 2 + 0.62, -Math.PI / 2 + 0.12, RED, 14, seg(t, tS, tS + 0.3));
    title(ctx, 'RICHTET SICH AUF', W / 2, 560, 96, RED, { alpha: seg(t, tS + 0.2, tS + 0.5), glow: 16 });
    label(ctx, 'AUFSTELLMOMENT', seg(t, tS + 0.4, tS + 0.7), '#fff', 1600);
  };

  S.wide = (ctx, t) => {
    curveRoad(ctx);
    const l = L[9], T0 = l.start, tG = wordT(9, 'geradeaus'), tV = wordT(9, 'gegenverkehr');
    // Ideallinie (gruen) bleibt sichtbar
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = LIME; ctx.lineWidth = 6; ctx.setLineDash([2, 22]); ctx.lineCap = 'round';
    ctx.beginPath(); for (let s = 900; s < 1900; s += 20) { const p = laneP(s); s === 900 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y); } ctx.stroke(); ctx.restore();
    const s0 = 1180, sOf = tt => 900 + 180 * (tt - T0);
    let x, y, rot;
    const tOut = T0 + (s0 - 900) / 180;
    if (t < tOut) { const p = laneP(sOf(t)); x = p.x; y = p.y; rot = p.rot; }
    else {
      const p = laneP(s0), d = Math.min(150 * (t - tOut), 330), dir = p.a - 0.05;
      x = p.x + Math.cos(dir) * d; y = p.y + Math.sin(dir) * d; rot = p.rot - 0.05;
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.setLineDash([2, 22]); ctx.lineCap = 'round'; ctx.shadowColor = RED; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(dir) * 520, p.y + Math.sin(dir) * 520); ctx.stroke(); ctx.restore();
    }
    // Gegenverkehr kommt aus dem Kurvenausgang
    const cs = 2250 - 130 * Math.max(0, t - T0);
    const c = laneP(cs, -75);
    car(ctx, c.x, c.y, c.rot + Math.PI);
    title(ctx, 'GEGENVERKEHR', c.x - 20, c.y - 150, 66, RED, { alpha: seg(t, tV, tV + 0.3), glow: 16 });
    bikeTop(ctx, x, y, rot, 1.7, 0, { color: t > tOut ? RED : LIME });
    label(ctx, 'WILL GERADEAUS', seg(t, tG, tG + 0.3), RED, 1600);
    redPulse(ctx, seg(t, tV, tV + 0.2), t);
  };

  S.trail = (ctx, t) => {
    bg(ctx);
    const l10 = L[10], l11 = L[11], l12 = L[12];
    const tA = wordT(10, 'aufrichten'), tB = wordT(10, 'bremsen');
    let lat, lon;
    if (t < l11.start) {
      lat = 0.85 * (1 - easeInOut(seg(t, tA, tA + 0.7)));
      lon = 0.95 * easeInOut(seg(t, tB, tB + 0.7));
    } else {
      // sanft: entlang des Kreisrands von Kurve nach Bremsen, dann zurueck (Schleife)
      const u = easeInOut(seg(t, l11.start + 0.3, l11.end - 0.2));
      const back2 = t > l12.start ? easeInOut(seg(t, l12.start, l12.start + 0.9)) : 0;
      const ang = (Math.PI / 2) * (back2 > 0 ? 1 - back2 : u);
      const r = 0.92;
      lat = r * Math.cos(ang); lon = r * Math.sin(ang);
      if (t > l12.start) {
        const v = 0.5 + 0.5 * Math.sin((t - l12.start - 0.9) * 2.2 - Math.PI / 2);
        const a2 = (Math.PI / 2) * (t > l12.start + 0.9 ? v : 1 - back2);
        lat = r * Math.cos(a2); lon = r * Math.sin(a2);
      }
    }
    gripCircle(ctx, W / 2, 1080, 330, lat, lon, { t });
    // kleines Motorrad von hinten: Schraeglage folgt lat
    bikeRear(ctx, 190, 760, 0.42, 0.75 * lat, {});
    mono(ctx, Math.round(lat * 45) + '°', 190, 800, 30, '#ddd', { align: 'center', spacing: 2 });
    if (t < l11.start) {
      mono(ctx, '1  AUFRICHTEN', 640, 640, 32, LIME, { alpha: seg(t, tA, tA + 0.3), spacing: 3 });
      mono(ctx, '2  BREMSEN', 640, 700, 32, LIME, { alpha: seg(t, tB, tB + 0.3), spacing: 3 });
    }
    const lbl = t < l11.start ? 'DIE LÖSUNG' : t < l12.start ? 'IMMER IM KREIS BLEIBEN' : 'GERADER = MEHR BREMSE';
    label(ctx, lbl, seg(t, l10.start + 0.3, l10.start + 0.6), LIME, 1600);
  };

  S.abs = (ctx, t) => {
    bg(ctx);
    const l = L[13], tP = wordT(13, 'physik');
    const a = seg(t, l.start, l.start + 0.3), up = easeInOut(seg(t, tP - 0.2, tP + 0.4));
    const by = lerp(980, 620, up), bs = lerp(1, 0.6, up);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, by); ctx.scale(bs * back(a), bs * back(a));
    ctx.strokeStyle = AMBER; ctx.lineWidth = 18; ctx.shadowColor = AMBER; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.arc(0, 0, 200, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 250, -0.7, 0.7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 250, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
    ctx.restore();
    title(ctx, 'ABS', W / 2, by, 150 * bs, AMBER, { alpha: a, stroke: false, glow: 20 });
    const c = seg(t, tP, tP + 0.4);
    if (c > 0) {
      ctx.save(); ctx.globalAlpha = c; ctx.strokeStyle = RED; ctx.lineWidth = 10 + 3 * Math.sin(t * 10); ctx.shadowColor = RED; ctx.shadowBlur = 26;
      ctx.beginPath(); ctx.arc(W / 2, 1250, 240, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      title(ctx, '100 %', W / 2, 1250, 120, RED, { alpha: c, stroke: false, glow: 14 });
      label(ctx, 'DER KREIS BLEIBT GLEICH GROSS', c, '#fff', 1600);
    } else label(ctx, 'HILFT. ABER ...', seg(t, l.start + 0.4, l.start + 0.7), AMBER, 1600);
  };

  S.before = (ctx, t) => {
    curveRoad(ctx);
    const l = L[14], T0 = l.start, tB = wordT(14, 'bremst');
    const zone = (s0, s1, color, a) => {
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = 120; ctx.lineCap = 'butt';
      ctx.beginPath(); for (let s = s0; s <= s1; s += 10) { const p = laneP(s); s === s0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y); } ctx.stroke(); ctx.restore();
    };
    const za = seg(t, tB, tB + 0.3);
    zone(500, 1030, 'rgba(255,59,59,0.35)', za);
    zone(1070, 1745, 'rgba(200,255,30,0.28)', seg(t, wordT(14, 'kurve'), wordT(14, 'kurve') + 0.3));
    const pB = laneP(760), pK = laneP(1400);
    title(ctx, 'BREMSEN', pB.x + 230, pB.y, 80, RED, { alpha: za, glow: 16 });
    title(ctx, 'ROLLEN', pK.x + 40, pK.y + 210, 80, LIME, { alpha: seg(t, wordT(14, 'kurve'), wordT(14, 'kurve') + 0.3), glow: 16 });
    // Fahrt: schnell, bremst in der Zone, rollt durch die Kurve
    const u = t - T0;
    const s = 250 + 330 * u - 60 * Math.max(0, u - 1.4) * Math.max(0, u - 1.4);
    const p = laneP(Math.min(s, 1900));
    bikeTop(ctx, p.x, p.y, p.rot, 1.6, 0);
    label(ctx, 'VOR DER KURVE BREMSEN', seg(t, T0 + 0.3, T0 + 0.6), LIME, 1600);
  };

