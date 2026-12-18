# Meine KI

Eigene Chat-KI, die **komplett auf dem Handy** läuft. Kein Server, kein Konto, keine Verbindung zu ChatGPT, Claude, Gemini oder anderen KI-Diensten. Was du schreibst, bleibt auf dem Gerät.

## So funktioniert's
- Ein offenes Sprachmodell (Llama 3.2 1B, Qwen 2.5 1.5B oder Qwen 2.5 3B) wird **einmal** heruntergeladen und im Browser-Speicher des Handys abgelegt.
- Danach rechnet es mit [WebLLM](https://github.com/mlc-ai/web-llm) (Apache-2.0, liegt in `vendor/`) direkt auf dem Grafikchip (WebGPU) – auch im Flugmodus.
- Unterhaltungen, Name und Persönlichkeit der KI werden nur lokal (localStorage) gespeichert.

## Aufs Handy holen
1. Die App über **HTTPS** bereitstellen, z. B. mit GitHub Pages (Repo › Settings › Pages › Branch wählen). Adresse dann: `https://<name>.github.io/Kurvenfreund/ki/`
2. **iPhone:** Adresse in Safari öffnen (iOS 26 oder neuer), Teilen › **Zum Home-Bildschirm**.
   **Android:** In Chrome öffnen, Menü › **App installieren**.
3. Modell wählen, im WLAN herunterladen – fertig.

## Voraussetzungen
- WebGPU: iPhone mit iOS 26+ (Safari), Android mit aktuellem Chrome.
- Freier Speicher: 1–2,5 GB je nach Modell. Ältere Handys: Modell „Leicht“ nehmen.

## Test ohne Grafikchip
Die App kennt `window.__KI_FAKE`: ein Ersatz-Motor, mit dem sich die Oberfläche in Playwright prüfen lässt.
