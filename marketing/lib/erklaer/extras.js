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
