// Video C2: "Was machst du?" – Quiz im Nacht-Look, 1080x1920
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, win, hash, rr, title, mono, brand } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 35.0;
  const AMBER = '#FFB020', RED = '#FF3B3B', NAVY = '#0A1020';
  const T0 = 4.4, STEP = 8.0;
  const PX = 70, PY = 300, PW = 940, PH = 660;
  const Q = [
    { q: ['NASSES LAUB', 'MITTEN IN DER KURVE.'], o: ['In der Kurve voll bremsen', 'Vorher Tempo raus, ruhig drüber', 'Gas geben und durch'], ok: 1,
      e: ['Vor dem Laub bremsen.', 'Darauf: keine harten Eingaben.'] },
    { q: ['AUTO WARTET RECHTS.', 'DER FAHRER SCHAUT DICH AN.'], o: ['Er hat dich gesehen. Weiter.', 'Hupen und beschleunigen', 'Gas weg, bremsbereit sein'], ok: 2,
      e: ['Blickkontakt heißt nicht,', 'dass er dich gesehen hat.'] },
    { q: ['DIE KURVE', 'WIRD PLÖTZLICH ENGER.'], o: ['Weit schauen, mehr Schräglage', 'Voll in die Bremse', 'Aufstellen und geradeaus'], ok: 0,
      e: ['Weit schauen, gegenlenken.', 'Das Motorrad kann meist mehr.'] },
  ];
  const OUT = T0 + STEP * Q.length + 0.1;

  function txt(ctx, s, x, y, size, color, opts = {}) {
    const { align = 'center', alpha = 1, font = 'Anton', scale = 1 } = opts;
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.font = font === 'Anton' ? `${size}px Anton` : `800 ${size}px Inter`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
    ctx.fillText(s, 0, 0); ctx.restore();
  }

  function bg(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#111a33'); g.addColorStop(1, '#05080f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.25 * hash(i) * (0.6 + 0.4 * Math.sin(t * 2 + i))})`;
      ctx.fillRect(hash(i * 3.1) * W, hash(i * 5.7) * 240, 2, 2);
    }
  }

  function road(ctx, pts, w = 220) {
    const path = () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    path(); ctx.strokeStyle = '#2A2620'; ctx.lineWidth = w + 40; ctx.stroke();
    path(); ctx.strokeStyle = 'rgba(235,235,235,0.85)'; ctx.lineWidth = w; ctx.stroke();
    path(); ctx.strokeStyle = '#272a30'; ctx.lineWidth = w - 16; ctx.stroke();
    path(); ctx.strokeStyle = 'rgba(235,235,235,0.55)'; ctx.lineWidth = 6; ctx.setLineDash([40, 36]); ctx.stroke();
    ctx.restore();
  }
  const along = (pts, d) => {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
      if (acc + l >= d) { const k = (d - acc) / l; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), rot: Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2 }; }
      acc += l;
    }
    const a = pts[pts.length - 2], b = pts[pts.length - 1];
    return { x: b.x, y: b.y, rot: Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2 };
  };
  const shift = (pts, off) => pts.map((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)];
    const a = Math.atan2(q.y - r.y, q.x - r.x) + Math.PI / 2;
    return { x: p.x + Math.cos(a) * off, y: p.y + Math.sin(a) * off };
  });

  // Strassenverlaeufe im Panel (Panelkoordinaten 0..PW, 0..PH)
  const P1 = (() => { const a = []; for (let y = 760; y > 420; y -= 10) a.push({ x: 300, y });
    for (let k = 0; k <= 40; k++) { const th = Math.PI + k / 40 * Math.PI / 2; a.push({ x: 640 + 340 * Math.cos(th), y: 420 + 340 * Math.sin(th) }); }
    for (let x = 640; x < 1100; x += 10) a.push({ x, y: 80 }); return a; })();
  const P2 = (() => { const a = []; for (let y = 760; y > -100; y -= 10) a.push({ x: 380, y }); return a; })();
  const P3 = (() => { const a = []; let x = 300, y = 760, h = -Math.PI / 2;
    for (let i = 0; i < 260; i++) { const d = i * 4; const curv = d < 220 ? 0 : Math.min(1 / 165, 1 / 380 + (d - 220) * 0.0000075); h += curv * 4; x += Math.cos(h) * 4; y += Math.sin(h) * 4; a.push({ x, y }); } return a; })();

  function scene(ctx, i, t, a) {
    ctx.save();
    rr(ctx, PX, PY, PW, PH, 30); ctx.clip();
    ctx.translate(PX, PY);
    ctx.fillStyle = '#0d1a12'; ctx.fillRect(0, 0, PW, PH);
    for (let k = 0; k < 18; k++) { const x = hash(k * 4.1 + i) * PW, y = hash(k * 2.3 + i) * PH, r = 30 + hash(k) * 30;
      ctx.fillStyle = '#143022'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    const u = t - (T0 + i * STEP);
    const freeze = Math.min(u, 1.2);   // ab Frage-Start friert die Szene ein
    if (i === 0) {
      road(ctx, P1);
      const lane = shift(P1, 55);
      for (let k = 0; k < 40; k++) {
        const p = along(lane, 520 + hash(k * 1.9) * 240), ox = (hash(k * 3.7) - 0.5) * 120, oy = (hash(k * 5.3) - 0.5) * 60;
        ctx.save(); ctx.translate(p.x + ox, p.y + oy); ctx.rotate(hash(k) * 6);
        ctx.fillStyle = ['#c46a1d', '#9b4a17', '#d9922c', '#7a3b12'][k % 4];
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      const b = along(lane, 60 + 160 * freeze);
      MOTO.drawBike(ctx, b.x, b.y, b.rot, LIME, { scale: 0.8 });
      txt(ctx, 'NASSES LAUB', 640, 300, 50, AMBER, { alpha: seg(u, 0.3, 0.6) });
    } else if (i === 1) {
      road(ctx, [{ x: 1100, y: 300 }, { x: 380, y: 300 }], 200);
      road(ctx, P2);
      ctx.fillStyle = '#eee'; ctx.fillRect(500, 220, 10, 160);
      // Auto von rechts, steht an der Einmuendung
      ctx.save(); ctx.translate(640, 345); ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#c9ced6'; rr(ctx, -50, -95, 100, 190, 24); ctx.fill();
      ctx.fillStyle = '#1a1d21'; rr(ctx, -40, -52, 80, 40, 10); ctx.fill(); rr(ctx, -40, 34, 80, 30, 8); ctx.fill();
      ctx.fillStyle = '#fff6c8'; ctx.shadowColor = '#fff6c8'; ctx.shadowBlur = 14; rr(ctx, -44, -98, 22, 9, 3); ctx.fill(); rr(ctx, 22, -98, 22, 9, 3); ctx.fill();
      ctx.restore();
      const b = along(shift(P2, 55), 40 + 150 * freeze);
      MOTO.drawBike(ctx, b.x, b.y, b.rot, LIME, { scale: 0.8 });
      // Blick des Autofahrers
      const ga = seg(u, 0.6, 0.9);
      if (ga > 0) { ctx.save(); ctx.globalAlpha = ga; ctx.strokeStyle = AMBER; ctx.lineWidth = 6; ctx.setLineDash([2, 18]); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(620, 340); ctx.lineTo(b.x + 20, b.y - 40); ctx.stroke(); ctx.restore(); }
      txt(ctx, '?', 700, 220, 90, AMBER, { alpha: ga });
    } else {
      road(ctx, P3);
      const lane = shift(P3, 55);
      // Chevrons an der engen Stelle
      for (let k = 0; k < 3; k++) {
        const p = along(shift(P3, -150), 700 + k * 90);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot - Math.PI / 2);
        ctx.fillStyle = RED; rr(ctx, -26, -30, 52, 60, 6); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(10, 0); ctx.lineTo(-8, 16); ctx.stroke(); ctx.restore();
      }
      const b = along(lane, 120 + 220 * freeze);
      MOTO.drawBike(ctx, b.x, b.y, b.rot, LIME, { scale: 0.8 });
      txt(ctx, 'WIRD ENGER', 640, 560, 50, RED, { alpha: seg(u, 0.3, 0.6) });
    }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 4; rr(ctx, PX, PY, PW, PH, 30); ctx.stroke(); ctx.restore();
  }

  function round(ctx, t, i) {
    const it = Q[i], a = T0 + i * STEP, b = a + STEP;
    if (t < a || t > b) return;
    const u = t - a;
    const al = seg(u, 0, 0.3) * (1 - seg(u, STEP - 0.35, STEP));
    ctx.save(); ctx.globalAlpha = al;
    scene(ctx, i, t, al);
    ctx.restore();
    mono(ctx, `SITUATION ${i + 1}/3`, 70, 240, 30, LIME, { alpha: al, spacing: 4 });
    it.q.forEach((l, k) => txt(ctx, l, W / 2, 1040 + k * 78, 70, '#fff', { alpha: al * seg(u, 0.2, 0.45) }));
    // Countdown
    const cs = 1.2, ce = 4.2;
    if (u > cs - 0.2 && u < ce + 0.4) {
      const k = seg(u, cs, ce), n = clamp(3 - Math.floor(u - cs), 1, 3);
      const cx = PX + PW - 90, cy = PY + 90, ca = al * seg(u, cs - 0.2, cs) * (1 - seg(u, ce, ce + 0.3));
      ctx.save(); ctx.globalAlpha = ca;
      ctx.fillStyle = 'rgba(5,8,15,0.85)'; ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2b3350'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = AMBER; ctx.shadowColor = AMBER; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(cx, cy, 56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k)); ctx.stroke();
      ctx.restore();
      txt(ctx, String(n), cx, cy + 2, 70, '#fff', { alpha: ca, scale: 1 + 0.15 * (1 - ((u - cs) % 1)) });
    }
    // Optionen
    const reveal = seg(u, 4.2, 4.45);
    it.o.forEach((o, k) => {
      const ta = 0.5 + k * 0.18, oa = al * seg(u, ta, ta + 0.25);
      if (oa <= 0) return;
      const y = 1210 + k * 140, x = 90 + (1 - easeOut(seg(u, ta, ta + 0.3))) * 120;
      const good = k === it.ok, dim = reveal * (good ? 0 : 0.65);
      ctx.save(); ctx.globalAlpha = oa * (1 - dim);
      rr(ctx, x, y - 58, W - 180, 116, 22);
      ctx.fillStyle = good && reveal > 0 ? 'rgba(200,255,30,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = good && reveal > 0 ? LIME : 'rgba(255,255,255,0.22)';
      if (good && reveal > 0) { ctx.shadowColor = LIME; ctx.shadowBlur = 22 * reveal; }
      ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = good && reveal > 0 ? LIME : '#2b3350'; ctx.beginPath(); ctx.arc(x + 64, y, 36, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      txt(ctx, 'ABC'[k], x + 64, y + 2, 48, good && reveal > 0 ? NAVY : '#fff', { alpha: oa * (1 - dim) });
      txt(ctx, o, x + 125, y + 2, 42, '#fff', { align: 'left', alpha: oa * (1 - dim), font: 'Inter' });
      if (!good && reveal > 0) txt(ctx, '✕', W - 150, y + 2, 54, RED, { alpha: oa * reveal });
      if (good && reveal > 0) txt(ctx, '✓', W - 150, y + 2, 60, LIME, { alpha: oa * reveal, scale: back(reveal) });
    });
    // Erklaerung (ueber dem Panel unten)
    const e = seg(u, 4.6, 4.9) * al;
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = e; ctx.fillStyle = 'rgba(5,8,15,0.9)'; rr(ctx, PX + 30, PY + PH - 210, PW - 60, 180, 22); ctx.fill();
      ctx.strokeStyle = LIME; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      txt(ctx, it.e[0], W / 2, PY + PH - 160, 48, '#fff', { alpha: e, font: 'Inter' });
      txt(ctx, it.e[1], W / 2, PY + PH - 90, 48, LIME, { alpha: e, font: 'Inter' });
    }
  }

  function render(ctx, t) {
    bg(ctx, t);
    // Intro
    const ia = 1 - seg(t, T0 - 0.3, T0);
    if (ia > 0) {
      txt(ctx, '3 SITUATIONEN.', W / 2, 640, 130, '#fff', { alpha: ia * seg(t, 0.1, 0.3), scale: back(seg(t, 0.1, 0.4)) });
      txt(ctx, '3 SEKUNDEN.', W / 2, 800, 130, AMBER, { alpha: ia * seg(t, 1.5, 1.7), scale: back(seg(t, 1.5, 1.8)) });
      txt(ctx, 'WAS MACHST DU?', W / 2, 1010, 150, LIME, { alpha: ia * seg(t, 2.9, 3.1), scale: back(seg(t, 2.9, 3.2)) });
      mono(ctx, 'ZÄHL DEINE PUNKTE MIT', W / 2, 1180, 34, '#9aa3bf', { align: 'center', alpha: ia * seg(t, 3.3, 3.6), spacing: 4 });
    }
    for (let i = 0; i < Q.length; i++) round(ctx, t, i);
    // Outro
    const o = seg(t, OUT, OUT + 0.3);
    if (o > 0) {
      txt(ctx, '3 VON 3?', W / 2, 640, 190, LIME, { alpha: o, scale: back(o) });
      const f = seg(t, OUT + 0.9, OUT + 1.2);
      ctx.save(); ctx.globalAlpha = f; rr(ctx, W / 2 - 260, 800, 520, 130, 65); ctx.fillStyle = LIME; ctx.fill(); ctx.restore();
      txt(ctx, 'FOLGEN', W / 2, 867, 80, NAVY, { alpha: f, scale: 1 + 0.04 * Math.sin(t * 8) * f });
      const s = seg(t, OUT + 2.8, OUT + 3.1);
      txt(ctx, 'SONST SCHICK\'S', W / 2, 1100, 110, '#fff', { alpha: s });
      txt(ctx, 'DEINEM KUMPEL.', W / 2, 1230, 110, AMBER, { alpha: seg(t, OUT + 3.2, OUT + 3.5) });
    }
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
