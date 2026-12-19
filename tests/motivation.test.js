// Saisonziel, Wochenserie, Rekorde, Abzeichen und Fahrt-Rückblick
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8769);
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE' });
  await ctx.route('**/*', rt => rt.request().url().startsWith('http://localhost') ? rt.continue() : rt.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8769/'); await p.waitForTimeout(300);

  // Reine Funktionen
  const r = await p.evaluate(() => {
    const day = 864e5, now = new Date(2026, 5, 17, 12).getTime(); // Mittwoch
    const ride = (t, km, min) => ({ start: t, dist: km * 1000, moving: (min || 60) * 60000 });
    const three = [ride(now - 1 * day, 10), ride(now - 8 * day, 10), ride(now - 15 * day, 10)];
    const gap = [ride(now - 1 * day, 10), ride(now - 15 * day, 10)];
    const lastWeekOnly = [ride(now - 7 * day, 10), ride(now - 14 * day, 10)];
    return {
      s3: KF.weekStreak(three, now), sGap: KF.weekStreak(gap, now), sLast: KF.weekStreak(lastWeekOnly, now), s0: KF.weekStreak([], now),
      max: KF.maxStreak([...three, ride(now - 50 * day, 5)]),
      season: KF.seasonKm([ride(now, 100), ride(new Date(2025, 11, 30).getTime(), 500)], now),
      recNone: KF.records([], ride(now, 50)), recDist: KF.records([ride(now, 40, 200)], ride(now, 50, 60)), recBoth: KF.records([ride(now, 40)], ride(now, 50, 90)), recNo: KF.records([ride(now, 80, 200)], ride(now, 50)),
      b0: KF.badges([], []), b: KF.badges([ride(new Date(2026, 0, 5, 6).getTime(), 120)], [{}]),
      share: KF.shareText(ride(now, 84.3, 95), 'MT-07')
    };
  });
  ok(r.s3 === 3, 'Serie über drei Wochen: ' + r.s3);
  ok(r.sGap === 1, 'Lücke bricht Serie: ' + r.sGap);
  ok(r.sLast === 2, 'Laufende Woche ohne Fahrt bricht Serie nicht: ' + r.sLast);
  ok(r.s0 === 0 && r.max === 3, 'Leer = 0, längste Serie 3');
  ok(Math.abs(r.season - 100) < 1e-9, 'Saison zählt nur dieses Jahr: ' + r.season);
  ok(r.recNone.length === 0 && r.recNo.length === 0, 'Kein Rekord bei erster oder kürzerer Fahrt');
  ok(r.recDist.join() === 'Längste Fahrt bisher' && r.recBoth.length === 2, 'Rekorde: ' + JSON.stringify([r.recDist, r.recBoth]));
  ok(r.b0.length === 0, 'Ohne Fahrten keine Abzeichen');
  ok(['first', 'r100', 'early', 'winter', 'planner'].every(x => r.b.includes(x)) && !r.b.includes('r250') && !r.b.includes('t1000'), 'Abzeichen: ' + r.b.join(','));
  ok(r.share === 'Heute 84,3 km mit der MT-07 gefahren, 1 h 35 min im Sattel. Aufgezeichnet mit Kurvenfreund.', 'Teilen-Text');

  // Startseite: Saisonziel
  await p.evaluate(() => { const s = KF.state(), now = Date.now(); s.rides.push({ id: 'a', start: now - 3600e3, end: now, bike: '', dist: 750000, max: 100, moving: 3600e3, track: [] }); localStorage.setItem('kurvenfreund-v1', JSON.stringify(s)); });
  await p.reload(); await p.waitForTimeout(300);
  const g = await p.textContent('#goal');
  ok(g.includes('750 / 3.000 km') && g.includes('Noch 2.250 km') && g.includes('1 Woche in Folge'), 'Saisonziel auf Startseite: ' + g);
  ok((await p.evaluate(() => document.querySelector('#goal .bar i').style.width)).startsWith('25'), 'Fortschrittsbalken 25 %');
  await p.click('#goal'); await p.fill('#mGoal', '50'); await p.click('#mOk'); ok(await p.isVisible('#mGoal'), 'Zu kleines Ziel abgelehnt');
  await p.fill('#mGoal', '1000'); await p.click('#mOk'); await p.waitForTimeout(100);
  ok((await p.textContent('#goal')).includes('750 / 1.000 km') && await p.evaluate(() => JSON.parse(localStorage.getItem('kurvenfreund-v1')).settings.goal === 1000), 'Ziel geändert und gespeichert');

  // Fahrt-Rückblick mit neuem Abzeichen
  await p.click('#bDemo'); await p.waitForTimeout(2500); await p.click('#bStop'); await p.waitForTimeout(200);
  const sum = await p.textContent('#rideSum');
  ok(sum.includes('Fahrt gespeichert') && sum.includes('Saisonziel'), 'Rückblick erscheint');
  ok(await p.isVisible('#mShare'), 'Teilen-Knopf da');
  await p.click('#rideSum [data-close]'); ok(!(await p.isVisible('#rideSum')), 'Rückblick schließt');

  // Abzeichen im Fahrten-Tab
  await p.click('nav [data-v=log]');
  const nGot = await p.evaluate(() => KF.badges(KF.state().rides, KF.state().tours).length);
  ok(nGot >= 2 && (await p.textContent('#badgeCount')) === nGot + ' von 12' && await p.locator('.badge:not(.off)').count() === nGot, 'Abzeichen-Übersicht: ' + await p.textContent('#badgeCount'));
  ok(await p.evaluate(() => document.querySelector('#v-log').scrollWidth <= innerWidth), 'Abzeichen ohne Querscrollen');

  // Import ohne Einstellungen
  await p.evaluate(() => { localStorage.setItem('kurvenfreund-v1', JSON.stringify({ rides: [], bikes: [] })); }); await p.reload(); await p.waitForTimeout(300);
  ok((await p.textContent('#goal')).includes('0 / 3.000 km'), 'Alte Daten ohne Ziel: Standard 3.000 km');
  ok(errs.length === 0, 'Keine JS-Fehler ' + JSON.stringify(errs));
  await br.close(); srv.close(); console.log(fails ? fails + ' FEHLER' : 'ALLE TESTS BESTANDEN');
})().catch(e => { console.error(e); process.exit(1); });
