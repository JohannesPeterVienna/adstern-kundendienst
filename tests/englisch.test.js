// Englisch (UK): dasselbe SHK-Pack in britischem Englisch, derselbe Kern.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const fs = require("fs");
const { P: DE, Core } = require("./load");
require(path.join(__dirname, "../docs/pack-shk.en.js"));
const EN = window.PACKS.en;

const run = (t, o) => Core.extract(t, EN, Object.assign({ defaultComponent: "therme" }, o));
const field = (r, k) => (r.fields.find((f) => f.key === k) || {}).value;
const ids = (list) => (list || []).map((x) => x.id || x.key);

test("Englisches Pack: gleiche ids wie das deutsche, damit Einsätze beim Umschalten lesbar bleiben", () => {
  assert.equal(EN.lang, "en");
  assert.equal(DE.lang, "de");
  assert.deepEqual(Object.keys(DE).filter((k) => !(k in EN)), []);
  for (const k of ["jobKinds", "entryTypes", "recipients", "crewRoles", "places", "components", "articles", "checklists", "reports", "trades"]) {
    assert.deepEqual(ids(EN[k]), ids(DE[k]), k);
  }
  assert.deepEqual(EN.quickTypes, DE.quickTypes);
  // jeder deutsche Messwert hat sein englisches Gegenstück (das englische Pack darf mehr haben, z. B. CO2)
  assert.deepEqual(ids(DE.measures).filter((k) => !ids(EN.measures).includes(k)), []);
  DE.checklists.forEach((c, i) => assert.deepEqual(ids(EN.checklists[i].items), ids(c.items), c.id));
  DE.checklists.forEach((c, i) => assert.deepEqual(EN.checklists[i].items.map((x) => !!x.photo), c.items.map((x) => !!x.photo), c.id + " Fotopflicht"));
  DE.entryTypes.forEach((t, i) => assert.deepEqual([EN.entryTypes[i].fields, EN.entryTypes[i].required], [t.fields, t.required], t.id));
  assert.deepEqual(ids(EN.plate.fields).filter((k) => !["gc"].includes(k)), ids(DE.plate.fields));
});

test("Breakdown with parts, pressure and follow-up (the example sentence)", () => {
  const r = run("Boiler fault F28, ignition electrode worn, order two, system pressure 1.2 bar, customer informed, come back tomorrow morning.");
  assert.equal(r.component.id, "therme");
  assert.equal(field(r, "code"), "F28");
  assert.equal(field(r, "druck"), "1.2");
  assert.equal(field(r, "folge"), "Tomorrow morning");
  assert.deepEqual(r.materials.map((m) => [m.id, m.qty, m.unit]), [["zuendel", 2, "pcs"]]);
  assert.equal(r.status, "offen");
  assert.deepEqual(r.route.sort(), ["buero", "lager"]);
});

test("Number words and „point“ become numbers, decimal point in English", () => {
  const r = run("Fault code F 28, replaced gas valve, working again, pressure one point five bar");
  assert.equal(field(r, "code"), "F28");
  assert.equal(field(r, "druck"), "1.5");
  assert.equal(r.status, "erledigt");
});

test("Several parts with units", () => {
  const r = run("need two isolating valves and three metres of copper pipe");
  assert.deepEqual(r.materials.map((m) => [m.id, m.qty, m.unit]), [["eckventil", 2, "pcs"], ["cu", 3, "m"]]);
});

test("Room and component separately: „in the bathroom“", () => {
  const r = run("Mixer tap in the en suite dripping, new cartridge needed", { materialMode: false });
  assert.equal(r.place.id, "bad");
  assert.equal(r.component.id, "armatur");
});

test("Time as people say it on site", () => {
  const regie = (t) => Core.extract(t, EN, { extraFields: ["zeit", "personen"] });
  const cases = [
    ["half an hour", "0.5"], ["three quarters of an hour", "0.75"], ["a quarter of an hour", "0.25"], ["45 minutes", "0.75"],
    ["1 hour 30 minutes", "1.5"], ["an hour and a half", "1.5"], ["two and a half hours", "2.5"], ["1 point 5 hours", "1.5"],
    ["two hours", "2"], ["3 hrs", "3"], ["an hour", "1"], ["a couple of hours", "2"],
  ];
  for (const [text, want] of cases) assert.equal(field(regie(text), "zeit"), want, text);
});

