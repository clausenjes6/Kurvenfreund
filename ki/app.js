// Meine KI – eine Chat-KI, die vollständig auf dem Gerät läuft (WebLLM + WebGPU).
// Kein Server, kein Konto, keine Anfragen an andere KI-Dienste.

const $ = (s) => document.querySelector(s);

const MODELS = [
  { key: "light", name: "Leicht", base: "Llama-3.2-1B-Instruct", size: "ca. 0,7 GB",
    info: "Schnell und sparsam. Gut für einfache Fragen, Deutsch etwas holprig." },
  { key: "mid", name: "Ausgewogen", base: "Qwen2.5-1.5B-Instruct", size: "ca. 1 GB",
    info: "Empfohlen. Gutes Deutsch, läuft auf den meisten neueren Handys." },
  { key: "strong", name: "Stark", base: "Qwen2.5-3B-Instruct", size: "ca. 2 GB",
    info: "Klüger und genauer, braucht ein aktuelles Handy mit viel Speicher." },
];

// ---------- Speicher ----------
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const cfg = Object.assign({ model: "mid", name: "Meine KI", persona: "", temp: 0.6, ready: false }, load("ki.cfg", {}));
let chats = load("ki.chats", []);
let cur = load("ki.cur", null);
const saveCfg = () => save("ki.cfg", cfg);
const saveChats = () => { save("ki.chats", chats); save("ki.cur", cur); };

// ---------- Motor ----------
let webllm = null;           // Bibliothek (wird erst bei Bedarf geladen)
let engine = null;
let f16 = true;              // unterstützt die GPU 16-Bit-Shader?
let busy = false;
let loadedModel = null;      // welches Modell gerade im Speicher ist

const modelById = (key) => MODELS.find((m) => m.key === key) || MODELS[1];
const modelId = (m) => `${m.base}-${f16 ? "q4f16_1" : "q4f32_1"}-MLC`;

async function lib() {
  if (window.__KI_FAKE) return window.__KI_FAKE;   // für Tests ohne GPU
  if (!webllm) webllm = await import("./vendor/web-llm.js");
  return webllm;
}

async function checkGpu() {
  if (window.__KI_FAKE) return { ok: true };
  if (!("gpu" in navigator)) return { ok: false, why: "nogpu" };
  try {
    const ad = await navigator.gpu.requestAdapter();
    if (!ad) return { ok: false, why: "noadapter" };
    f16 = ad.features.has("shader-f16");
    return { ok: true };
  } catch { return { ok: false, why: "noadapter" }; }
}

async function startEngine(key, onProgress) {
  const L = await lib();
  const id = modelId(modelById(key));
  const cb = (r) => onProgress(r.progress ?? 0, r.text || "");
  if (engine) { engine.setInitProgressCallback?.(cb); await engine.reload(id); loadedModel = key; return; }
  const worker = window.__KI_FAKE ? null : new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
  engine = await L.CreateWebWorkerMLCEngine(worker, id, { initProgressCallback: cb });
  loadedModel = key;
}

function friendlyProgress(text) {
  const m = text.match(/(\d+(?:\.\d+)?)\s*MB/i);
  if (/fetch|download|loading model from cache/i.test(text) && m) return `${Math.round(m[1])} MB geladen`;
  if (/cache/i.test(text)) return "Lade aus dem Speicher …";
  if (/shader|compil|gpu/i.test(text)) return "Bereite Grafikchip vor …";
  return "Lade …";
}

// ---------- Einrichtung ----------
function renderModels() {
  $("#modelList").innerHTML = MODELS.map((m) => `
    <label class="card model ${m.key === cfg.model ? "sel" : ""}">
      <input type="radio" name="model" value="${m.key}" ${m.key === cfg.model ? "checked" : ""}>
      <span><b>${m.name} <span class="mu sm">· ${m.size}</span></b><span class="sm mu">${m.info}</span></span>
    </label>`).join("");
  $("#modelList").querySelectorAll("input").forEach((r) => r.addEventListener("change", () => {
    cfg.model = r.value; saveCfg(); renderModels();
  }));
}

function gpuMessage(why) {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const tip = ios
    ? "Auf dem iPhone braucht es <b>iOS 26 oder neuer</b> und Safari. Bei älteren Versionen: Einstellungen › Apps › Safari › Erweitert › Feature Flags › <b>WebGPU</b> einschalten."
    : "Auf Android: aktuelles <b>Chrome</b> verwenden (Version 121 oder neuer).";
  return `<b>Dein Browser kann die KI noch nicht ausführen.</b><p class="sm mu" style="margin:6px 0 0">Die KI rechnet auf dem Grafikchip deines Handys (WebGPU). ${tip}</p>`;
}

