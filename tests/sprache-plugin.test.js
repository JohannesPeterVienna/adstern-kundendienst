// Sprachadapter gegen die Ereignisformate des Capgo-Plugins (8.6.0): Abschnitte über Sprechpausen, späte Antworten, Fehlercodes
const test = require("node:test");
const assert = require("node:assert/strict");
const { Core } = require("./load");

// Node hat ein eigenes navigator (nur lesbar): für die Tests ersetzen
const setUA = (ua) => Object.defineProperty(globalThis, "navigator", { value: { userAgent: ua }, configurable: true, writable: true });
function mockPlugin(platform) {
  const L = {}; const calls = { start: 0, ptt: [] };
  let perm = null;
  const N = {
    addListener: (n, f) => { L[n] = f; return { remove() {} }; },
    available: async () => ({ available: true }),
    requestPermissions: () => new Promise((r) => { perm = r; }),
    start: async () => { calls.start++; },
    stop: async () => {},
    setPTTState: async (o) => { calls.ptt.push(o.held); },
    isOnDeviceRecognitionAvailable: async () => ({ available: false }),
  };
  global.window.Capacitor = { isNativePlatform: () => true, getPlatform: () => platform, Plugins: { SpeechRecognition: N } };
  setUA("Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36");
  return { N, L, calls, grant: () => perm({ speechRecognition: "granted" }) };
}
async function setup(platform) {
  const m = mockPlugin(platform);
  const S = Object.assign(Object.create(Object.getPrototypeOf(Core.Speech)), Core.Speech, { kind: "none", _nat: null, _try: 0, _ond: null });
  await S.init();
  const out = { finals: [], states: [], errors: [] };
  const h = { partial: () => {}, final: (t, cut) => { out.finals.push(t.trim()); if (cut) (out.cuts = out.cuts || []).push(t.trim()); }, state: (s) => out.states.push(s), error: (k) => out.errors.push(k) };
  return Object.assign(m, { S, out, h });
}
const tick = () => new Promise((r) => setImmediate(r));

test("Android, Neustart nach Pause: zwei Abschnitte kommen genau einmal an", async () => {
  const { S, L, out, h, grant } = await setup("android");
  S.start(h, "de-AT"); grant(); await tick();
  L.listeningState({ status: "started", sessionId: 1 });
  L.partialResults({ matches: ["Druck"] });
  L.partialResults({ matches: ["Druck"], accumulated: "Druck", isRestarting: true }); // Neustart: accumulated enthält den Abschnitt schon
  L.partialResults({ matches: ["Ventil"], accumulated: "Druck" });
  L.partialResults({ matches: ["Ventil"], accumulatedText: "Druck Ventil" }); // Endergebnis
  L.listeningState({ status: "stopped", sessionId: 1 });
  assert.deepEqual(out.finals, ["Druck Ventil"]);
});

test("Android 13+, segmentierte Sitzung: Abschnitt fertig, dann weiter", async () => {
  const { S, L, out, h, grant } = await setup("android");
  S.start(h, "de-AT"); grant(); await tick();
  L.listeningState({ status: "started", sessionId: 1 });
  L.partialResults({ matches: ["Druck 1,5 bar"] });
  L.partialResults({ accumulated: "Druck 1,5 bar" });
  L.partialResults({ matches: ["F28"], accumulated: "Druck 1,5 bar" });
  L.listeningState({ status: "stopped", sessionId: 1 });
  assert.deepEqual(out.finals, ["Druck 1,5 bar F28"]);
});

test("Eingefrorener User-Agent (Android 10): sicherer Weg mit Neustart, kein keepListeningMs", async () => {
  const { S, N, h, grant, calls } = await setup("android");
  let opts = null; N.start = async (o) => { opts = o; };
  S.start(h, "de-AT"); grant(); await tick();
  assert.equal(opts.continuousPTT, true); assert.equal(opts.keepListeningMs, undefined); assert.deepEqual(calls.ptt, [true]);
});

