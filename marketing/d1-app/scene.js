// Video D1: App-Werbung "Diese App sollte jeder Biker haben" – echte Screenshots im Handy, 1080x1920
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, rr, brand } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 26.5;
  const AC = '#FF5A1F', BG = '#0E0E0F';
  // Handy: Screenshot 780x1688, skaliert
  const SC = 0.74, SW = 780 * SC, SH = 1688 * SC, PX = W / 2, PY = 1075;

  // Szenen: [start, ende, screenshot, caption zeilen, akzentzeile, callout {x,y,r} in Screenshot-Pixeln]
  const S = [
    { a: 2.0, b: 3.55, img: '01-start', cap: null, call: { x: 390, y: 633, r: 120, wide: 330 } },
    { a: 3.55, b: 6.3, img: '02-route', cap: ['KURVEN', 'STATT AUTOBAHN'], hi: 0, call: { x: 165, y: 1269, r: 90, wide: 105 }, zoom: { x: 390, y: 560, k: 1.15 } },
    { a: 6.3, b: 9.2, img: '06-sturz', cap: ['MERKT,', 'WENN DU STÜRZT'], hi: 1, crash: true },
    { a: 9.2, b: 11.4, img: '08-tacho', cap: ['JEDE FAHRT', 'AUFGEZEICHNET'], hi: 1, call: { x: 390, y: 260, r: 80, wide: 340 } },
    { a: 11.4, b: 13.6, img: '03-fahrten', cap: ['DEINE KILOMETER.', 'DEINE STATISTIK.'], hi: 0, call: { x: 390, y: 250, r: 110, wide: 340 } },
    { a: 13.6, b: 15.8, img: '05-sos', cap: ['SOS MIT', 'DEINEM STANDORT'], hi: 0, ring: { x: 390, y: 435, r: 250 } },
    { a: 15.8, b: 18.0, img: '04-unterwegs', cap: ['WERKSTATT · TANKEN', 'PANNENHILFE'], hi: 1, call: { x: 390, y: 210, r: 45, wide: 350 } },
    { a: 18.0, b: 20.2, img: '07-garage', cap: ['DEINE DATEN', 'BLEIBEN BEI DIR'], hi: 1 },
  ];
  const LIST_A = 20.2, END_A = 22.6;
  const FEAT = ['Kurvenreiche Routen', 'Sturzerkennung', 'SOS mit Standort', 'Fahrtenbuch & Statistik', 'Werkstatt, Tanken, Pannenhilfe'];

  function txt(ctx, s, x, y, size, color, o = {}) {
    const { align = 'center', alpha = 1, scale = 1, font = 'Anton', rot = 0 } = o;
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
    ctx.font = font === 'Anton' ? `${size}px Anton` : `800 ${size}px Inter`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, 0, 0); ctx.restore();
  }

  function bg(ctx, t, flash) {
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    // langsam wandernder oranger Schein
    const gx = W / 2 + Math.sin(t * 0.4) * 220, gy = 1150 + Math.cos(t * 0.3) * 160;
    const g = ctx.createRadialGradient(gx, gy, 50, gx, gy, 900);
    g.addColorStop(0, flash > 0 ? `rgba(220,20,20,${0.35 + 0.4 * flash})` : 'rgba(255,90,31,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Kurvenlinien im Hintergrund (Strassen-Motiv)
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 3;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      for (let x = -40; x <= W + 40; x += 20) {
        const y = 300 + k * 290 + Math.sin(x / 170 + t * 0.6 + k) * 70;
        x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Bild in Screen-Koordinaten (0..780, 0..1688) zeichnen
  function screen(ctx, s, t, dx) {
    const img = IMG[s.img]; if (!img) return;
    ctx.save(); ctx.translate(dx, 0);
    let k = 1, zx = 390, zy = 844;
    if (s.zoom) { const z = easeInOut(seg(t, s.a + 0.5, s.b - 0.2)); k = lerp(1, s.zoom.k, z); zx = s.zoom.x; zy = s.zoom.y; }
    else { k = 1 + 0.04 * seg(t, s.a, s.b); }
    ctx.translate(zx, zy); ctx.scale(k, k); ctx.translate(-zx, -zy);
    ctx.drawImage(img, 0, 0, 780, 1688);
    if (s.crash) {
      // eigener Countdown ueber der Zahl
      const n = 30 - Math.floor(clamp(t - s.a - 0.3, 0, 9));
      ctx.fillStyle = 'rgb(196,13,13)'; ctx.fillRect(250, 560, 280, 210);
      txt(ctx, String(n), 390, 668, 190, '#fff', { scale: 1 + 0.08 * (1 - ((t - s.a - 0.3) % 1 + 1) % 1) });
    }
    const c = s.call;
    if (c) {
      const p = seg(t, s.a + 0.5, s.a + 0.9), puls = 0.5 + 0.5 * Math.sin((t - s.a) * 7);
      if (p > 0) {
        ctx.save(); ctx.globalAlpha = p * (0.55 + 0.45 * puls); ctx.strokeStyle = LIME; ctx.lineWidth = 9;
        rr(ctx, c.x - c.wide, c.y - c.r * 0.62, c.wide * 2, c.r * 1.24, 30); ctx.stroke(); ctx.restore();
      }
    }
    const r = s.ring;
    if (r) for (let i = 0; i < 3; i++) {
      const ph = ((t - s.a) * 0.9 + i / 3) % 1;
      ctx.save(); ctx.globalAlpha = (1 - ph) * 0.7; ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.95 + ph * 0.55), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }

  function phone(ctx, t, x, y, scale, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
    const bw = SW + 34, bh = SH + 34;
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 30;
    ctx.fillStyle = '#050505'; rr(ctx, -bw / 2, -bh / 2, bw, bh, 78); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#3a3a3c'; ctx.lineWidth = 5; rr(ctx, -bw / 2, -bh / 2, bw, bh, 78); ctx.stroke();
    // Bildschirm
    ctx.save(); rr(ctx, -SW / 2, -SH / 2, SW, SH, 60); ctx.clip();
    ctx.translate(-SW / 2, -SH / 2); ctx.scale(SC, SC);
    ctx.fillStyle = '#121212'; ctx.fillRect(0, 0, 780, 1688);
    // aktuelle + Uebergang (Wisch nach links)
    let cur = 0; for (let i = 0; i < S.length; i++) if (t >= S[i].a) cur = i;
    const s = S[cur], tr = cur > 0 ? easeInOut(seg(t, s.a, s.a + 0.35)) : 1;
    if (tr < 1) screen(ctx, S[cur - 1], t, -780 * tr);
    screen(ctx, s, t, 780 * (1 - tr));
    ctx.restore();
    // Dynamic Island
    ctx.fillStyle = '#000'; rr(ctx, -70, -SH / 2 + 18, 140, 38, 19); ctx.fill();
    ctx.restore();
  }

  function caption(ctx, t) {
    let cur = -1; for (let i = 0; i < S.length; i++) if (t >= S[i].a && t < S[i].b) cur = i;
    if (cur < 0 || !S[cur].cap) return;
    const s = S[cur];
    s.cap.forEach((line, i) => {
      const a = seg(t, s.a + 0.05 + i * 0.12, s.a + 0.3 + i * 0.12), out = 1 - seg(t, s.b - 0.15, s.b);
      const y = 250 + i * 118, hi = i === s.hi;
      if (hi) {
        ctx.save(); ctx.globalAlpha = a * out; ctx.font = '104px Anton';
        const w = ctx.measureText(line).width + 44;
        ctx.fillStyle = s.crash ? '#E0201B' : AC; rr(ctx, W / 2 - w / 2 * easeOut(a), y - 64, w * easeOut(a), 124, 14); ctx.fill(); ctx.restore();
      }
      txt(ctx, line, W / 2, y + 4, 104, '#fff', { alpha: a * out, scale: lerp(0.85, 1, easeOut(a)) });
    });
  }

  function render(ctx, t) {
    const cs = S[2], flash = t >= cs.a && t < cs.b ? Math.max(1 - seg(t, cs.a, cs.a + 0.5), 0.25 * (0.5 + 0.5 * Math.sin(t * 9))) : 0;
    bg(ctx, t, flash);

    // Hook
    if (t < 2.6) {
      const L = [['DIESE APP', 0.1, '#fff'], ['SOLLTE JEDER', 0.55, '#fff'], ['BIKER HABEN.', 1.0, AC]];
      const up = easeInOut(seg(t, 1.9, 2.5));
      L.forEach(([s, ta, c], i) => {
        const a = seg(t, ta, ta + 0.25);
        txt(ctx, s, W / 2, lerp(760 + i * 190, 120 + i * 60, up), lerp(185, 60, up), c, { alpha: a * (1 - up), scale: back(a) });
      });
    }

    // Handy
    if (t >= 1.9 && t < LIST_A + 0.6) {
      const inn = easeOut(seg(t, 1.9, 2.6)), out = easeInOut(seg(t, LIST_A, LIST_A + 0.5));
      let shake = 0;
      if (flash > 0.3) shake = (hash(Math.floor(t * 30)) - 0.5) * 26 * (1 - seg(t, cs.a, cs.a + 0.6));
      const y = PY + (1 - inn) * 1200 + out * 0 + Math.sin(t * 1.3) * 8;
      const sc = lerp(1, 0.42, out), x = lerp(PX, 250, out) + shake;
      phone(ctx, t, x, lerp(y, 1000, out), sc, (1 - inn) * 0.18 + Math.sin(t * 0.9) * 0.012);
    }
    caption(ctx, t);

    // Feature-Liste
    if (t >= LIST_A && t < END_A + 0.3) {
      const out = 1 - seg(t, END_A, END_A + 0.3);
      phone(ctx, t, 250, 1000, 0.42, 0);
      txt(ctx, 'ALLES IN', W / 2, 260, 120, '#fff', { alpha: seg(t, LIST_A + 0.1, LIST_A + 0.35) * out });
      txt(ctx, 'EINER APP.', W / 2, 390, 120, AC, { alpha: seg(t, LIST_A + 0.25, LIST_A + 0.5) * out });
      FEAT.forEach((f, i) => {
        const ta = LIST_A + 0.4 + i * 0.28, a = seg(t, ta, ta + 0.22) * out;
        if (a <= 0) return;
        const y = 690 + i * 130, x = 500 + (1 - easeOut(a)) * 80;
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = LIME; ctx.beginPath(); ctx.arc(x + 25, y, 30, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(x + 11, y + 1); ctx.lineTo(x + 21, y + 12); ctx.lineTo(x + 40, y - 11); ctx.stroke();
        ctx.restore();
        const words = f.split(', ');
        txt(ctx, f.length > 20 ? f.replace(', Pannenhilfe', ',').replace(' & Statistik', ' &') : f, x + 80, y - (f.length > 20 ? 22 : 0), 44, '#fff', { align: 'left', alpha: a, font: 'Inter' });
        if (f.length > 20) txt(ctx, f.includes('Pannen') ? 'Pannenhilfe' : 'Statistik', x + 80, y + 30, 44, '#fff', { align: 'left', alpha: a, font: 'Inter' });
      });
    }

    // Ende
    if (t >= END_A) {
      const a = seg(t, END_A, END_A + 0.4);
      const ic = IMG.icon, s = back(a) * (1 + 0.02 * Math.sin(t * 3));
      if (ic) {
        ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 640); ctx.scale(s, s);
        ctx.shadowColor = 'rgba(255,90,31,0.6)'; ctx.shadowBlur = 90;
        rr(ctx, -170, -170, 340, 340, 76); ctx.clip(); ctx.drawImage(ic, -170, -170, 340, 340); ctx.restore();
      }
      txt(ctx, 'KURVENFREUND', W / 2, 960, 150, '#fff', { alpha: seg(t, END_A + 0.3, END_A + 0.6) });
      txt(ctx, 'Die App für Biker', W / 2, 1075, 52, '#bbb', { alpha: seg(t, END_A + 0.5, END_A + 0.8), font: 'Inter' });
      const c = seg(t, END_A + 0.9, END_A + 1.2), pu = 1 + 0.04 * Math.sin(t * 7);
      if (c > 0) {
        ctx.save(); ctx.globalAlpha = c; ctx.translate(W / 2, 1290); ctx.scale(back(c) * pu, back(c) * pu);
        ctx.fillStyle = AC; rr(ctx, -330, -85, 660, 170, 85); ctx.fill(); ctx.restore();
        txt(ctx, 'LINK IN DER BIO', W / 2, 1294, 96, '#fff', { alpha: c, scale: back(c) * pu });
        txt(ctx, '▲', W / 2, 1140 - 18 * Math.abs(Math.sin(t * 4)), 0, AC, { alpha: 0 });
      }
      const d = seg(t, END_A + 1.8, END_A + 2.1);
      txt(ctx, 'SPEICHERN FÜR DIE NÄCHSTE TOUR', W / 2, 1480, 58, LIME, { alpha: d });
    }

    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
