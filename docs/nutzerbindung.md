# Nutzerbindung für Kurvenfreund

Die Idee kommt aus dem Game Design: Spielerbindung, Gameplay-Loops, UI und Motivation untersuchen und auf das eigene Produkt übertragen. Hier ist das auf eine Motorrad-App übertragen.

## Der Kern-Loop
**Losfahren → Aufzeichnen → Belohnung sehen → nächste Fahrt planen.**

Vorher endete der Loop mit einem kurzen Toast („Fahrt gespeichert: 28,2 km“). Genau beim stärksten Gefühl, direkt nach der Fahrt, hat die App also nichts zurückgegeben.

## Umgesetzt (Dezember 2026)
| Technik (Game Design) | In Kurvenfreund |
|---|---|
| Belohnungs-Bildschirm nach der Runde | **Fahrt-Rückblick**: Kilometer, Zeit, Schnitt, neue Rekorde, neue Abzeichen, Stand beim Saisonziel |
| Persönliche Bestwerte | Rekorde für **längste Fahrt** und **längste Fahrzeit**. Bewusst *ohne* Höchsttempo, damit die App nicht zum Rasen anspornt. |
| Langfristiges Ziel / Battle Pass | **Saisonziel** (Standard 3.000 km pro Jahr, antippen zum Ändern) mit Fortschrittsbalken auf der Startseite |
| Streaks | **Wochenserie**: Wochen in Folge mit mindestens einer Fahrt. Die laufende Woche bricht die Serie nicht, das ist fair bei schlechtem Wetter. |
| Achievements | **12 Abzeichen** im Tab „Fahrten“, gesperrte sind sichtbar und zeigen das nächste Ziel |
| Soziales Teilen | Knopf **Teilen** im Rückblick (System-Teilen, sonst wird der Text kopiert) |

## Nächste Ideen, nach Wirkung sortiert
1. **Saison-Rückblick im Herbst** („Dein Motorradjahr 2026“): km, liebste Strecke, längste Tour. Ist teilbar und holt Nutzer zum Saisonstart zurück.
2. **Wartungserinnerung pro Motorrad** (Ölwechsel alle X km) aus den aufgezeichneten Kilometern. Das ist ein echter Grund, die App zu öffnen, auch ohne zu fahren.
3. **Kurvigkeit pro Fahrt** (Richtungswechsel pro km) als eigener, ungefährlicher Wert, auf den man stolz sein kann.
4. **Tour nachfahren**: eine gespeicherte Tour starten und den Fortschritt live sehen. Das verbindet Planung und Fahrt.
5. **Wetterhinweis am Wochenende** („Samstag 22 °C, trocken – Zeit für eine Runde?“). Braucht später Push-Nachrichten (Store-Version).

## Bewusst nicht
- Keine Ranglisten nach Tempo und keine Rekorde für Höchsttempo.
- Keine Strafen fürs Pausieren. Eine Serie darf über den Winter enden, ohne dass die App „schimpft“.
