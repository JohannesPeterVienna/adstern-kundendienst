// Gegenprobe aus dem Startplan: Wer den Kern nach SHK-Begriffen durchsucht, darf nichts finden.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { P } = require("./load");

// Allgemeine Wörter, die auch im Kern vorkommen dürfen (gewerkneutral)
// „Keller“ ist im Kern der Name der dunklen Anzeige (Hell, Keller, Sonne), kein Raum aus dem Pack
const ERLAUBT = new Set(["speicher", "filter", "sieb", "fitting", "steuerung", "elektronik", "material", "dichtung", "pumpe", "lager", "termin", "angebot", "rechnung", "keller"]);

function packTerms() {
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
  return [...t].filter((w) => !ERLAUBT.has(w));
}

for (const file of ["core.js", "app.js"]) {
  test("Kern-Datei " + file + " enthält keine SHK-Begriffe", () => {
    const src = fs.readFileSync(path.join(__dirname, "../docs", file), "utf8").toLowerCase();
    const found = packTerms().filter((w) => new RegExp("(^|[^a-zäöüß])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-zäöüß])").test(src));
    assert.deepEqual(found, [], "SHK-Begriffe im Kern: " + found.join(", "));
  });
}
