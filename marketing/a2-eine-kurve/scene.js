// Video A2: "4 FAHRER. 1 KURVE. NUR 1 KOMMT RAUS." – 1080x1920, 27,5 s, feste Kamera auf einer Haarnadelkurve
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, win, hash, rr, title, mono, tag, brand, vignette, grain } = KF;
  const { drawBike, puff, sparks, flash, confetti, card } = MOTO;
  const W = 1080, H = 1920, DURATION = 29.5, FPS = 30;
  const RED = '#FF3B3B', ORANGE = '#FF9F1C', BLUE = '#4CC9F0';

  // ---------- Strecke: gerade hoch, 180°-Rechtskehre, gerade runter ----------
  const CX = 640, CY = 1120, R = 280, XIN = CX - R, XOUT = CX + R;
  const Y0 = 1980;                       // s = 0
  const L1 = Y0 - CY;                    // Laenge Einfahrt
  const LA = Math.PI * R;                // Laenge Bogen
  const S_ARC = L1, S_EXIT = L1 + LA;
  const HALF = 125;                      // halbe Fahrbahnbreite (2 Spuren)

  // Mittellinie und Fahrtrichtung bei Bogenlaenge s
  function P(s) {
    if (s <= S_ARC) return { x: XIN, y: Y0 - s, a: -Math.PI / 2 };
    if (s <= S_EXIT) {
      const th = Math.PI + (s - S_ARC) / R;            // pi .. 2pi
      return { x: CX + R * Math.cos(th), y: CY + R * Math.sin(th), a: th + Math.PI / 2 };
    }
    return { x: XOUT, y: CY + (s - S_EXIT), a: Math.PI / 2 };
  }
  // Punkt mit seitlichem Versatz (positiv = rechts in Fahrtrichtung)
  function at(s, off) {
    const p = P(s);
    const nx = Math.cos(p.a + Math.PI / 2), ny = Math.sin(p.a + Math.PI / 2);
    return { x: p.x + nx * off, y: p.y + ny * off, a: p.a };
  }

  // Keyframe-Interpolation (weich)
  const kf = (pts, x) => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i][0]) {
        const u = easeInOut((x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
        return lerp(pts[i - 1][1], pts[i][1], u);
      }
    }
    return pts[pts.length - 1][1];
  };
  // Strecke aus Geschwindigkeits-Keyframes (linear), exakt integriert
  function distance(vk, t) {
    let d = 0;
    for (let i = 1; i < vk.length; i++) {
      const [t0, v0] = vk[i - 1], [t1, v1] = vk[i];
      if (t <= t0) break;
      const te = Math.min(t, t1), u = te - t0;
      const vt = v0 + (v1 - v0) * (u / (t1 - t0));
      d += (v0 + vt) / 2 * u;
    }
    const last = vk[vk.length - 1];
    if (t > last[0]) d += last[1] * (t - last[0]);
    return d;
  }

  const QUEUE_S = 300, GAP = 160;
  // Fahrer: Start, Geschwindigkeit, Linie, Sturz
  const riders = [
    { id: 'schnell', name: 'ZU SCHNELL', color: RED, t0: 4.1,
      v: [[4.1, 0], [4.6, 700], [5.4, 980]],
      off: [[0, 60], [S_ARC - 40, 60], [S_ARC + 120, -40], [S_ARC + 220, -170], [S_ARC + 330, -320]],
      crashS: S_ARC + 150, spin: 3.4, push: 0, slideDur: 0.7, rest: { x: 330, y: 590 } },
    { id: 'bremse', name: 'ZU SPÄT GEBREMST', color: ORANGE, t0: 7.6,
      v: [[7.6, 0], [8.5, 860], [9.15, 560]],
      off: [[0, 60], [S_ARC, 60], [S_ARC + 300, 20]],
      crashT: 9.15, spin: 1.65, push: -0.7, slideDur: 0.9 },
    { id: 'linie', name: 'FALSCHE LINIE', color: BLUE, t0: 11.2,
      v: [[11.2, 0], [12.3, 680], [13.65, 680], [14.4, 0]],
      off: [[0, 60], [S_ARC - 260, 60], [S_ARC - 40, 112], [S_ARC + 220, 100], [S_EXIT, -95], [S_EXIT + 200, -100]],
      swerveT: 13.65 },
    { id: 'gut', name: 'RICHTIGE LINIE', color: LIME, t0: 15.2,
      v: [[15.2, 0], [15.9, 560], [16.5, 430], [18.3, 430], [19.4, 950]],
      off: [[0, 60], [S_ARC - 220, 18], [S_ARC + 40, 18], [S_ARC + LA / 2, 108], [S_EXIT - 40, 18], [S_EXIT + 280, 60]] },
  ];

  // Wer ist gerade dran (fuer die Warteschlange)
  const activeIndex = t => riders.reduce((k, r, i) => (t >= r.t0 ? i + 1 : k), 0);

  function sOf(r, t) { return QUEUE_S + distance(r.v, t); }

  function crashTime(r) {
    if (r.crashT) return r.crashT;
    if (r._ct) return r._ct;
    let lo = r.t0, hi = r.t0 + 6;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; sOf(r, m) < r.crashS ? (lo = m) : (hi = m); }
    return (r._ct = hi);
  }

  function livePose(r, t) {
    let s = sOf(r, t), off = kf(r.off, s);
    if (r.swerveT && t > r.swerveT) {
      const k = easeOut(seg(t, r.swerveT, r.swerveT + 0.55));
      off = lerp(kf(r.off, sOf(r, r.swerveT)), 250, k);
    }
    const p = at(s, off);
    return { x: p.x, y: p.y, s, off };
  }

  function pose(r, i, t) {
    // Warteschlange
    if (t < r.t0) {
      const ai = activeIndex(t);
      const slot = i - ai;
      // weich nachruecken, wenn der Vordermann losfaehrt
      const prevStart = ai > 0 ? riders[ai - 1].t0 : 0;
      const move = ai > 0 ? easeInOut(seg(t, prevStart + 0.4, prevStart + 1.1)) : 1;
      const s = QUEUE_S - GAP * lerp(slot + 1, slot, move);
      const p = at(s, 60);
      return { x: p.x, y: p.y, rot: p.a + Math.PI / 2, waiting: true };
    }
    if (r.crashS || r.crashT) {
      const ct = crashTime(r);
      if (t > ct) {
        const a = livePose(r, ct - 0.02), b = livePose(r, ct);
        let vx = (b.x - a.x) / 0.02, vy = (b.y - a.y) / 0.02;
        const sp = Math.hypot(vx, vy);
        const ang = Math.atan2(vy, vx) + r.push;
        const tau = t - ct, x = clamp(tau / r.slideDur);
        const d = sp * r.slideDur * (x - x * x / 2);
        if (r.rest) {
          const k = easeOut(x);
          return { x: lerp(b.x, r.rest.x, k), y: lerp(b.y, r.rest.y, k),
            rot: Math.atan2(vy, vx) + Math.PI / 2 + r.spin * k, crashed: true, tau };
        }
        return {
          x: b.x + Math.cos(ang) * d, y: b.y + Math.sin(ang) * d,
          rot: Math.atan2(vy, vx) + Math.PI / 2 + r.spin * easeOut(x), crashed: true, tau,
        };
      }
    }
    // Ableitung fuer die Ausrichtung
    const a = livePose(r, t - 0.01), b = livePose(r, t);
    const moving = Math.hypot(b.x - a.x, b.y - a.y) > 0.05;
    const rot = moving ? Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2 : at(b.s, b.off).a + Math.PI / 2;
    const res = { x: b.x, y: b.y, rot, s: b.s };
    if (r.swerveT && t > r.swerveT) {
      res.tau = t - r.swerveT;
      res.rot += 0.9 * easeOut(seg(t, r.swerveT + 0.6, r.swerveT + 1.1));
      res.ditched = t > r.swerveT + 0.6;
    }
    return res;
  }

  // Gegenverkehr (Auto), faehrt in der Gegenrichtung
  const CAR_T0 = 12.55, CAR_V = 760, CAR_S0 = S_EXIT + 900;
  function carPose(t) {
    if (t < CAR_T0) return null;
    const s = CAR_S0 - CAR_V * (t - CAR_T0);
    if (s < -200) return null;
    const p = at(s, -60);
    return { x: p.x, y: p.y, rot: p.a - Math.PI / 2 };
  }

  // ---------- Zeichnen ----------
  function scenery(ctx) {
    ctx.fillStyle = '#0B140F';
    ctx.fillRect(0, 0, W, H);
    // Baeume ausserhalb der Strasse (deterministisch)
    for (let i = 0; i < 70; i++) {
      const x = hash(i * 3.7) * W, y = hash(i * 9.1) * H;
      // Abstand zur Strasse pruefen
      let near = false;
      if (y > CY && (Math.abs(x - XIN) < HALF + 90 || Math.abs(x - XOUT) < HALF + 90)) near = true;
      if (y <= CY + 40) { const d = Math.hypot(x - CX, y - CY); if (Math.abs(d - R) < HALF + 110) near = true; }
      if (near) continue;
      const r = 34 + hash(i * 1.3) * 40;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.arc(x + 14, y + 16, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#12261A';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#183323';
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  function strokePath(ctx, off, from = -300, to = S_EXIT + 1200) {
    ctx.beginPath();
    for (let s = from; s <= to; s += 12) {
      const p = at(s, off);
      s === from ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
  }

  function road(ctx, t) {
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    // Bankett
    strokePath(ctx, 0); ctx.strokeStyle = '#2A2620'; ctx.lineWidth = 2 * HALF + 50; ctx.stroke();
    // Asphalt
    strokePath(ctx, 0); ctx.strokeStyle = '#26282c'; ctx.lineWidth = 2 * HALF; ctx.stroke();
    // Randlinien
    for (const o of [-HALF + 14, HALF - 14]) {
      strokePath(ctx, o); ctx.strokeStyle = 'rgba(235,235,235,0.85)'; ctx.lineWidth = 7; ctx.stroke();
    }
    // Mittellinie: durchgezogen in der Kehre, sonst gestrichelt
    ctx.save();
    ctx.strokeStyle = 'rgba(240,240,240,0.75)'; ctx.lineWidth = 6;
    ctx.setLineDash([50, 45]);
    strokePath(ctx, 0, -300, S_ARC - 150); ctx.stroke();
    strokePath(ctx, 0, S_EXIT + 150, S_EXIT + 1200); ctx.stroke();
    ctx.setLineDash([]);
    strokePath(ctx, 0, S_ARC - 150, S_EXIT + 150); ctx.stroke();
    ctx.restore();
    // Richtungstafeln aussen in der Kehre
    for (let k = 0; k < 5; k++) {
      const s = S_ARC + LA * (0.1 + k * 0.2);
      const p = at(s, -HALF - 48);
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.a + Math.PI / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-28, -6, 60, 22);
      ctx.fillStyle = '#E8E8E8'; ctx.fillRect(-30, -10, 60, 20);
      ctx.fillStyle = '#E02020';
      for (let j = -1; j <= 1; j++) {
        ctx.beginPath(); ctx.moveTo(j * 18 + 8, -8); ctx.lineTo(j * 18 + 16, 0); ctx.lineTo(j * 18 + 8, 8);
        ctx.lineTo(j * 18 + 2, 8); ctx.lineTo(j * 18 + 10, 0); ctx.lineTo(j * 18 + 2, -8); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  // Ideallinie und Blickfuehrung beim guten Fahrer
  function idealLine(ctx, t, r, p) {
    const a = win(t, 15.4, 19.3, 0.5, 0.5);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = LIME; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.shadowColor = LIME; ctx.shadowBlur = 16;
    ctx.setLineDash([2, 24]); ctx.lineDashOffset = -t * 100;
    ctx.beginPath();
    const s0 = Math.max(p.s || 0, QUEUE_S);
    for (let s = s0 + 60; s < S_EXIT + 400; s += 10) {
      const q = at(s, kf(r.off, s));
      s === s0 + 60 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
    ctx.restore();
    // Blick zum Ausgang
    const g = win(t, 16.3, 18.5, 0.3, 0.3);
    if (g > 0 && p.s) {
      const tgt = at(Math.min(p.s + 520, S_EXIT + 250), 40);
      ctx.save();
      ctx.globalAlpha = g;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tgt.x, tgt.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(tgt.x, tgt.y, 16 + 4 * Math.sin(t * 8), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawCar(ctx, c) {
    ctx.save();
    ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    const g = ctx.createRadialGradient(0, -80, 5, 0, -300, 280);
    g.addColorStop(0, 'rgba(255,245,210,0.4)'); g.addColorStop(1, 'rgba(255,245,210,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-30, -70); ctx.lineTo(-150, -460); ctx.lineTo(150, -460); ctx.lineTo(30, -70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(ctx, -34, -62, 80, 140, 18); ctx.fill();
    ctx.fillStyle = '#C9CDD2'; rr(ctx, -40, -70, 80, 140, 18); ctx.fill();
    ctx.fillStyle = '#1a1d22'; rr(ctx, -32, -40, 64, 34, 8); ctx.fill(); rr(ctx, -30, 30, 60, 22, 6); ctx.fill();
    ctx.fillStyle = '#fff7c2'; ctx.shadowColor = '#fff7c2'; ctx.shadowBlur = 16;
    ctx.fillRect(-34, -72, 18, 6); ctx.fillRect(16, -72, 18, 6);
    ctx.restore();
  }


  // ---------- Spuren & Lernpunkte ----------
  const TRAIL_END = [7.4, 11.0, 15.0, 19.6];
  function trails(ctx, t, strong = 0) {
    riders.forEach((r, i) => {
      if (t < r.t0) return;
      const te = Math.min(t, TRAIL_END[i]);
      ctx.save();
      ctx.strokeStyle = r.color; ctx.lineWidth = 7 + 3 * strong; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.5 + 0.5 * strong;
      ctx.shadowColor = r.color; ctx.shadowBlur = 10 + 14 * strong;
      ctx.beginPath();
      let first = true;
      for (let tt = r.t0 + 0.05; tt <= te; tt += 0.03) {
        const p = pose(r, i, tt);
        if (p.waiting) continue;
        first ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
        first = false;
      }
      ctx.stroke();
      ctx.restore();
    });
  }
  function marker(ctx, x, y, text, color, a, dx = 0, dy = -40) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    mono(ctx, text, x + dx, y + dy, 24, color, { align: dx < 0 ? 'right' : dx > 0 ? 'left' : 'center', alpha: a, spacing: 2 });
  }
  function lessons(ctx, t) {
    const g = riders[3], b = riders[2];
    const hide = 1 - seg(t, 21.4, 21.7);
    // falsche Linie: Einlenkpunkt zu frueh
    const pE = at(S_ARC - 150, kf(b.off, S_ARC - 150));
    marker(ctx, pE.x, pE.y, 'ZU FRÜH EINGELENKT', BLUE, seg(t, 12.0, 12.2) * (1 - seg(t, 15.1, 15.4)), 26, 0);
    // richtige Linie: vier Punkte
    const pts = [
      [S_ARC - 220, 'BREMSPUNKT', 15.85, -26, 0],
      [S_ARC + 60, 'EINLENKEN', 16.55, -26, 0],
      [S_ARC + LA / 2, 'SCHEITEL', 17.35, 0, 48],
      [S_EXIT - 40, 'AUSGANG', 18.2, 26, 0],
    ];
    pts.forEach(([s0, txt, ta, dx, dy]) => {
      const q = at(s0, kf(g.off, s0));
      marker(ctx, q.x, q.y, txt, LIME, seg(t, ta, ta + 0.2) * hide, dx, dy);
    });
  }
  function compare(ctx, t) {
    const a = win(t, 19.6, 21.7, 0.3, 0.3);
    if (a <= 0) return;
    title(ctx, '4 LINIEN.', W / 2, 330, 130, '#fff', { alpha: a, scale: back(seg(t, 19.6, 19.9)) });
    title(ctx, '1 KURVE.', W / 2, 470, 130, LIME, { alpha: a * seg(t, 20.1, 20.3), scale: back(seg(t, 20.1, 20.4)), glow: 22 });
    const items = [[RED, 'ZU SCHNELL'], [ORANGE, 'ZU SPÄT GEBREMST'], [BLUE, 'FALSCHE LINIE'], [LIME, 'RICHTIGE LINIE']];
    const pa = a * seg(t, 20.3, 20.5);
    ctx.save(); ctx.globalAlpha = pa;
    rr(ctx, W / 2 - 440, 560, 880, 150, 18); ctx.fillStyle = 'rgba(8,9,10,0.88)'; ctx.fill();
    ctx.restore();
    items.forEach(([c, n], k) => {
      const ia = a * seg(t, 20.4 + k * 0.15, 20.6 + k * 0.15);
      const x = W / 2 - 400 + (k % 2) * 440, y = 600 + Math.floor(k / 2) * 70;
      ctx.save(); ctx.globalAlpha = ia; ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 12;
      ctx.fillRect(x, y - 4, 60, 8); ctx.restore();
      mono(ctx, n, x + 80, y, 28, c, { alpha: ia, spacing: 2 });
    });
  }

  function outro(ctx, t) {
    const ov = seg(t, 21.6, 22);
    if (ov <= 0) return;
    ctx.fillStyle = `rgba(5,6,8,${0.9 * ov})`;
    ctx.fillRect(0, 0, W, H);
    const m = win(t, 22, 26, 0.2, 0.25);
    if (m > 0) {
      const s1 = back(seg(t, 22, 22.35)), s2 = back(seg(t, 24.2, 24.55));
      title(ctx, 'DIE KURVE', W / 2, 760, 150, '#fff', { alpha: m * seg(t, 22, 22.15), scale: s1 });
      title(ctx, 'VERZEIHT NICHTS.', W / 2, 910, 128, '#fff', { alpha: m * seg(t, 22.6, 22.75), scale: back(seg(t, 22.6, 22.95)) });
      title(ctx, 'DEINE LINIE', W / 2, 1110, 150, LIME, { alpha: m * seg(t, 24.2, 24.35), scale: s2, glow: 30 });
      title(ctx, 'ENTSCHEIDET.', W / 2, 1260, 150, '#fff', { alpha: m * seg(t, 24.9, 25.05), scale: back(seg(t, 24.9, 25.25)) });
    }
    const q = seg(t, 26, 26.3);
    if (q > 0) {
      const sq = back(seg(t, 26, 26.35));
      title(ctx, 'WIE FÄHRST DU', W / 2, 520, 120, '#fff', { alpha: q, scale: sq });
      title(ctx, 'KURVEN?', W / 2, 650, 120, LIME, { alpha: q, scale: sq, glow: 24 });
      const rows = [
        [RED, 'ZU SCHNELL', 'FLIEGT RAUS'],
        [ORANGE, 'ZU SPÄT GEBREMST', 'RUTSCHT WEG'],
        [BLUE, 'FALSCHE LINIE', 'LANDET IM GEGENVERKEHR'],
        [LIME, 'RICHTIGE LINIE', 'KOMMT SAUBER RAUS'],
      ];
      rows.forEach(([c, n, d], i) => {
        const ta = 26.5 + i * 0.3, a = seg(t, ta, ta + 0.25);
        if (a <= 0) return;
        const y = 800 + i * 150, x = lerp(W / 2 + 80, W / 2, easeOut(a)) - 420;
        ctx.save();
        ctx.globalAlpha = a;
        rr(ctx, x, y, 840, 120, 16);
        ctx.fillStyle = 'rgba(16,18,20,0.95)'; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = c; ctx.shadowColor = c; ctx.shadowBlur = i === 3 ? 26 : 10; ctx.stroke();
        ctx.restore();
        drawBike(ctx, x + 70, y + 60, 0, c, { light: 0, scale: 0.62 });
        title(ctx, n, x + 140, y + 42, 50, c, { align: 'left', alpha: a, stroke: false });
        mono(ctx, d, x + 142, y + 88, 26, '#ddd', { alpha: a, spacing: 1 });
      });
      const c = seg(t, 27.9, 28.2);
      title(ctx, "SCHREIB'S IN DIE KOMMENTARE", W / 2, 1460, 62, '#fff', { alpha: c, scale: 1 + 0.04 * Math.sin((t - 27.9) * 9) });
      title(ctx, '▼', W / 2, 1540, 50, LIME, { alpha: c * (0.5 + 0.5 * Math.sin(t * 10)), stroke: false });
    }
  }

  function render(ctx, t) {
    const shake = (tc, s) => (t > tc && t < tc + 0.35 ? s * (1 - (t - tc) / 0.35) * Math.sin(t * 90) : 0);
    const sh = shake(crashTime(riders[0]) + 0.35, 14) + shake(riders[1].crashT, 10) + shake(riders[2].swerveT + 0.6, 6);
    ctx.save();
    ctx.translate(sh, sh * 0.6);
    scenery(ctx);
    road(ctx, t);

    const cmp = seg(t, 19.6, 19.9);
    trails(ctx, t, cmp);
    const poses = riders.map((r, i) => ({ r, i, p: pose(r, i, t) }));
    idealLine(ctx, t, riders[3], poses[3].p);
    lessons(ctx, t);

    const car = carPose(t);
    // liegende zuerst
    poses.sort((a, b) => (a.p.crashed || a.p.ditched ? 0 : 1) - (b.p.crashed || b.p.ditched ? 0 : 1));
    for (const { r, i, p } of poses) {
      if (p.y > H + 200 || p.y < -200 || p.x < -200 || p.x > W + 200) continue;
      if (cmp >= 1) continue;
      ctx.save(); ctx.globalAlpha = 1 - cmp;
      const braking = (r.id === 'bremse' && t > 8.5 && t < r.crashT) || (r.id === 'gut' && t > 15.9 && t < 16.5) || (r.id === 'linie' && t > r.swerveT && t < r.swerveT + 0.8);
      drawBike(ctx, p.x, p.y, p.rot, r.color, { light: p.crashed ? 0 : p.waiting ? 0.5 : 1, dim: p.crashed ? 0.25 : 0 });
      if (braking && !p.crashed) {
        const bx = p.x - Math.sin(p.rot) * -70, by = p.y + Math.cos(p.rot) * 70;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, 60);
        g.addColorStop(0, 'rgba(255,30,30,0.9)'); g.addColorStop(1, 'rgba(255,30,30,0)');
        ctx.fillStyle = g; ctx.fillRect(bx - 60, by - 60, 120, 120);
      }
      if (p.crashed) {
        const hit = r.id === 'schnell' ? 0.35 : 0;
        flash(ctx, p.x, p.y, p.tau - hit); sparks(ctx, p.x, p.y, p.tau - hit); puff(ctx, p.x, p.y, p.tau - hit - 0.05, '120,110,90');
      }
      if (r.id === 'linie' && p.tau !== undefined) puff(ctx, p.x, p.y, p.tau - 0.5, '110,100,80');

      // Etiketten
      const stack = [];
      if (r.id === 'schnell' && !p.waiting) {
        const ct = crashTime(r);
        if (t < ct) stack.push(['110 KM/H', RED, seg(t, 4.5, 4.7)]);
        else stack.push(['ABGEFLOGEN', RED, seg(t, ct + 0.4, ct + 0.6)]);
      }
      if (r.id === 'bremse') {
        if (t > 8.55 && t < r.crashT) stack.push(['BREMST IN SCHRÄGLAGE', ORANGE, seg(t, 8.55, 8.75)]);
        if (t > r.crashT + 0.2) stack.push(['WEGGERUTSCHT', ORANGE, seg(t, r.crashT + 0.2, r.crashT + 0.4)]);
      }
      if (r.id === 'linie') {
        if (t > 12.0 && t < 13.2) stack.push(['ZU FRÜH EINGELENKT', BLUE, seg(t, 12.0, 12.2)]);
        if (t > 13.2 && t < r.swerveT + 0.6) stack.push(['GEGENVERKEHR!', BLUE, seg(t, 13.2, 13.35) * (Math.floor(t * 8) % 2 ? 1 : 0.4)]);
        if (t > r.swerveT + 0.7) stack.push(['IM GRABEN', BLUE, seg(t, r.swerveT + 0.7, r.swerveT + 0.9)]);
      }
      if (r.id === 'gut') {
        if (t > 15.3 && t < 15.8) stack.push(['60 KM/H', LIME, seg(t, 15.3, 15.45)]);
        if (t > 15.8 && t < 16.6) stack.push(['BREMST VOR DER KURVE', LIME, seg(t, 15.8, 16.0)]);
        if (t > 16.6 && t < 18.6) stack.push(['BLICK ZUM AUSGANG', LIME, seg(t, 16.6, 16.8)]);
      }
      let nameA = p.waiting && t < 2.8 ? seg(t, 0.4, 0.8) : 1;
      // Schilder Gestuerzter nach gut 2 s ausblenden
      const downT = r.id === 'schnell' ? crashTime(r) : r.id === 'bremse' ? r.crashT : r.id === 'linie' ? r.swerveT + 0.6 : 99;
      if (t > downT) nameA *= 1 - seg(t, downT + 2.4, downT + 2.9);
      // Etiketten der Wartenden seitlich, damit sie sich nicht ueberlappen
      const lx = p.waiting ? p.x + 200 : p.x, ly = p.waiting ? p.y : p.y - 105;
      tag(ctx, r.name, lx, ly, r.color, nameA * (p.waiting ? 0.9 : 1), 24);
      stack.forEach(([txt, c, a], k) => tag(ctx, txt, lx, ly - 52 * (k + 1), c, a * nameA, 24, 0.9 + 0.1 * back(clamp(a))));
      ctx.restore();
    }
    if (car) drawCar(ctx, car);

    // Erfolg
    const gp = poses.find(o => o.r.id === 'gut').p;
    const okT = 18.7;
    confetti(ctx, gp.x, gp.y, t - okT);
    const wa = win(t, okT, 19.8, 0.15, 0.3);
    if (wa > 0) {
      const s = back(seg(t, okT, okT + 0.3));
      ctx.save();
      ctx.globalAlpha = wa;
      ctx.translate(W / 2 + 120, 1500); ctx.scale(s, s);
      rr(ctx, -270, -70, 540, 140, 20);
      ctx.fillStyle = 'rgba(10,12,8,0.92)'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 30; ctx.stroke();
      ctx.restore();
      title(ctx, 'SAUBER RAUS', W / 2 + 120, 1500, 92, LIME, { alpha: wa, scale: s, stroke: false, glow: 20 });
    }
    ctx.restore();

    // Hook (auf die Stimme getimt)
    const hookA = 1 - seg(t, 3.8, 4.2);
    if (hookA > 0) {
      title(ctx, '4 FAHRER.', W / 2, 330, 150, '#fff', { alpha: hookA, scale: back(seg(t, 0.1, 0.4)) });
      title(ctx, '1 KURVE.', W / 2, 480, 150, '#fff', { alpha: hookA * seg(t, 1.43, 1.55), scale: back(seg(t, 1.43, 1.75)) });
      title(ctx, 'NUR 1 KOMMT RAUS.', W / 2, 620, 100, LIME, { alpha: hookA * seg(t, 2.36, 2.5), scale: back(seg(t, 2.36, 2.7)), glow: 22 });
    }

    const CY0 = 200;
    card(ctx, t, crashTime(riders[0]) + 0.6, 7.5, RED, 'ZU SCHNELL', 'Kommt rein wie auf der Geraden.', 'Kein Platz mehr für die Kurve.', CY0);
    card(ctx, t, 9.6, 11.2, ORANGE, 'ZU SPÄT GEBREMST', 'Bremst erst in Schräglage.', 'Das Vorderrad gibt auf.', CY0);
    card(ctx, t, 13.0, 15.1, BLUE, 'FALSCHE LINIE', 'Zu früh eingelenkt.', 'Am Ausgang im Gegenverkehr.', CY0);
    card(ctx, t, 15.3, 19.5, LIME, 'RICHTIGE LINIE', 'Vorher bremsen. Spät einlenken.', 'Blick zum Ausgang. Sauber raus.', CY0);

    compare(ctx, t);
    outro(ctx, t);
    vignette(ctx, W, H, 0.7);
    grain(ctx, W, H, t);
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }

  return { W, H, DURATION, FPS, render, _crash: () => crashTime(riders[0]) };
})();
