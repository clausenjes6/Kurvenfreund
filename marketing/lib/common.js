// Gemeinsame Helfer fuer alle Kurvenfreund-Videos (Canvas 2D, zeitbasiert, deterministisch).
const KF = (() => {
  const LIME = '#C8FF1E';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const easeIn = x => x * x * x;
  const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const back = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const lerp = (a, b, x) => a + (b - a) * x;
  // In-/Out-Fenster: 0 vor a, 1 zwischen a+fi und b-fo, 0 nach b
  const win = (t, a, b, fi = 0.25, fo = 0.25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Grosser Titeltext (Anton), mit Schatten und optionalem Glow
  function title(ctx, text, x, y, size, color = '#fff', opts = {}) {
    const { align = 'center', alpha = 1, glow = 0, scale = 1, stroke = true } = opts;
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.font = `${size}px Anton`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (stroke) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.12;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(text, 0, size * 0.04);
    }
    if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function mono(ctx, text, x, y, size, color = '#fff', opts = {}) {
    const { align = 'left', alpha = 1, spacing = 0 } = opts;
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `${size}px "Space Mono"`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (spacing) ctx.letterSpacing = spacing + 'px';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Kleines Etikett mit farbigem Rahmen (ueber Fahrzeugen)
  function tag(ctx, text, x, y, color, alpha = 1, size = 22, scale = 1) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.font = `${size}px "Space Mono"`;
    ctx.letterSpacing = '2px';
    const w = ctx.measureText(text).width + 24, h = size + 16;
    rr(ctx, -w / 2, -h / 2, w, h, 6);
    ctx.fillStyle = 'rgba(8,10,12,0.88)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  // Markenzeichen oben rechts
  function brand(ctx, W, alpha = 1) {
    title(ctx, 'KURVENFREUND.', W - 70, 128, 46, LIME, { align: 'right', alpha, stroke: false });
  }

  // Wasserzeichen unten rechts (wie in der Vorlage): kursiv, hellgrau, halbtransparent, unterstrichen
  function watermark(ctx, W, H) {
    const right = W - 75, y = H - 200;
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.font = 'italic 700 39px Inter';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8;
    ctx.fillStyle = '#d2d4d6';
    ctx.fillText('KURVENFREUND', right, y);
    const w = ctx.measureText('KURVENFREUND').width;
    ctx.fillRect(right - w + 30, y + 30, w - 58, 3);
    ctx.restore();
  }

  function vignette(ctx, W, H, strength = 0.75) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // Feines Filmkorn, deterministisch pro Frame
  function grain(ctx, W, H, t, n = 260) {
    const f = Math.floor(t * 30);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const x = hash(i * 3.1 + f * 17.3) * W, y = hash(i * 7.7 + f * 5.9) * H;
      ctx.fillStyle = `rgba(255,255,255,${0.04 + hash(i + f) * 0.08})`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();
  }

  return { LIME, clamp, seg, easeOut, easeIn, easeInOut, back, lerp, win, hash, rr, title, mono, tag, brand, vignette, grain, watermark };
})();
