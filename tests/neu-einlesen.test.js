// Konsortium Lauf 5x/5y: erneutes Einlesen eines geprüften Entwurfs (Text ergänzt, Art geändert) –
// Geändertes, Ergänztes und Entferntes aus der Prüfung bleibt, Unberührtes folgt dem Text, Neues kommt dazu
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const part = src.slice(src.indexOf("  // Erneutes Einlesen eines schon geprüften Entwurfs"), src.indexOf("  function readDraft"));
const { mergeRev } = new Function(part + "; return { mergeRev };")();
const F = (key, value, unit, sure = true) => ({ key, label: key, value, unit, sure, raw: "" });
const M = (id, qty) => ({ id, label: id, qty, unit: "Stk.", sure: true, raw: "" });
const ex = (o = {}) => Object.assign({ component: null, place: null, fields: [], materials: [], status: "erledigt", route: [] }, JSON.parse(JSON.stringify(o)));
const first = (o) => mergeRev(null, ex(o), false);

test("korrigierter Wert bleibt, unberührter folgt dem Text, neuer kommt dazu", () => {
  const r = first({ fields: [F("vl", "55", "°C"), F("rl", "40", "°C")] });
  r.fields[0].value = "52";
  const n = mergeRev(r, ex({ fields: [F("vl", "55", "°C"), F("rl", "42", "°C"), F("dr", "1,5", "bar")] }), false);
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value), ["vl=52", "rl=42", "dr=1,5"]);
});
test("Ergebnis und dadurch gesetzter Status bleiben gemeinsam", () => {
  const r = first({ fields: [F("erg", "dicht", "")], status: "erledigt" });
  r.fields[0].value = "undicht"; r.status = "offen"; r.statusSet = true;
  const n = mergeRev(r, ex({ fields: [F("erg", "dicht", "")], status: "erledigt" }), false);
  assert.equal(n.fields[0].value, "undicht"); assert.equal(n.status, "offen");
  const t = mergeRev(n, ex({ fields: [F("erg", "dicht", "")], status: "erledigt" }), true);
  assert.equal(t.status, "offen");
});
test("unberührter Status folgt dem Text", () => {
  const r = first({ status: "erledigt" });
  assert.equal(mergeRev(r, ex({ status: "offen" }), false).status, "offen");
});
test("Entwurf aus älterer Version (ohne base): Prüfwerte bleiben, Neues kommt dazu", () => {
  const legacy = { component: null, place: null, fields: [F("vl", "52", "°C")], materials: [M("eckventil", 3)], status: "offen", route: [] };
  const n = mergeRev(legacy, ex({ fields: [F("vl", "55", "°C"), F("rl", "40", "°C")], materials: [M("eckventil", 2)], status: "erledigt" }), false);
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value), ["vl=52", "rl=40"]);
  assert.equal(n.materials[0].qty, 3); assert.equal(n.status, "offen");
});
test("entferntes Feld und Material kommen nicht wieder", () => {
  const r = first({ fields: [F("vl", "55", "°C")], materials: [M("eckventil", 2)] });
  r.fields.splice(0, 1); r.removed = ["vl"]; r.materials.splice(0, 1); r.removedMat = ["eckventil"];
  const n = mergeRev(r, ex({ fields: [F("vl", "55", "°C"), F("rl", "40", "°C")], materials: [M("eckventil", 2)] }), false);
  assert.deepEqual(n.fields.map((f) => f.key), ["rl"]); assert.equal(n.materials.length, 0);
});
test("korrigierte Materialmenge bleibt", () => {
  const r = first({ materials: [M("eckventil", 2)] });
  r.materials[0].qty = 3;
  assert.equal(mergeRev(r, ex({ materials: [M("eckventil", 2)] }), false).materials[0].qty, 3);
});
test("von Hand ergänztes Feld bleibt", () => {
  const r = first({});
  r.fields.push(Object.assign(F("zeit", "", ""), { base: null }));
  assert.deepEqual(mergeRev(r, ex({}), false).fields.map((f) => f.key), ["zeit"]);
});

// Lauf 5z
test("Status, den das Ergebnis gesetzt hat, bleibt auch bei gleichem Wert", () => {
  const r = first({ fields: [F("erg", "dicht", "")], status: "offen" });
  r.fields[0].value = "undicht"; r.status = "offen"; r.statusSet = true;
  const n = mergeRev(r, ex({ fields: [F("erg", "dicht", "")], status: "erledigt" }), false);
  assert.equal(n.fields[0].value, "undicht"); assert.equal(n.status, "offen");
});
test("Artwechsel hin und zurück ohne Eingriff: Status und Weiterleitung wie direkt gelesen", () => {
  const r = first({ status: "offen", route: ["buero"] });
  const a = mergeRev(r, ex({ status: "erledigt", route: [] }), true);
  const z = mergeRev(a, ex({ status: "offen", route: ["buero"] }), true);
  assert.equal(z.status, "offen"); assert.deepEqual(z.route, ["buero"]);
});
test("ersetzter Artikel kommt nicht zusätzlich zurück", () => {
  const r = first({ materials: [M("eckventil", 2)] });
  Object.assign(r.materials[0], { id: "flexschlauch", label: "flexschlauch" });
  const n = mergeRev(r, ex({ materials: [M("eckventil", 2)] }), false);
  assert.deepEqual(n.materials.map((m) => m.id + "×" + m.qty), ["flexschlauch×2"]);
});
test("zusätzliche Position desselben Artikels verdrängt die diktierte nicht", () => {
  const r = first({ materials: [M("eckventil", 2)] });
  r.materials.push(Object.assign(M("eckventil", 1), { base: null }));
  const n = mergeRev(r, ex({ materials: [M("eckventil", 2)] }), false);
  assert.equal(n.materials.reduce((s, m) => s + m.qty, 0), 3);
});
test("ergänzter Empfänger bleibt, neu diktierter kommt dazu, abgewählter bleibt weg", () => {
  const r = first({ route: ["buero"] });
  r.route = ["meister"]; r.routeAdd = ["meister"]; r.routeDel = ["buero"];
  const n = mergeRev(r, ex({ route: ["buero", "lager"] }), false);
  assert.deepEqual(n.route.sort(), ["lager", "meister"]);
});
test("entferntes, zuvor ersetztes Material kommt nicht wieder", () => {
  const r = first({ materials: [M("eckventil", 2)] });
  r.removedMat = [r.materials[0].from]; r.materials = [];
  assert.equal(mergeRev(r, ex({ materials: [M("eckventil", 2)] }), false).materials.length, 0);
});
