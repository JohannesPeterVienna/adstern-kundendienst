// Sprach-Proxy für die Cloud-Erkennung (Abo-Funktion): nimmt ein Diktat aus der App entgegen und gibt einen
// korrekten deutschen Berichtstext zurück. Läuft auf Cloud Run in Frankfurt; Gemini mit EU-Datenverarbeitung.
// Der Zugang zu Google bleibt hier (Dienstkonto von Cloud Run), nie in der App. Inhalte werden weder gespeichert noch geloggt.
"use strict";
const http = require("http");

const PROJECT = process.env.GCP_PROJECT || "servicebericht-sprache";
const MODEL = process.env.MODEL || "gemini-3.5-flash";
const APP_KEYS = String(process.env.APP_KEYS || "").split(",").map((s) => s.trim()).filter(Boolean); // interner Test: feste Schlüssel
const MAX_BYTES = 6 * 1024 * 1024; // ca. 3 Minuten komprimiertes Audio
const AUDIO = /^audio\/(wav|x-wav|mp4|m4a|aac|mpeg|mp3|ogg|webm|flac)$/;
const SPRACHEN = { auto: "automatisch erkennen", de: "Deutsch", tr: "Türkisch", bks: "Bosnisch/Kroatisch/Serbisch", pl: "Polnisch", ro: "Rumänisch", uk: "Ukrainisch", ar: "Arabisch", fr: "Französisch", it: "Italienisch", en: "Englisch" };

function prompt(lang, hints) {
  return "Du bist die Schreibhilfe einer App für Servicetechniker (Sanitär, Heizung, Klima). Eingabe: Diktat eines Monteurs, Sprache: " +
    (SPRACHEN[lang] || SPRACHEN.auto) + ". Schreibe den Inhalt als sachlichen, grammatikalisch korrekten deutschen Text für einen Servicebericht. " +
    "Regeln: Zahlen als Ziffern mit Einheit (1,5 bar, 12 mbar, 60 °C). Fehlercodes genau so, wie sie auf dem Gerät stehen, mit Buchstaben (F28, nicht „Fehler 28“). " +
    "Typenbezeichnungen exakt. Nichts erfinden, nichts weglassen, Füllwörter streichen. Unsicheres mit [?] markieren. Ist nichts Verständliches gesagt, bleibt „bericht“ leer." +
    (hints && hints.length ? " Fachwörter dieses Betriebs (bevorzugt verwenden): " + hints.slice(0, 100).join(", ") + "." : "") +
    ' Antwort nur als JSON: {"sprache": "<ISO-Code>", "wortlaut": "<was gesagt wurde, Originalsprache>", "bericht": "<deutscher Berichtstext>"}';
}

// Zugangstoken des Dienstkontos vom Metadaten-Server (Cloud Run), zwischengespeichert
let tok = null;
async function token() {
  if (tok && tok.until > Date.now() + 60000) return tok.value;
  const r = await fetch("http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token", { headers: { "Metadata-Flavor": "Google" } });
  if (!r.ok) throw new Error("token " + r.status);
  const j = await r.json(); tok = { value: j.access_token, until: Date.now() + j.expires_in * 1000 }; return tok.value;
}

async function gemini(parts) {
  const url = "https://aiplatform.eu.rep.googleapis.com/v1/projects/" + PROJECT + "/locations/eu/publishers/google/models/" + MODEL + ":generateContent";
  const body = { contents: [{ role: "user", parts }], generationConfig: { temperature: 0, responseMimeType: "application/json", maxOutputTokens: 2048, thinkingConfig: { thinkingBudget: 256 } } };
  const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + (await token()), "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error("gemini " + r.status);
  const d = await r.json();
  const txt = ((d.candidates || [])[0] || {}).content?.parts?.map((p) => p.text || "").join("") || "";
  const out = JSON.parse(txt);
  return { sprache: String(out.sprache || ""), wortlaut: String(out.wortlaut || ""), bericht: String(out.bericht || "") };
}

// einfache Bremse je Schlüssel: höchstens 30 Diktate pro Minute
const hits = new Map();
function limited(key) {
  const now = Date.now(), h = (hits.get(key) || []).filter((t) => now - t < 60000);
  h.push(now); hits.set(key, h); return h.length > 30;
}

function send(res, code, obj) { res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(obj)); }

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/gesund") return send(res, 200, { ok: true });
  if (req.method !== "POST" || req.url !== "/diktat") return send(res, 404, { fehler: "unbekannt" });
  const key = String(req.headers["x-app-schluessel"] || "");
  if (!APP_KEYS.length || !APP_KEYS.includes(key)) return send(res, 401, { fehler: "nicht_berechtigt" });
  if (limited(key)) return send(res, 429, { fehler: "zu_viele" });
  let size = 0; const chunks = [];
  try {
    for await (const c of req) { size += c.length; if (size > MAX_BYTES * 1.4) return send(res, 413, { fehler: "zu_gross" }); chunks.push(c); }
    const inp = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    const lang = SPRACHEN[inp.sprache] ? inp.sprache : "auto";
    const hints = Array.isArray(inp.fachwoerter) ? inp.fachwoerter.filter((x) => typeof x === "string" && x.length < 60).slice(0, 100) : [];
    const parts = [{ text: prompt(lang, hints) }];
    if (typeof inp.audio === "string" && inp.audio) {
      if (!AUDIO.test(String(inp.mime || ""))) return send(res, 415, { fehler: "format" });
      if (inp.audio.length > MAX_BYTES * 1.37) return send(res, 413, { fehler: "zu_gross" });
      parts.push({ inlineData: { mimeType: inp.mime, data: inp.audio } });
    } else if (typeof inp.text === "string" && inp.text.trim() && inp.text.length < 20000) {
      parts[0].text += "\n\nDiktat (Text der Erkennung am Gerät):\n" + inp.text;
    } else return send(res, 400, { fehler: "leer" });
    send(res, 200, await gemini(parts));
  } catch (e) {
    console.error("diktat fehlgeschlagen:", String(e && e.message).slice(0, 80)); // nie Inhalte loggen
    send(res, 502, { fehler: "cloud" });
  }
});
server.listen(+process.env.PORT || 8080);
