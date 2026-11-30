// Gegenprobe aus dem Startplan: Wer den Kern nach SHK-Begriffen durchsucht, darf nichts finden.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { P } = require("./load");

// Allgemeine Wörter, die auch im Kern vorkommen dürfen (gewerkneutral)
const ERLAUBT = new Set(["speicher", "filter", "sieb", "fitting", "steuerung", "elektronik", "material", "dichtung", "pumpe", "lager", "termin", "angebot", "rechnung"]);

function packTerms() {
  const t = new Set();
  const add = (s) => { if (s && s.length >= 4) t.add(s.toLowerCase()); };
  P.components.concat(P.articles).forEach((x) => { add(x.label); (x.syn || []).forEach(add); });
  P.measures.forEach((m) => add(m.label));
  P.checklists.forEach((c) => { add(c.label); c.items.forEach((i) => add(i.label)); });
  P.jobKinds.forEach((k) => { add(k.label); add(k.report); });
  return [...t].filter((w) => !ERLAUBT.has(w));
}

for (const file of ["core.js", "app.js"]) {
  test("Kern-Datei " + file + " enthält keine SHK-Begriffe", () => {
    const src = fs.readFileSync(path.join(__dirname, "../docs", file), "utf8").toLowerCase();
    const found = packTerms().filter((w) => new RegExp("(^|[^a-zäöüß])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-zäöüß])").test(src));
    assert.deepEqual(found, [], "SHK-Begriffe im Kern: " + found.join(", "));
  });
}
