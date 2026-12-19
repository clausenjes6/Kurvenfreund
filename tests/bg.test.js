const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { fs.readFile(path.join(ROOT, 'index.html'), (e, d) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(d); }); }).listen(8773);
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', permissions: ['geolocation', 'clipboard-read', 'clipboard-write'], geolocation: { latitude: 48, longitude: 8, accuracy: 5 } });
  await ctx.route('**/*', rt => rt.request().url().startsWith('http://localhost') ? rt.continue() : rt.abort());
  await ctx.addInitScript(() => { let n = 0; window.__wl = () => n; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { n++; return { release() {} }; } } }); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8773/'); await p.waitForTimeout(300);
  await p.evaluate(() => { KF.state().profile.name = 'Jes Test'; });
  await p.click('#bStart'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __wl()) === 1, 'Fahrtstart: Display wird wach gehalten');
  // Automatisch gestartete Fahrt, 10 Minuten im Hintergrund
  await p.evaluate(() => { const r = KF.ride(); r.auto = true; const t = Date.now(); KF.onHidden(t - 600000); r.lastMove = t - 600000; KF.onVisible(t); });
  ok(await p.evaluate(() => __wl()) === 2, 'Zurück in der App: Displaysperre neu geholt');
  await p.waitForTimeout(1500);
  ok(await p.isVisible('#liveBox'), 'Auto-Fahrt läuft nach 10 min Hintergrund weiter (nicht als Stillstand beendet)');
  ok((await p.textContent('#gapWarn')).includes('10 min unterbrochen') && await p.isVisible('#gapWarn'), 'Hinweis auf die Lücke');
  ok(await p.evaluate(() => KF.ride().gapMs === 600000), 'Lücke wird in der Fahrt vermerkt');
  // Kurz weg (unter 30 s): kein Hinweis-Update, aber Displaysperre neu
  await p.evaluate(() => { document.getElementById('gapWarn').classList.add('hide'); const t = Date.now(); KF.onHidden(t - 10000); KF.onVisible(t); });
  ok(!(await p.isVisible('#gapWarn')) && await p.evaluate(() => __wl()) === 3, 'Kurzer App-Wechsel: kein Hinweis, Display wieder wach');
  // Standort teilen (ohne Web Share -> Zwischenablage)
  await p.evaluate(() => { delete navigator.share; });
  await p.click('#bShare'); await p.waitForTimeout(800);
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  ok(/^Jes ist gerade mit dem Motorrad unterwegs: https:\/\/maps\.google\.com\/\?q=48\.00000,8\.00000 \(Stand \d\d:\d\d\)$/.test(clip), 'Standort-Link: ' + clip);
  // Mit Web Share
  await p.evaluate(() => { navigator.share = async d => { window.__shared = d.text; }; });
  await p.click('#bShare'); await p.waitForTimeout(500);
  ok((await p.evaluate(() => window.__shared || '')).includes('maps.google.com'), 'Teilen-Menü des iPhones wird genutzt');
  await p.click('#bStop');
  await p.click('#bStart'); ok(!(await p.isVisible('#gapWarn')), 'Neue Fahrt: alter Hinweis weg');
  ok(errs.length === 0, 'Keine JS-Fehler ' + JSON.stringify(errs));
  await br.close(); srv.close(); console.log(fails ? fails + ' FEHLER' : 'ALLE TESTS BESTANDEN'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