async function runSetup() {
  const btn = $("#startBtn");
  btn.disabled = true; $("#backBtn").hidden = true;
  $("#dl").hidden = false;
  $("#modelList").querySelectorAll("input").forEach((i) => (i.disabled = true));
  try { await navigator.storage?.persist?.(); } catch {}
  try {
    await startEngine(cfg.model, (p, t) => {
      $("#dlBar").style.width = `${Math.round(p * 100)}%`;
      $("#dl .prog").setAttribute("aria-valuenow", Math.round(p * 100));
      $("#dlText").textContent = `${Math.round(p * 100)} % · ${friendlyProgress(t)}`;
    });
    cfg.ready = true; saveCfg();
    showChat();
  } catch (e) {
    console.error(e);
    $("#dlText").innerHTML = `<span style="color:var(--bad)">Hat nicht geklappt: ${esc(String(e.message || e)).slice(0, 200)}</span><br>Prüfe die Internetverbindung oder wähle ein kleineres Modell.`;
    btn.disabled = false; btn.textContent = "Nochmal versuchen";
    $("#modelList").querySelectorAll("input").forEach((i) => (i.disabled = false));
  }
}

function showSetup() {
  $("#setup").classList.add("on"); $("#chat").classList.remove("on");
  $("#startBtn").textContent = "Herunterladen und starten";
  $("#startBtn").disabled = false; $("#dl").hidden = true;
  $("#backBtn").hidden = !engine;
  renderModels();
}

// ---------- Chat ----------
function curChat() { return chats.find((c) => c.id === cur); }

function newChat() {
  const c = { id: Date.now().toString(36), title: "Neue Unterhaltung", msgs: [], t: Date.now() };
  chats.unshift(c); cur = c.id; saveChats(); renderMsgs();
}

function showChat() {
  $("#setup").classList.remove("on"); $("#chat").classList.add("on");
  $("#aiName").textContent = cfg.name || "Meine KI";
  $("#aiModel").textContent = `${modelById(cfg.model).name} · offline auf dem Gerät`;
  if (!curChat()) newChat(); else renderMsgs();
}

