const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = require('path').join(__dirname, '..') + '/', LF = process.env.LEAFLET_DIST || '/tmp/lf/package/dist/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8766);
const overpass = { elements: [
  { type: 'node', id: 1, lat: 48.01, lon: 8.0, tags: { name: 'Auto Müller', shop: 'car_repair', phone: '+49 7721 123', 'addr:street': 'Hauptstr.', 'addr:housenumber': '5', 'addr:city': 'Villingen' } },
  { type: 'way', id: 2, center: { lat: 48.05, lon: 8.0 }, tags: { name: 'Moto <Shop>', shop: 'motorcycle', opening_hours: 'Mo-Fr 08:00-18:00' } },
  { type: 'node', id: 3, lat: 48.002, lon: 8.0, tags: { shop: 'car_repair' } },
  { type: 'node', id: 3, lat: 48.002, lon: 8.0, tags: { shop: 'car_repair' } } ] };
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ['geolocation'], geolocation: { latitude: 48.0, longitude: 8.0, accuracy: 5 }, locale: 'de-DE', colorScheme: 'dark' });
  let opBody = '';
  await ctx.route('**/*', rt => { const u = rt.request().url();
    if (u.startsWith('http://localhost')) return rt.continue();
    if (u.includes('leaflet.js')) return rt.fulfill({ path: LF + 'leaflet.js', contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } });
    if (u.includes('leaflet.css')) return rt.fulfill({ path: LF + 'leaflet.css', contentType: 'text/css', headers: { 'access-control-allow-origin': '*' } });
    if (u.includes('overpass-api.de')) { opBody = rt.request().postData(); return rt.fulfill({ json: overpass, headers: { 'access-control-allow-origin': '*' } }); }
    return rt.abort(); });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  // alte Daten ohne ice-Feld müssen laden
  await p.goto('http://localhost:8766/'); await p.evaluate(() => localStorage.setItem('kurvenfreund-v1', JSON.stringify({ profile: { name: 'Chef', city: '', photo: '', vis: 'private' }, bikes: [], rides: [], tours: [], plan: { stops: [], style: 'curvy' } })));
  await p.reload(); await p.waitForTimeout(300);
  ok(await p.evaluate(() => Array.isArray(KF.state().ice)), 'Alte gespeicherte Daten laden weiter');
  const u = await p.evaluate(() => ({ t: KF.sosText('Chef', [48.123456, 8.5, 0]), t2: KF.sosText('', null), s1: KF.smsLink(['+491701'], 'a b'), s2: KF.smsLink(['+491701', '0172'], 'x'), q: KF.poiQuery('fuel', [48, 8], 10000) }));
  ok(u.t.includes('Chef braucht') && u.t.includes('maps.google.com/?q=48.12346,8.50000'), 'SOS-Text: ' + u.t);
  ok(u.t2.includes('Standort unbekannt'), 'SOS-Text ohne Standort');
  ok(u.s1 === 'sms:+491701&body=a%20b' && u.s2.startsWith('sms:/open?addresses=+491701,0172&body='), 'SMS-Links ' + u.s1 + ' ' + u.s2);
  ok(u.q.includes('"amenity"="fuel"') && u.q.includes('around:10000,48.00000,8.00000'), 'Overpass-Abfrage korrekt');
  // Notfallkontakte
  await p.click('nav [data-v=garage]');
  await p.click('#bAddIce'); await p.fill('#mIN', 'Anna'); await p.fill('#mIT', '12'); await p.click('#mOk'); ok(await p.isVisible('#modal.on'), 'Zu kurze Nummer abgelehnt');
  await p.fill('#mIT', '+49 (170) 123-4567'); await p.click('#mOk');
  ok(await p.evaluate(() => KF.state().ice[0].num === '+491701234567'), 'Notfallkontakt gespeichert, Nummer bereinigt');
  // SOS kurz tippen -> nichts
  await p.click('nav [data-v=help]');
  const sb = await p.locator('#sosBtn').boundingBox();
  await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await p.mouse.down(); await p.waitForTimeout(400); await p.mouse.up();
  ok(!(await p.isVisible('#modal.on')), 'Kurzes Tippen löst kein SOS aus');
  await p.mouse.down(); await p.waitForTimeout(2300); await p.mouse.up(); await p.waitForTimeout(800);
  ok(await p.isVisible('#sos112'), 'Langes Halten öffnet Notfall');
  const sms = await p.getAttribute('#sosSms', 'href');
  ok(sms.startsWith('sms:+491701234567&body=') && decodeURIComponent(sms).includes('48.00000,8.00000'), 'SMS mit Standort: ' + decodeURIComponent(sms).slice(0, 90));
  ok((await p.getAttribute('#sos112', 'href')) === 'tel:112', '112-Link');
  await p.screenshot({ path: 'sos.png' });
  await p.click('[data-close]');
  // POI
  await p.click('nav [data-v=poi]'); await p.click('#poiSeg [data-k=repair]'); await p.click('#bPoi'); await p.waitForFunction(() => document.getElementById('bPoi').textContent === 'In der Nähe suchen');
  const names = await p.$$eval('#pois .place b', a => a.map(x => x.textContent));
  ok(names.length === 3 && names[0].startsWith('Moto <Shop>'), 'Werkstätten: Motorrad zuerst, Duplikat entfernt, Text escaped: ' + JSON.stringify(names));
  ok(decodeURIComponent(opBody).includes('motorcycle_repair'), 'Anfrage an Overpass gesendet');
  ok((await p.textContent('#poiNote')).includes('3 Treffer'), await p.textContent('#poiNote'));
  ok(await p.$eval('#pois a[href^="tel:"]', a => a.getAttribute('href')) === 'tel:+497721123', 'Anrufen-Link');
  await p.screenshot({ path: 'help.png', fullPage: true });
  await p.click('#bPoiMap'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelectorAll('#map path.leaflet-interactive').length >= 3), 'Treffer auf der Karte');
  // Fehlerfall
  await ctx.unroute('**/*'); await ctx.route('**/*', rt => rt.request().url().startsWith('http://localhost') ? rt.continue() : rt.abort());
  await p.click('nav [data-v=poi]'); await p.click('#bPoi'); await p.waitForFunction(() => document.getElementById('bPoi').textContent === 'In der Nähe suchen');
  ok((await p.textContent('#poiNote')).includes('klappt gerade nicht'), 'Ohne Internet: ' + await p.textContent('#poiNote'));
  const alt = await p.evaluate(() => [...document.querySelectorAll('#poiAlt a')].map(a => [a.textContent, a.href]));
  ok(alt.length === 2 && /maps\.apple\.com\/\?q=Motorradwerkstatt&sll=4\d\.\d+,\d+\.\d+/.test(alt[0][1]) && alt[1][1].includes('google.com/maps/search/Motorradwerkstatt/@'), 'Notausgang: Links zu Apple Karten und Google Maps am Standort ' + JSON.stringify(alt));
  await p.click('#poiSeg [data-k=fuel]');
  ok(await p.evaluate(() => !document.querySelector('#poiAlt a')), 'Wechsel der Kategorie räumt die Links weg');
  // Hängender Server: Zeitlimit greift, nächster Server wird gefragt
  const to = await p.evaluate(async () => {
    KF.TIMEOUT_MS = 300; const seen = [];
    const f = u => { seen.push(u); return u.includes('overpass-api.de') ? new Promise(() => {}) : Promise.resolve({ ok: true, json: async () => ({ elements: [] }) }); };
    const t0 = Date.now(); const j = await KF.overpass('x', f); return { n: j.elements.length, seen: seen.length, ms: Date.now() - t0 };
  });
  ok(to.seen === 2 && to.ms < 2000, 'Hängender Server: nach Zeitlimit zum nächsten (' + to.ms + ' ms)');
  ok(errs.length === 0, 'Keine JS-Fehler ' + JSON.stringify(errs));
  await br.close(); srv.close(); console.log(fails ? fails + ' FEHLER' : 'ALLE TESTS BESTANDEN');
})().catch(e => { console.error(e); process.exit(1); });
