// Gleiche Strecke, zwei Routenstile: Schnellste vs. Kurvenreich (echte App)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../'), OUT = path.join(__dirname, 'shots/');
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8792);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'de-DE', colorScheme: 'dark' });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8792/'); await p.waitForTimeout(800);
  await p.click('nav [data-v=map]'); await p.waitForTimeout(1500);
  await p.evaluate(() => { KF.addStop([47.57, 10.70]); KF.addStop([47.50, 10.36]); });
  for (const s of ['fast', 'curvy']) {
    await p.click('#styleSeg [data-s=' + s + ']'); await p.click('#bRoute');
    try { await p.waitForFunction(() => document.getElementById('bRoute').textContent === 'Route berechnen', null, { timeout: 90000 }); } catch (e) { console.log('timeout', s); }
    await p.waitForTimeout(3500);
    console.log(s, await p.textContent('#planInfo'), '|', await p.textContent('#routeNote'));
    await p.screenshot({ path: OUT + s + '.png' });
  }
  await br.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
