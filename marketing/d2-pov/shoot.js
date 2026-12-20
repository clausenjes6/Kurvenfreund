// Notruf-Fenster nach Sturzalarm (echte App, Demo-Kontakt)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../'), OUT = path.join(__dirname, 'shots/');
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8793);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'de-DE', colorScheme: 'dark',
    geolocation: { latitude: 47.57, longitude: 10.70 }, permissions: ['geolocation'] });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8793/'); await p.waitForTimeout(800);
  await p.evaluate(() => { const s = KF.state(); s.profile = Object.assign(s.profile || {}, { name: 'Max' }); s.ice = [{ name: 'Lisa', num: '0170 0000000' }, { name: 'Papa', num: '0151 0000000' }]; localStorage.setItem('kurvenfreund-v1', JSON.stringify(s)); });
  await p.reload(); await p.waitForTimeout(1000);
  await p.evaluate(() => KF.crashAlarm(false)); await p.waitForTimeout(800);
  await p.click('#crashHelp'); await p.waitForTimeout(1500);
  await p.screenshot({ path: OUT + 'notruf.png' });
  console.log(await p.textContent('#mBody'));
  await br.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
