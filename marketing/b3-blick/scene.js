// Video B3: "Blickführung" – Erklaervideo 1080x1920, Laenge aus data.js (Sprecher Otto)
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
    ['hinschaust'], ['kurvenunfälle'], ['baum'], ['starrst', 'genau'], ['zielfixierung'],
    ['augen'], ['blick'], ['vermeiden'], ['hinwillst'], ['kurvenausgang'],
    ['nicht'], ['ruhiger', 'runder'], ['trainieren'], ['lücke'], ['kurve'], ['kumpel'],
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
    ctx.fillStyle = '#2c5a3c'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d7a52'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, Math.PI * 2); ctx.fill();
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
  const MAP = ['hook', 'hook', 'fix', 'fix', 'term', 'chain', 'chain', 'rule', 'rule', 'far',
    'far', 'lines', 'lines', 'gap', 'practice', 'share'];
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
