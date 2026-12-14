// Oberfläche zweisprachig: jeder Text, den app.js mit T("…") holt, hat eine englische Fassung mit denselben Platzhaltern.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
global.window = global.window || {};
global.document = global.document || { documentElement: {} };
require(path.join(__dirname, "../docs/i18n.js"));
const I = window.I18N;
const EN = I.DICTS.en;
const app = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const used = [...new Set([...app.matchAll(/\bT\(\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse('"' + m[1] + '"')))];
const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

test("jeder T(\"…\")-Text in app.js ist übersetzt", () => {
  assert.ok(used.length > 250, "zu wenige Texte gefunden: " + used.length);
  assert.deepEqual(used.filter((k) => !(k in EN)), []);
});

test("Platzhalter: Englisch nutzt dieselben (oder die kleingeschriebene Variante {xl}, {whol} …)", () => {
  const bad = Object.entries(EN).filter(([de, en]) => {
    const d = ph(de), e = ph(en);
    const ok = (p) => d.includes(p) || d.includes(p.replace(/l$/, ""));
    return !e.every(ok) || !d.every((p) => e.includes(p) || e.includes(p + "l"));
  }).map(([de]) => de);
  assert.deepEqual(bad, []);
});

test("keine verwaisten englischen Einträge", () => {
  // T(l.s), T(label) usw. holen Texte über Variablen; die stehen hier ausdrücklich
  const indirekt = new Set(["offen", "erledigt", "Normal", "Handschuhe", "Keller", "Sonne", "Einkreisen", "Pfeil", "Name (steht auf dem Bericht)", "Vor- und Nachname",
    "E-Mail Büro", "E-Mail Lager / Einkauf", "buero@…", "lager@…", "Anschrift (steht auf dem Bericht)", "Telefon (steht auf dem Bericht)", "UID-Nummer / Steuernummer", "Straße Nr, PLZ Ort", "fehlt", "passt", "bitte prüfen"]);
  const unused = Object.keys(EN).filter((k) => !used.includes(k) && !indirekt.has(k));
  assert.deepEqual(unused, []);
});

test("T: Platzhalter, deutsche Anführungszeichen, Rückfall auf Deutsch", () => {
  I.set("en");
  assert.equal(I.T("{n} von {m}", { n: 2, m: 5 }), "2 of 5");
  assert.equal(I.T("„{s}“", { s: "F28" }), "“F28”");
  assert.equal(I.T("Gibt es nicht im Wörterbuch"), "Gibt es nicht im Wörterbuch");
  assert.equal(document.documentElement.lang, "en-GB");
  I.set("de");
  assert.equal(I.T("„{s}“", { s: "F28" }), "„F28“");
  assert.equal(I.T("{n} von {m}", { n: 2, m: 5 }), "2 von 5");
  assert.equal(I.pick(["de", "fr"]), "de"); // Handy auf Englisch, aber kein englisches Pack: Deutsch
});