test("Start A abgebrochen, Start B: die späte Berechtigung von A startet nichts", async () => {
  const m = await setup("ios");
  const { S, h, calls } = m;
  S.start(h, "de-AT"); const grantA = m.grant;
  S.stop();
  // neuer Versuch mit eigener Berechtigungsanfrage
  let permB; m.N.requestPermissions = () => new Promise((r) => { permB = r; });
  S.start(h, "de-AT");
  grantA(); await tick(); await tick();
  assert.equal(calls.start, 0);
  permB({ speechRecognition: "granted" }); await tick(); await tick(); await tick();
  assert.equal(calls.start, 1);
});

test("iOS: Abbruch (kLSR 301) ist kein Fehler, 1110 heißt nichts gehört, 1700 nicht erlaubt", async () => {
  let t = await setup("ios"); t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick();
  t.L.listeningState({ status: "started", sessionId: 1 }); t.L.partialResults({ matches: ["Gasdruck"] });
  t.L.error({ code: "kLSRErrorDomain_301" });
  assert.deepEqual(t.out.errors, []); assert.deepEqual(t.out.finals, ["Gasdruck"]);
  assert.deepEqual(t.out.cuts, ["Gasdruck"]); // Lauf 6f: 301 ohne Nutzerstopp ist ein Abbruch, der Stand nur ein Zwischenstand
  t = await setup("ios"); t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick();
  t.L.listeningState({ status: "started", sessionId: 1 }); t.L.partialResults({ matches: ["Gasdruck 20"] });
  t.S.stop(); t.L.error({ code: "kLSRErrorDomain_301" });
  assert.deepEqual(t.out.finals, ["Gasdruck 20"]); assert.equal(t.out.cuts, undefined); // nach Nutzerstopp: normales Ende
  t = await setup("ios"); t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick();
  t.L.error({ code: "kAFAssistantErrorDomain_1110" }); assert.deepEqual(t.out.errors, ["no_speech"]);
  t = await setup("ios"); t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick();
  t.L.error({ code: "kAFAssistantErrorDomain_1700" }); assert.deepEqual(t.out.errors, ["not_granted"]);
});

test("Kein „stopped“ vom Plugin: nach dem Stopp räumt der Adapter selbst auf", async () => {
  const { S, L, out, h, grant } = await setup("ios");
  S.start(h, "de-AT"); grant(); await tick(); await tick();
  L.listeningState({ status: "started", sessionId: 7 }); L.partialResults({ matches: ["Anlagendruck 1,4 bar"] });
  const real = setTimeout; global.setTimeout = (f) => real(f, 0);
  try { S.stop(); await new Promise((r) => real(r, 5)); } finally { global.setTimeout = real; }
  assert.deepEqual(out.finals, ["Anlagendruck 1,4 bar"]); assert.equal(out.states.at(-1), "idle");
});

test("Alter Versuch A (Stopp, dann Fehler) beendet das neue Diktat B nicht; altes „stopped“ zählt nicht; leeres Endergebnis löscht nichts", async () => {
  const m = await setup("ios");
  const { S, L, out, h } = m;
  const real = setTimeout; global.setTimeout = (f) => real(f, 5);
  try {
    S.start(h, "de-AT"); m.grant(); await tick(); await tick();
    L.listeningState({ status: "started", sessionId: 1 }); L.partialResults({ matches: ["Druck"] });
    S.stop(); // A: Aufräum-Timer läuft
    L.error({ code: "NETWORK", sessionId: 1 });
    assert.deepEqual(out.finals, ["Druck"]); assert.deepEqual(out.errors, ["network"]);
    assert.deepEqual(out.cuts, ["Druck"]); // Lauf 6e: Zwischenstand bei Abbruch ist als solcher gekennzeichnet
    let permB; m.N.requestPermissions = () => new Promise((r) => { permB = r; });
    S.start(h, "de-AT"); permB({ speechRecognition: "granted" }); await tick(); await tick(); await tick();
    L.listeningState({ status: "stopped", sessionId: 1 }); // spätes „stopped“ von A
    L.listeningState({ status: "started", sessionId: 2 }); L.partialResults({ matches: ["Ventil"] });
    L.partialResults({ matches: [] }); // leeres Endergebnis
    await new Promise((r) => real(r, 30));
    assert.deepEqual(out.finals, ["Druck"]); // B ist noch nicht beendet
    assert.notEqual(out.states.at(-1), "idle");
    L.listeningState({ status: "stopped", sessionId: 2 });
    assert.deepEqual(out.finals, ["Druck", "Ventil"]);
  } finally { global.setTimeout = real; }
});

