// Gemeinsame Motorrad-Bausteine fuer die Rennvideos (aus A1 uebernommen).
const MOTO = (() => {
  const { LIME, clamp, seg, easeOut, lerp, win, hash, rr, title } = KF;
  const BLUE = '#4CC9F0';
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
  function card(ctx, t, a, b, color, head, l1, l2, y = 1290) {
    const p = win(t, a, b, 0.3, 0.3);
    if (p <= 0) return;
    const x = lerp(-760, 60, easeOut(seg(t, a, a + 0.35))) - 200 * seg(t, b - 0.3, b);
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
  return { drawBike, speedLines, puff, sparks, flash, confetti, card };
})();
