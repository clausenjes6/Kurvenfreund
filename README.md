# Kurvenfreund

Motorrad-App als Web-App fürs iPhone und Android: Fahrtaufzeichnung per GPS, Tourplanung mit drei Routenstilen, Statistik, Garage, SOS-Knopf mit Notfallkontakten und Sturzerkennung, Hilfe in der Nähe (Werkstätten, Tankstellen, Pannenhilfe aus OpenStreetMap).

## Aufs iPhone holen
1. Die Adresse der App in **Safari** öffnen.
2. Teilen-Knopf › **Zum Home-Bildschirm**.
3. Beim ersten Start die Ortung erlauben („Beim Verwenden der App“).

## Gut zu wissen
- Alle Daten bleiben auf dem Gerät (localStorage). Unter Garage › Daten lassen sie sich als Text sichern.
- Die Aufzeichnung läuft nur, solange die App offen und das Display an ist: Das iPhone friert Web-Apps im Hintergrund ein. Die App hält das Display wach und holt sich die Sperre nach einem App-Wechsel zurück. War sie länger weg, wird die Lücke als Luftlinie ergänzt und angezeigt (eine automatisch gestartete Fahrt wird dabei nicht als Stillstand beendet). Echte Hintergrund-Aufzeichnung braucht eine native App.
- „Standort teilen“ während der Fahrt schickt den aktuellen Standort als Kartenlink über das Teilen-Menü (WhatsApp, SMS …). Ein laufend aktualisierter Live-Standort für Freunde braucht einen Server.
- Sturzerkennung: erkennt während der Aufzeichnung einen harten Stoß (ab ca. 4 g) bei mindestens 20 km/h mit anschließendem Stillstand. Dann 30 Sekunden Countdown, ohne Reaktion öffnen sich Notruf und SMS an die Notfallkontakte (Senden muss man selbst, das erlaubt das iPhone einer Web-App nicht). Funktioniert nur bei offener App mit Display an.
- Routenstile „Kurvenreich“ und „Landschaft“: Die App holt bis zu 6 Routenvarianten von BRouter (höchstens 3 gleichzeitig, abgelehnte Anfragen werden wiederholt). „Kurvenreich“ misst die Kurvigkeit (Grad Richtungswechsel pro km) und nimmt die kurvigste Variante, „Landschaft“ die mit den meisten Land- und Nebenstraßen und Höhenmetern, möglichst eine andere als „Kurvenreich“. Beide sind höchstens 50 % länger als die kürzeste Variante.
- Dienste: Karte OpenStreetMap / Esri, Routing BRouter (Ausweich: OSRM), Orte Overpass-API (Ausweich: private.coffee, sonst Links zu Apple Karten / Google Maps). Jede Anfrage hat 15 Sekunden Zeitlimit.

## Tests
```
npm pack leaflet@1.9.4 && tar xzf leaflet-1.9.4.tgz
LEAFLET_DIST=$PWD/package/dist/ node tests/phase1.test.js
LEAFLET_DIST=$PWD/package/dist/ node tests/phase2.test.js
LEAFLET_DIST=$PWD/package/dist/ node tests/home.test.js
node tests/auto.test.js
node tests/crash.test.js
LEAFLET_DIST=$PWD/package/dist/ node tests/route.test.js
node tests/bg.test.js
```
Braucht Playwright mit Chrome unter `/usr/bin/google-chrome`.
