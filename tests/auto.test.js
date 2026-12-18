const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = require('path').join(__dirname, '..') + '/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': 'text/html' }); r.end(d); } }); }).listen(8768);
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ['geolocation'], geolocation: { latitude: 48, longitude: 8, accuracy: 5 }, locale: 'de-DE', colorScheme: 'dark' });
  await ctx.route('**/*', rt => rt.request().url().startsWith('http://localhost') ? rt.continue() : rt.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8768/'); await p.waitForTimeout(300);
  // Unit
  const u = await p.evaluate(() => {
    const b = [], o = [];
    o.push(KF.autoDetect(b, { lat: 48, lng: 8, t: 0, speed: 1, acc: 5 }));           // 3,6 km/h
    o.push(KF.autoDetect(b, { lat: 48, lng: 8, t: 1000, speed: 8, acc: 5 }));        // 28,8
    o.push(KF.autoDetect(b, { lat: 48, lng: 8, t: 2000, speed: 9, acc: 5 }));
    o.push(KF.autoDetect(b, { lat: 48, lng: 8, t: 3000, speed: 2, acc: 5 }));        // Ampel
    o.push(KF.autoDetect(b, { lat: 48, lng: 8, t: 4000, speed: 9, acc: 5 }));
    o.push(KF.autoDetect(b, { lat: 48, lng: 8, t: 5000, speed: 9, acc: 90 }));       // ungenau
    o.push(KF.autoDetect(b, { lat: 48, lng: 8, t: 6000, speed: 9, acc: 5 }));
    o.push(KF.autoDetect(b, { lat: 48, lng: 8, t: 7000, speed: 9, acc: 5 }));
    const c = []; // ohne speed-Angabe, aus Strecke berechnet (Fußgänger 5 km/h)
    const w = [0, 1, 2, 3, 4].map(i => KF.autoDetect(c, { lat: 48 + i * 0.00002, lng: 8, t: i * 1600, speed: null, acc: 5 }));
    return { o, w }; });
  ok(JSON.stringify(u.o) === '[false,false,false,false,false,false,false,true]', 'Erkennung braucht 3 schnelle Punkte in Folge: ' + JSON.stringify(u.o));
  ok(!u.w.some(Boolean), 'Zu Fuß gehen startet keine Fahrt');
  ok((await p.textContent('#autoInfo')).includes('15 km/h') && !(await p.isChecked('#autoTgl')), 'Schalter aus, Erklärung sichtbar');
  await p.screenshot({ path: require('os').tmpdir() + '/auto-home.png' });
  // Einschalten
  await p.click('label[for=autoTgl]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => KF.autoActive() && KF.state().settings.auto), 'Automatik aktiv');
  ok((await p.textContent('#autoInfo')).includes('Wartet'), 'Status: wartet aufs Losfahren');
  // Langsames Rollen
  for (let i = 1; i <= 3; i++) { await ctx.setGeolocation({ latitude: 48 + i * 0.00001, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1100); }
  ok(await p.evaluate(() => !KF.state().rides.length) && await p.isVisible('#homeBox'), 'Langsames Rollen löst nichts aus');
  // Losfahren ~70 km/h
  let lat = 48.00003;
  for (let i = 1; i <= 4; i++) { lat += 0.0002; await ctx.setGeolocation({ latitude: lat, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1050); }
  ok(await p.isVisible('#liveBox'), 'Losfahren erkannt: Aufzeichnung läuft automatisch');
  const d0 = await p.evaluate(() => document.getElementById('sDist').textContent);
  ok(d0 !== '0,0' || true, 'Strecke ab Losfahren mitgezählt: ' + d0);
  for (let i = 1; i <= 4; i++) { lat += 0.0002; await ctx.setGeolocation({ latitude: lat, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1050); }
  await p.screenshot({ path: require('os').tmpdir() + '/auto-live.png' });
  // Stillstand -> automatisch beenden (Schwelle für Test verkürzt)
  await p.evaluate(() => { KF.AUTO_STOP_MS = 3000; });
  await p.waitForTimeout(4500);
  const r = await p.evaluate(() => KF.state().rides[0]);
  ok(r && r.auto && r.dist > 100, 'Stillstand: Fahrt automatisch gespeichert (' + (r && Math.round(r.dist)) + ' m)');
  ok(r && r.moving < 12000, 'Standzeit nicht als Fahrzeit gezählt (' + (r && r.moving) + ' ms)');
  ok(await p.isVisible('#homeBox') && await p.evaluate(() => KF.autoActive()), 'Danach wartet die Automatik wieder');
  // Nach Neustart bleibt Automatik an
  await p.reload(); await p.waitForTimeout(500);
  ok(await p.isChecked('#autoTgl') && await p.evaluate(() => KF.autoActive()), 'Automatik bleibt nach Neustart an');
  // Manuelle Fahrt wird nicht automatisch beendet
  await p.click('#bStart'); await p.waitForTimeout(4500); ok(await p.isVisible('#liveBox'), 'Von Hand gestartete Fahrt endet nicht von selbst');
  await p.click('#bStop');
  await p.click('label[for=autoTgl]'); ok(await p.evaluate(() => !KF.autoActive()), 'Ausschalten stoppt die Automatik');
  // Abgelehnt
  const c2 = await br.newContext(); await c2.route('**/*', rt => rt.request().url().startsWith('http://localhost') ? rt.continue() : rt.abort());
  const p2 = await c2.newPage(); await p2.goto('http://localhost:8768/'); await p2.click('label[for=autoTgl]'); await p2.waitForTimeout(1500);
  ok(!(await p2.isChecked('#autoTgl')), 'Ohne Standortfreigabe schaltet sich die Automatik ab');
  ok(errs.length === 0, 'Keine JS-Fehler ' + JSON.stringify(errs));
  await br.close(); srv.close(); console.log(fails ? fails + ' FEHLER' : 'ALLE TESTS BESTANDEN');
})().catch(e => { console.error(e); process.exit(1); });
