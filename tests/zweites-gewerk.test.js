// Gegenprobe aus dem Startplan: Ein zweites Gewerk (Fensterbau) läuft mit demselben Kern,
// und der Kern kennt auch dessen Fachwörter nicht.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { P: SHK, Core } = require("./load");

// Das zweite Pack setzt wie jedes Pack window.PACK; danach wieder das SHK-Pack hinstellen
require(path.join(__dirname, "../packs/pack-fensterbau.js"));
const F = window.PACK;
window.PACK = SHK;

const field = (r, k) => (r.fields.find((f) => f.key === k) || {}).value;
const ids = (list) => list.map((x) => x.id);

test("Fensterbau-Pack hat dasselbe Format wie das SHK-Pack", () => {
  assert.notEqual(F, SHK);
  // „store“ (Kaufprodukt der Vollversion) hat nur ein Pack, das im Store verkauft wird; ohne Kennung gibt es keine Schranke
  assert.deepEqual(Object.keys(SHK).filter((k) => !(k in F) && k !== "store"), []);
  F.entryTypes.forEach((t) => ["id", "label", "icon", "route", "example"].forEach((k) => assert.ok(k in t, t.id + " ohne " + k)));
  F.quickTypes.forEach((id) => assert.ok(F.entryTypes.some((t) => t.id === id), "Schnellkachel ohne Eintragsart: " + id));
});

test("Fensterbau: Bauteil, Raum, Material und Weiterleitung aus einem Satz", () => {
  const r = Core.extract("Flügel im Schlafzimmer schleift, zwei Oliven und 6 Meter Dichtung bestellen", F, { materialMode: true });
  assert.equal(r.component.id, "fluegel");
  assert.equal(r.place.id, "schlafzimmer");
  const m = Object.fromEntries(r.materials.map((x) => [x.id, x.qty + " " + x.unit]));
  assert.deepEqual(m, { olive: "2 Stk.", dichtung: "6 m" });
  assert.ok(r.route.includes("lager"));
  assert.equal(r.status, "offen");
});

test("Fensterbau: Aufmaß und Status", () => {
  const r = Core.extract("Küchenfenster 120 breit, 140 hoch, Raumfeuchte 65 Prozent", F, {});
  assert.equal(field(r, "breite"), "120");
  assert.equal(field(r, "hoehe"), "140");
  assert.equal(field(r, "feuchte"), "65");
  assert.equal(Core.extract("Beschlag nachgestellt, schließt wieder", F, {}).status, "erledigt");
});

test("Fensterbau: Regie mit Zeit und Personen, Rollen aus dem Pack", () => {
  const r = Core.extract("Rollbalkengurt getauscht, dreiviertel Stunde mit dem Lehrling", F, { extraFields: ["zeit", "personen"] });
  assert.equal(field(r, "zeit"), "0,75");
  assert.equal(field(r, "personen"), "2");
  assert.equal(r.component.id, "rollbalken");
});

test("Fensterbau: Berichte und Titel kommen aus dem Pack", () => {
  const e = (type) => ({ type, fields: [], materials: [], photos: [] });
  const job = { kind: "reklamation", entries: [e("befund"), e("mangel"), e("regie")] };
  const docs = Core.Reports.forJob(job, F);
  assert.deepEqual(ids(docs), ["haupt", "regie", "maengel"]);
  assert.deepEqual(docs.map((t) => Core.Reports.title(job, F, t)), ["Reklamationsbericht", "Regiebericht", "Mängelprotokoll Fenster"]);
  const w = { kind: "wartung", entries: [], checklist: { id: "wartung-fenster", items: { fuge: { s: "bad" } } } };
  assert.deepEqual(ids(Core.Reports.forJob(w, F)), ["haupt", "maengel"]);
  assert.equal(Core.Reports.sections(w, F, Core.Reports.forJob(w, F)[0])[2], "checklist");
});

// Fachwörter des zweiten Gewerks dürfen im Kern genauso wenig vorkommen wie die des ersten
const ERLAUBT = new Set(["material", "termin", "angebot", "rechnung", "lager", "fenster", "arbeit", "messwerte", "mangel", "folgetermin", "in ordnung", "baujahr", "type"]);
function terms(pack) {
  const t = new Set();
  const add = (s) => { if (s && s.length >= 4) t.add(s.toLowerCase()); };
  pack.components.concat(pack.articles).forEach((x) => { add(x.label); (x.syn || []).forEach(add); });
  pack.measures.forEach((m) => add(m.label));
  pack.checklists.forEach((c) => { add(c.label); c.items.forEach((i) => add(i.label)); });
  pack.jobKinds.forEach((k) => { add(k.label); add(k.report); });
  pack.reports.forEach((r) => { add(r.title); Object.values(r.heads || {}).forEach(add); });
  add(pack.labels.asset); add(pack.labels.assetPhoto);
  pack.entryTypes.forEach((x) => add(x.label));
  pack.measures.forEach((m) => (m.options || []).forEach((o) => { add(o.value); (o.syn || []).forEach(add); }));
  if (pack.plate) { (pack.plate.makers || []).forEach(add); (pack.plate.fields || []).forEach((f) => add(f.label)); (pack.plate.typeWords || []).forEach(add); }
  return [...t].filter((w) => !ERLAUBT.has(w));
}
for (const file of ["core.js", "app.js"]) {
  test("Kern-Datei " + file + " enthält keine Fensterbau-Begriffe", () => {
    const src = fs.readFileSync(path.join(__dirname, "../docs", file), "utf8").toLowerCase();
    const found = terms(F).filter((w) => new RegExp("(^|[^a-zäöüß])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-zäöüß])").test(src));
    assert.deepEqual(found, [], "Fensterbau-Begriffe im Kern: " + found.join(", "));
  });
}
