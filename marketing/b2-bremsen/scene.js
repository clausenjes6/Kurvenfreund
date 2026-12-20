// Video B2: "Bremsen in Schräglage" – Erklaervideo 1080x1920, Laenge aus data.js (Sprecher Otto)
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
    ['schräglage'], ['bremse', 'liegst'], ['grip'], ['kreis'], ['ganzen'],
    ['hart'], ['mehr'], ['vorderrad', 'vorwarnung'], ['stellt'], ['gegenverkehr'],
    ['aufrichten', 'bremsen'], ['sanft', 'langsam'], ['gerader'], ['physik'], ['bevor'], ['kumpel'],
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
  const S = {};
  const LAST = L.length - 1;
  // ---------- Zusatz-Helfer (B2/B3) ----------
  const AMBER = '#FFB020';
  // Pose auf der Kurvenstrasse mit Spurversatz (positiv = rechts der Fahrtrichtung)
  function laneP(s, off = 75) {
    const p = curvePose(s), n = p.a + Math.PI / 2;
    return { x: p.x + Math.cos(n) * off, y: p.y + Math.sin(n) * off, a: p.a, rot: p.a + Math.PI / 2 };
  }
  // Blicklinie vom Helm zum Ziel
  function gaze(ctx, x0, y0, x1, y1, color = LIME, a = 1, t = 0) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = 16;
    ctx.setLineDash([2, 22]); ctx.lineDashOffset = -t * 90;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.setLineDash([]);
    // Ziel-Ring
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x1, y1, 34 + 4 * Math.sin(t * 6), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Auge (Symbol)
  function eye(ctx, x, y, s, color = '#fff', a = 1) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(0, -52, 60, 0); ctx.quadraticCurveTo(0, 52, -60, 0); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function check(ctx, x, y, s, a) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = LIME; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = LIME; ctx.shadowBlur = 24;
    const k = easeOut(clamp(a));
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.3, y + s * 0.7 * Math.min(1, k * 2)); 
    if (k > 0.5) ctx.lineTo(x - s * 0.3 + (s * 1.3) * (k - 0.5) * 2, y + s * 0.7 - (s * 1.5) * (k - 0.5) * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Baum von oben
  function tree(ctx, x, y, r, hi = 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(x + 14, y + 16, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d3a28'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#27503a'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, Math.PI * 2); ctx.fill();
    if (hi > 0) {
      ctx.save(); ctx.globalAlpha = hi; ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.shadowColor = RED; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.arc(x, y, r + 16, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  // Auto von oben (Front zeigt nach oben)
  function car(ctx, x, y, rot, color = '#c9ced6') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, -52, -100, 116, 212, 26); ctx.fill();
    ctx.fillStyle = color; rr(ctx, -58, -110, 116, 220, 28); ctx.fill();
    ctx.fillStyle = '#1a1d21'; rr(ctx, -46, -62, 92, 46, 12); ctx.fill(); rr(ctx, -46, 40, 92, 34, 10); ctx.fill();
    ctx.fillStyle = '#fff6c8'; ctx.shadowColor = '#fff6c8'; ctx.shadowBlur = 16;
    rr(ctx, -50, -112, 26, 10, 4); ctx.fill(); rr(ctx, 24, -112, 26, 10, 4); ctx.fill();
    ctx.restore();
  }
  function flashAt(ctx, x, y, tau, r = 260) {
    if (tau < 0 || tau > 0.4) return;
    const a = 1 - tau / 0.4;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${0.9 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function redPulse(ctx, a, t) {
    if (a <= 0) return;
    const pulse = 0.5 + 0.5 * Math.sin(t * 12);
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.7);
    g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(255,0,0,${0.35 * a * pulse})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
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

  S.share = (ctx, t) => {
    bg(ctx);
    const l = L[LAST], T0 = l.start;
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
    const pick = 1, tapT = wordT(LAST, 'kumpel');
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
    const T0 = L[LAST].end + 0.2;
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
  const MAP = ['hook', 'hook', 'tire', 'circle', 'circle', 'circle', 'circle', 'slide', 'standup', 'wide',
    'trail', 'trail', 'trail', 'abs', 'before', 'share'];
  function sceneAt(t) {
    if (t > L[LAST].end + 0.2) return 'end';
    return MAP[lineAt(t)];
  }
  // Startzeit jeder Szene
  const START = {};
  MAP.forEach((id, i) => { if (!(id in START)) START[id] = L[i].start; });
  START.end = L[LAST].end + 0.2;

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