test("iPhone, Tippen und Sprechen mit Pausen: Apple beginnt nach der Pause neu, der ganze Text bleibt", async () => {
  const t = await setup("ios"); let opts = null; t.N.start = async (o) => { opts = o; };
  t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick(); await tick();
  assert.equal(opts.continuousPTT, true); assert.deepEqual(t.calls.ptt, [true]);
  t.L.listeningState({ status: "started", sessionId: 1 });
  t.L.partialResults({ matches: ["Therme zeigt"] });
  t.L.partialResults({ matches: ["Therme zeigt F28"] });
  t.L.partialResults({ matches: ["Therme zeigt F 28 Zündelektrode verschlissen"] }); // Korrektur durch Apple: kein neuer Abschnitt
  t.L.partialResults({ matches: ["Neue"] }); // nach der Pause: nur noch der neue Teil
  t.L.partialResults({ matches: ["Neue eingebaut"] });
  t.L.partialResults({ matches: ["Anlagendruck"] }); // zweite Pause
  t.L.partialResults({ matches: ["Anlagendruck 1,4 bar"] });
  t.S.stop(); assert.deepEqual(t.calls.ptt, [true, false]);
  t.L.partialResults({ matches: ["Anlagendruck 1,4 bar"], accumulatedText: "Anlagendruck 1,4 bar" });
  t.L.listeningState({ status: "stopped", sessionId: 1 });
  assert.deepEqual(t.out.finals, ["Therme zeigt F 28 Zündelektrode verschlissen Neue eingebaut Anlagendruck 1,4 bar"]);
});

test("iPhone: neuer Abschnitt mit gleichem Anfangswort und Neustart nach Apples Zeitgrenze", async () => {
  const t = await setup("ios"); t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick(); await tick();
  t.L.listeningState({ status: "started", sessionId: 1 });
  t.L.partialResults({ matches: ["Therme gereinigt und Brenner geprüft"] });
  t.L.partialResults({ matches: ["Therme"] }); // neuer Abschnitt, beginnt zufällig gleich
  t.L.partialResults({ matches: ["Therme läuft wieder"] });
  t.L.partialResults({ matches: ["Therme läuft wieder"], accumulated: "Therme läuft wieder", isRestarting: true });
  t.L.listeningState({ status: "started", sessionId: 1 });
  t.L.partialResults({ matches: ["Arbeitszeit"] });
  t.L.partialResults({ matches: ["Arbeitszeit eine Stunde"], accumulated: "Therme läuft wieder" });
  t.S.stop(); t.L.listeningState({ status: "stopped", sessionId: 1 });
  assert.deepEqual(t.out.finals, ["Therme gereinigt und Brenner geprüft Therme läuft wieder Arbeitszeit eine Stunde"]);
});

test("iPhone-Heuristik: Fortsetzung, Korrektur und neuer Abschnitt (Fälle aus Konsortium Lauf 4)", async () => {
  const run = async (seq) => {
    const t = await setup("ios"); t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick(); await tick();
    t.L.listeningState({ status: "started", sessionId: 1 });
    seq.forEach((m) => t.L.partialResults({ matches: [m] }));
    t.S.stop(); t.L.listeningState({ status: "stopped", sessionId: 1 });
    return t.out.finals[0];
  };
  assert.equal(await run(["Der Druck ist stabil", "Druck ist stabil"]), "Druck ist stabil"); // Apple bessert nach
  assert.equal(await run(["Gas", "Gasdruck 20 mbar"]), "Gasdruck 20 mbar"); // wächst um mehrere Wörter
  assert.equal(await run(["Druck eins Komma vier bar", "Druck 1,4 bar"]), "Druck 1,4 bar"); // Zahl umgeschrieben
  assert.equal(await run(["Druck", "Ventil ersetzt"]), "Druck Ventil ersetzt"); // neuer, längerer Abschnitt
  assert.equal(await run(["Ventil ersetzt", "Dichtung neu"]), "Ventil ersetzt Dichtung neu");
});

