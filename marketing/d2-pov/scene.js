// Video D2: "POV: Du stürzt allein" – Nachtfahrt, Sturz, echte Sturzerkennung der App, 1080x1920
const SCENE = (() => {
  const { LIME, clamp, seg, easeOut, easeInOut, back, lerp, hash, brand } = KF;
  const { txt, band } = PHONE;
  const W = 1080, H = 1920, FPS = 30, DURATION = 19.0;
  const CRASH = 3.7, PH = 5.2, NOT = 10.0, MSG = 13.5, END = 15.4;
  const RED = '#E0201B', AC = '#FF5A1F';

  // Perspektivische Nachtstrasse
  function road(ctx, t) {
    const v = t < CRASH ? 1 : Math.max(0, 1 - (t - CRASH) * 1.4);          // Tempo
    const tilt = t < CRASH ? Math.sin(t * 0.9) * 0.03 : lerp(0.03, 0.42, easeOut(seg(t, CRASH, CRASH + 0.6)));
    const dist = t < CRASH ? t * 9 : CRASH * 9 + (1 - Math.pow(1 - seg(t, CRASH, CRASH + 0.7), 2)) * 3;
    ctx.fillStyle = '#05060A'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, 980); ctx.rotate(tilt);
    // Himmel-Schimmer am Horizont
    const g = ctx.createLinearGradient(0, -980, 0, 0);
    g.addColorStop(0, '#05060A'); g.addColorStop(1, '#141826');
    ctx.fillStyle = g; ctx.fillRect(-1400, -1400, 2800, 1400);
    // Asphalt
    const hy = 0;
    ctx.fillStyle = '#0D0E12';
    ctx.beginPath(); ctx.moveTo(-30, hy); ctx.lineTo(30, hy); ctx.lineTo(1300, 1300); ctx.lineTo(-1300, 1300); ctx.closePath(); ctx.fill();
    // Scheinwerferkegel
    const hl = ctx.createRadialGradient(0, 900, 50, 0, 600, 900);
    hl.addColorStop(0, 'rgba(255,240,200,0.30)'); hl.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = hl; ctx.beginPath(); ctx.moveTo(-30, hy); ctx.lineTo(30, hy); ctx.lineTo(1300, 1300); ctx.lineTo(-1300, 1300); ctx.closePath(); ctx.fill();
    // Randlinien
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-26, hy); ctx.lineTo(-1050, 1300); ctx.moveTo(26, hy); ctx.lineTo(1050, 1300); ctx.stroke();
    // Mittelstreifen
    for (let i = 0; i < 14; i++) {
      const z = ((i - dist) % 14 + 14) % 14 / 14;           // 0 = Horizont, 1 = vorn
      const z2 = z + 0.035; if (z2 > 1) continue;
      const y1 = Math.pow(z, 2.4) * 1300, y2 = Math.pow(z2, 2.4) * 1300;
      const w1 = 3 + z * 26, w2 = 3 + z2 * 26;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.6 * z})`;
      ctx.beginPath(); ctx.moveTo(-w1 / 2, y1); ctx.lineTo(w1 / 2, y1); ctx.lineTo(w2 / 2, y2); ctx.lineTo(-w2 / 2, y2); ctx.fill();
    }
    // Leitpfosten
    for (let i = 0; i < 10; i++) {
      const z = ((i * 1.4 - dist * 0.7) % 14 + 14) % 14 / 14;
      const y = Math.pow(z, 2.4) * 1300, x = 40 + z * 1150, h = 8 + z * 120;
      ctx.fillStyle = `rgba(230,230,230,${0.2 + 0.6 * z})`; ctx.fillRect(x, y - h, 4 + z * 16, h);
      ctx.fillStyle = `rgba(255,150,40,${0.4 + 0.6 * z})`; ctx.fillRect(x, y - h, 4 + z * 16, h * 0.18);
      ctx.fillStyle = `rgba(230,230,230,${0.2 + 0.6 * z})`; ctx.fillRect(-x - (4 + z * 16), y - h, 4 + z * 16, h);
    }
    ctx.restore();
    // Speed-Streifen
    if (v > 0.5) for (let i = 0; i < 18; i++) {
      const p = (hash(i) + t * 1.6) % 1, a = hash(i * 3.7) * Math.PI * 2;
      const r1 = 200 + p * 900, r2 = r1 + 60 + p * 140;
      ctx.strokeStyle = `rgba(255,255,255,${0.12 * p * v})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r1, 980 + Math.sin(a) * r1); ctx.lineTo(W / 2 + Math.cos(a) * r2, 980 + Math.sin(a) * r2); ctx.stroke();
    }
    // Dunkler werden nach dem Sturz
    const dk = seg(t, CRASH + 0.4, PH);
    if (dk > 0) { ctx.fillStyle = `rgba(0,0,0,${0.75 * dk})`; ctx.fillRect(0, 0, W, H); }
  }

  function type(ctx, s, x, y, size, color, t0, t, cps = 26) {
    const n = Math.floor(clamp((t - t0) * cps, 0, s.length));
    if (n <= 0) return;
    txt(ctx, s.slice(0, n), x, y, size, color);
  }

  function render(ctx, t) {
    // Wackeln beim Sturz
    const sh = seg(1 - seg(t, CRASH, CRASH + 0.8), 0, 1);
    ctx.save();
    if (t >= CRASH && sh > 0) ctx.translate((hash(Math.floor(t * 30)) - 0.5) * 60 * sh, (hash(Math.floor(t * 30) + 7) - 0.5) * 60 * sh);
    road(ctx, t);
    ctx.restore();

    // POV-Text
    if (t < CRASH + 0.1) {
      txt(ctx, 'POV:', W / 2, 360, 120, LIME, { alpha: seg(t, 0.05, 0.2) });
      type(ctx, 'DU FÄHRST ALLEIN.', W / 2, 500, 100, '#fff', 0.45, t);
      type(ctx, 'KEINER WEISS,', W / 2, 640, 100, '#fff', 1.6, t);
      type(ctx, 'WO DU GERADE BIST.', W / 2, 760, 100, '#fff', 2.1, t);
    }
    // Sturz
    const fl = 1 - seg(t, CRASH, CRASH + 0.35);
    if (t >= CRASH && fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
    if (t >= CRASH + 0.15 && t < PH + 0.3) {
      const a = seg(t, CRASH + 0.15, CRASH + 0.35) * (1 - seg(t, PH, PH + 0.3));
      txt(ctx, 'STURZ.', W / 2, 860, 260, RED, { alpha: a, scale: back(seg(t, CRASH + 0.15, CRASH + 0.5)) });
      txt(ctx, 'Und jetzt?', W / 2, 1040, 64, '#ddd', { alpha: seg(t, CRASH + 0.8, CRASH + 1.1) * (1 - seg(t, PH, PH + 0.3)), font: 'Inter' });
    }

    // Handy
    if (t >= PH && t < MSG + 0.4) {
      const inn = easeOut(seg(t, PH, PH + 0.7)), out = seg(t, MSG, MSG + 0.4);
      const tr = easeInOut(seg(t, NOT, NOT + 0.35));
      const cd = seg(t, PH + 0.9, NOT - 0.4);                   // Zeitraffer 30 -> 0
      const n = Math.max(0, Math.ceil(30 * (1 - cd)));
      ctx.save(); ctx.globalAlpha = 1 - out;
      PHONE.draw(ctx, W / 2, 1090 + (1 - inn) * 1100 + Math.sin(t * 1.3) * 6, 0.68, (1 - inn) * 0.15, c => {
        if (tr < 1) {
          PHONE.shot(c, IMG.sturz, 1, 390, 844, -780 * tr);
          c.save(); c.translate(-780 * tr, 0);
          c.fillStyle = 'rgb(196,13,13)'; c.fillRect(230, 560, 320, 210);
          const pulse = 1 + 0.06 * (1 - ((cd * 30) % 1));
          txt(c, String(n), 390, 668, 190, '#fff', { scale: pulse });
          c.restore();
        }
        if (tr > 0) {
          PHONE.shot(c, IMG.notruf, 1, 390, 844, 780 * (1 - tr));
          c.save(); c.translate(780 * (1 - tr), 0);
          const p = 0.55 + 0.45 * Math.sin((t - NOT) * 7), a = seg(t, NOT + 0.5, NOT + 0.8);
          PHONE.ring(c, 390, 1270, 740, 96, a * p, LIME);
          PHONE.ring(c, 390, 1374, 740, 96, seg(t, NOT + 1.0, NOT + 1.3) * p, LIME);
          c.restore();
        }
      });
      ctx.restore();
      // Captions
      const c1 = seg(t, PH + 0.5, PH + 0.8) * (1 - seg(t, NOT - 0.2, NOT));
      band(ctx, 'KURVENFREUND', W / 2, 250, 100, AC, '#fff', c1);
      txt(ctx, 'MERKT DEN STURZ.', W / 2, 375, 100, '#fff', { alpha: c1 });
      txt(ctx, 'ZEITRAFFER · 30 SEKUNDEN ZUM REAGIEREN', W / 2, 1830, 30, '#999', { alpha: seg(t, PH + 1.0, PH + 1.3) * (1 - seg(t, NOT - 0.2, NOT)), font: 'Inter' });
      const c2 = seg(t, NOT + 0.2, NOT + 0.5) * (1 - out);
      txt(ctx, 'NOTRUF UND SMS', W / 2, 250, 100, '#fff', { alpha: c2 });
      band(ctx, 'MIT DEINEM STANDORT', W / 2, 375, 92, RED, '#fff', seg(t, NOT + 0.35, NOT + 0.65) * (1 - out));
    }

    // Botschaft
    if (t >= MSG && t < END + 0.2) {
      const a = seg(t, MSG + 0.2, MSG + 0.5) * (1 - seg(t, END - 0.2, END));
      txt(ctx, 'DAMIT DICH', W / 2, 820, 150, '#fff', { alpha: a, scale: back(seg(t, MSG + 0.2, MSG + 0.6)) });
      band(ctx, 'JEMAND FINDET.', W / 2, 1000, 150, AC, '#fff', seg(t, MSG + 0.5, MSG + 0.8) * (1 - seg(t, END - 0.2, END)));
    }
    if (t >= END) PHONE.endCard(ctx, t, END, W, 'Sturzerkennung · SOS · Kurvenrouten', 'Sturzerkennung läuft, solange die App offen ist.');

    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
