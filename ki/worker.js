// Läuft im Hintergrund-Thread, damit die Oberfläche beim Rechnen flüssig bleibt.
import { WebWorkerMLCEngineHandler } from "./vendor/web-llm.js";
const handler = new WebWorkerMLCEngineHandler();
self.onmessage = (msg) => handler.onmessage(msg);
