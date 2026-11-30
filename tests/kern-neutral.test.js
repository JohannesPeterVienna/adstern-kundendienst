// Gegenprobe aus dem Startplan: Wer den Kern nach SHK-Begriffen durchsucht, darf nichts finden.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { P } = require("./load");
require(path.join(__dirname, "../docs/pack-shk.en.js"));
const EN = window.PACKS.en;

// Allgemeine Wörter, die auch im Kern vorkommen dürfen (gewerkneutral)
// „Keller“ ist im Kern der Name der dunklen Anzeige (Hell, Keller, Sonne), kein Raum aus dem Pack
// Eintragsarten wie Arbeit, Mangel, Folgetermin sind Abläufe jedes Gewerks; Baujahr hat jedes Gerät; "type" ist ein Wort im Code
const ERLAUBT = new Set(["speicher", "filter", "sieb", "fitting", "steuerung", "elektronik", "material", "dichtung", "pumpe", "lager", "termin", "angebot", "rechnung", "keller",
  "arbeit", "messwerte", "mangel", "folgetermin", "in ordnung", "baujahr", "type", "split"]); // split: String-Methode im Code

function packTerms(P, erlaubt) {
  const t = new Set();
  const add = (s) => { if (s && s.length >= 4) t.add(s.toLowerCase()); };
  P.components.concat(P.articles).forEach((x) => { add(x.label); (x.syn || []).forEach(add); });
  P.measures.forEach((m) => add(m.label));
  P.checklists.forEach((c) => { add(c.label); c.items.forEach((i) => add(i.label)); });
  P.jobKinds.forEach((k) => { add(k.label); add(k.report); });
  (P.reports || []).forEach((r) => { add(r.title); Object.values(r.heads || {}).forEach(add); });
  (P.crewRoles || []).forEach((r) => add(r.label));
  (P.places || []).forEach((x) => add(x.label));
  add(P.labels.asset); add(P.labels.assetPhoto);
  // Ausbaustufe 4: Eintragsarten, Auswahlwerte, Typenschild (Hersteller und Angaben)
  P.entryTypes.forEach((x) => add(x.label));
  P.measures.forEach((m) => (m.options || []).forEach((o) => { add(o.value); (o.syn || []).forEach(add); }));
  if (P.plate) { (P.plate.makers || []).forEach(add); (P.plate.fields || []).forEach((f) => add(f.label)); (P.plate.typeWords || []).forEach(add); }
  return [...t].filter((w) => !erlaubt.has(w));
}

// Englisch: dieselben neutralen Wörter wie oben (parts = Material, readings = Messwerte, defect = Mangel, follow-up = Folgetermin, year = Baujahr, controls = Steuerung)
// und Wörter aus dem Code (return, filter, type, HTML <output>, Symbol „timer“, Knopf-Klasse „water“, result, notes, pass)
const ERLAUBT_EN = new Set(["parts", "readings", "defect", "follow-up", "year", "controls", "return", "filter", "type", "output", "timer", "water", "result", "notes", "pass"]);
for (const [lang, pack, erlaubt] of [["de", P, ERLAUBT], ["en", EN, ERLAUBT_EN]])
for (const file of ["core.js", "app.js", "i18n.js"]) {
  test("Kern-Datei " + file + " enthält keine SHK-Begriffe (" + lang + ")", () => {
    const src = fs.readFileSync(path.join(__dirname, "../docs", file), "utf8").toLowerCase();
    const found = packTerms(pack, erlaubt).filter((w) => new RegExp("(^|[^a-zäöüß])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-zäöüß])").test(src));
    assert.deepEqual(found, [], "SHK-Begriffe im Kern: " + found.join(", "));
  });
}
