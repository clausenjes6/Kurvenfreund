# Kurvenfreund

Motorrad-App als Web-App fürs iPhone und Android: Fahrtaufzeichnung per GPS, Tourplanung mit drei Routenstilen, Statistik, Garage, SOS-Knopf mit Notfallkontakten und Hilfe in der Nähe (Werkstätten, Tankstellen, Pannenhilfe aus OpenStreetMap).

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
```
Braucht Playwright mit Chrome unter `/usr/bin/google-chrome`.

---

# Eisenfreund (Ordner `gym/`)

Gym-App als Web-App fürs Handy: Training mit Plan oder frei starten, Sätze (kg × Wdh.) abhaken, Pausentimer mit Vibration, Gewichte vom letzten Mal werden vorgeschlagen. Eigene Pläne (Push, Pull, Beine, Ganzkörper sind vorbereitet), Verlauf, Fortschrittskurve pro Übung (geschätztes 1-Wdh.-Maximum), Wochenvolumen, Rekorde und Körpergewicht.

Installieren wie oben: `gym/index.html` in Safari öffnen › Teilen › **Zum Home-Bildschirm**. Daten bleiben auf dem Gerät; unter Fortschritt › Daten lässt sich eine Sicherung kopieren und wieder einfügen.
