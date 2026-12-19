const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/', LF = process.env.LEAFLET_DIST;
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': 'text/html' }); r.end(d); } }); }).listen(8770);
// Testrouten von 48,8 nach Norden: gerade, kurvig (Schlangenlinie) und sehr kurvig, aber zu lang
const line = (n, wig, len) => Array.from({ length: n }, (_, i) => [8 + wig * Math.sin(i / 3), 48 + i * len / n]);
// hw: Anteil Nebenstraßen 0..1, up: Höhenmeter
const fc = (coords, dist, hw = 0, up = 0) => JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: { 'track-length': String(dist), 'total-time': String(dist / 20), 'filtered ascend': String(up),
  messages: [['Longitude', 'Latitude', 'Elevation', 'Distance', 'WayTags'], [0, 0, 0, String(Math.round(dist * hw)), 'highway=tertiary surface=asphalt'], [0, 0, 0, String(Math.round(dist * (1 - hw))), 'highway=primary']] }, geometry: { type: 'LineString', coordinates: coords } }] });
const ROUTES = { 'car-eco/0': fc(line(200, 0, 0.09), 10000), 'car-eco/1': fc(line(200, 0.0012, 0.09), 13000), 'car-eco/2': fc(line(300, 0.003, 0.15), 21000), 'car-fast/0': fc(line(200, 0, 0.09), 10000) };
const hits = [];
(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', permissions: ['geolocation'], geolocation: { latitude: 53.55, longitude: 9.99, accuracy: 20 } });
  await ctx.route('**/*', rt => { const u = rt.request().url();
    if (u.startsWith('http://localhost')) return rt.continue();
    if (u.includes('leaflet.js')) return rt.fulfill({ path: LF + 'leaflet.js', contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } });
    if (u.includes('leaflet.css')) return rt.fulfill({ path: LF + 'leaflet.css', contentType: 'text/css', headers: { 'access-control-allow-origin': '*' } });
    if (u.startsWith('https://brouter.de/')) { const q = new URL(u).searchParams, k = q.get('profile') + '/' + q.get('alternativeidx'); hits.push(k);
      return ROUTES[k] ? rt.fulfill({ body: ROUTES[k], contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } }) : rt.fulfill({ status: 500, body: 'no', headers: { 'access-control-allow-origin': '*' } }); }
    return rt.abort(); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8770/'); await p.waitForTimeout(300);
  const c = await p.evaluate(() => ({ straight: KF.curviness([[48, 8], [48.05, 8], [48.1, 8]]), zig: KF.curviness(Array.from({ length: 200 }, (_, i) => [48 + i * 0.00045, 8 + 0.0012 * Math.sin(i / 3)])) }));
  ok(c.straight === 0, 'Gerade Strecke: 0°/km');
  ok(c.zig > 45, 'Schlangenlinie: mindestens etwas kurvig (' + c.zig + '°/km)');
  // Karte startet am eigenen Standort
  await p.click('nav [data-v=map]'); await p.waitForTimeout(800);
  const ctr = await p.evaluate(() => KF.getMap().getCenter());
  ok(Math.abs(ctr.lat - 53.55) < 0.01 && Math.abs(ctr.lng - 9.99) < 0.01, 'Karte startet am eigenen Standort');
  await p.evaluate(() => { KF.addStop([48, 8]); KF.addStop([48.09, 8]); });
  await p.click('#styleSeg [data-s=curvy]');
  await p.click('#bRoute'); await p.waitForFunction(() => document.getElementById('bRoute').textContent === 'Route berechnen');
  const r = await p.evaluate(() => ({ dist: KF.state().plan.route.dist, v: KF.state().plan.route.variants, note: document.getElementById('routeNote').textContent }));
  ok(new Set(hits.filter(h => /car-eco|moped/.test(h))).size === 6, '6 Varianten abgefragt');
  ok(hits.filter(h => h === 'moped/0').length === 2 && hits.filter(h => h === 'car-eco/0').length === 1, 'Abgelehnte Varianten werden einmal wiederholt, erfolgreiche nicht');
  ok(r.dist === 13000, 'Kurvigste Route innerhalb +50 % gewählt (' + r.dist + ' m), nicht die gerade und nicht die zu lange');
  ok(r.v === 3 && /kurvig.*Beste von 3 Varianten/.test(r.note), 'Hinweis: ' + r.note);
  await p.click('#styleSeg [data-s=fast]'); hits.length = 0;
  await p.click('#bRoute'); await p.waitForFunction(() => document.getElementById('bRoute').textContent === 'Route berechnen');
  ok(hits.length === 1 && hits[0] === 'car-fast/0' && (await p.evaluate(() => KF.state().plan.route.dist)) === 10000, 'Schnellste: nur eine Abfrage');
  // Overpass: Hauptserver fällt aus -> Spiegelserver
  const op = await p.evaluate(async () => { const seen = []; const f = async (u) => { seen.push(u); if (u.includes('overpass-api.de')) return { ok: false, status: 504 }; return { ok: true, json: async () => ({ elements: [{ type: 'node', id: 1, lat: 48.01, lon: 8.01, tags: { amenity: 'fuel', name: 'Aral' } }, { type: 'node', id: 2, lat: 48.02, lon: 8, tags: { amenity: 'fuel' } }, { type: 'node', id: 3, lat: 48, lon: 8.03, tags: { amenity: 'fuel' } }] }) }; };
    const l = await KF.findPois('fuel', [48, 8], f); return { n: l.length, first: l[0].name, seen }; });
  ok(op.n === 3 && op.first === 'Aral' && op.seen.length === 2 && op.seen[1].includes('private.coffee'), 'Overpass überlastet: Ausweichserver liefert Tankstellen');
  // Landschaft: viele Nebenstraßen und Höhenmeter, nicht dieselbe Route wie Kurvenreich
  ROUTES['moped/0'] = fc(line(200, 0.0013, 0.09), 13000, 0.3, 300).replace('"total-time":"650"', '"total-time":"9999"');
  ROUTES['moped/2'] = fc(line(200, 0.0005, 0.1), 14000, 0.75, 700);
  await p.click('#styleSeg [data-s=curvy]');
  await p.click('#bRoute'); await p.waitForFunction(() => document.getElementById('bRoute').textContent === 'Route berechnen');
  const cv = await p.evaluate(() => KF.state().plan.route);
  await p.click('#styleSeg [data-s=scenic]');
  await p.click('#bRoute'); await p.waitForFunction(() => document.getElementById('bRoute').textContent === 'Route berechnen');
  const sc = await p.evaluate(() => ({ r: KF.state().plan.route, note: document.getElementById('routeNote').textContent }));
  ok(sc.r.dist === 14000 && cv.dist !== sc.r.dist, 'Landschaft nimmt die Route mit den meisten Nebenstraßen, nicht die von Kurvenreich (' + cv.dist + ' vs. ' + sc.r.dist + ')');
  ok(/75 % Land- und Nebenstraßen, 700 Höhenmeter/.test(sc.note), 'Hinweis: ' + sc.note);
  ok(Math.round(sc.r.sec) === 1008, 'Moped-Profil: Zeit mit 50 km/h geschätzt statt Kriechtempo');
  // Kaputter Server meldet 200 mit Fehlerseite -> nächster Server
  const bad = await p.evaluate(async () => { const f = async (u) => u.includes('overpass-api.de') ? { ok: true, json: async () => { throw new Error('kein JSON'); } } : { ok: true, json: async () => ({ elements: [{ type: 'node', id: 9, lat: 48, lon: 8, tags: { amenity: 'fuel', name: 'Shell' } }] }) };
    return (await KF.overpass('x', f)).elements.length; });
  ok(bad === 1, 'Fehlerseite mit Status 200: weicher Wechsel zum nächsten Server');
  ok(errs.length === 0, 'Keine JS-Fehler ' + JSON.stringify(errs));
  await br.close(); srv.close(); console.log(fails ? fails + ' FEHLER' : 'ALLE TESTS BESTANDEN'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
