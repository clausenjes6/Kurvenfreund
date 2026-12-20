# Kurvenfreund in die Stores bringen

Alles, was ohne deine Konten und deine persönlichen Daten geht, ist fertig. Diese Anleitung führt dich durch den Rest.

## Was schon fertig ist

| Teil | Wo |
|---|---|
| Android-App und iPhone-App (gleiche App wie im Browser, plus GPS bei gesperrtem Display) | `app/` |
| Automatischer Bau auf GitHub: Android-Datei für den Play Store, iPhone-Prüfbau | `.github/workflows/app.yml` |
| iPhone signiert bauen und zu TestFlight hochladen, ohne eigenen Mac | `.github/workflows/ios-testflight.yml` |
| App-Icon, Startbildschirm | `app/assets/`, daraus erzeugt in `app/android` und `app/ios` |
| Store-Screenshots (Apple 6,9″ und Google) und Play-Feature-Grafik | `store/screenshots/` |
| Datenschutzerklärung und Impressum (nur Name, Adresse, E-Mail fehlen) | `datenschutz.html` |
| Store-Texte und Antworten für die Datenschutz-Fragebögen | unten in dieser Datei |

**Grenzen, die du kennen solltest:** Die GPS-Aufzeichnung läuft in der App-Version auch bei gesperrtem Display weiter. Die Sturzerkennung braucht weiterhin den Bewegungssensor, und den liefert das Handy einer App mit WebView nur zuverlässig, solange das Display an ist. Die App sagt das selbst. Die Notfall-SMS muss weiterhin bestätigt werden.

## Schritt 0: Persönliche Angaben eintragen (Pflicht)

In `datenschutz.html` die Platzhalter `[VOR- UND NACHNAME]`, `[STRASSE HAUSNUMMER]`, `[PLZ ORT]` und `[E-MAIL-ADRESSE]` ersetzen (je zweimal: Datenschutz und Impressum). Nach dem Zusammenführen in den Haupt-Branch ist die Seite hier erreichbar:
`https://clausenjes6.github.io/Kurvenfreund/datenschutz.html`
Diese Adresse gibst du in beiden Stores als Datenschutz-URL an.

## Android (Google Play)

1. **Konto:** play.google.com/console, einmalig 25 $. Identität bestätigen.
2. **Upload-Schlüssel erzeugen** (einmal, auf irgendeinem Rechner mit Java):
   `keytool -genkeypair -v -keystore kurvenfreund.jks -alias kurvenfreund -keyalg RSA -keysize 2048 -validity 10000`
   Datei und Passwörter gut sichern. Ohne sie kannst du keine Updates mehr hochladen.
3. **Secrets auf GitHub** (Repository › Settings › Secrets and variables › Actions):
   - `KF_KEYSTORE_BASE64`: Inhalt von `base64 -w0 kurvenfreund.jks`
   - `KF_KEYSTORE_PASSWORD`, `KF_KEY_ALIAS` (= `kurvenfreund`), `KF_KEY_PASSWORD`
4. **Bauen:** GitHub › Actions › „App bauen“ › „Run workflow“. Danach unter „Artifacts“ `kurvenfreund-android` laden. Darin liegt die `.aab`-Datei für den Store (und eine `.apk` zum direkten Testen auf dem Handy).
5. **App anlegen** in der Play Console: Name „Kurvenfreund“, Sprache Deutsch, App, kostenlos.
6. **Texte und Bilder** von unten einfügen, Screenshots aus `store/screenshots/google/`, Feature-Grafik `feature-grafik.png`, Icon `icon-512.png`.
7. **Fragebögen:** Datenschutz (siehe unten), Inhaltseinstufung (keine Gewalt usw. → USK 0 / PEGI 3), Zielgruppe 18+ (Motorradfahrer), keine Werbung.
8. **Vordergrund-Dienst erklären:** Play fragt nach dem Dienst „Standort“. Antwort: „Aufzeichnen einer vom Nutzer gestarteten Motorradfahrt, auch bei gesperrtem Display.“ Dazu will Google ein kurzes Video (Bildschirmaufnahme vom Handy): Fahrt starten, Display sperren, Benachrichtigung zeigen, Fahrt beenden. Auf YouTube als „nicht gelistet“ hochladen und den Link eintragen.
9. **Test vor dem Start:** Neue private Entwicklerkonten müssen die App zuerst **14 Tage lang mit mindestens 12 Testern** im geschlossenen Test laufen lassen. Erst danach geht „Produktion“. Tipp: Tester über deine TikTok- und YouTube-Community finden.
10. **Veröffentlichen:** Release in „Produktion“ anlegen, `.aab` hochladen, zur Prüfung senden.

## iPhone (Apple App Store), ohne Mac

