// Video A1: "4 BIKER. NUR 1 KOMMT HEIM." – Hochformat 1080x1920, 23,5 s
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, win, hash, rr, title, mono, tag, brand, vignette, grain } = KF;
  const W = 1080, H = 1920, DURATION = 24.2, FPS = 30;
  const BASE_Y = 1500;          // Bildschirmhoehe fuer weltY == Kamera
  const ROAD_W = 600;
  const V = 600;                // Reisegeschwindigkeit px/s
  const T_GO = 1.6;

  const RED = '#FF3B3B', ORANGE = '#FF9F1C', BLUE = '#4CC9F0';

  // Strassenmitte in Abhaengigkeit von weltY
  const PHI = 1.514;
  const center = y => W / 2 + 170 * Math.sin(y / 520 + PHI) + 55 * Math.sin(y / 230 + 0.7);
  const slope = y => (center(y + 1) - center(y - 1)) / 2;

  // Kamera: steht bis GO, beschleunigt dann weich
  const camY = t => {
    if (t <= T_GO) return 0;
    const u = t - T_GO, k = 0.45;
    return V * (u - k * (1 - Math.exp(-u / k)));
  };
  const camSpeed = t => (t <= T_GO ? 0 : V * (1 - Math.exp(-(t - T_GO) / 0.45)));

  const START_O = 300;
  const LANES = [-195, -65, 65, 195];

  // Gleitende Rutschstrecke nach Sturz/Abflug
  const slide = (tau, v0, dur) => { const x = clamp(tau / dur); return v0 * dur * (x - x * x / 2); };

  // ---------- Fahrer ----------
  // Jede Funktion liefert {x, y (welt), rot, extra}
  const riders = [
    {
      id: 'kf', name: 'KURVENFREUND', color: LIME, lane: LANES[0],
      o: t => START_O + 80 * easeInOut(seg(t, T_GO, 3.2)) + 320 * easeInOut(seg(t, 14.0, 16.2)),
    },
    {
      id: 'planlos', name: 'PLANLOS', color: BLUE, lane: LANES[1],
      o: t => START_O + 200 * easeInOut(seg(t, T_GO, 3.6)),
      stall: 11.0,
    },
    {
      id: 'angeber', name: 'ANGEBER', color: ORANGE, lane: LANES[2],
      o: t => START_O + 230 * easeInOut(seg(t, T_GO, 4.0)) + 60 * easeInOut(seg(t, 6.6, 7.4)),
      crash: 9.0,
    },
    {
      id: 'raser', name: 'RASER', color: RED, lane: LANES[3],
      o: t => START_O + 400 * easeInOut(seg(t, T_GO, 4.4)),
      crash: 5.0,
    },
  ];

  function pose(r, t) {
    // normales Fahren
    const live = tt => {
      const y = camY(tt) + r.o(tt);
      return { y, x: center(y) + r.lane };
    };
    if (r.id === 'raser' && t > r.crash) {
      const p0 = live(r.crash), s = slope(p0.y);
      const v0 = camSpeed(r.crash) * 1.15, tau = t - r.crash;
      const d = slide(tau, v0, 1.25);
      const x = p0.x + s * d + d * 0.25;
      const spin = tau > 0.45 ? easeOut(seg(tau, 0.45, 1.25)) * 4.4 : 0;
      return { x, y: p0.y + d, rot: Math.atan(s + 0.25) + spin, crashed: tau > 0.45, tau };
    }
    if (r.id === 'angeber' && t > r.crash) {
      const p0 = live(r.crash), tau = t - r.crash;
      const d = slide(tau, camSpeed(r.crash), 0.9);
      const x = p0.x + 140 * easeOut(seg(tau, 0, 0.9));
      return { x, y: p0.y + d, rot: Math.atan(slope(p0.y)) + 1.7 * easeOut(seg(tau, 0, 0.6)), crashed: true, tau };
    }
    if (r.id === 'planlos' && t > r.stall) {
      const p0 = live(r.stall), tau = t - r.stall, dur = 1.7;
      const v0 = camSpeed(r.stall);
      const d = slide(tau, v0, dur);
      const y = p0.y + d;
      const drift = 190 * easeInOut(seg(tau, 0.2, dur));
      const x = center(y) + r.lane + drift;
      return { x, y, rot: Math.atan(slope(y)) + 0.25 * Math.sin(Math.PI * seg(tau, 0.2, dur)), stalled: true, tau };
    }
    const p = live(t);
    return { x: p.x, y: p.y, rot: Math.atan(slope(p.y)) };
  }

  const sy = (worldY, t) => BASE_Y - (worldY - camY(t));

  // ---------- Zeichnen ----------
  function drawGround(ctx, t) {
    ctx.fillStyle = '#0B140F';
    ctx.fillRect(0, 0, W, H);
    const cy = camY(t);
    // Grasbueschel / Baeume nach Weltposition
    const step = 120;
    const y0 = Math.floor((cy - 200) / step) * step;
    for (let wy = y0; wy < cy + H + 200; wy += step) {
      for (let k = 0; k < 4; k++) {
        const h1 = hash(wy * 0.013 + k * 9.1);
        const side = k % 2 ? 1 : -1;
        const dist = ROAD_W / 2 + 90 + h1 * 260;
        const x = center(wy) + side * dist;
        const y = sy(wy + hash(wy + k) * step, t);
        if (k < 2) {
          // Baum (Draufsicht)
          const r = 38 + hash(wy * 0.7 + k) * 34;
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.beginPath(); ctx.arc(x + 14, y + 16, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#12261A';
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#183323';
          ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#132219';
          ctx.fillRect(x, y, 6, 6);
        }
      }
    }
  }

  function drawRoad(ctx, t) {
    const cy = camY(t);
    const pts = [];
    for (let y = -80; y <= H + 80; y += 10) {
      const wy = cy + (BASE_Y - y);
      pts.push([center(wy), y, wy]);
    }
    // Bankett
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x - ROAD_W / 2 - 26, y) : ctx.moveTo(x - ROAD_W / 2 - 26, y)));
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0] + ROAD_W / 2 + 26, pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = '#2A2620';
    ctx.fill();
    // Asphalt
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x - ROAD_W / 2, y) : ctx.moveTo(x - ROAD_W / 2, y)));
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0] + ROAD_W / 2, pts[i][1]);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#1d1f22'); g.addColorStop(0.5, '#2a2c30'); g.addColorStop(1, '#1d1f22');
    ctx.fillStyle = g;
    ctx.fill();
    // Randlinien
    ctx.strokeStyle = 'rgba(235,235,235,0.85)';
    ctx.lineWidth = 7;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + side * (ROAD_W / 2 - 16), y) : ctx.moveTo(x + side * (ROAD_W / 2 - 16), y)));
      ctx.stroke();
    }
    // Leitpfosten
    for (let i = 0; i < pts.length; i++) {
      const [x, y, wy] = pts[i];
      if (Math.floor(wy / 10) % 50 === 0) {
        for (const side of [-1, 1]) {
          ctx.fillStyle = '#ddd';
          ctx.fillRect(x + side * (ROAD_W / 2 + 34) - 5, y - 5, 10, 10);
          ctx.fillStyle = side < 0 ? '#ff9a2e' : '#ff3b3b';
          ctx.fillRect(x + side * (ROAD_W / 2 + 34) - 3, y - 3, 6, 6);
        }
      }
    }
    // Leitlinien (gestrichelt) zwischen den Spuren
    ctx.strokeStyle = 'rgba(240,240,240,0.55)';
    ctx.lineWidth = 5;
    for (const off of [-130, 0, 130]) {
      for (let i = 1; i < pts.length; i++) {
        const [x1, y1, w1] = pts[i - 1], [x2, y2] = pts[i];
        if (Math.floor(w1 / 70) % 2) continue;
        ctx.beginPath(); ctx.moveTo(x1 + off, y1); ctx.lineTo(x2 + off, y2); ctx.stroke();
      }
    }
  }

  function drawStartLine(ctx, t) {
    const wy = START_O - 70;
    const y = sy(wy, t);
    if (y > H + 40) return;
    const cx = center(wy);
    const sq = 30;
    for (let i = 0; i < ROAD_W / sq; i++) {
      for (let j = 0; j < 2; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#eee' : '#111';
        ctx.fillRect(cx - ROAD_W / 2 + i * sq, y + j * sq - sq, sq, sq);
      }
    }
  }

  const FINISH_T = 16.0;
  const finishWorld = () => camY(FINISH_T) + riders[0].o(FINISH_T);
  function drawFinish(ctx, t) {
    if (t < 13) return;
    const wy = finishWorld();
    const y = sy(wy, t);
    if (y < -200 || y > H + 100) return;
    const cx = center(wy), sq = 30;
    for (let i = 0; i < ROAD_W / sq; i++) {
      for (let j = 0; j < 2; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#f2f2f2' : '#0d0d0d';
        ctx.fillRect(cx - ROAD_W / 2 + i * sq, y + j * sq - sq, sq, sq);
      }
    }
    // Ortsschild "ZUHAUSE"
    const sx = cx - ROAD_W / 2 - 150;
    ctx.save();
    ctx.translate(sx, y - 110);
    ctx.fillStyle = '#555'; ctx.fillRect(-5, 0, 10, 120);
    rr(ctx, -110, -60, 220, 90, 10);
    ctx.fillStyle = '#F5C400'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.font = '52px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111'; ctx.fillText('ZUHAUSE', 0, -14);
    ctx.restore();
  }

  // Motorrad in Draufsicht, Front zeigt nach oben
  function drawBike(ctx, x, y, rot, color, opts = {}) {
    const { wheelie = 0, light = 1, scale = 1, dim = 0 } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    // Scheinwerferkegel
    if (light > 0) {
      const g = ctx.createRadialGradient(0, -70, 5, 0, -230, 220);
      g.addColorStop(0, `rgba(255,245,200,${0.35 * light})`);
      g.addColorStop(1, 'rgba(255,245,200,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-14, -62); ctx.lineTo(-120, -380); ctx.lineTo(120, -380); ctx.lineTo(14, -62);
      ctx.closePath(); ctx.fill();
    }
    // Schatten (beim Wheelie laenger)
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.ellipse(10, 12 - wheelie * 10, 30, 70 + wheelie * 18, 0, 0, Math.PI * 2); ctx.fill();
    // Hinterrad
    ctx.fillStyle = '#0c0c0c';
    rr(ctx, -13, 22, 26, 48, 10); ctx.fill();
    // Vorderrad (beim Wheelie hoeher/groesser)
    const fw = 1 + wheelie * 0.25;
    rr(ctx, -11 * fw, -66 - wheelie * 16, 22 * fw, 40 * fw, 9); ctx.fill();
    // Gabel / Lenker
    ctx.strokeStyle = '#999'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, -34 - wheelie * 10); ctx.lineTo(30, -34 - wheelie * 10); ctx.stroke();
    // Verkleidung / Tank
    ctx.fillStyle = color;
    ctx.shadowColor = color; ctx.shadowBlur = 18;
    rr(ctx, -19, -44 - wheelie * 8, 38, 86 + wheelie * 8, 16); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, -6, -40 - wheelie * 8, 12, 40, 6); ctx.fill();
    // Fahrer: Schultern + Helm
    ctx.fillStyle = '#16181b';
    ctx.beginPath(); ctx.ellipse(0, 6, 30, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f4f4';
    ctx.beginPath(); ctx.arc(0, -4, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color;
    ctx.fillRect(-4, -21, 8, 34);
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(0, -4, 17, -Math.PI * 0.82, -Math.PI * 0.18); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
    // Ruecklicht
    ctx.fillStyle = '#ff2a2a'; ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 14;
    ctx.fillRect(-9, 66, 18, 6);
    ctx.shadowBlur = 0;
    if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim})`; rr(ctx, -34, -70, 68, 145, 18); ctx.fill(); }
    ctx.restore();
  }

  function speedLines(ctx, x, y, color, a) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const ox = (i - 1.5) * 16, len = 60 + (i % 2) * 40;
      ctx.beginPath(); ctx.moveTo(x + ox, y + 90); ctx.lineTo(x + ox, y + 90 + len); ctx.stroke();
    }
    ctx.restore();
  }

  function puff(ctx, x, y, tau, color = '200,200,200') {
    if (tau < 0 || tau > 1.6) return;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + hash(i) * 0.6;
      const d = easeOut(clamp(tau / 1.2)) * (60 + hash(i + 3) * 70);
      const r = 18 + tau * 40 * (0.6 + hash(i + 7));
      ctx.fillStyle = `rgba(${color},${0.55 * (1 - clamp(tau / 1.6))})`;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function sparks(ctx, x, y, tau) {
    if (tau < 0 || tau > 0.7) return;
    ctx.save();
    ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.shadowColor = '#FFD23F'; ctx.shadowBlur = 12;
    for (let i = 0; i < 12; i++) {
      const a = hash(i * 2.3) * Math.PI * 2, d = 30 + tau * 260 * (0.5 + hash(i));
      ctx.globalAlpha = 1 - tau / 0.7;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      ctx.lineTo(x + Math.cos(a) * (d + 26), y + Math.sin(a) * (d + 26));
      ctx.stroke();
    }
    ctx.restore();
  }

  function flash(ctx, x, y, tau) {
    if (tau < 0 || tau > 0.35) return;
    const a = 1 - tau / 0.35;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 220);
    g.addColorStop(0, `rgba(255,255,255,${0.9 * a})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 220, y - 220, 440, 440);
  }

  // Navigationslinie vor dem Kurvenfreund-Fahrer
  function routeLine(ctx, t, p, a) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = LIME; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.shadowColor = LIME; ctx.shadowBlur = 16;
    ctx.setLineDash([2, 26]);
    ctx.lineDashOffset = -t * 120;
    ctx.beginPath();
    for (let d = 90; d < 760; d += 12) {
      const wy = p.y + d;
      const x = center(wy) + riders[0].lane, y = sy(wy, t);
      d === 90 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Infokarte unten links
  function card(ctx, t, a, b, color, head, l1, l2) {
    const p = win(t, a, b, 0.3, 0.3);
    if (p <= 0) return;
    const x = lerp(-760, 60, easeOut(seg(t, a, a + 0.35))) - 200 * seg(t, b - 0.3, b);
    const y = 1290;
    ctx.save();
    ctx.globalAlpha = p;
    rr(ctx, x, y, 720, 210, 14);
    ctx.fillStyle = 'rgba(10,12,14,0.9)'; ctx.fill();
    ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 18;
    ctx.fillRect(x, y, 10, 210);
    ctx.shadowBlur = 0;
    ctx.restore();
    title(ctx, head, x + 44, y + 52, 64, color, { align: 'left', alpha: p, stroke: false, glow: 14 });
    title(ctx, l1, x + 44, y + 118, 40, '#fff', { align: 'left', alpha: p * clamp((t - a - 0.25) / 0.2), stroke: false });
    title(ctx, l2, x + 44, y + 168, 40, color, { align: 'left', alpha: p * clamp((t - a - 0.6) / 0.2), stroke: false });
  }

  function lights(ctx, t) {
    const a = 1 - seg(t, 2.3, 2.7);
    if (a <= 0) return;
    const go = t >= T_GO;
    const x = W / 2, y = 330;
    ctx.save();
    ctx.globalAlpha = a;
    rr(ctx, x - 160, y - 55, 320, 110, 24);
    ctx.fillStyle = '#0a0a0a'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#333'; ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const on = go || t > 0.25 + i * 0.45;
      const c = go ? '#2BFF6A' : '#FF2E2E';
      ctx.beginPath(); ctx.arc(x - 95 + i * 95, y, 34, 0, Math.PI * 2);
      ctx.fillStyle = on ? c : '#2a1010';
      if (on) { ctx.shadowColor = c; ctx.shadowBlur = 30; }
      ctx.fill(); ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function confetti(ctx, x, y, tau) {
    if (tau < 0 || tau > 2.2) return;
    const cols = [LIME, '#fff', '#FFD23F', BLUE, '#FF5FA2'];
    for (let i = 0; i < 70; i++) {
      const a = hash(i * 1.7) * Math.PI * 2, sp = 300 + hash(i * 3.3) * 700;
      const px = x + Math.cos(a) * sp * tau * (1 - tau * 0.25);
      const py = y + Math.sin(a) * sp * tau * (1 - tau * 0.25) + 420 * tau * tau;
      ctx.save();
      ctx.globalAlpha = 1 - clamp((tau - 1.4) / 0.8);
      ctx.translate(px, py); ctx.rotate(tau * 8 + i);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(-7, -4, 14, 8);
      ctx.restore();
    }
  }

  // ---------- Outro ----------
  function outro(ctx, t) {
    const ov = seg(t, 16.9, 17.3);
    if (ov <= 0) return;
    ctx.fillStyle = `rgba(5,6,8,${0.9 * ov})`;
    ctx.fillRect(0, 0, W, H);

    // Merksatz
    const m = win(t, 17.2, 20.6, 0.2, 0.25);
    if (m > 0) {
      const s1 = back(seg(t, 17.2, 17.55)), s2 = back(seg(t, 19.0, 19.35));
      title(ctx, 'GAS GEBEN', W / 2, 760, 150, '#fff', { alpha: m * seg(t, 17.2, 17.35), scale: s1 });
      title(ctx, 'KANN JEDER.', W / 2, 910, 150, '#fff', { alpha: m * seg(t, 17.4, 17.55), scale: s1 });
      title(ctx, 'ANKOMMEN', W / 2, 1110, 150, LIME, { alpha: m * seg(t, 19.0, 19.15), scale: s2, glow: 30 });
      title(ctx, 'IST DIE KUNST.', W / 2, 1260, 150, '#fff', { alpha: m * seg(t, 19.3, 19.45), scale: s2 });
    }

    // Welcher bist du?
    const q = seg(t, 20.6, 20.9);
    if (q > 0) {
      const sq = back(seg(t, 20.6, 20.95));
      title(ctx, 'WELCHER BIKER', W / 2, 520, 120, '#fff', { alpha: q, scale: sq });
      title(ctx, 'BIST DU?', W / 2, 650, 120, LIME, { alpha: q, scale: sq, glow: 24 });
      const rows = [
        [RED, 'RASER', 'SCHNELL, BIS ZUR ERSTEN KURVE'],
        [ORANGE, 'ANGEBER', 'FÄHRT FÜR DIE KAMERA'],
        [BLUE, 'PLANLOS', 'KEIN PLAN, KEIN SPRIT'],
        [LIME, 'KURVENFREUND', 'KOMMT IMMER HEIM'],
      ];
      rows.forEach(([c, n, d], i) => {
        const ta = 21.3 + i * 0.3;
        const a = seg(t, ta, ta + 0.25);
        if (a <= 0) return;
        const y = 800 + i * 150;
        const x = lerp(W / 2 + 80, W / 2, easeOut(a)) - 420;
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
      const c = seg(t, 22.8, 23.1);
      const pulse = 1 + 0.04 * Math.sin((t - 22.8) * 9);
      title(ctx, 'SCHREIB\'S IN DIE KOMMENTARE', W / 2, 1460, 62, '#fff', { alpha: c, scale: pulse });
      title(ctx, '▼', W / 2, 1540, 50, LIME, { alpha: c * (0.5 + 0.5 * Math.sin(t * 10)), stroke: false });
    }
  }

  // ---------- Frame ----------
  function render(ctx, t) {
    // leichte Kamerafahrt-Erschuetterung bei Stuerzen
    const shake = (tc, s) => (t > tc && t < tc + 0.35 ? s * (1 - (t - tc) / 0.35) * Math.sin(t * 90) : 0);
    const raserHit = riders[3].crash + 0.45, angeberHit = riders[2].crash;
    const sh = shake(raserHit, 14) + shake(angeberHit, 10);
    ctx.save();
    ctx.translate(sh, sh * 0.6);
    drawGround(ctx, t);
    drawRoad(ctx, t);
    drawStartLine(ctx, t);
    drawFinish(ctx, t);

    const poses = riders.map(r => ({ r, p: pose(r, t) }));
    const kf = poses[0];
    routeLine(ctx, t, kf.p, win(t, 2.6, 16.0, 0.5, 0.4));

    // Fahrzeuge (gestuerzte zuerst, damit fahrende darueber liegen)
    poses.sort((a, b) => (a.p.crashed || a.p.stalled ? 0 : 1) - (b.p.crashed || b.p.stalled ? 0 : 1));
    for (const { r, p } of poses) {
      const x = p.x, y = sy(p.y, t);
      if (y < -300 || y > H + 300) continue;
      let wheelie = 0;
      if (r.id === 'angeber' && t < r.crash) {
        const k = win(t, 7.1, 9.0, 0.35, 0.05);
        wheelie = k * (0.85 + 0.15 * Math.sin(t * 7));
      }
      if (r.id === 'raser') speedLines(ctx, x, y, RED, win(t, 2.2, 5.0, 0.3, 0.2));
      if (r.id === 'kf') speedLines(ctx, x, y, LIME, win(t, 14.0, 16.0, 0.3, 0.3) * 0.8);
      const blink = r.id === 'planlos' && t > 10.4 ? (Math.floor(t * 6) % 2 ? 0.2 : 1) : 1;
      drawBike(ctx, x, y, p.rot, r.color, {
        wheelie,
        light: p.crashed ? 0 : p.stalled ? 0.25 * blink : 1,
        dim: p.crashed ? 0.25 : 0,
      });
      if (r.id === 'raser' && p.tau !== undefined) {
        flash(ctx, x, y, p.tau - 0.45); sparks(ctx, x, y, p.tau - 0.45); puff(ctx, x, y, p.tau - 0.5, '120,110,90');
      }
      if (r.id === 'angeber' && p.tau !== undefined) {
        sparks(ctx, x, y, p.tau); flash(ctx, x, y, p.tau); puff(ctx, x, y, p.tau - 0.1);
      }
      if (r.id === 'planlos' && p.tau !== undefined) {
        puff(ctx, x, y + 70, ((p.tau * 1.3) % 0.9), '90,90,90');
        const qa = seg(p.tau, 1.2, 1.5);
        title(ctx, '?', x + 50, y - 90 - 6 * Math.sin(t * 5), 80, BLUE, { alpha: qa, glow: 18 });
      }

      // Namensschild + Statusetiketten
      const nameA = r.id === 'kf' ? 1 : 1 - seg(t, 15.5, 16.0) * (p.crashed || p.stalled ? 1 : 0);
      const stack = [];
      if (r.id === 'raser') {
        if (t > 2.4 && t < r.crash + 0.45) stack.push(['200 KM/H', RED, seg(t, 2.4, 2.6)]);
        if (t > r.crash + 0.5) stack.push(['ABGEFLOGEN', RED, seg(t, r.crash + 0.5, r.crash + 0.7)]);
      }
      if (r.id === 'angeber') {
        if (t > 7.1 && t < r.crash) stack.push(['WHEELIE FÜR INSTA', ORANGE, seg(t, 7.1, 7.3)]);
        if (t > r.crash + 0.2) stack.push(['GESTÜRZT', ORANGE, seg(t, r.crash + 0.2, r.crash + 0.4)]);
      }
      if (r.id === 'planlos' && t > 10.3) stack.push(['TANK LEER', BLUE, seg(t, 10.3, 10.5) * blink + (1 - blink) * 0.4]);
      if (r.id === 'kf' && t > 3.0 && t < FINISH_T) stack.push(['ROUTE GEPLANT', LIME, seg(t, 3.0, 3.2)]);
      if (r.id === 'kf' && t > 14.2 && t < FINISH_T) stack.push(['SAUBERE LINIE', LIME, seg(t, 14.2, 14.4)]);
      const stagger = (r.id === 'planlos' || r.id === 'raser') ? 48 * (1 - seg(t, 2.2, 2.8)) : 0;
      const labelY = (p.crashed || p.stalled ? y - 100 : y - 112) - stagger;
      const lx = r.id === 'kf' && t < FINISH_T ? x - 70 * seg(t, 2.2, 2.8) : x;
      tag(ctx, r.name, lx, labelY, r.color, nameA, 24);
      stack.forEach(([txt, c, a], i) => tag(ctx, txt, lx, labelY - 52 * (i + 1), c, a * nameA, 24, 0.9 + 0.1 * back(clamp(a))));
    }

    // Ziel
    const kfY = sy(kf.p.y, t);
    confetti(ctx, kf.p.x, kfY, t - FINISH_T);
    const wa = win(t, FINISH_T, 17.2, 0.15, 0.3);
    if (wa > 0) {
      const s = back(seg(t, FINISH_T, FINISH_T + 0.3));
      ctx.save();
      ctx.globalAlpha = wa;
      ctx.translate(kf.p.x + 60, kfY - 300);
      ctx.scale(s, s);
      rr(ctx, -260, -70, 520, 140, 20);
      ctx.fillStyle = 'rgba(10,12,8,0.92)'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 30; ctx.stroke();
      ctx.restore();
      title(ctx, 'ANGEKOMMEN', kf.p.x + 60, kfY - 300, 96, LIME, { alpha: wa, scale: s, stroke: false, glow: 20 });
    }
    ctx.restore();

    // Startphase: Ampel + Hook
    lights(ctx, t);
    const hookA = 1 - seg(t, 2.4, 2.8);
    if (hookA > 0) {
      const pop = back(seg(t, 0, 0.3));
      title(ctx, '4 BIKER.', W / 2, 520, 160, '#fff', { alpha: hookA, scale: pop });
      title(ctx, 'NUR 1 KOMMT HEIM.', W / 2, 660, 104, LIME, { alpha: hookA * seg(t, 0.74, 0.84), scale: back(seg(t, 0.74, 0.98)), glow: 22 });
      if (t >= T_GO) title(ctx, 'LOS!', W / 2, 840, 190, '#2BFF6A', { alpha: hookA, scale: back(seg(t, T_GO, T_GO + 0.3)), glow: 36 });
    }

    // Infokarten
    card(ctx, t, 5.7, 8.3, RED, 'RASER', 'Schnell auf der Geraden.', 'Zu schnell für die Kurve.');
    card(ctx, t, 9.5, 11.6, ORANGE, 'ANGEBER', 'Fährt für die Kamera.', 'Nicht für die Straße.');
    card(ctx, t, 12.5, 14.3, BLUE, 'PLANLOS', 'Keine Route. Kein Sprit.', 'Steht im Nirgendwo.');
    card(ctx, t, 14.4, 16.8, LIME, 'KURVENFREUND', 'Plant die Route. Fährt die Linie.', 'Kommt jedes Mal heim.');

    outro(ctx, t);
    vignette(ctx, W, H, 0.7);
    grain(ctx, W, H, t);
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }

    // Intro um SHIFT verlaengert (Platz fuer den gesprochenen Hook): Videozeit -> Szenenzeit
  const SHIFT = 1.3, INTRO = T_GO + SHIFT;
  const remap = t => (t < INTRO ? t * T_GO / INTRO : t - SHIFT);
  return { W, H, DURATION: DURATION + SHIFT, FPS, render: (ctx, t) => render(ctx, remap(t)) };
})();
