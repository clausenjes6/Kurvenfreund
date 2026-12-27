// Rendert eine Szene Frame fuer Frame mit Playwright und kodiert sie mit ffmpeg.
// Aufruf: node lib/render.js <szenen-ordner> [--preview t1,t2,...] [--audio datei.wav]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const dir = path.resolve(process.argv[2]);
const args = process.argv.slice(3);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const root = path.resolve(__dirname, '..');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Anton;src:url('file://${root}/fonts/Anton-Regular.ttf')}
@font-face{font-family:'Space Mono';src:url('file://${root}/fonts/SpaceMono-Bold.ttf')}
html,body{margin:0;background:transparent}</style></head><body><canvas id=c></canvas>
<script src="file://${root}/lib/common.js"></script>
<script src="file://${root}/lib/moto.js"></script>
<script src="file://${root}/lib/car.js"></script>
<script src="file://${root}/lib/phone.js"></script>
<script>window.PARAMS=${opt('--set') || '{}'};</script>
<script src="file://${dir}/data.js"></script>
<script src="file://${dir}/scene.js"></script>
<script>
const c=document.getElementById('c');c.width=SCENE.W;c.height=SCENE.H;const ctx=c.getContext('2d');
window.frame=(t,q,png)=>{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,c.width,c.height);SCENE.render(ctx,t);return png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',q)};
window.meta=()=>({W:SCENE.W,H:SCENE.H,D:SCENE.DURATION,F:SCENE.FPS});
</script></body></html>`;

(async () => {
  const tmp = path.join(dir, '.page.html');
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error('Seitenfehler:', e.message); process.exit(1); });
  await page.goto('file://' + tmp);
  await page.evaluate(async () => { await document.fonts.load('40px Anton'); await document.fonts.load('40px "Space Mono"'); await document.fonts.load('800 40px Inter'); await document.fonts.load('italic 700 40px Inter'); });
  await page.evaluate(() => window.READY || null);
  const m = await page.evaluate(() => window.meta());

  const preview = opt('--preview');
  if (preview) {
    const outDir = opt('--out') || path.join(dir, 'preview');
    fs.mkdirSync(outDir, { recursive: true });
    for (const t of preview.split(',').map(Number)) {
      const d = await page.evaluate(([t]) => window.frame(t, 0.85), [t]);
      fs.writeFileSync(path.join(outDir, `t${t.toFixed(2)}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    }
    await browser.close();
    fs.unlinkSync(tmp);
    return;
  }

  const pngDir = opt('--png');
  if (pngDir) {
    fs.mkdirSync(pngDir, { recursive: true });
    const n = Math.round(m.D * m.F);
    for (let i = 0; i < n; i++) {
      const d = await page.evaluate(([t]) => window.frame(t, 1, true), [i / m.F]);
      fs.writeFileSync(path.join(pngDir, String(i).padStart(4, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64'));
    }
    await browser.close(); fs.unlinkSync(tmp); console.log('png fertig:', pngDir); return;
  }
  const out = opt('--out') || path.join(dir, 'video.mp4');
  const audio = opt('--audio');
  const ff = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(m.F), '-c:v', 'mjpeg', '-i', '-'];
  if (audio) ff.push('-i', audio);
  ff.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(m.F), '-movflags', '+faststart');
  if (audio) ff.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  ff.push(out);
  const enc = spawn('ffmpeg', ff, { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(m.D * m.F);
  for (let i = 0; i < n; i++) {
    const d = await page.evaluate(([t]) => window.frame(t, 0.95), [i / m.F]);
    const buf = Buffer.from(d.split(',')[1], 'base64');
    if (!enc.stdin.write(buf)) await new Promise(r => enc.stdin.once('drain', r));
    if (i % 90 === 0) process.stdout.write(`frame ${i}/${n}\n`);
  }
  enc.stdin.end();
  await new Promise(r => enc.on('close', r));
  await browser.close();
  fs.unlinkSync(tmp);
  console.log('fertig:', out);
})();
