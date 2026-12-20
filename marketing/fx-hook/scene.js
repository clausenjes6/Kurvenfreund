// Hook-Overlay (transparent) fuer die erste Sekunde: grosse Schlagzeile, Blitz, Punch-Zoom.
// PARAMS: { lines: ['ZEILE 1', 'ZEILE 2'], hi: 1, color: '#FF5A1F' }
const SCENE = (() => {
  const { seg, easeOut, easeIn, back, lerp, hash } = KF;
  const W = 1080, H = 1920, FPS = 30, DURATION = 1.5;
  const P = Object.assign({ lines: ['HOOK'], hi: -1, color: '#FF5A1F' }, window.PARAMS);
  function render(ctx, t) {
    const out = seg(t, 1.05, 1.45);
    // Abdunkeln, damit der Text knallt
    ctx.fillStyle = `rgba(0,0,0,${0.62 * (1 - out)})`; ctx.fillRect(0, 0, W, H);
    // Blitz
    const fl = 1 - seg(t, 0, 0.16);
    if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${0.35 * fl})`; ctx.fillRect(0, 0, W, H); }
    const n = P.lines.length, size = P.size || (n > 2 ? 140 : 165), gap = size * 1.15;
    const y0 = H / 2 - 60 - (n - 1) * gap / 2;
    const punch = lerp(1.12, 1, easeOut(seg(t, 0, 0.22))) * lerp(1, 1.25, easeIn(out));
    const shake = t < 0.25 ? (hash(Math.floor(t * 30)) - 0.5) * 22 * (1 - t / 0.25) : 0;
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W / 2 + shake, H / 2 - 60); ctx.scale(punch, punch); ctx.translate(-W / 2, -(H / 2 - 60));
    P.lines.forEach((s, i) => {
      const y = y0 + i * gap;
      ctx.font = `${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let w = ctx.measureText(s).width;
      const k = Math.min(1, 860 / w); ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k);
      if (i === P.hi) { ctx.fillStyle = P.color; KF.rr(ctx, -w / 2 - 30, -size * 0.62, w + 60, size * 1.2, 16); ctx.fill(); }
      ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round';
      if (i !== P.hi) ctx.strokeText(s, 0, 6);
      ctx.fillStyle = '#fff'; ctx.fillText(s, 0, 6); ctx.restore();
    });
    ctx.restore();
  }
  return { W, H, DURATION, FPS, render };
})();
