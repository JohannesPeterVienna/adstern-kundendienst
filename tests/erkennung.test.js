const test = require("node:test");
const assert = require("node:assert/strict");
const { P, Core } = require("./load");
const run = (t, o) => Core.extract(t, P, Object.assign({ defaultComponent: "therme" }, o));
const field = (r, k) => (r.fields.find((f) => f.key === k) || {}).value;

test("Störung mit Material, Druck und Folgetermin (Beispiel aus dem Startplan)", () => {
  const r = run("Therme Störung F28, Zündelektrode verschlissen, zwei Stück bestellen, Anlagendruck 1,2 bar, Kunde informiert, morgen Vormittag wiederkommen.");
  assert.equal(r.component.id, "therme");
  assert.equal(field(r, "code"), "F28");
  assert.equal(field(r, "druck"), "1,2");
  assert.equal(field(r, "folge"), "Morgen Vormittag");
  assert.deepEqual(r.materials.map((m) => [m.id, m.qty, m.unit, m.sure]), [["zuendel", 2, "Stk.", true]]);
  assert.equal(r.status, "offen");
  assert.deepEqual(r.route.sort(), ["buero", "lager"]);
});

test("Zahlwörter und „komma“ werden zu Zahlen", () => {
  const r = run("Fehler F 28, Gasarmatur getauscht, läuft wieder, Druck eins komma fünf bar");
  assert.equal(field(r, "code"), "F28");
  assert.equal(field(r, "druck"), "1,5");
  assert.equal(r.status, "erledigt");
});

test("Mehrere Artikel mit Einheiten", () => {
  const r = run("zwei Eckventile und drei Meter Kupferrohr bestellen");
  assert.deepEqual(r.materials.map((m) => [m.id, m.qty, m.unit]), [["eckventil", 2, "Stk."], ["cu", 3, "m"]]);
  assert.deepEqual(r.route, ["lager"]);
});

test("Vordruck wird nicht als Anlagendruck gelesen", () => {
  const r = run("Vordruck Ausdehnungsgefäß 0,8 bar, Anlagendruck 1,6 bar, CO 12 ppm, Abgasverlust 4,5");
  assert.equal(field(r, "vordruck"), "0,8");
  assert.equal(field(r, "druck"), "1,6");
  assert.equal(field(r, "co"), "12");
  assert.equal(field(r, "abgasverlust"), "4,5");
});

test("Ohne Mengenangabe: 1 Stück, aber gelb markiert", () => {
  const r = run("Sicherheitsventil getauscht, dicht, erledigt");
  assert.equal(r.materials[0].qty, 1);
  assert.equal(r.materials[0].sure, false);
});

test("Gelernte Korrektur wird beim nächsten Mal erkannt", () => {
  const r = run("eck fenster tauschen, 1 stück", { learned: { "eck fenster": { kind: "article", id: "eckventil" } } });
  assert.equal(r.materials[0].id, "eckventil");
});

test("Ohne Bauteil im Satz gilt die Anlage des Einsatzes, aber unsicher", () => {
  const r = run("alles geprüft, passt");
  assert.equal(r.component.id, "therme");
  assert.equal(r.component.sure, false);
});

// KI-Konsortium 30.11.2026 (Codex): Vorzeichen und Störcode mit Punkt
test("Minusgrade bleiben negativ, Störcode auch als „F.28“", () => {
  assert.equal(field(run("Vorlauf minus 5 Grad"), "vorlauf"), "-5");
  assert.equal(field(run("Vorlauf -5 Grad"), "vorlauf"), "-5");
  assert.equal(field(run("Vorlauf 55 Grad"), "vorlauf"), "55");
  assert.equal(field(run("Vorlauf-Temperatur 60 Grad"), "vorlauf"), "60");
  assert.equal(field(run("Therme zeigt F.28"), "code"), "F28");
  assert.equal(field(run("Therme zeigt F 28"), "code"), "F28");
});
