// Video D3: "Gleiches Ziel. Andere Tour." – Schnellste vs. Kurvenreich, echte App-Routen, 1080x1920
const SCENE = (() => {
  const { LIME, seg, easeOut, easeInOut, back, lerp, brand } = KF;
  const { txt, band } = PHONE;
  const W = 1080, H = 1920, FPS = 30, DURATION = 17.0;
  const AC = '#FF5A1F', GREY = '#8A8A8E';
  const IN = 1.8, ST1 = 5.6, ST2 = 9.4, CTA = 11.6, END = 13.3;
  const PS = 0.56, PY = 995, LX = 270, RX = 810;

  function bg(ctx, t) {
    ctx.fillStyle = '#0B0B0C'; ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = '#140D09'; ctx.fillRect(W / 2, 0, W / 2, H);
    const g = ctx.createRadialGradient(RX, 950, 40, RX, 950, 800);
    g.addColorStop(0, 'rgba(255,90,31,0.30)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(LX, 950, 40, LX, 950, 700);
    g2.addColorStop(0, 'rgba(140,140,150,0.12)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  }

  function pill(ctx, s, x, y, fill, color, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '54px Anton';
    const w = ctx.measureText(s).width + 56;
    ctx.fillStyle = fill; KF.rr(ctx, x - w / 2, y - 42, w, 84, 42); ctx.fill(); ctx.restore();
    txt(ctx, s, x, y + 3, 54, color, { alpha: a });
  }

  function statRow(ctx, t, a0, label, lv, rv, lmax, fmt, unit) {
    const a = seg(t, a0, a0 + 0.3), p = easeOut(seg(t, a0 + 0.2, a0 + 1.3));
    if (a <= 0) return;
    txt(ctx, label, W / 2, 1500, 40, '#ccc', { alpha: a, font: 'Inter' });
    [[LX, lv, GREY], [RX, rv, AC]].forEach(([x, v, c]) => {
      const bw = 400, frac = Math.min(1, v / lmax);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,255,255,0.08)'; KF.rr(ctx, x - bw / 2, 1545, bw, 26, 13); ctx.fill();
      ctx.fillStyle = c; KF.rr(ctx, x - bw / 2, 1545, Math.max(26, bw * frac * p), 26, 13); ctx.fill(); ctx.restore();
      txt(ctx, fmt(v * p) + unit, x, 1625, 72, c === AC ? '#fff' : '#bbb', { alpha: a });
    });
  }

  function render(ctx, t) {
    bg(ctx, t);
    // Trennlinie mit VS
    const dv = seg(t, IN, IN + 0.5);
    if (dv > 0 && t < END) {
      ctx.save(); ctx.globalAlpha = dv * 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - 1, 430, 2, 1150 * dv); ctx.restore();
    }

    // Hook
    const up = easeInOut(seg(t, IN - 0.2, IN + 0.4));
    if (t < END) {
      txt(ctx, 'GLEICHES ZIEL.', W / 2, lerp(800, 225, up), lerp(160, 84, up), '#fff', { alpha: seg(t, 0.1, 0.35), scale: back(seg(t, 0.1, 0.4)) });
      band(ctx, 'ANDERE TOUR.', W / 2, lerp(1000, 322, up), lerp(160, 84, up), AC, '#fff', seg(t, 0.75, 1.05));
    }

    // Handys
    if (t >= IN && t < END + 0.4) {
      const a = easeOut(seg(t, IN, IN + 0.6)), o = 1 - seg(t, END, END + 0.4);
      const z = easeInOut(seg(t, IN + 0.8, ST1)), k = lerp(1, 1.18, z);
      const bob = Math.sin(t * 1.4) * 6;
      ctx.save(); ctx.globalAlpha = o;
      PHONE.draw(ctx, lerp(-400, LX, a), PY + bob, PS, -0.02 * (1 - a), c => PHONE.shot(c, IMG.fast, k, 390, 600));
      PHONE.draw(ctx, lerp(W + 400, RX, a), PY - bob, PS, 0.02 * (1 - a), c => PHONE.shot(c, IMG.curvy, k, 390, 600));
      ctx.restore();
      pill(ctx, 'A · SCHNELLSTE', LX, 455, '#2a2a2d', '#ddd', seg(t, IN + 0.5, IN + 0.8) * o);
      pill(ctx, 'B · KURVENREICH', RX, 455, AC, '#fff', seg(t, IN + 0.65, IN + 0.95) * o);
    }

    // Zahlen (echt aus der App)
    if (t >= ST1 && t < ST2) {
      const o = 1 - seg(t, ST2 - 0.25, ST2);
      ctx.save(); ctx.globalAlpha = o;
      statRow(ctx, t, ST1, 'KURVEN PRO KILOMETER', 23, 194, 194, v => Math.round(v), '°');
      ctx.restore();
      const s = seg(t, ST1 + 1.6, ST1 + 1.9);
      if (s > 0) {
        ctx.save(); ctx.globalAlpha = s * o; ctx.translate(W / 2, 995); ctx.rotate(-0.06); ctx.scale(back(s), back(s));
        ctx.fillStyle = LIME; KF.rr(ctx, -380, -110, 760, 220, 24); ctx.fill(); ctx.restore();
        txt(ctx, '8X MEHR', W / 2, 950, 120, '#111', { alpha: s * o, scale: back(s), rot: -0.06 });
        txt(ctx, 'KURVEN', W / 2, 1055, 90, '#111', { alpha: s * o, scale: back(s), rot: -0.06 });
      }
    }
    if (t >= ST2 && t < CTA + 0.1) {
      const o = 1 - seg(t, CTA - 0.2, CTA);
      ctx.save(); ctx.globalAlpha = o;
      statRow(ctx, t, ST2, 'STRECKE', 67.5, 47.0, 67.5, v => v.toFixed(1).replace('.', ','), ' KM');
      ctx.restore();
      const s = seg(t, ST2 + 1.2, ST2 + 1.5);
      if (s > 0) {
        ctx.save(); ctx.globalAlpha = s * o; ctx.translate(W / 2, 995); ctx.rotate(0.05); ctx.scale(back(s), back(s));
        ctx.fillStyle = '#fff'; KF.rr(ctx, -400, -110, 800, 220, 24); ctx.fill(); ctx.restore();
        txt(ctx, '20 KM WENIGER', W / 2, 950, 100, '#111', { alpha: s * o, scale: back(s), rot: 0.05 });
        txt(ctx, 'MEHR FAHRSPASS', W / 2, 1055, 84, AC, { alpha: s * o, scale: back(s), rot: 0.05 });
      }
    }
    // Kommentar-Frage
    if (t >= CTA && t < END) {
      const a = seg(t, CTA, CTA + 0.3), o = 1 - seg(t, END - 0.2, END);
      txt(ctx, 'A ODER B?', W / 2, 1565, 120, '#fff', { alpha: a * o, scale: back(a) * (1 + 0.03 * Math.sin(t * 8)) });
      txt(ctx, 'SCHREIB\'S IN DIE KOMMENTARE', W / 2, 1665, 54, LIME, { alpha: seg(t, CTA + 0.3, CTA + 0.6) * o });
    }

    if (t >= END) PHONE.endCard(ctx, t, END, W, 'Plant dir die kurvigste Route', null);
    brand(ctx, W);
    KF.watermark(ctx, W, H);
  }
  return { W, H, DURATION, FPS, render };
})();