function esc(s) { return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

// Kleines, sicheres Markdown: erst alles maskieren, dann wenige Formate erlauben.
function md(src) {
  const parts = src.split(/```[\w-]*\n?/);
  return parts.map((p, i) => {
    if (i % 2) return `<pre><code>${esc(p.replace(/\n$/, ""))}</code></pre>`;
    const inline = (s) => esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<i>$2</i>");
    const out = []; let list = null;
    for (const line of p.split("\n")) {
      const ul = line.match(/^\s*[-*•]\s+(.*)/), ol = line.match(/^\s*\d+[.)]\s+(.*)/);
      const h = line.match(/^#{1,4}\s+(.*)/);
      if (ul || ol) {
        const tag = ul ? "ul" : "ol";
        if (!list || list.tag !== tag) { if (list) out.push(`</${list.tag}>`); list = { tag }; out.push(`<${tag}>`); }
        out.push(`<li>${inline((ul || ol)[1])}</li>`); continue;
      }
      if (list) { out.push(`</${list.tag}>`); list = null; }
      if (h) out.push(`<p><b>${inline(h[1])}</b></p>`);
      else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
    }
    if (list) out.push(`</${list.tag}>`);
    return out.join("");
  }).join("");
}

const SUGGEST = ["Erklär mir etwas Spannendes", "Hilf mir, eine Nachricht zu schreiben", "Gib mir eine Idee fürs Abendessen", "Fasse einen Text für mich zusammen"];

function renderMsgs() {
  const c = curChat(), box = $("#msgs");
  if (!c || !c.msgs.length) {
    box.innerHTML = `<div class="empty"><span class="badge">Privat & offline</span>
      <h1 style="margin-top:12px">Hallo! Ich bin ${esc(cfg.name || "deine KI")}.</h1>
      <p class="mu">Ich laufe nur auf deinem Handy. Frag mich, was du willst.</p>
      <div class="chips">${SUGGEST.map((s) => `<button type="button">${s}</button>`).join("")}</div></div>`;
    box.querySelectorAll(".chips button").forEach((b) => b.addEventListener("click", () => { $("#inp").value = b.textContent; send(); }));
    return;
  }
  box.innerHTML = c.msgs.map((m) => `<div class="msg ${m.r === "user" ? "u" : "a"}"><div class="bub${m.err ? " err" : ""}">${m.r === "user" ? esc(m.c) : md(m.c)}</div></div>`).join("");
  box.scrollTop = box.scrollHeight;
}

function systemPrompt() {
  let s = `Du bist ${cfg.name || "Meine KI"}, ein hilfsbereiter persönlicher Assistent. Du läufst vollständig offline auf dem Handy des Nutzers und hast keinen Internetzugang. Antworte auf Deutsch, außer der Nutzer schreibt in einer anderen Sprache. Sei klar, ehrlich und eher knapp. Wenn du etwas nicht sicher weißt, sag das.`;
  if (cfg.persona.trim()) s += `\nWünsche des Nutzers: ${cfg.persona.trim()}`;
  return s;
}

// Das Modell hat ein begrenztes Gedächtnis (4096 Token): nur die letzten Nachrichten mitschicken.
function history(msgs) {
  const out = []; let budget = 7000;
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i]; if (m.err) continue;
    budget -= m.c.length; if (budget < 0 && out.length) break;
    out.unshift({ role: m.r, content: m.c });
  }
  return [{ role: "system", content: systemPrompt() }, ...out];
}

async function send() {
  const inp = $("#inp"), text = inp.value.trim();
  if (!text || busy) return;
  if (!engine) { await ensureEngine(); if (!engine) return; }
  const c = curChat();
  if (!c.msgs.length) c.title = text.slice(0, 50);
  c.msgs.push({ r: "user", c: text }); c.t = Date.now();
  inp.value = ""; autosize();
  const ans = { r: "assistant", c: "" };
  c.msgs.push(ans); saveChats(); renderMsgs();
  const bub = $("#msgs").lastElementChild.querySelector(".bub");
  bub.classList.add("cursor");
  setBusy(true);
  try {
    const stream = await engine.chat.completions.create({
      messages: history(c.msgs.slice(0, -1)), stream: true, temperature: cfg.temp, max_tokens: 1024,
    });
    let last = 0;
    for await (const chunk of stream) {
      ans.c += chunk.choices[0]?.delta?.content || "";
      const now = performance.now();
      if (now - last > 50) { last = now; bub.innerHTML = md(ans.c); stickBottom(); }
    }
  } catch (e) {
    console.error(e);
    ans.err = true;
    ans.c = (ans.c ? ans.c + "\n\n" : "") + "Fehler: " + String(e.message || e).slice(0, 200) +
      "\nTipp: Bei wenig Speicher hilft ein kleineres Modell (Einstellungen › Modell).";
    if (/device|lost|memory/i.test(String(e))) engine = null;
  }
  if (!ans.c) ans.c = "…";
  bub.classList.remove("cursor");
  bub.classList.toggle("err", !!ans.err);
  bub.innerHTML = md(ans.c); stickBottom();
  saveChats(); setBusy(false);
}

function stickBottom() { const b = $("#msgs"); if (b.scrollHeight - b.scrollTop - b.clientHeight < 160) b.scrollTop = b.scrollHeight; }

function setBusy(v) {
  busy = v; $("#sendBtn").hidden = v; $("#stopBtn").hidden = !v;
}

function autosize() { const t = $("#inp"); t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 160) + "px"; }

// ---------- Start aus dem Speicher ----------
let booting = null;
function ensureEngine() { return booting ||= bootEngine().finally(() => { booting = null; }); }
async function bootEngine() {
  const o = $("#boot"); o.classList.add("on");
  $("#bootTitle").textContent = `Starte ${cfg.name || "deine KI"} …`;
  try {
    await startEngine(cfg.model, (p, t) => {
      $("#bootBar").style.width = `${Math.round(p * 100)}%`;
      $("#bootText").textContent = friendlyProgress(t);
    });
  } catch (e) {
    console.error(e);
    engine = null; cfg.ready = false; saveCfg();
    o.classList.remove("on"); showSetup();
    $("#dl").hidden = false;
    $("#dlText").innerHTML = `<span style="color:var(--bad)">Modell konnte nicht gestartet werden.</span> Bitte erneut herunterladen oder ein kleineres Modell wählen.`;
    return;
  }
  o.classList.remove("on");
}

// ---------- Seitenblätter ----------
function openSheet(id) { $(id).classList.add("on"); $(id).querySelector("[data-close]").focus(); }
function closeSheets() { document.querySelectorAll(".sheet.on").forEach((s) => s.classList.remove("on")); }
document.querySelectorAll(".sheet").forEach((s) => {
  s.addEventListener("click", (e) => { if (e.target === s || e.target.closest("[data-close]")) closeSheets(); });
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheets(); });

function renderList() {
  const el = $("#chatList");
  if (!chats.length) { el.innerHTML = `<p class="mu">Noch keine Unterhaltungen.</p>`; return; }
  el.innerHTML = chats.map((c) => `<div class="chat-item ${c.id === cur ? "cur" : ""}">
    <button class="open" data-id="${c.id}">${esc(c.title)}</button>
    <button class="ic" data-del="${c.id}" aria-label="Löschen: ${esc(c.title)}"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>`).join("");
  el.querySelectorAll("[data-id]").forEach((b) => b.addEventListener("click", () => { cur = b.dataset.id; saveChats(); renderMsgs(); closeSheets(); }));
  el.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
    chats = chats.filter((c) => c.id !== b.dataset.del);
    if (cur === b.dataset.del) cur = chats[0]?.id ?? null;
    saveChats(); if (!curChat()) newChat(); renderMsgs(); renderList();
  }));
}

async function renderSettings() {
  $("#cfgName").value = cfg.name; $("#cfgPersona").value = cfg.persona;
  $("#cfgTemp").value = cfg.temp; $("#tempVal").textContent = cfg.temp.toFixed(1);
  const m = modelById(cfg.model);
  $("#curModel").textContent = `${m.name} (${m.base}, ${m.size})`;
  $("#storeInfo").textContent = "";
  try {
    const est = await navigator.storage?.estimate?.();
    if (est) $("#storeInfo").textContent = `Belegt auf dem Handy: ${(est.usage / 1e9).toFixed(2).replace(".", ",")} GB`;
  } catch {}
}

$("#listBtn").addEventListener("click", () => { renderList(); openSheet("#listSheet"); });
$("#setBtn").addEventListener("click", () => { renderSettings(); openSheet("#setSheet"); });
$("#newBtn").addEventListener("click", () => { if (!busy) newChat(); });
$("#cfgName").addEventListener("input", (e) => { cfg.name = e.target.value.trim() || "Meine KI"; saveCfg(); $("#aiName").textContent = cfg.name; });
$("#cfgPersona").addEventListener("input", (e) => { cfg.persona = e.target.value; saveCfg(); });
$("#cfgTemp").addEventListener("input", (e) => { cfg.temp = +e.target.value; $("#tempVal").textContent = cfg.temp.toFixed(1); saveCfg(); });
$("#changeModel").addEventListener("click", () => { if (busy) return; closeSheets(); showSetup(); });
$("#delChats").addEventListener("click", () => {
  if (!confirm("Alle Unterhaltungen endgültig löschen?")) return;
  chats = []; cur = null; saveChats(); newChat(); closeSheets();
});
$("#delModel").addEventListener("click", async () => {
  if (!confirm("Modell vom Handy löschen? Danach musst du es neu herunterladen.")) return;
  try {
    const L = await lib();
    for (const m of MODELS) for (const q of ["q4f16_1", "q4f32_1"]) await L.deleteModelAllInfoInCache?.(`${m.base}-${q}-MLC`);
  } catch (e) { console.error(e); }
  try { await engine?.unload?.(); } catch {}
  engine = null; cfg.ready = false; saveCfg(); closeSheets(); showSetup();
});

$("#comp").addEventListener("submit", (e) => { e.preventDefault(); send(); });
$("#stopBtn").addEventListener("click", () => engine?.interruptGenerate());
$("#inp").addEventListener("input", autosize);
$("#inp").addEventListener("keydown", (e) => {
  // Am Computer: Enter sendet, Umschalt+Enter macht neue Zeile. Am Handy bleibt Enter ein Zeilenumbruch.
  if (e.key === "Enter" && !e.shiftKey && matchMedia("(pointer:fine)").matches) { e.preventDefault(); send(); }
});
$("#startBtn").addEventListener("click", runSetup);
$("#backBtn").addEventListener("click", () => { cfg.model = loadedModel; saveCfg(); showChat(); });

// ---------- Los geht's ----------
(async function init() {
  if ("serviceWorker" in navigator && !window.__KI_FAKE) navigator.serviceWorker.register("sw.js").catch(() => {});
  const gpu = await checkGpu();
  if (!gpu.ok) {
    showSetup();
    $("#gpuWarn").hidden = false; $("#gpuWarn").innerHTML = gpuMessage(gpu.why);
    $("#startBtn").disabled = true;
    return;
  }
  if (cfg.ready) {
    let cached = true;
    try { const L = await lib(); cached = await L.hasModelInCache(modelId(modelById(cfg.model))); } catch {}
    if (cached) { showChat(); ensureEngine(); return; }
    cfg.ready = false; saveCfg();
  }
  showSetup();
})();
