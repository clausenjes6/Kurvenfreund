const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': 'text/html' }); r.end(d); } }); }).listen(8769);
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, permissions: ['geolocation'], geolocation: { latitude: 48, longitude: 8, accuracy: 5 }, locale: 'de-DE' });
  await ctx.route('**/*', rt => rt.request().url().startsWith('http://localhost') ? rt.continue() : rt.abort());
  await ctx.addInitScript(() => { window.DeviceMotionEvent = window.DeviceMotionEvent || function () {}; DeviceMotionEvent.requestPermission = async () => localStorage.getItem('deny') ? 'denied' : 'granted'; });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8769/'); await p.waitForTimeout(300);
  // Unit
  const u = await p.evaluate(() => {
    const h = [[0, 60], [1000, 62], [2000, 58]];
    return {
      g: Math.round(KF.gForce({ x: 0, y: 0, z: 9.81 }) * 10) / 10,
      crash: KF.crashCheck(h.concat([[5000, 1], [6000, 0]]), 2500, 9000),
      stillRiding: KF.crashCheck(h.concat([[5000, 55], [6000, 57]]), 2500, 9000),
      slow: KF.crashCheck([[0, 8], [1000, 10]], 1500, 9000),
      noFixAfter: KF.crashCheck(h, 2500, 9000)
    };
  });
  ok(u.g === 1, 'Ruhelage = 1 g');
  ok(u.crash, 'Stoß bei 60 km/h und danach Stillstand = Sturz');
  ok(!u.stillRiding, 'Schlagloch, aber weitergefahren = kein Sturz');
  ok(!u.slow, 'Handy fällt beim Rangieren runter = kein Sturz');
  ok(u.noFixAfter, 'Kein GPS mehr nach dem Stoß zählt als Stillstand');
  ok(!(await p.isChecked('#crashTgl')) && (await p.textContent('#crashInfo')).includes('Aufprall'), 'Schalter aus, Erklärung sichtbar');
  await p.click('#crashTgl'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => KF.state().settings.crash) && await p.isVisible('#bCrashTest'), 'Einschalten: gespeichert, Test-Knopf da');
  // Test-Alarm
  await p.click('#bCrashTest'); await p.waitForTimeout(1200);
  ok(await p.isVisible('#crash') && (await p.textContent('#crashT')).includes('Test'), 'Test-Alarm erscheint');
  await p.screenshot({ path: require('os').tmpdir() + '/crash-alarm.png' });
  await p.click('#crashOk'); ok(!(await p.isVisible('#crash')), '"Mir geht es gut" schließt den Alarm');
  // Echte Erkennung während der Fahrt (Zeiten für Test verkürzt)
  await p.evaluate(() => { KF.CRASH_WAIT_MS = 2500; KF.CRASH_COUNT_S = 3; });
  await p.click('#bStart');
  let lat = 48;
  for (let i = 0; i < 4; i++) { lat += 0.0002; await ctx.setGeolocation({ latitude: lat, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1000); }
  ok(!(await p.evaluate(() => KF.impact(2.5, Date.now()))), 'Leichter Stoß (2,5 g) wird ignoriert');
  ok(await p.evaluate(() => KF.impact(6, Date.now())), 'Harter Stoß (6 g) wird geprüft');
  await p.waitForTimeout(3200);
  ok(await p.isVisible('#crash'), 'Stillstand nach Stoß: Sturzalarm mit Countdown');
  await p.waitForTimeout(3600);
  ok(!(await p.isVisible('#crash')) && (await p.textContent('#mBody')).includes('112'), 'Keine Reaktion: Notruf-Fenster öffnet sich');
  ok(await p.evaluate(() => KF.state().rides.length === 0) && await p.isVisible('#liveBox'), 'Fahrt wird pausiert, nicht verworfen');
  await p.click('[data-close]');
  // Weiterfahren nach Stoß -> kein Alarm
  await p.click('#bPause');
  await p.evaluate(() => KF.impact(6, Date.now()));
  for (let i = 0; i < 3; i++) { lat += 0.0002; await ctx.setGeolocation({ latitude: lat, longitude: 8, accuracy: 5 }); await p.waitForTimeout(1000); }
  ok(!(await p.isVisible('#crash')), 'Stoß, aber weitergefahren: kein Alarm');
  await p.click('#bStop');
  ok(!(await p.evaluate(() => KF.impact(6, Date.now()))), 'Ohne Fahrt keine Erkennung');
  await p.reload(); await p.waitForTimeout(300);
  ok(await p.isChecked('#crashTgl'), 'Einstellung bleibt nach Neustart');
  // Freigabe verweigert
  await p.evaluate(() => { localStorage.setItem('deny', '1'); KF.state().settings.crash = false; });
  await p.reload(); await p.waitForTimeout(300);
  await p.click('#crashTgl'); await p.waitForTimeout(300);
  ok(!(await p.isChecked('#crashTgl')), 'Sensor verweigert: Sturzerkennung schaltet sich ab');
  ok(errs.length === 0, 'Keine JS-Fehler ' + JSON.stringify(errs));
  await br.close(); srv.close(); console.log(fails ? fails + ' FEHLER' : 'ALLE TESTS BESTANDEN'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