test("People: two of us, 3 men, with the apprentice (roles from the pack), on my own", () => {
  const regie = (t) => Core.extract(t, EN, { extraFields: ["zeit", "personen"] });
  assert.equal(field(regie("two of us, 2 hours"), "personen"), "2");
  assert.equal(field(regie("the three of us for an hour"), "personen"), "3");
  assert.equal(field(regie("3 men, 1 hour"), "personen"), "3");
  assert.equal(field(regie("chased the wall out with the apprentice"), "personen"), "2");
  assert.equal(field(regie("with my mate and with another engineer"), "personen"), "3");
  assert.equal(field(regie("on my own, half an hour"), "personen"), "1");
  const r = regie("Replaced expansion vessel, an hour and a half, two of us");
  assert.deepEqual([field(r, "zeit"), field(r, "personen"), r.component.id], ["1.5", "2", "mag"]);
  assert.deepEqual(r.fields.map((f) => f.label), ["Time", "People"]);
});

test("Pressure test: medium, test pressure, duration, no drop, passed", () => {
  const probe = (t) => Core.extract(t, EN, { type: "druckprobe" });
  const r = probe("Pressure test underfloor heating with water, 6 bar, 2 hours, no pressure drop, passed");
  const f = Object.fromEntries(r.fields.map((x) => [x.key, x.value + (x.unit ? " " + x.unit : "")]));
  assert.deepEqual(f, { medium: "Water", druckabfall: "0 bar", pruefdruck: "6 bar", pruefzeit: "120 min", ergebnis: "Passed" });
  assert.equal(r.component.id, "fbh");
  const r2 = probe("Gas pipework with air, 20 millibar, 10 minutes, pressure drop 2 millibar, failed");
  assert.equal(field(r2, "druckabfall"), "2");
  assert.equal(field(r2, "pruefdruck"), "20");
  assert.equal(field(r2, "ergebnis"), "Failed");
  assert.equal(r2.component.id, "gasleitung");
  assert.equal(r2.status, "offen");
});

test("Readings in English: CO, CO2, flow and return", () => {
  const r = Core.extract("CO 12 ppm, CO2 9.2 percent, flow 65, return 45 degrees, system pressure 1.4 bar", EN, { type: "messung" });
  const f = Object.fromEntries(r.fields.map((x) => [x.key, x.value]));
  assert.deepEqual(f, { druck: "1.4", vorlauf: "65", ruecklauf: "45", co2: "9.2", co: "12" });
});

test("Data plate in English: make, model, year, serial, GC number, output, spoken slash and dash", () => {
  const p = Object.fromEntries(Core.readPlate("Worcester Bosch Greenstar 30i, year 2019, serial number 4433 1200 5678, GC number 47 406 48, 30 kW", EN).map((f) => [f.key, f.value]));
  assert.deepEqual(p, { maker: "Worcester Bosch", type: "Greenstar 30i", year: "2019", serial: "443312005678", gc: "47 406 48", power: "30" });
  const q = Object.fromEntries(Core.readPlate("Model VC 206 stroke 5 dash 5, make Vaillant, year of manufacture 2014, refrigerant charge 1 point 8 kg", EN).map((f) => [f.key, f.value]));
  assert.equal(q.type, "VC 206/5-5");
  assert.equal(q.maker, "Vaillant");
  assert.equal(q.year, "2014");
  assert.equal(q.charge, "1.8");
});

test("Checklists, reports and titles come from the English pack", () => {
  const e = (type) => ({ type, fields: [], materials: [], photos: [] });
  const job = { kind: "stoerung", asset: { component: "therme" }, entries: [e("befund"), e("regie"), e("mangel"), e("druckprobe")] };
  assert.deepEqual(Core.Reports.forJob(job, EN).map((t) => Core.Reports.title(job, EN, t)), ["Breakdown report", "Daywork sheet", "Defect report", "Pressure test record"]);
  const ibn = { kind: "inbetriebnahme", asset: { component: "waermepumpe" }, entries: [] };
  assert.equal(Core.Checklists.forJob(ibn, EN).label, "Heat pump commissioning");
});

test("German stays German: the same Kern with the German pack", () => {
  const r = Core.extract("Ausdehnungsgefäß getauscht, eineinhalb Stunden zu zweit", DE, { extraFields: ["zeit", "personen"] });
  assert.deepEqual([field(r, "zeit"), field(r, "personen")], ["1,5", "2"]);
  assert.deepEqual(r.fields.map((f) => f.label), ["Zeit", "Personen"]);
});

test("Every pack file in docs/ registers itself under its language", () => {
  const files = fs.readdirSync(path.join(__dirname, "../docs")).filter((f) => /^pack-.*\.js$/.test(f));
  assert.deepEqual(files.sort(), ["pack-shk.en.js", "pack-shk.js"]);
  assert.deepEqual(Object.keys(window.PACKS).sort(), ["de", "en"]);
});

test("Negative readings and fault code with a dot (consortium 30 Nov 2026)", () => {
  const r = run("Flow minus 5 degrees, boiler showing F.28");
  assert.equal(field(r, "code"), "F28");
  assert.ok(String(field(r, "vorlauf")).startsWith("-5"), String(field(r, "vorlauf")));
});
