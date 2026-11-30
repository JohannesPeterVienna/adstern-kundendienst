// Ausbaustufe 3: Zeit und Personen sprechen, Räume erkennen, Berichtsvorlagen auswählen.
const test = require("node:test");
const assert = require("node:assert/strict");
const { P, Core } = require("./load");
const regie = (t) => Core.extract(t, P, { extraFields: ["zeit", "personen"] });
const field = (r, k) => (r.fields.find((f) => f.key === k) || {}).value;

test("Regie: Stunden und Personen aus einem Satz", () => {
  const r = regie("Ausdehnungsgefäß getauscht, eineinhalb Stunden zu zweit");
  assert.equal(field(r, "zeit"), "1,5");
  assert.equal(field(r, "personen"), "2");
  assert.equal(r.component.id, "mag");
});

test("Zeitangaben, wie man sie am Telefon sagt", () => {
  const cases = [
    ["eine halbe Stunde", "0,5"], ["dreiviertel Stunde", "0,75"], ["drei viertel Stunde", "0,75"], ["Viertelstunde", "0,25"],
    ["45 Minuten", "0,75"], ["1 Stunde 30 Minuten", "1,5"], ["zweieinhalb Stunden", "2,5"], ["anderthalb Stunden", "1,5"],
    ["1 komma 5 Stunden", "1,5"], ["zwei Stunden", "2"], ["3 Std.", "3"],
  ];
  for (const [text, want] of cases) assert.equal(field(regie(text), "zeit"), want, text);
});

test("Personen: zu zweit, 3 Mann, mit dem Lehrling (Rollen aus dem Pack), allein", () => {
  assert.equal(field(regie("zu dritt 2 Stunden"), "personen"), "3");
  assert.equal(field(regie("3 Mann, 1 Stunde"), "personen"), "3");
  assert.equal(field(regie("Wand aufgestemmt mit dem Lehrling"), "personen"), "2");
  assert.equal(field(regie("mit dem Stift und mit dem Helfer"), "personen"), "3");
  assert.equal(field(regie("allein, halbe Stunde"), "personen"), "1");
});

test("Zeit und Personen nur, wenn die Eintragsart sie verlangt", () => {
  const r = Core.extract("Therme läuft seit 2 Stunden nicht, zu zweit angeschaut", P, {});
  assert.equal(field(r, "zeit"), undefined);
  assert.equal(field(r, "personen"), undefined);
});

test("Raum wird erkannt und getrennt vom Bauteil geführt", () => {
  const r = Core.extract("Klo rinnt nach im WC, Füllventil getauscht", P, {});
  assert.equal(r.place.id, "wc");
  assert.equal(r.component.id, "spuelkasten");
  assert.equal(Core.extract("Heizkörper im Schlafzimmer wird nicht warm", P, {}).place.id, "schlafzimmer");
  assert.equal(Core.extract("Badumbau besprochen", P, {}).place, null);
});

const job = (entries, checklist) => ({ kind: "wartung", entries, checklist });
const e = (type, fields) => ({ type, fields: fields || [], materials: [], photos: [] });

test("Berichte: Hauptbericht immer, Regiebericht und Mängelliste nur bei passenden Einträgen", () => {
  const ids = (j) => Core.Reports.forJob(j, P).map((r) => r.id);
  assert.deepEqual(ids(job([e("befund")])), ["haupt"]);
  assert.deepEqual(ids(job([e("befund"), e("regie")])), ["haupt", "regie"]);
  assert.deepEqual(ids(job([e("mangel")])), ["haupt", "maengel"]);
  // nur ein Checklisten-Punkt mit „Mangel“ reicht für die Mängelliste
  assert.deepEqual(ids(job([], { id: "wartung-therme", items: { abgasweg: { s: "bad" } } })), ["haupt", "maengel"]);
});

test("Berichte: Titel und Aufbau kommen aus dem Pack", () => {
  const j = job([e("regie")]);
  const [haupt, re] = Core.Reports.forJob(j, P);
  assert.equal(Core.Reports.title(j, P, haupt), "Wartungsprotokoll");
  assert.equal(Core.Reports.sections(j, P, haupt)[2], "checklist"); // beim Wartungsprotokoll zuerst die Checkliste
  assert.equal(Core.Reports.title(j, P, re), "Regiebericht");
  assert.ok(Core.Reports.sections(j, P, re).includes("hours"));
});

test("Regiestunden: Zeit mal Personen, Einträge ohne Zeit zählen nicht", () => {
  const z = (v) => ({ key: "zeit", value: v }), p = (v) => ({ key: "personen", value: v });
  assert.equal(Core.Reports.hours(e("regie", [z("1,5"), p("2")])), 3);
  assert.equal(Core.Reports.hours(e("regie", [z("0,75")])), 0.75);
  assert.equal(Core.Reports.hours(e("regie", [z("")])), 0);
});

test("Mängelliste enthält Mangel-Einträge und Checklisten-Punkte mit „Mangel“", () => {
  const j = job([e("mangel"), e("befund")], { id: "wartung-therme", items: { abgasweg: { s: "bad" }, brenner: { s: "ok" } } });
  const tpl = P.reports.find((r) => r.id === "maengel");
  const d = Core.Reports.defects(j, P, tpl);
  assert.equal(d.length, 2);
  assert.equal(d[0].e.type, "mangel");
  assert.equal(d[1].check.id, "abgasweg");
});

test("Arbeitszeit pro Person: Zeit des Einsatzes, außer sie wurde angepasst", () => {
  const j = { arrivedAt: "2026-11-30T08:00:00.000Z", leftAt: "2026-11-30T09:45:00.000Z" };
  const crew = Core.Times.crew(j, P.crewRoles);
  assert.equal(crew.length, 1);
  assert.equal(crew[0].role, "monteur");
  assert.equal(Core.Times.person(crew[0], j), 105);
  assert.equal(Core.Times.person({ min: 60 }, j), 60);
});

test("Gerät des Einsatzes nur als Vorschlag, wenn kein Raum genannt wurde", () => {
  const opts = { defaultComponent: "therme", materialMode: true };
  const ohne = Core.extract("Zündelektrode zwei Stück bestellen", P, opts);
  assert.equal(ohne.component.id, "therme");
  assert.equal(ohne.component.sure, false);
  const mitRaum = Core.extract("Im Bad zwei Eckventile und einen Flexschlauch bestellen", P, opts);
  assert.equal(mitRaum.place.id, "bad");
  assert.equal(mitRaum.component, null);
  assert.ok(mitRaum.materials.length >= 2);
});
