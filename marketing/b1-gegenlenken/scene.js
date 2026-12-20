// Video B1: "Gegenlenken" – Erklaervideo 1080x1920, Laenge aus data.js (Sprecher Otto)
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, win, hash, rr, title, mono, brand, grain } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = TIMING.total;
  const RED = '#FF3B3B';
  const BODY = '#D9DDE2';
  const L = TIMING.lines;

  // ---------- Zeit-Helfer ----------
  const lineAt = t => { let k = 0; for (let i = 0; i < L.length; i++) if (t >= L[i].start - 0.05) k = i; return k; };
  // Zeitpunkt eines Wortes (erstes Vorkommen ab Wortanfang) in Zeile i
  const wordT = (i, w) => { const x = L[i].words.find(o => o.w.toLowerCase().replace(/[^\wäöüß]/g, '').startsWith(w)); return x ? x.t0 : L[i].start; };

  // ---------- Untertitel ----------
  const KEY = [
    ['links'], ['falsch'], ['vorderrad'], ['schräglage'], ['kippen'],
    ['rechten', 'vorn'], ['links'], ['weg'], ['geradeaus'], ['rechts'],
    ['flanke', 'bogen'], ['dreißig'], ['erschrickst'], ['steif', 'geradeaus'], ['gegenlenkt'],
    ['leeren'], ['kumpel'],
  ];
  const norm = w => w.toLowerCase().replace(/[^\wäöüß]/g, '');
  function chunks(words) {
    const out = [];
    let cur = [];
    for (const w of words) {
      const len = cur.reduce((a, o) => a + o.w.length + 1, 0);
      if (cur.length && (cur.length >= 3 || len + w.w.length > 19)) { out.push(cur); cur = []; }
      cur.push(w);
      if (/[,.]$/.test(w.w)) { out.push(cur); cur = []; }
    }
    if (cur.length) out.push(cur);
    return out;
  }
  const CH = L.map(l => chunks(l.words));

  function captions(ctx, t) {
    const i = lineAt(t), l = L[i];
    if (t > l.end + 0.35 || t < l.start - 0.05) return;
    const ch = CH[i];
    let c = ch[0];
    for (const x of ch) if (t >= x[0].t0 - 0.02) c = x;
    ctx.save();
    ctx.font = '800 70px Inter';
    ctx.textBaseline = 'middle';
    const gap = 22, padX = 14;
    const widths = c.map(o => ctx.measureText(o.w).width);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (c.length - 1);
    let x = W / 2 - total / 2;
    const y = 330;
    c.forEach((o, k) => {
      const shown = t >= o.t0 - 0.03;
      if (!shown) { x += widths[k] + gap; return; }
      const isKey = KEY[i].some(kw => norm(o.w).startsWith(kw));
      const current = t < o.t1 + 0.05 || k === c.length - 1;
      const pop = back(seg(t, o.t0 - 0.03, o.t0 + 0.12));
      ctx.save();
      ctx.translate(x + widths[k] / 2, y);
      ctx.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);
      if (isKey) {
        rr(ctx, -widths[k] / 2 - padX, -46, widths[k] + 2 * padX, 92, 10);
        ctx.fillStyle = LIME; ctx.fill();
        ctx.fillStyle = '#0b0c0d';
      } else {
        ctx.fillStyle = current ? '#ffffff' : '#9b9ea3';
        ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 12;
      }
      ctx.textAlign = 'center';
      ctx.fillText(o.w, 0, 3);
      ctx.restore();
      x += widths[k] + gap;
    });
    ctx.restore();
  }

  // ---------- Zeichen-Bausteine ----------
  function bg(ctx) {
    const g = ctx.createRadialGradient(W / 2, H * 0.48, 80, W / 2, H * 0.5, H * 0.75);
    g.addColorStop(0, '#202326'); g.addColorStop(1, '#090a0b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function label(ctx, text, a = 1, color = LIME, y = 1600) {
    mono(ctx, text, W / 2, y, 30, color, { align: 'center', alpha: a, spacing: 4 });
  }

  function step(ctx, n, a, word = 'SCHRITT') {
    if (a <= 0) return;
    mono(ctx, word, 70, 1440, 22, '#8b8f94', { alpha: a, spacing: 4 });
    title(ctx, String(n), 70, 1510, 96, '#fff', { align: 'left', alpha: a, stroke: false });
  }

  function arrow(ctx, x0, y0, x1, y1, color = LIME, w = 10, a = 1) {
    if (a <= 0) return;
    const ang = Math.atan2(y1 - y0, x1 - x0), hl = w * 3.2;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(ang) * hl * 0.6, y1 - Math.sin(ang) * hl * 0.6); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(ang - 0.45) * hl, y1 - Math.sin(ang - 0.45) * hl);
    ctx.lineTo(x1 - Math.cos(ang + 0.45) * hl, y1 - Math.sin(ang + 0.45) * hl);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function arcArrow(ctx, cx, cy, r, a0, a1, color = LIME, w = 10, a = 1) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = 18;
    const dir = a1 > a0 ? 1 : -1;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1 - dir * 0.12, dir < 0); ctx.stroke();
    const ex = cx + Math.cos(a1) * r, ey = cy + Math.sin(a1) * r;
    const tang = a1 + dir * Math.PI / 2, hl = w * 3.2;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - Math.cos(tang - 0.45) * hl, ey - Math.sin(tang - 0.45) * hl);
    ctx.lineTo(ex - Math.cos(tang + 0.45) * hl, ey - Math.sin(tang + 0.45) * hl);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function cross(ctx, x, y, s, a) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.shadowColor = RED; ctx.shadowBlur = 24;
    const k = s * easeOut(clamp(a));
    ctx.beginPath(); ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); ctx.stroke();
    ctx.restore();
  }

  // Motorrad von oben, lenkbar (steer in rad, negativ = links). Front zeigt nach oben.
  function bikeTop(ctx, x, y, rot, s, steer = 0, opts = {}) {
    const { color = LIME, hiFront = 0, hiGrip = 0, light = 1 } = opts;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (light) {
      ctx.save();
      ctx.translate(0, -64); ctx.rotate(steer);
      const g = ctx.createRadialGradient(0, -30, 4, 0, -200, 200);
      g.addColorStop(0, `rgba(255,245,200,${0.22 * light})`); g.addColorStop(1, 'rgba(255,245,200,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(-110, -320); ctx.lineTo(110, -320); ctx.lineTo(12, -20); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(8, 10, 34, 84, 0, 0, Math.PI * 2); ctx.fill();
    // Hinterrad
    ctx.fillStyle = '#0c0c0c'; rr(ctx, -14, 26, 28, 56, 11); ctx.fill();
    // Front (um Lenkkopf drehbar)
    ctx.save();
    ctx.translate(0, -40); ctx.rotate(steer);
    ctx.fillStyle = '#0c0c0c'; rr(ctx, -12, -58, 24, 50, 10); ctx.fill();
    if (hiFront > 0) {
      ctx.save(); ctx.globalAlpha = hiFront;
      ctx.strokeStyle = LIME; ctx.lineWidth = 4; ctx.shadowColor = LIME; ctx.shadowBlur = 14;
      rr(ctx, -16, -62, 32, 58, 12); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = '#a7abb0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(44, 0); ctx.stroke();
    ctx.fillStyle = '#222'; rr(ctx, -52, -6, 16, 12, 4); ctx.fill(); rr(ctx, 36, -6, 16, 12, 4); ctx.fill();
    if (hiGrip > 0) {
      ctx.save(); ctx.globalAlpha = hiGrip;
      ctx.fillStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 16;
      rr(ctx, 34, -8, 20, 16, 5); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // Tank / Verkleidung
    ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 16;
    rr(ctx, -20, -48, 40, 96, 17); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; rr(ctx, -6, -44, 12, 40, 6); ctx.fill();
    // Arme zu den Griffen
    const gx = Math.cos(steer) * 44, gy = Math.sin(steer) * 44;
    ctx.strokeStyle = '#1b1d20'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(-26, 6); ctx.lineTo(-gx, -40 - gy); ctx.moveTo(26, 6); ctx.lineTo(gx, -40 + gy); ctx.stroke();
    // Fahrer
    ctx.fillStyle = '#16181b'; ctx.beginPath(); ctx.ellipse(0, 10, 32, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.fillRect(-4, -18, 8, 36);
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0, 0, 18, -Math.PI * 0.82, -Math.PI * 0.18); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff2a2a'; ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 14; ctx.fillRect(-9, 80, 18, 6);
    ctx.restore();
  }

  // Motorrad von hinten. (x,y) = Aufstandspunkt, lean in rad (positiv = nach rechts)
  const COG_H = 300;
  function bikeRear(ctx, x, y, s, lean, opts = {}) {
    const { color = LIME, cog = 0, patch = 0 } = opts;
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(lean);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Reifen
    ctx.fillStyle = '#0e0e0e'; rr(ctx, -24, -165, 48, 165, 23); ctx.fill();
    ctx.strokeStyle = '#262626'; ctx.lineWidth = 3;
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-15, -22 - k * 28); ctx.lineTo(15, -34 - k * 28); ctx.stroke(); }
    // Kotfluegel + Auspuff
    ctx.fillStyle = '#2b2e33'; rr(ctx, -40, -200, 80, 44, 14); ctx.fill();
    ctx.fillStyle = '#7a7f86'; rr(ctx, 50, -190, 30, 76, 12); ctx.fill();
    ctx.fillStyle = '#3b3f45'; ctx.beginPath(); ctx.ellipse(65, -114, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Heck
    ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(-78, -275); ctx.lineTo(78, -275); ctx.lineTo(48, -205); ctx.lineTo(-48, -205); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff2a2a'; ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 18; rr(ctx, -34, -228, 68, 12, 5); ctx.fill();
    ctx.shadowBlur = 0;
    // Beine: Huefte -> Knie -> Raste
    ctx.strokeStyle = '#1b1e22'; ctx.lineWidth = 34;
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sd * 46, -285); ctx.lineTo(sd * 96, -215); ctx.lineTo(sd * 78, -140); ctx.stroke();
    }
    ctx.fillStyle = '#0f1012';
    rr(ctx, -104, -150, 48, 26, 9); ctx.fill(); rr(ctx, 56, -150, 48, 26, 9); ctx.fill();
    // Lenker
    ctx.strokeStyle = '#a7abb0'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-125, -372); ctx.lineTo(125, -372); ctx.stroke();
    ctx.fillStyle = '#2b2e33';
    ctx.beginPath(); ctx.ellipse(-150, -420, 26, 15, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(150, -420, 26, 15, 0.2, 0, Math.PI * 2); ctx.fill();
    // Oberkoerper + Arme
    ctx.strokeStyle = '#23262b'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.moveTo(-50, -425); ctx.lineTo(-118, -372); ctx.moveTo(50, -425); ctx.lineTo(118, -372); ctx.stroke();
    ctx.fillStyle = '#23262b'; rr(ctx, -64, -455, 128, 180, 48); ctx.fill();
    ctx.fillStyle = color; ctx.fillRect(-64, -390, 128, 10);
    // Helm
    ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.arc(0, -500, 50, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.fillRect(-9, -550, 18, 100);
    if (cog > 0) {
      ctx.save(); ctx.globalAlpha = cog;
      ctx.strokeStyle = LIME; ctx.lineWidth = 6; ctx.shadowColor = LIME; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(0, -COG_H, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = LIME; ctx.beginPath(); ctx.arc(0, -COG_H, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    if (patch > 0) {
      ctx.save(); ctx.globalAlpha = patch;
      ctx.fillStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.ellipse(x, y, 30 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function ground(ctx, y, a = 1) {
    ctx.save();
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, y, W, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(0, y + 4, W, 400);
    ctx.restore();
  }

  // Strasse von oben entlang einer Funktion (Punkte-Array)
  function roadAlong(ctx, pts, half = 150) {
    const line = (off, style, w, dash) => {
      ctx.save();
      ctx.strokeStyle = style; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      pts.forEach((p, k) => {
        const q = k < pts.length - 1 ? pts[k + 1] : p, r0 = k ? pts[k - 1] : p;
        const a = Math.atan2(q.y - r0.y, q.x - r0.x) + Math.PI / 2;
        const x = p.x + Math.cos(a) * off, y = p.y + Math.sin(a) * off;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    };
    line(0, '#2A2620', half * 2 + 40);
    line(0, '#2a2c30', half * 2);
    line(-half + 12, 'rgba(235,235,235,0.8)', 6);
    line(half - 12, 'rgba(235,235,235,0.8)', 6);
    line(0, 'rgba(235,235,235,0.6)', 6, [46, 40]);
  }

  // Kurvenstrasse: hoch, dann Rechtskurve. Gibt Punkte & Pose bei Strecke s
  const KR = { x: 470, yTop: 980, r: 430 };
  function curvePose(s) {
    const L1 = 2050 - KR.yTop, LA = Math.PI / 2 * KR.r;
    if (s <= L1) return { x: KR.x, y: 2050 - s, a: -Math.PI / 2 };
    if (s <= L1 + LA) {
      const th = Math.PI + (s - L1) / KR.r;
      const cx = KR.x + KR.r, cy = KR.yTop;
      return { x: cx + KR.r * Math.cos(th), y: cy + KR.r * Math.sin(th), a: th + Math.PI / 2 };
    }
    return { x: KR.x + KR.r + (s - L1 - LA), y: KR.yTop - KR.r, a: 0 };
  }
  const CURVE_PTS = (() => { const a = []; for (let s = -50; s < 2400; s += 14) a.push(curvePose(s)); return a; })();
  function curveRoad(ctx) {
    ctx.fillStyle = '#0B140F'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const x = hash(i * 5.3) * W, y = 500 + hash(i * 2.9) * 1300, r = 40 + hash(i) * 40;
      const p = CURVE_PTS.reduce((m, q) => Math.min(m, Math.hypot(q.x - x, q.y - y)), 1e9);
      if (p < 260) continue;
      ctx.fillStyle = '#12261A'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#183323'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    roadAlong(ctx, CURVE_PTS, 150);
  }

  function gauge(ctx, cx, cy, r, v, vmax = 120) {
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2b2e33'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
    const av = a0 + (a1 - a0) * clamp(v / vmax);
    ctx.strokeStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, av); ctx.stroke();
    ctx.shadowBlur = 0;
    for (let k = 0; k <= vmax; k += 10) {
      const a = a0 + (a1 - a0) * k / vmax, big = k % 30 === 0;
      ctx.strokeStyle = big ? '#ddd' : '#666'; ctx.lineWidth = big ? 6 : 3;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40));
      ctx.lineTo(cx + Math.cos(a) * (r - (big ? 75 : 60)), cy + Math.sin(a) * (r - (big ? 75 : 60))); ctx.stroke();
      if (big) mono(ctx, String(k), cx + Math.cos(a) * (r - 115), cy + Math.sin(a) * (r - 115), 30, '#bbb', { align: 'center' });
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(av) * (r - 70), cy + Math.sin(av) * (r - 70)); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    title(ctx, String(Math.round(v)), cx, cy + 150, 150, '#fff', { stroke: false });
    mono(ctx, 'KM/H', cx, cy + 240, 30, '#8b8f94', { align: 'center', spacing: 4 });
  }

  // ---------- Szenen ----------
  // jede Szene: draw(ctx, t) mit absoluter Zeit; Szenenwechsel ueber Zeilennummer
  const S = {};

  S.hook = (ctx, t) => {
    curveRoad(ctx);
    const s = 280 + 90 * t;
    const p = curvePose(s);
    const tR = wordT(0, 'rechts'), tL = wordT(0, 'lenkst');
    arcArrow(ctx, KR.x + KR.r, KR.yTop, KR.r, Math.PI * 1.05, Math.PI * 1.42, LIME, 14, seg(t, tR, tR + 0.3));
    title(ctx, 'RECHTS', KR.x + KR.r + 40, KR.yTop - KR.r + 140, 90, LIME, { alpha: seg(t, tR, tR + 0.3), glow: 18 });
    const steer = -0.28 * easeOut(seg(t, tL, tL + 0.4)) * (t < 8 ? 1 : 0);
    bikeTop(ctx, p.x, p.y, 0, 2.3, steer, { hiFront: seg(t, tL, tL + 0.3) });
    arrow(ctx, p.x - 60, p.y - 260, p.x - 230, p.y - 290, RED, 12, seg(t, tL + 0.2, tL + 0.5));
    title(ctx, 'LINKS', p.x - 330, p.y - 300, 80, RED, { alpha: seg(t, tL + 0.2, tL + 0.5), glow: 18 });
    // "Klingt falsch?"
    const q = seg(t, L[1].start, L[1].start + 0.25);
    if (q > 0) {
      ctx.fillStyle = `rgba(8,9,10,${0.55 * q})`; ctx.fillRect(0, 0, W, H);
      title(ctx, '?!', W / 2, 1000, 420, '#fff', { alpha: q, scale: back(q) * (1 + 0.03 * Math.sin(t * 6)), glow: 30 });
      label(ctx, 'GEGENLENKEN', seg(t, wordT(1, 'machst'), wordT(1, 'machst') + 0.3));
    }
  };

  S.notWheel = (ctx, t) => {
    bg(ctx);
    const l = L[2], tD = wordT(2, 'dreht');
    const steer = 0.32 * Math.sin(clamp((t - l.start) / 1.4) * Math.PI * 1.5) * (1 - seg(t, tD + 0.6, tD + 1));
    bikeTop(ctx, W / 2, 1050, 0, 3.4, steer, { hiFront: 0.8 });
    cross(ctx, W / 2, 750, 170, seg(t, tD, tD + 0.3));
    label(ctx, 'NUR VORDERRAD DREHEN?', seg(t, l.start + 0.3, l.start + 0.6));
  };

  S.lean = (ctx, t) => {
    bg(ctx);
    ground(ctx, 1380);
    const l3 = L[3], l4 = L[4], tS = wordT(3, 'schräglage');
    let lean = 0.62 * easeInOut(seg(t, tS - 0.4, tS + 0.5));
    // "erst mal kippen": zurueck aufrecht, leichtes Wackeln
    lean *= 1 - easeInOut(seg(t, l4.start - 0.1, l4.start + 0.5));
    lean += 0.05 * Math.sin((t - l4.start) * 7) * seg(t, l4.start + 0.4, l4.start + 0.7);
    bikeRear(ctx, W / 2, 1380, 1.55, lean, { patch: 0.8 });
    // Winkelbogen
    const a = seg(t, tS, tS + 0.3) * (1 - seg(t, l4.start - 0.1, l4.start + 0.2));
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(W / 2, 1380); ctx.lineTo(W / 2, 700); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = LIME; ctx.lineWidth = 8; ctx.shadowColor = LIME; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(W / 2, 1380, 420, -Math.PI / 2, -Math.PI / 2 + lean); ctx.stroke();
      ctx.restore();
      title(ctx, Math.round(lean * 57.3) + '°', W / 2 + 260, 880, 110, LIME, { alpha: a, stroke: false, glow: 16 });
    }
    label(ctx, t < l4.start ? 'SCHRÄGLAGE' : 'ABER WIE KIPPT ES?', seg(t, l3.start + 0.4, l3.start + 0.7));
  };

  S.push = (ctx, t) => {
    bg(ctx);
    const l5 = L[5], l6 = L[6], tP = wordT(5, 'drückst');
    const k = easeInOut(seg(t, tP, tP + 0.5));
    const steer = -0.2 * k;
    // Nahaufnahme: Front des Motorrads
    bikeTop(ctx, W / 2, 1620, 0, 5.2, steer, { hiGrip: seg(t, wordT(5, 'rechten'), wordT(5, 'rechten') + 0.3), hiFront: seg(t, l6.start, l6.start + 0.3), light: 0.6 });
    // Druckpfeil am rechten Griff
    const gx = W / 2 + Math.cos(steer) * 44 * 5.2, gy = 1620 - 40 * 5.2 + Math.sin(steer) * 44 * 5.2;
    const pa = seg(t, wordT(5, 'nach'), wordT(5, 'nach') + 0.3) * (1 - seg(t, l6.end, l6.end + 0.3));
    arrow(ctx, gx, gy + 190, gx, gy + 40, LIME, 14, pa);
    title(ctx, 'DRÜCKEN', gx - 20, gy + 260, 64, LIME, { alpha: pa, stroke: false, glow: 14 });
    // Vorderrad zeigt nach links
    const la = seg(t, wordT(6, 'links'), wordT(6, 'links') + 0.3);
    const fx = W / 2, fy = 1620 - 40 * 5.2;
    arrow(ctx, fx - 40, fy - 420, fx - 300, fy - 520, LIME, 14, la);
    title(ctx, 'LINKS', fx - 300, fy - 600, 90, LIME, { alpha: la, glow: 16 });
    step(ctx, 1, seg(t, l5.start + 0.2, l5.start + 0.5));
    label(ctx, 'RECHTEN LENKER NACH VORN', seg(t, l5.start + 0.4, l5.start + 0.7), LIME, 560);
  };

  S.physics = (ctx, t) => {
    bg(ctx);
    const GY = 1420, CX = W / 2;
    ground(ctx, GY);
    const l7 = L[7], l8 = L[8], l9 = L[9];
    // Aufstandspunkt laeuft nach links weg, Schwerpunkt bleibt
    const dx = 120 * easeInOut(seg(t, l7.start + 0.4, l7.end - 0.2));
    const s = 1.3;
    let lean = Math.atan(dx / (COG_H * s));
    lean += 0.42 * easeInOut(seg(t, wordT(9, 'kippt'), wordT(9, 'kippt') + 0.8));
    const px = CX - dx;
    bikeRear(ctx, px, GY, s, lean, { patch: 1, cog: seg(t, l8.start, l8.start + 0.3) });
    // Pfeil: Reifen nach links
    const ra = seg(t, l7.start + 0.3, l7.start + 0.6) * (1 - seg(t, l8.start, l8.start + 0.3));
    arrow(ctx, CX + 40, GY + 70, CX - 200, GY + 70, LIME, 12, ra);
    mono(ctx, 'REIFEN', CX - 80, GY + 140, 30, LIME, { align: 'center', alpha: ra, spacing: 4 });
    // Schwerpunkt bleibt: senkrechte Linie
    const ca = seg(t, l8.start + 0.2, l8.start + 0.5) * (1 - seg(t, l9.start + 0.2, l9.start + 0.5));
    if (ca > 0) {
      ctx.save(); ctx.globalAlpha = ca;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(CX, GY); ctx.lineTo(CX, 700); ctx.stroke();
      ctx.restore();
      mono(ctx, 'SCHWERPUNKT WILL GERADEAUS', CX, 640, 30, '#fff', { align: 'center', alpha: ca, spacing: 3 });
    }
    // Kippt nach rechts
    const ka = seg(t, wordT(9, 'kippt'), wordT(9, 'kippt') + 0.3);
    arcArrow(ctx, px, GY, 760, -Math.PI / 2 - 0.05, -Math.PI / 2 + 0.55, LIME, 14, ka);
    title(ctx, 'RECHTS', CX + 300, 760, 96, LIME, { alpha: ka, glow: 16 });
    step(ctx, t < l9.start ? 2 : 3, seg(t, l7.start + 0.2, l7.start + 0.5));
  };

  S.flank = (ctx, t) => {
    bg(ctx);
    const l = L[10], tF = wordT(10, 'flanke'), tB = wordT(10, 'bogen');
    // Reifen-Querschnitte: aufrecht (links) und schraeg (rechts); runde Lauffläche
    const gy = 1000, lean = 0.65 * easeOut(seg(t, l.start + 0.2, l.start + 0.9));
    ground(ctx, gy, 0.9);
    const tire = (cx, ang, hl) => {
      const R0 = 105;
      ctx.save();
      ctx.translate(cx, gy); ctx.scale(1.55, 1.55); ctx.translate(0, -R0); ctx.rotate(ang);
      ctx.fillStyle = '#121212';
      ctx.beginPath(); ctx.arc(0, 0, R0, 0, Math.PI); ctx.lineTo(-R0, -120); ctx.lineTo(R0, -120); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a3d42'; rr(ctx, -70, -160, 140, 50, 8); ctx.fill();
      ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 4;
      for (let k = -3; k <= 3; k++) { const a = Math.PI / 2 + k * 0.32; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R0 - 22), Math.sin(a) * (R0 - 22)); ctx.lineTo(Math.cos(a) * (R0 - 4), Math.sin(a) * (R0 - 4)); ctx.stroke(); }
      if (hl > 0) {
        ctx.globalAlpha = hl;
        ctx.strokeStyle = LIME; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.shadowColor = LIME; ctx.shadowBlur = 18;
        const c = Math.PI / 2 - ang;
        ctx.beginPath(); ctx.arc(0, 0, R0 - 2, c - 0.2, c + 0.2); ctx.stroke();
      }
      ctx.restore();
    };
    const fa = seg(t, tF, tF + 0.3);
    tire(W / 2 - 230, 0, 1);
    tire(W / 2 + 230, lean, 1);
    mono(ctx, 'AUFRECHT: MITTE', W / 2 - 230, gy + 70, 26, '#bbb', { align: 'center', spacing: 3 });
    mono(ctx, 'SCHRÄG: FLANKE', W / 2 + 230, gy + 70, 26, LIME, { align: 'center', alpha: 0.4 + 0.6 * fa, spacing: 3 });
    const cx = W / 2;
    // Bogen von oben
    const ba = seg(t, tB, tB + 0.3);
    if (ba > 0) {
      const k = easeOut(seg(t, tB, tB + 1.0));
      ctx.save(); ctx.globalAlpha = ba;
      ctx.strokeStyle = LIME; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.shadowColor = LIME; ctx.shadowBlur = 16;
      ctx.setLineDash([2, 24]);
      ctx.beginPath(); ctx.arc(cx + 300, 1500, 300, Math.PI, Math.PI + Math.PI / 2 * k); ctx.stroke();
      ctx.restore();
      const a = Math.PI + Math.PI / 2 * k;
      bikeTop(ctx, cx + 300 + 300 * Math.cos(a), 1500 + 300 * Math.sin(a), a + Math.PI, 1.3, 0.05);
      mono(ctx, 'BOGEN', cx + 300, 1560, 34, LIME, { align: 'center', alpha: ba, spacing: 4 });
    }
  };

  S.speed = (ctx, t) => {
    bg(ctx);
    const l = L[11];
    const v = 30 * easeOut(seg(t, l.start + 0.2, wordT(11, 'dreißig') + 0.4));
    gauge(ctx, W / 2, 1000, 330, v);
    label(ctx, 'AB CA. 30 KM/H', seg(t, wordT(11, 'dreißig'), wordT(11, 'dreißig') + 0.3), LIME, 1560);
  };

  S.panic = (ctx, t) => {
    curveRoad(ctx);
    const l12 = L[12], l13 = L[13];
    const T0 = l12.start;
    // faehrt ein, ab "steif" geradeaus weiter
    const tStiff = wordT(13, 'steif');
    const sOf = tt => 300 + 260 * (tt - T0);
    let x, y, rot = 0;
    const sStiff = sOf(tStiff);
    const L1 = 2050 - KR.yTop;
    if (sOf(t) < Math.min(sStiff, L1 + 40)) {
      const p = curvePose(sOf(t)); x = p.x; y = p.y; rot = p.a + Math.PI / 2;
    } else {
      const s0 = Math.min(sStiff, L1 + 40), p = curvePose(s0);
      const d = 260 * (t - (T0 + (s0 - 300) / 260));
      const stop = Math.min(d, 640);
      x = p.x + Math.cos(p.a) * stop; y = p.y + Math.sin(p.a) * stop; rot = p.a + Math.PI / 2;
    }
    // Rote Strecke geradeaus
    const ga = seg(t, wordT(13, 'geradeaus'), wordT(13, 'geradeaus') + 0.3);
    if (ga > 0) {
      ctx.save(); ctx.globalAlpha = ga;
      ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.setLineDash([2, 24]); ctx.lineCap = 'round'; ctx.shadowColor = RED; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(KR.x, 1300); ctx.lineTo(KR.x, 300); ctx.stroke();
      ctx.restore();
    }
    bikeTop(ctx, x, y, rot, 1.8, 0, { color: t > tStiff ? RED : LIME });
    // Schreck
    const pa = seg(t, wordT(12, 'erschrickst'), wordT(12, 'erschrickst') + 0.2);
    if (pa > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 12);
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.7);
      g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(255,0,0,${0.35 * pa * pulse})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      title(ctx, '!', x + 120, y - 170, 160, RED, { alpha: pa * (t < tStiff + 2 ? 1 : 0), glow: 24 });
    }
    label(ctx, t < tStiff ? 'SCHRECKMOMENT' : 'STEIF = GERADEAUS', seg(t, T0 + 0.6, T0 + 0.9), t < tStiff ? '#fff' : RED);
  };

  S.evade = (ctx, t) => {
    ctx.fillStyle = '#0B140F'; ctx.fillRect(0, 0, W, H);
    const pts = []; for (let y = 2100; y > -100; y -= 20) pts.push({ x: W / 2, y });
    roadAlong(ctx, pts, 170);
    const l = L[14], T0 = l.start;
    // Hindernis
    const oy = 820;
    ctx.fillStyle = '#6b5d4a'; ctx.beginPath(); ctx.ellipse(W / 2 + 40, oy, 90, 50, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#857560'; ctx.beginPath(); ctx.ellipse(W / 2 + 20, oy - 12, 50, 26, 0.2, 0, Math.PI * 2); ctx.fill();
    mono(ctx, 'HINDERNIS', W / 2 + 40, oy - 90, 26, '#ddd', { align: 'center', spacing: 3 });
    // Bike faehrt hoch, weicht links aus
    const y = 1750 - 330 * (t - T0);
    const off = -150 * Math.exp(-Math.pow((y - oy) / 260, 2));
    const yA = y + 10, offA = -150 * Math.exp(-Math.pow((yA - oy) / 260, 2));
    const rot = Math.atan2(off - offA, 10);
    // Ausweichlinie
    const la = seg(t, T0 + 0.2, T0 + 0.5);
    ctx.save(); ctx.globalAlpha = la;
    ctx.strokeStyle = LIME; ctx.lineWidth = 9; ctx.setLineDash([2, 22]); ctx.lineCap = 'round'; ctx.shadowColor = LIME; ctx.shadowBlur = 14;
    ctx.beginPath();
    for (let yy = 1750; yy > 200; yy -= 10) { const o = -150 * Math.exp(-Math.pow((yy - oy) / 260, 2)); yy === 1750 ? ctx.moveTo(W / 2 + o, yy) : ctx.lineTo(W / 2 + o, yy); }
    ctx.stroke();
    ctx.restore();
    bikeTop(ctx, W / 2 + off, y, rot, 1.8, -rot * 0.4);
    label(ctx, 'BEWUSST GEGENLENKEN', seg(t, wordT(14, 'gegenlenkt'), wordT(14, 'gegenlenkt') + 0.3));
  };

  S.practice = (ctx, t) => {
    ctx.fillStyle = '#0B140F'; ctx.fillRect(0, 0, W, H);
    const l = L[15];
    const k = (t - l.start);
    const pts = []; for (let y = 2100; y > -100; y -= 20) pts.push({ x: W / 2 + 120 * Math.sin((y + k * 160) / 380), y });
    roadAlong(ctx, pts, 160);
    const yb = 1250, xb = W / 2 + 120 * Math.sin((yb + k * 160) / 380);
    const xb2 = W / 2 + 120 * Math.sin((yb - 10 + k * 160) / 380);
    bikeTop(ctx, xb, yb, Math.atan2(xb2 - xb, 10), 1.8, 0);
    label(ctx, 'LEERE STRASSE · RUHIGES TEMPO', seg(t, l.start + 0.3, l.start + 0.6));
  };

  S.share = (ctx, t) => {
    bg(ctx);
    const l = L[16], T0 = l.start;
    const px = W / 2, py = 1080, pw = 520, ph = 980;
    const rise = easeOut(seg(t, T0, T0 + 0.5));
    ctx.save();
    ctx.translate(0, (1 - rise) * 300);
    ctx.globalAlpha = rise;
    rr(ctx, px - pw / 2 - 16, py - ph / 2 - 16, pw + 32, ph + 32, 70); ctx.fillStyle = '#2a2d31'; ctx.fill();
    rr(ctx, px - pw / 2, py - ph / 2, pw, ph, 56); ctx.fillStyle = '#121416'; ctx.fill();
    title(ctx, 'Teilen', px - pw / 2 + 50, py - ph / 2 + 110, 52, '#fff', { align: 'left', stroke: false });
    rr(ctx, px - pw / 2 + 40, py - ph / 2 + 160, pw - 80, 60, 16); ctx.fillStyle = '#1f2225'; ctx.fill();
    mono(ctx, 'Suchen', px - pw / 2 + 70, py - ph / 2 + 191, 24, '#666');
    const cols = ['#E07A5F', '#4CC9F0', '#9B5DE5', '#F15BB5', '#F4A261', '#2EC4B6'];
    const names = ['Jonas', 'Kumpel', 'Max', 'Lena', 'Tim', 'Sara'];
    const pick = 1, tapT = wordT(16, 'kumpel');
    names.forEach((n, k) => {
      const cx = px - 150 + (k % 3) * 150, cy = py - 120 + Math.floor(k / 3) * 200;
      const sel = k === pick && t > tapT + 0.2;
      ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.fill();
      title(ctx, n[0], cx, cy, 52, '#fff', { stroke: false });
      if (sel) { ctx.strokeStyle = LIME; ctx.lineWidth = 8; ctx.shadowColor = LIME; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0; }
      mono(ctx, n, cx, cy + 86, 22, sel ? LIME : '#aaa', { align: 'center' });
    });
    const send = seg(t, tapT + 0.6, tapT + 0.8);
    rr(ctx, px - pw / 2 + 40, py + ph / 2 - 150, pw - 80, 96, 24);
    ctx.fillStyle = send > 0 ? LIME : '#2a2d31'; ctx.fill();
    title(ctx, 'SENDEN', px, py + ph / 2 - 102, 52, send > 0 ? '#0b0c0d' : '#666', { stroke: false });
    ctx.restore();
    // Finger
    const fx0 = px + 200, fy0 = 1900;
    const tx = px, ty = py - 120;
    const m = easeInOut(seg(t, T0 + 0.6, tapT + 0.1));
    const press = seg(t, tapT + 0.1, tapT + 0.2) * (1 - seg(t, tapT + 0.25, tapT + 0.4));
    const tx2 = px, ty2 = py + ph / 2 - 102;
    const m2 = easeInOut(seg(t, tapT + 0.5, tapT + 0.9));
    const fx = lerp(lerp(fx0, tx, m), tx2, m2), fy = lerp(lerp(fy0, ty, m), ty2, m2) + press * 10;
    ctx.save();
    ctx.fillStyle = '#E8B48F';
    rr(ctx, fx - 34, fy, 68, 700, 34); ctx.fill();
    ctx.fillStyle = '#F2C9AA'; rr(ctx, fx - 22, fy + 8, 44, 40, 14); ctx.fill();
    ctx.restore();
  };

  S.end = (ctx, t) => {
    bg(ctx);
    const T0 = L[16].end + 0.2;
    const a = seg(t, T0, T0 + 0.3);
    title(ctx, 'KURVENFREUND.', W / 2, 900, 130, LIME, { alpha: a, scale: back(a), stroke: false, glow: 30 });
    mono(ctx, 'FAHRTECHNIK, DIE HÄLT.', W / 2, 1010, 30, '#ddd', { align: 'center', alpha: seg(t, T0 + 0.3, T0 + 0.6), spacing: 4 });
    const b = seg(t, T0 + 0.6, T0 + 0.9);
    ctx.save(); ctx.globalAlpha = b;
    rr(ctx, W / 2 - 190, 1110, 380, 100, 50); ctx.fillStyle = LIME; ctx.fill();
    ctx.restore();
    title(ctx, 'FOLGEN', W / 2, 1160, 56, '#0b0c0d', { alpha: b, stroke: false, scale: 1 + 0.04 * Math.sin(t * 8) * b });
  };

  // Zeile -> Szene
  const MAP = ['hook', 'hook', 'notWheel', 'lean', 'lean', 'push', 'push', 'physics', 'physics', 'physics',
    'flank', 'speed', 'panic', 'panic', 'evade', 'practice', 'share'];
  function sceneAt(t) {
    if (t > L[16].end + 0.2) return 'end';
    return MAP[lineAt(t)];
  }
  // Startzeit jeder Szene
  const START = {};
  MAP.forEach((id, i) => { if (!(id in START)) START[id] = L[i].start; });
  START.end = L[16].end + 0.2;

  let A = null, B = null;
  function render(ctx, t) {
    if (!A) {
      A = document.createElement('canvas'); A.width = W; A.height = H;
      B = document.createElement('canvas'); B.width = W; B.height = H;
    }
    const id = sceneAt(t);
    const st = START[id], fade = 0.3;
    // vorherige Szene fuer Ueberblendung
    const ids = Object.keys(START).sort((a, b) => START[a] - START[b]);
    const prev = ids[ids.indexOf(id) - 1];
    const ca = A.getContext('2d');
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.globalAlpha = 1;
    const k = clamp((t - st) / fade);
    const z = 1 + 0.035 * (1 - easeOut(clamp((t - st) / 0.6)));
    ca.save(); ca.translate(W / 2, H / 2); ca.scale(z, z); ca.translate(-W / 2, -H / 2);
    S[id](ca, t);
    ca.restore();
    if (k < 1 && prev) {
      const cb = B.getContext('2d');
      cb.setTransform(1, 0, 0, 1, 0, 0); cb.globalAlpha = 1;
      S[prev](cb, t);
      ctx.drawImage(B, 0, 0);
      ctx.globalAlpha = k;
      ctx.drawImage(A, 0, 0);
      ctx.globalAlpha = 1;
    } else {
      ctx.drawImage(A, 0, 0);
    }
    // obere Abdunklung fuer Lesbarkeit der Untertitel
    const g = ctx.createLinearGradient(0, 0, 0, 520);
    g.addColorStop(0, 'rgba(0,0,0,0.65)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
    captions(ctx, t);
    grain(ctx, W, H, t, 160);
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }

  return { W, H, DURATION, FPS, render };
})();