test("iPhone: scheitert das Setzen des Halten-Zustands, startet keine Erkennung und es gibt eine Meldung", async () => {
  const t = await setup("ios"); t.N.setPTTState = async () => { throw new Error("nein"); };
  t.S.start(t.h, "de-AT"); t.grant(); for (let i = 0; i < 5; i++) await tick();
  assert.equal(t.calls.start, 0); assert.deepEqual(t.out.errors, ["upstream_error"]);
});

test("iPhone ab iOS 26: neue Apple-Erkennung am Gerät mit Fachwörtern; zwei leere Diktate → bisherige Erkennung", async () => {
  const store = {}; global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const { S, N, L, h, grant } = await setup("ios");
  setUA("Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15");
  const asked = []; N.isOnDeviceRecognitionAvailable = async (o) => { asked.push(o.preferLegacyRecognizer); return { available: true, modern: !o.preferLegacyRecognizer }; };
  let opts = null; N.start = async (o) => { opts = o; };
  let sid = 0;
  const run = async (speak) => {
    S.start(h, "de-AT", ["Ausdehnungsgefäß", "Umwälzpumpe"]); grant(); await tick(); await tick(); await tick();
    sid++; L.listeningState({ status: "started", sessionId: sid });
    if (speak) L.partialResults({ matches: ["Ausdehnungsgefäß getauscht"] });
    S._t0 -= 5000; // länger als 4 s
    L.listeningState({ status: "stopped", sessionId: sid });
  };
  await run(true);
  assert.equal(opts.useOnDeviceRecognition, true); assert.equal(opts.preferLegacyRecognizer, false);
  assert.deepEqual(opts.contextualStrings, ["Ausdehnungsgefäß", "Umwälzpumpe"]);
  await run(false); assert.equal(S.legacyOnly(), false); // ein leeres Diktat: noch nicht umstellen (vielleicht nichts gesagt)
  await run(false); assert.equal(S.legacyOnly(), true);
  await run(true);
  assert.equal(opts.preferLegacyRecognizer, true); assert.equal(asked[asked.length - 1], true);
  delete global.localStorage;
});

// Konsortium Lauf 5: eine verworfene Hypothese der neuen Erkennung darf nicht im Bericht stehen bleiben
const modernRun = async (osMajor, events) => {
  const store = {}; global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  // Safari/WebView ab iOS 26 melden im User-Agent weiter „18“: maßgeblich ist, was das Plugin meldet
  const t = await setup("ios"); setUA("Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X)");
  t.N.isOnDeviceRecognitionAvailable = async () => ({ available: true, modern: osMajor >= 26 }); t.N.start = async () => {};
  t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick(); await tick();
  t.L.listeningState({ status: "started", sessionId: 1 });
  events.forEach((e) => t.L.partialResults(e));
  t.L.listeningState({ status: "stopped", sessionId: 1 });
  delete global.localStorage;
  return t.out.finals.join("").trim();
};
test("iOS 26: Apple korrigiert den laufenden Abschnitt – nur die letzte Fassung zählt, abgeschlossene Abschnitte bleiben", async () => {
  const txt = await modernRun(26, [
    { matches: ["Gasdruck fünfzehn Millibar"] }, { matches: ["Vordruck"] }, { matches: ["Vordruck"], isRestarting: true },
    { matches: ["Ventil"] }, { matches: ["Ventil getauscht"] },
  ]);
  assert.equal(txt, "Vordruck Ventil getauscht");
});
test("iOS 26: zwei Schlussabschnitte nach „Fertig“ bleiben beide erhalten", async () => {
  const txt = await modernRun(26, [{ matches: ["Pumpe"] }, { matches: ["Pumpe geprüft"], isRestarting: true }, { matches: ["Ventil dicht"], isRestarting: true }]);
  assert.equal(txt, "Pumpe geprüft Ventil dicht");
});
test("iOS 18 (bisherige Erkennung): Neubeginn nach der Pause wird weiter erkannt und angehängt", async () => {
  const txt = await modernRun(18, [{ matches: ["Kessel entlüftet und Druck geprüft"] }, { matches: ["Pumpe"] }, { matches: ["Pumpe läuft"] }]);
  assert.equal(txt, "Kessel entlüftet und Druck geprüft Pumpe läuft");
});

