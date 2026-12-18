const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = require('path').join(__dirname, '..') + '/', LF = process.env.LEAFLET_DIST || '/tmp/lf/package/dist/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8767);
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const scheme of ['dark', 'light']) {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'de-DE', colorScheme: scheme });
    await ctx.route('**/*', rt => { const u = rt.request().url(); if (u.startsWith('http://localhost')) return rt.continue();
      if (u.includes('leaflet.js')) return rt.fulfill({ path: LF + 'leaflet.js', contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } });
      if (u.includes('leaflet.css')) return rt.fulfill({ path: LF + 'leaflet.css', contentType: 'text/css', headers: { 'access-control-allow-origin': '*' } }); return rt.abort(); });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8767/'); await p.waitForTimeout(300);
    if (scheme === 'dark') {
      ok((await p.textContent('#hBikeKm')).includes('Garage') && await p.isVisible('#hBikeAdd') && !(await p.isVisible('#rideBike')), 'Leerer Start: Hinweis auf Garage');
      await p.click('#hBike'); ok(await p.isVisible('#v-garage.on'), 'Tippen auf leeres Motorrad öffnet Garage');
      await p.fill('#pName', 'Chef Biker'); await p.click('#bAddBike'); await p.fill('#mBN', 'BMW R 1250 GS'); await p.setInputFiles('#mBP', ROOT + 'icon-512.png'); await p.waitForSelector('#mBPs:has-text("Foto gewählt")'); await p.click('#mOk');
      await p.click('#bAddBike'); await p.fill('#mBN', 'Yamaha MT-07'); await p.click('#mOk');
      await p.evaluate(() => { const s = KF.state(), now = Date.now(); s.rides.push({ id: 'x1', start: now - 3600e3, end: now, bike: s.bikes[0].id, dist: 84300, max: 142, moving: 5400e3, track: [] }); s.rides.push({ id: 'x2', start: now - 30 * 864e5, end: now, bike: s.bikes[0].id, dist: 50000, max: 120, moving: 3600e3, track: [] }); localStorage.setItem('kurvenfreund-v1', JSON.stringify(s)); });
      await p.reload(); await p.waitForTimeout(300);
      ok(/^(Guten Morgen|Hallo|Guten Abend), Chef$/.test(await p.textContent('#ttl')), 'Begrüßung: ' + await p.textContent('#ttl'));
      ok((await p.textContent('#hBikeKm')).includes('134,3 km'), 'Motorrad-Km: ' + await p.textContent('#hBikeKm'));
      ok((await p.textContent('#week')).includes('84,3') && (await p.textContent('#week')).includes('1Fahrt'), 'Wochenbilanz nur diese Woche: ' + await p.textContent('#week'));
      ok((await p.textContent('#lastRide')).includes('84,3 km'), 'Letzte Fahrt angezeigt');
      await p.selectOption('#rideBike', { label: 'Yamaha MT-07' }); ok((await p.textContent('#hBikeKm')) === 'Dein Motorrad', 'Motorrad wechseln aktualisiert Karte');
      await p.selectOption('#rideBike', { label: 'BMW R 1250 GS' });
      await p.screenshot({ path: 'home-dark.png' }); await p.screenshot({ path: 'home-dark-full.png', fullPage: true });
      for (const [go, v] of [['map', 'map'], ['help', 'help'], ['log', 'log'], ['sos', 'help']]) { await p.click('nav [data-v=ride]'); await p.click('#quick [data-go=' + go + ']'); ok(await p.isVisible('#v-' + v + '.on'), 'Schnellzugriff ' + go); }
      await p.click('nav [data-v=ride]'); await p.click('#lastRide [data-go]'); ok(await p.isVisible('#v-log.on'), 'Letzte Fahrt öffnet Fahrten');
      await p.click('nav [data-v=ride]'); await p.click('#bDemo'); await p.waitForTimeout(600);
      ok(await p.isVisible('#liveBox') && !(await p.isVisible('#homeBox')) && (await p.textContent('#ttl')) === 'Fahrt', 'Während Fahrt: Tacho statt Startseite');
      await p.click('#bStop'); await p.waitForTimeout(200); ok(await p.isVisible('#homeBox'), 'Nach Fahrt zurück zur Startseite');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Kein Querscrollen');
      await p.setViewportSize({ width: 320, height: 640 }); ok(await p.evaluate(() => document.querySelector('#v-ride').scrollWidth <= innerWidth), 'Passt auf 320 px');
      await p.screenshot({ path: 'home-320.png' });
    } else { await p.screenshot({ path: 'home-light.png' }); }
    ok(errs.length === 0, scheme + ': keine JS-Fehler ' + JSON.stringify(errs));
    await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails ? fails + ' FEHLER' : 'ALLE TESTS BESTANDEN');
})().catch(e => { console.error(e); process.exit(1); });
