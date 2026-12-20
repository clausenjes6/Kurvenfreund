// Echte Screenshots der Kurvenfreund-App fürs Werbevideo
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.env.KF_ROOT || path.join(__dirname, '../../'), OUT = process.env.KF_OUT || path.join(__dirname, 'shots/');
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.png') ? 'image/png' : 'application/octet-stream' }); r.end(d); } }); }).listen(8791);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'de-DE', colorScheme: 'dark',
    geolocation: { latitude: 47.62, longitude: 10.75 }, permissions: ['geolocation'] });
  await ctx.route(/overpass-api\.de/, async rt => { try { const r = await rt.fetch({ url: rt.request().url().replace('overpass-api.de', 'overpass.kumi.systems'), timeout: 60000 }); await rt.fulfill({ response: r, headers: Object.assign({}, r.headers(), { 'access-control-allow-origin': '*' }) }); } catch (e) { console.log('op', e.message); rt.abort(); } });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  const shot = async n => { await p.waitForTimeout(500); await p.screenshot({ path: OUT + n + '.png' }); console.log('shot', n); };
  await p.goto('http://localhost:8791/'); await p.waitForTimeout(800);
  await p.evaluate(() => { const s = KF.state(), now = Date.now();
    s.profile = Object.assign(s.profile || {}, { name: 'Max' });
    s.bikes = [{ id: 'b1', name: 'Yamaha MT-07' }];
    s.rides = [{ id: 'r1', start: now - 2 * 3600e3, end: now - 3600e3, bike: 'b1', dist: 128400, max: 118, moving: 6100e3, track: [] },
      { id: 'r2', start: now - 3 * 864e5, end: now - 3 * 864e5 + 5400e3, bike: 'b1', dist: 96200, max: 124, moving: 5000e3, track: [] }];
    localStorage.setItem('kurvenfreund-v1', JSON.stringify(s)); });
  await p.reload(); await p.waitForTimeout(1200);
  await shot('01-start');
  // Karte + kurvenreiche Route (Allgäu)
  await p.click('nav [data-v=map]'); await p.waitForTimeout(1500);
  await p.evaluate(() => { KF.addStop([47.57, 10.70]); KF.addStop([47.50, 10.36]); });
  await p.click('#styleSeg [data-s=curvy]');
  await p.click('#bRoute');
  try { await p.waitForFunction(() => document.getElementById('bRoute').textContent === 'Route berechnen', null, { timeout: 60000 }); } catch (e) { console.log('route timeout'); }
  await p.waitForTimeout(3000);
  await shot('02-route');
  // Fahrten
  await p.click('nav [data-v=log]'); await shot('03-fahrten');
  // Unterwegs
  await p.click('nav [data-v=poi]'); await p.click('[data-k=fuel]'); await p.waitForTimeout(300); await shot('04-unterwegs');
  // SOS
  await p.click('nav [data-v=help]'); await shot('05-sos');
  // Sturzalarm (echter Countdown, sofort bestaetigt)
  try { await p.evaluate(() => KF.crashAlarm(false)); await p.waitForTimeout(2600); await shot('06-sturz'); await p.click('#crashOk'); } catch (e) { console.log('crash', e.message); }
  await p.waitForTimeout(4000); await p.click('nav [data-v=garage]'); await shot('07-garage');
  // Live-Tacho (Demo)
  await p.click('nav [data-v=ride]'); await p.click('#bDemo'); await p.waitForTimeout(2500); await shot('08-tacho');
  await br.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
