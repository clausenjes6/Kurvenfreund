# Kurvenfreund

Motorrad-App als Web-App fürs iPhone und Android: Fahrtaufzeichnung per GPS mit Fahrt-Rückblick, Saisonziel, Wochenserie und Abzeichen, Tourplanung mit drei Routenstilen, Statistik, Garage, SOS-Knopf mit Notfallkontakten und Hilfe in der Nähe (Werkstätten, Tankstellen, Pannenhilfe aus OpenStreetMap).

## Aufs iPhone holen
1. Die Adresse der App in **Safari** öffnen.
2. Teilen-Knopf › **Zum Home-Bildschirm**.
3. Beim ersten Start die Ortung erlauben („Beim Verwenden der App“).

## Gut zu wissen
- Alle Daten bleiben auf dem Gerät (localStorage). Unter Garage › Daten lassen sie sich als Text sichern.
- Die Aufzeichnung läuft nur, solange die App offen und das Display an ist. Echte Hintergrund-Aufzeichnung braucht die spätere Store-Version (Flutter).
- Dienste: Karte OpenStreetMap / Esri, Routing BRouter (Ausweich: OSRM), Orte Overpass-API.

## Tests
```
npm pack leaflet@1.9.4 && tar xzf leaflet-1.9.4.tgz
LEAFLET_DIST=$PWD/package/dist/ node tests/phase1.test.js
LEAFLET_DIST=$PWD/package/dist/ node tests/phase2.test.js
LEAFLET_DIST=$PWD/package/dist/ node tests/home.test.js
node tests/auto.test.js
node tests/motivation.test.js
```
Braucht Playwright mit Chrome unter `/usr/bin/google-chrome`.
