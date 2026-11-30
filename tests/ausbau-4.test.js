// Ausbaustufe 4: Typenschild vorlesen, Druckprobe, Checklisten mit Fotopflicht, Berichte je Eintragsart.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const { P, Core } = require("./load");

require(path.join(__dirname, "../packs/pack-fensterbau.js"));
const F = window.PACK;
window.PACK = P;

const plate = (t, pack) => Object.fromEntries(Core.readPlate(t, pack || P).map((f) => [f.key, f.value + (f.unit ? " " + f.unit : "")]));
const probe = (t) => Core.extract(t, P, { type: "druckprobe" });
const fields = (r) => Object.fromEntries(r.fields.map((f) => [f.key, f.value + (f.unit ? " " + f.unit : "")]));

test("Typenschild: Hersteller, Typ, Baujahr, Seriennummer, Leistung aus einem Satz", () => {
  assert.deepEqual(plate("Vaillant ecoTEC plus VC 206/5-5, Baujahr 2014, Seriennummer 2114 4500 1234, 20 kW"), {
    maker: "Vaillant", type: "ecoTEC plus VC 206/5-5", year: "2014", serial: "211445001234", power: "20 kW",
  });
});

test("Typenschild: gesprochene Zeichen (Schrägstrich, Bindestrich) und Reihenfolge egal", () => {
  const p = plate("Typ VC 206 Schrägstrich 5 Bindestrich 5, Hersteller Vaillant, Baujahr 2014");
  assert.equal(p.type, "VC 206/5-5");
  assert.equal(p.maker, "Vaillant");
  assert.equal(p.year, "2014");
});

test("Typenschild Wärmepumpe: Kältemittel und Füllmenge", () => {
  const p = plate("Daikin Altherma, Kältemittel R 32, Füllmenge 1,5 kg, Baujahr 2021");
  assert.equal(p.maker, "Daikin");
  assert.equal(p.refrigerant, "R32");
  assert.equal(p.charge, "1,5 kg");
});

test("Typenschild im zweiten Gewerk: Etikett im Flügelfalz", () => {
  const p = plate("Internorm KF 410, Baujahr 2016, Auftragsnummer 4711 0815, Uw-Wert 0,8", F);
  assert.equal(p.maker, "Internorm");
  assert.equal(p.type, "KF 410");
  assert.equal(p.year, "2016");
  assert.equal(p.serial, "47110815");
  assert.equal(p.uw, "0,8 W/m²K");
});

test("Druckprobe: Medium, Prüfdruck, Prüfdauer, kein Druckabfall, dicht", () => {
  const r = probe("Druckprobe Fußbodenheizung mit Wasser, 6 bar, 2 Stunden, kein Druckabfall, dicht");
  assert.deepEqual(fields(r), { medium: "Wasser", druckabfall: "0 bar", pruefdruck: "6 bar", pruefzeit: "120 min", ergebnis: "dicht" });
  assert.equal(r.component.id, "fbh");
  assert.equal(r.status, "erledigt");
});

test("Druckprobe: Millibar und „undicht“ hält den Eintrag offen", () => {
  const r = probe("Gasleitung mit Luft, 150 Millibar, 10 Minuten, Druckabfall 2 Millibar, undicht");
  assert.deepEqual(fields(r), { medium: "Luft", druckabfall: "2 mbar", pruefdruck: "150 mbar", pruefzeit: "10 min", ergebnis: "undicht" });
  assert.equal(r.component.id, "gasleitung");
  assert.equal(r.status, "offen");
});

test("Prüffelder gelten nur in der Druckprobe: im Befund bleibt der Druck Anlagendruck", () => {
  const r = Core.extract("Therme Anlagendruck 1,2 bar, Leitung dicht", P, { type: "befund" });
  assert.deepEqual(fields(r), { druck: "1,2 bar" });
});

test("Checkliste je Auftragsart: Inbetriebnahme oder Wartung", () => {
  const job = (kind, comp) => ({ kind, asset: { component: comp }, entries: [] });
  assert.equal(Core.Checklists.forJob(job("inbetriebnahme", "waermepumpe"), P).id, "ibn-wp");
  assert.equal(Core.Checklists.forJob(job("wartung", "waermepumpe"), P).id, "wartung-wp");
  assert.equal(Core.Checklists.forJob(job("wartung", "therme"), P).id, "wartung-therme");
  // eine begonnene Checkliste bleibt, auch wenn sich die Auftragsart ändert
  const j = job("wartung", "waermepumpe"); j.checklist = { id: "ibn-wp", items: {} };
  assert.equal(Core.Checklists.forJob(j, P).id, "ibn-wp");
});

test("Fotopflicht: erledigte Punkte ohne Foto werden gemeldet, „entfällt“ nicht", () => {
  const j = { kind: "inbetriebnahme", asset: { component: "waermepumpe" }, entries: [],
    checklist: { id: "ibn-wp", items: { aufstellung: { s: "ok" }, kondensat: { s: "ok", photos: ["p1"] }, heizkurve: { s: "na" }, elektro: { s: "bad" } } } };
  assert.deepEqual(Core.Checklists.missingPhotos(j, P).map((x) => x.id), ["aufstellung", "elektro"]);
});

test("Druckprobe bekommt ein eigenes Protokoll mit Tabelle", () => {
  const e = (type) => ({ type, fields: [], materials: [], photos: [] });
  const job = { kind: "stoerung", asset: { component: "therme" }, entries: [e("befund"), e("druckprobe")] };
  const docs = Core.Reports.forJob(job, P);
  assert.deepEqual(docs.map((d) => d.id), ["haupt", "druckprobe"]);
  assert.deepEqual(docs.map((d) => Core.Reports.title(job, P, d)), ["Störungsbericht", "Druckprüfprotokoll"]);
  const d = docs.find((x) => x.id === "druckprobe");
  assert.deepEqual(Core.Reports.sections(job, P, d), ["head", "table", "notes", "photos", "signature"]);
  assert.deepEqual(d.columns.map((c) => c.key), ["nr", "component", "werkstoff", "medium", "pruefdruck", "pruefzeit", "druckabfall", "ergebnis"]);
});