1. **Konto:** developer.apple.com, Apple Developer Program, 99 $ im Jahr.
2. **App-ID:** In „Certificates, Identifiers & Profiles“ die Bundle-ID `app.kurvenfreund` anlegen. Falls sie vergeben ist, eine andere wählen und in `app/capacitor.config.json` (`appId`) sowie im Xcode-Projekt ersetzen; sag mir einfach Bescheid.
3. **App in App Store Connect anlegen:** Name „Kurvenfreund“, Sprache Deutsch, Bundle-ID von oben.
4. **API-Schlüssel:** App Store Connect › Benutzer und Zugriff › Integrationen › App Store Connect API › Schlüssel mit Rolle „App Manager“. Die `.p8`-Datei herunterladen (geht nur einmal).
5. **Secrets auf GitHub:** `APPLE_TEAM_ID` (10 Zeichen, steht unter „Membership“), `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (kompletter Inhalt der .p8-Datei).
6. **Bauen und hochladen:** GitHub › Actions › „iPhone zu TestFlight“ › „Run workflow“. Der Build landet nach ein paar Minuten in App Store Connect unter TestFlight. Auf deinem iPhone mit der TestFlight-App testen.
7. **Texte und Bilder** von unten, Screenshots aus `store/screenshots/apple/`.
8. **App-Datenschutz** ausfüllen (siehe unten) und zur Prüfung senden.

**Hinweis für die Apple-Prüfung** (Feld „Notes“): „Kurvenfreund records motorcycle rides. Background location is only used while the user has actively started a ride recording, and the ride can be stopped at any time. Crash detection is opt-in under ‚Sturzerkennung‘. No account is required; all data stays on the device.“

Der TestFlight-Ablauf ist eingerichtet, konnte aber ohne dein Apple-Konto noch nicht getestet werden. Falls der erste Lauf scheitert, schick mir die Fehlermeldung.

## Store-Texte

**Name:** Kurvenfreund – Motorrad-App
**Untertitel (Apple, max. 30):** Kurvige Touren & Sturzhilfe
**Kurzbeschreibung (Google, max. 80):** Kurvige Motorradtouren planen, Fahrten aufzeichnen, Sturzerkennung und SOS.

**Beschreibung:**

Kurvenfreund ist die App für alle, die auf dem Motorrad lieber Kurven als Autobahn fahren.

KURVEN STATT AUTOBAHN
Plane Touren mit dem Routenstil „Kurvenreich“: Die App vergleicht mehrere Routen und nimmt die kurvigste, die nicht unnötig länger ist. Alternativ „Schnellste“ oder „Landschaft“.

JEDE FAHRT AUFGEZEICHNET
Strecke, Zeit, Schnitt und Spitze – auf Wunsch startet die Aufzeichnung automatisch, sobald du losfährst. In der App läuft sie auch bei gesperrtem Display weiter.

STURZERKENNUNG
Erkennt während der Fahrt einen harten Aufprall mit anschließendem Stillstand. Reagierst du 30 Sekunden nicht, öffnet die App Notruf und SMS mit deinem Standort an deine Notfallkontakte.

SOS MIT STANDORT
Zwei Sekunden auf SOS drücken: 112 anrufen oder deinen Standort an deine Notfallkontakte schicken.

UNTERWEGS
Werkstätten, Tankstellen und Pannenhilfe in der Nähe – aus OpenStreetMap.

DEINE GARAGE
Deine Motorräder mit Kilometern, Statistik pro Woche und gesamt.

DEINE DATEN BLEIBEN BEI DIR
Kein Konto, keine Werbung, kein Tracking. Alles bleibt auf deinem Handy.

Hinweis: Sturzerkennung und SOS sind Hilfen und ersetzen keinen Notruf. Die Sturzerkennung arbeitet, solange die App offen und das Display an ist.

**Stichwörter (Apple, max. 100 Zeichen):** motorrad,kurven,tour,route,biker,sturz,sos,navi,fahrtenbuch,tourenplaner,motorradtour

**Kategorie:** Google: Karten & Navigation · Apple: Navigation (zweite: Sport)

## Datenschutz-Fragebögen

**Google „Datensicherheit“:**
- Werden Daten erhoben oder geteilt? **Ja** (nur Standort, siehe unten). Verschlüsselt übertragen: **Ja** (HTTPS). Löschung anfordern: Daten liegen nur auf dem Gerät; „Daten werden beim Deinstallieren gelöscht“.
- **Standort › Genauer Standort:** erhoben, *nicht geteilt*, *nur kurzzeitig verarbeitet* (Routen- und Ortssuche), erforderlich nein (optional), Zweck: App-Funktionen.
- Alles andere (Kontakte, persönliche Daten, App-Aktivität, Geräte-IDs …): **nicht erhoben**. Notfallkontakte bleiben auf dem Gerät und verlassen es nur per SMS, die der Nutzer selbst sendet.

**Apple „App-Datenschutz“:**
- Datentyp **Genauer Standort**: erhoben für „App-Funktionalität“, *nicht* mit der Identität verknüpft, *nicht* für Tracking.
- Alle anderen Datentypen: **nicht erhoben**.
