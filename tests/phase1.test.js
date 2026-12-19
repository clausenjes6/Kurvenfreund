const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = require('path').join(__dirname, '..') + '/', LF = process.env.LEAFLET_DIST || '/tmp/lf/package/dist/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8765);
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ['geolocation'], geolocation: { latitude: 48.0, longitude: 8.0, accuracy: 5 }, locale: 'de-DE' });
  await ctx.route('**/*', rt => { const u = rt.request().url();
    if (u.startsWith('http://localhost')) return rt.continue();
    if (u.includes('unpkg.com/leaflet@1.9.4/dist/leaflet.js')) return rt.fulfill({ path: LF + 'leaflet.js', contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } });
    if (u.includes('unpkg.com/leaflet@1.9.4/dist/leaflet.css')) return rt.fulfill({ path: LF + 'leaflet.css', contentType: 'text/css', headers: { 'access-control-allow-origin': '*' } });
    return rt.abort(); });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => typeof L !== 'undefined' && !!window.KF), 'Leaflet geladen (SRI passt), App gestartet');
  // Unit
  const u = await p.evaluate(() => {
    const r = {}; r.hav = KF.hav([48, 8], [48.01, 8]); // ~1112 m
    const ride = KF.newRide('', 0);
    r.a = KF.addFix(ride, { lat: 48, lng: 8, acc: 5, speed: null, t: 0 });
    r.jit = KF.addFix(ride, { lat: 48.00001, lng: 8, acc: 5, speed: 0, t: 1000 });
    r.bad = KF.addFix(ride, { lat: 48.001, lng: 8, acc: 80, speed: 10, t: 2000 });
    r.jump = KF.addFix(ride, { lat: 48.1, lng: 8, acc: 5, speed: null, t: 3000 });
    r.b = KF.addFix(ride, { lat: 48.001, lng: 8, acc: 5, speed: null, t: 6000 });
    r.dist = ride.dist; r.max = ride.max; r.n = ride.track.length;
    r.fmt = [KF.fmtKm(12345), KF.fmtDur(3725000), KF.fmtDurLong(1500000), KF.esc('<a&"')];
    return r; });
  ok(Math.abs(u.hav - 1112) < 3, 'Entfernung korrekt (' + u.hav.toFixed(0) + ' m)');
  ok(u.a && !u.jit && !u.bad && !u.jump && u.b, 'GPS-Filter: Zittern, ungenaue Punkte, Sprünge verworfen');
  ok(Math.abs(u.dist - 111.2) < 1 && Math.round(u.max) === 67, 'Strecke ' + u.dist.toFixed(1) + ' m, Tempo ' + u.max.toFixed(1) + ' km/h aus Punkten berechnet');
  ok(JSON.stringify(u.fmt) === JSON.stringify(['12,3', '1:02', '25 min', '&lt;a&amp;&quot;']), 'Formatierung deutsch ' + JSON.stringify(u.fmt));
  // Garage
  await p.click('nav [data-v=garage]'); await p.fill('#pName', 'Chef'); await p.fill('#pCity', 'Schwarzwald');
  await p.click('#bAddBike'); await p.fill('#mBN', 'Honda Africa Twin'); await p.fill('#mBY', '2021'); await p.fill('#mBK', '23500');
  await p.setInputFiles('#mBP', ROOT + 'icon-512.png'); await p.waitForSelector('#mBPs:has-text("Foto gewählt")');
  await p.click('#mOk'); await p.waitForTimeout(200);
  ok((await p.textContent('#bikes')).includes('Honda Africa Twin'), 'Motorrad mit Foto hinzugefügt');
  ok(await p.evaluate(() => KF.state().bikes[0].photo.startsWith('data:image/jpeg')), 'Foto verkleinert gespeichert');
  await p.click('#bAddBike'); await p.click('#mOk'); ok(await p.isVisible('#modal.on'), 'Leerer Name wird abgelehnt'); await p.click('[data-close]');
  await p.click('#visSeg [data-v=public]'); ok(await p.evaluate(() => KF.state().profile.vis === 'public'), 'Sichtbarkeit öffentlich/privat');
  await p.setInputFiles('#pPhoto', ROOT + 'icon-192.png'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => KF.state().profile.photo.length > 100), 'Profilfoto gesetzt');
  await p.screenshot({ path: 'garage.png' });
  // GPS-Fahrt mit simuliertem Standort
  await p.click('nav [data-v=ride]');
  ok((await p.inputValue('#rideBike')) !== '', 'Motorrad in Fahrt vorausgewählt');
  await p.click('#bStart');
  for (let i = 1; i <= 8; i++) { await ctx.setGeolocation({ latitude: 48 + i * 0.0003, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1100); }
  const live = await p.evaluate(() => ({ d: document.getElementById('sDist').textContent, s: +document.getElementById('sSpeed').textContent, sub: document.getElementById('sub').textContent }));
  ok(live.d === '0,3' || live.d === '0,2', 'Live-Strecke ' + live.d + ' km'); ok(live.s > 50 && live.s < 150, 'Live-Tempo ' + live.s + ' km/h'); ok(live.sub === 'Aufzeichnung läuft', 'Status: ' + live.sub);
  await p.screenshot({ path: 'ride.png' });
  await p.click('#bPause'); const d1 = await p.evaluate(() => KF.state && document.getElementById('sDist').textContent);
  await ctx.setGeolocation({ latitude: 48.01, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1200);
  ok((await p.textContent('#sDist')) === d1, 'Pause: keine Strecke während Pause');
  // Wiederherstellung nach Neuladen
  await p.reload(); await p.waitForSelector('#mResume', { timeout: 3000 }).catch(() => {});
  ok(await p.isVisible('#mResume'), 'Unterbrochene Fahrt wird nach Neustart angeboten');
  await p.click('#mResume'); await ctx.setGeolocation({ latitude: 48.0027, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1200);
  await ctx.setGeolocation({ latitude: 48.0033, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1200);
  await p.click('#bStop'); await p.waitForTimeout(200);
  ok(await p.isVisible('#rideSum'), 'Rückblick nach der Fahrt');
  await p.click('#rideSum [data-close]');
  const st = await p.evaluate(() => KF.state().rides.map(r => ({ d: Math.round(r.dist), n: r.track.length, nulls: r.track.filter(x => !x).length })));
  ok(st.length === 1 && st[0].d > 250 && st[0].d < 420, 'Fahrt gespeichert: ' + JSON.stringify(st));
  // Demo-Fahrt
  await p.click('#bDemo'); await p.waitForTimeout(3000);
  ok(+(await p.textContent('#sSpeed')) > 60, 'Demo-Fahrt zeigt Tempo ' + await p.textContent('#sSpeed'));
  await p.click('nav [data-v=map]'); await p.waitForTimeout(600); await p.screenshot({ path: 'demo-map.png' });
  await p.click('nav [data-v=ride]'); await p.click('#bStop'); await p.waitForTimeout(200);
  ok(await p.isVisible('#rideSum') && (await p.textContent('#rideSum')).includes('Längste Fahrt bisher'), 'Rückblick meldet Rekord');
  await p.click('#rideSum [data-close]');
  ok(await p.evaluate(() => KF.state().rides.length === 2), 'Demo-Fahrt gespeichert');
  // Karte & Tour
  await p.click('nav [data-v=map]'); await p.waitForTimeout(400);
  const box = await p.locator('#map').boundingBox();
  for (const [x, y] of [[100, 200], [250, 260], [180, 340]]) { await p.mouse.click(box.x + x, box.y + y); await p.waitForTimeout(150); }
  ok(await p.evaluate(() => KF.state().plan.stops.length === 3), '3 Punkte per Antippen gesetzt');
  await p.click('#stops [data-a=up][data-i="2"]');
  await p.click('#styleSeg [data-s=fast]');
  await p.click('#bRoute'); await p.waitForFunction(() => document.getElementById('bRoute').textContent === 'Route berechnen');
  const rt = await p.evaluate(() => ({ src: KF.state().plan.route?.src, info: document.getElementById('planInfo').textContent, note: document.getElementById('routeNote').textContent }));
  ok(rt.src === 'offline' && /km/.test(rt.info), 'Ohne Routendienst: Schätzung ' + rt.info + ' | ' + rt.note);
  await p.click('#layerSeg [data-l=sat]'); ok(await p.evaluate(() => document.querySelector('#layerSeg .on').dataset.l === 'sat'), 'Satellit umschaltbar');
  await p.click('#bSaveTour'); await p.fill('#mTourName', 'Feierabendrunde'); await p.click('#mOk');
  await p.screenshot({ path: 'map.png' });
  await p.click('#bClear'); ok(await p.evaluate(() => KF.state().plan.stops.length === 0), 'Planer leeren');
  // Fahrten-Tab
  await p.click('nav [data-v=log]'); await p.waitForTimeout(200);
  const lg = await p.textContent('#v-log'); ok(lg.includes('Feierabendrunde') && lg.includes('Honda'), 'Fahrten und Touren gelistet');
  await p.screenshot({ path: 'log.png', fullPage: true });
  await p.click('[data-t]'); await p.click('#mLoad'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => KF.state().plan.stops.length === 3 && document.querySelector('#v-map.on')), 'Tour zurück in Planer geladen');
  await p.click('nav [data-v=log]'); await p.click('[data-r]'); await p.click('#mDel'); await p.click('#mYes');
  ok(await p.evaluate(() => KF.state().rides.length === 1), 'Fahrt löschen mit Rückfrage');
  // Persistenz
  await p.reload(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => { const s = KF.state(); return s.profile.name === 'Chef' && s.bikes.length === 1 && s.tours.length === 1 && s.rides.length === 1; }), 'Alles bleibt nach Neustart erhalten');
  // Abgelehnter Standort
  const c2 = await br.newContext({ viewport: { width: 390, height: 844 } });
  await c2.route('**/*', rt => rt.request().url().startsWith('http://localhost') ? rt.continue() : rt.abort());
  const p2 = await c2.newPage(); p2.on('pageerror', e => errs.push('p2: ' + e.message));
  await p2.goto('http://localhost:8765/'); await p2.click('#bStart'); await p2.waitForTimeout(1500);
  ok(/abgelehnt|GPS/.test(await p2.textContent('#gpsWarn')), 'Hinweis bei fehlendem Standort: ' + (await p2.textContent('#gpsWarn')).slice(0, 60));
  await p2.click('nav [data-v=map]'); ok((await p2.textContent('#map')).includes('nicht geladen'), 'Ohne Leaflet: verständliche Meldung statt Absturz');
  // Im Frame (wie Vorschau in Claude)
  const p3 = await ctx.newPage(); await p3.setContent('<iframe src="http://localhost:8765/" style="width:390px;height:800px" sandbox="allow-scripts allow-same-origin"></iframe>');
  await p3.waitForTimeout(800); const fr = p3.frames()[1];
  ok((await fr.textContent('#gpsWarn')).includes('Vorschau'), 'Vorschau-Hinweis im eingebetteten Modus');
  // Breiten
  for (const w of [320, 768]) { await p.setViewportSize({ width: w, height: 700 }); await p.click('nav [data-v=ride]'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Kein Querscrollen bei ' + w + ' px'); }
  await p.screenshot({ path: 'tablet.png' });
  ok(errs.length === 0, 'Keine JS-Fehler ' + JSON.stringify(errs));
  await br.close(); srv.close(); console.log(fails ? fails + ' FEHLER' : 'ALLE TESTS BESTANDEN');
})().catch(e => { console.error(e); process.exit(1); });
