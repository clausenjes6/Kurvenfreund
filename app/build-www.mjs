// Baut den www-Ordner fuer die Store-App aus der Web-App im Hauptordner.
// - Leaflet kommt lokal mit (startet ohne Netz), statt von unpkg.com
// - native.js wird vor dem App-Code geladen
import fs from 'fs'; import path from 'path';
const root = path.resolve(import.meta.dirname, '..'), www = path.join(import.meta.dirname, 'www');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(path.join(www, 'leaflet/images'), { recursive: true });
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const before = html.length;
html = html.replace(/<link rel="stylesheet" href="https:\/\/unpkg\.com\/leaflet@1\.9\.4\/dist\/leaflet\.css"[^>]*>/, '<link rel="stylesheet" href="leaflet/leaflet.css">');
html = html.replace(/<script src="https:\/\/unpkg\.com\/leaflet@1\.9\.4\/dist\/leaflet\.js"[^>]*><\/script>/, '<script src="leaflet/leaflet.js"></script>\n<script src="native.js"></script>');
if (html.includes('unpkg.com')) throw new Error('unpkg-Verweis nicht ersetzt – index.html geaendert?');
const NOTE = 'Das Handy muss entsperrt und die App offen bleiben, damit die Aufzeichnung läuft. Echte Hintergrund-Aufzeichnung kommt mit der Store-Version.';
if (!html.includes(NOTE)) throw new Error('Hinweistext nicht gefunden – index.html geaendert?');
html = html.replace(NOTE, 'Die Aufzeichnung läuft auch bei gesperrtem Display weiter. Die Anzeige „Kurvenfreund“ in der Benachrichtigungsleiste zeigt dir, dass aufgezeichnet wird.');
html = html.replace('<link rel="manifest" href="manifest.webmanifest">', '');
fs.writeFileSync(path.join(www, 'index.html'), html);
const lf = path.join(import.meta.dirname, 'node_modules/leaflet/dist');
for (const f of ['leaflet.js', 'leaflet.css']) fs.copyFileSync(path.join(lf, f), path.join(www, 'leaflet', f));
for (const f of fs.readdirSync(path.join(lf, 'images'))) fs.copyFileSync(path.join(lf, 'images', f), path.join(www, 'leaflet/images', f));
for (const f of ['icon-192.png', 'icon-512.png', 'icon-180.png']) fs.copyFileSync(path.join(root, f), path.join(www, f));
fs.copyFileSync(path.join(import.meta.dirname, 'native.js'), path.join(www, 'native.js'));
console.log('www gebaut:', before, '->', html.length, 'Zeichen');