// Konsortium Lauf 5c: A wird vor „started“ gestoppt, B startet, dann kommt das späte „stopped“ von A
test("iPhone: spätes „stopped“ eines vor dem Start beendeten Versuchs beendet das neue Diktat nicht", async () => {
  const t = await setup("ios"); t.N.start = async () => {};
  t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick(); await tick();
  t.L.listeningState({ state: "startingListening", sessionId: 1 });
  t.S.stop(); assert.deepEqual(t.out.states.slice(-1), ["idle"]);
  t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick(); await tick();
  const n = t.out.states.length;
  t.L.listeningState({ state: "stopped", status: "stopped", sessionId: 1 });
  assert.equal(t.out.states.length, n, "Versuch B läuft weiter");
  t.L.listeningState({ state: "startingListening", sessionId: 2 }); t.L.listeningState({ status: "started", sessionId: 2 });
  t.L.partialResults({ matches: ["Kessel entlüftet"] });
  t.L.listeningState({ status: "stopped", sessionId: 2 });
  assert.deepEqual(t.out.finals, ["Kessel entlüftet"]);
});

test("iPhone: Startmeldung von A kommt erst nach dem Start von B, dann sein „stopped“ – B läuft weiter", async () => {
  const t = await setup("ios"); t.N.start = async () => {};
  t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick(); await tick();
  t.S.stop();
  t.S.start(t.h, "de-AT"); t.grant(); await tick(); await tick(); await tick();
  const n = t.out.states.length;
  t.L.listeningState({ state: "startingListening", sessionId: 7 });
  t.L.listeningState({ state: "stopped", status: "stopped", sessionId: 7 });
  assert.equal(t.out.states.length, n, "B läuft weiter");
  t.L.listeningState({ state: "startingListening", sessionId: 8 }); t.L.listeningState({ status: "started", sessionId: 8 });
  assert.equal(t.out.states[t.out.states.length - 1], "listening");
  t.L.partialResults({ matches: ["Pumpe geprüft"] });
  t.L.listeningState({ status: "stopped", sessionId: 8 });
  assert.deepEqual(t.out.finals, ["Pumpe geprüft"]);
});
test("iPhone: ein abgelehnter Startaufruf verschiebt die Zuordnung nicht", async () => {
  const t = await setup("ios"); let k = 0; t.N.start = async () => { if (k++ === 0) throw new Error("Speech recognition is already running."); };
  t.S.start(t.h, "de-AT"); t.grant(); for (let i = 0; i < 5; i++) await tick();
  t.S.start(t.h, "de-AT"); t.grant(); for (let i = 0; i < 5; i++) await tick();
  t.L.listeningState({ state: "startingListening", sessionId: 3 }); t.L.listeningState({ status: "started", sessionId: 3 });
  t.L.partialResults({ matches: ["Ventil dicht"] }); t.L.listeningState({ status: "stopped", sessionId: 3 });
  assert.deepEqual(t.out.finals, ["Ventil dicht"]);
});
test("iPhone: ID vergeben, Meldung kommt, danach Ablehnung des Starts – der nächste Versuch läuft normal", async () => {
  const t = await setup("ios"); let k = 0;
  t.N.start = async () => { if (k++ === 0) { t.L.listeningState({ state: "startingListening", sessionId: 5 }); throw new Error("Missing speech recognition permission."); } };
  t.S.start(t.h, "de-AT"); t.grant(); for (let i = 0; i < 5; i++) await tick();
  t.S.start(t.h, "de-AT"); t.grant(); for (let i = 0; i < 5; i++) await tick();
  t.L.listeningState({ state: "startingListening", sessionId: 6 }); t.L.listeningState({ status: "started", sessionId: 6 });
  t.L.partialResults({ matches: ["Druck 1,5 bar"] }); t.L.listeningState({ status: "stopped", sessionId: 6 });
  assert.deepEqual(t.out.finals, ["Druck 1,5 bar"]);
});
