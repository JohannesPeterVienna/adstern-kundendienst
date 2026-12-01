// Konsortium Läufe 5x–6a: erneutes Einlesen nach der Prüfung (Text geändert, Art geändert)
// Regel: ohne Nutzeränderung alles neu lesen; mit Nutzeränderung bleibt die Prüfung, angehängter Text wird nur ergänzt
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const part = src.slice(src.indexOf("  // Erneutes Einlesen nach der Prüfung"), src.indexOf("  // onlySaid"));
const F = (key, value, unit = "", sure = true) => ({ key, label: key, value, unit, sure, raw: "" });
const M = (id, qty) => ({ id, label: id, qty, unit: "Stk.", sure: true, raw: "" });
// Leser-Attrappe: liefert je Text (und Art) ein festes Leseergebnis
function setup(table) {
  const toasts = [];
  const readDraft = (d, onlySaid) => {
    const k = d.text.replace(/^[\s.,;]+/, "").trim(), e = table[d.type + "|" + k] || table[k];
    if (!e) throw new Error("kein Leseergebnis für " + d.type + "|" + d.text);
    return JSON.parse(JSON.stringify(Object.assign({ component: null, place: null, fields: [], materials: [], status: onlySaid ? "erledigt" : "erledigt", statusSure: false, route: [] }, e)));
  };
  const api = new Function("readDraft", "toast", "T", part + "; return { rereadDraft, freshRev };")(readDraft, (m) => toasts.push(m), (x) => x);
  const draft = (text, type = "befund") => { const d = { text, type }; api.freshRev(d); return d; };
  const reread = (d, text, type = d.type) => { const o = [d.text, d.type]; d.text = text; d.type = type; api.rereadDraft(d, o[0], o[1]); return d.rev; };
  return { draft, reread, toasts };
}

test("ohne Nutzeränderung: alles neu gelesen", () => {
  const t = setup({ "Vorlauf 55": { fields: [F("vl", "55")] }, "Vorlauf 60": { fields: [F("vl", "60")] } });
  const d = t.draft("Vorlauf 55");
  assert.equal(t.reread(d, "Vorlauf 60").fields[0].value, "60");
});
test("Art hin und zurück ohne Eingriff = direkt gelesen (5z.2)", () => {
  const t = setup({ "mangel|Dichtung porös": { status: "offen", route: ["buero"] }, "befund|Dichtung porös": { status: "erledigt", route: [] } });
  const d = t.draft("Dichtung porös", "mangel");
  t.reread(d, d.text, "befund"); const r = t.reread(d, d.text, "mangel");
  assert.equal(r.status, "offen"); assert.deepEqual(r.route, ["buero"]);
});
test("korrigierter Wert, Status, Menge, Entferntes und Abwahl bleiben; Angehängtes kommt dazu (5x.1, 5y.1–4, 5z.1/3/4/5)", () => {
  const t = setup({
    "Vorlauf 55, Druckprobe dicht, zwei Eckventile, ein Flexschlauch": { fields: [F("vl", "55"), F("erg", "dicht"), F("rl", "40")], materials: [M("eckventil", 2), M("flexschlauch", 1)], status: "erledigt", route: ["lager", "buero"] },
    "und zwei Eckventile fürs Bad": { materials: [M("eckventil", 2)] },
  });
  const d = t.draft("Vorlauf 55, Druckprobe dicht, zwei Eckventile, ein Flexschlauch"), r = d.rev;
  r.fields[0].value = "52"; r.fields[1].value = "undicht"; r.status = "offen"; r.fields.splice(2, 1); r.removed = ["rl"];
  r.materials[0].qty = 3; Object.assign(r.materials[1], { id: "eckventil", label: "eckventil" }); r.materials.push(M("eckventil", 1));
  r.route = ["meister"];
  const n = t.reread(d, d.text + " und zwei Eckventile fürs Bad");
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value), ["vl=52", "erg=undicht"]);
  assert.equal(n.status, "offen"); assert.deepEqual(n.route, ["meister"]);
  assert.deepEqual(n.materials.map((m) => m.id + "×" + m.qty), ["eckventil×3", "eckventil×1", "eckventil×1", "eckventil×2"]);
});
test("Angehängtes: neues Feld dazu, schon geprüftes Feld bleibt, wird aber zur Prüfung markiert; Status nur auf offen; Empfänger dazu", () => {
  const t = setup({ "Vorlauf 55": { fields: [F("vl", "55")], status: "erledigt", route: [] }, "Vorlauf 60, Rücklauf 40, Dichtung bestellen": { fields: [F("vl", "60"), F("rl", "40")], status: "offen", statusSure: true, route: ["lager"] } });
  const d = t.draft("Vorlauf 55"); d.rev.fields[0].value = "52";
  const n = t.reread(d, "Vorlauf 55. Vorlauf 60, Rücklauf 40, Dichtung bestellen");
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value + (f.sure ? "" : "?")), ["vl=52?", "rl=40"]);
  assert.equal(n.status, "offen"); assert.deepEqual(n.route, ["lager"]);
});
test("Angehängtes ohne Statuswort setzt nichts zurück", () => {
  const t = setup({ "Abgasrohr lose": { status: "offen", route: ["buero"] }, "Foto gemacht": { status: "erledigt", statusSure: false, route: [] } });
  const d = t.draft("Abgasrohr lose"); d.rev.route = [];
  const n = t.reread(d, "Abgasrohr lose Foto gemacht");
  assert.equal(n.status, "offen"); assert.deepEqual(n.route, []);
});
test("Entwurf aus älterer Version (ohne revRead) gilt als geprüft", () => {
  const t = setup({ "Foto gemacht": { route: ["buero"] } });
  const d = { text: "Abgasrohr lose", type: "mangel", rev: { component: null, place: null, fields: [F("vl", "52")], materials: [M("eckventil", 3)], status: "erledigt", route: [] } };
  const n = t.reread(d, "Abgasrohr lose Foto gemacht");
  assert.equal(n.fields[0].value, "52"); assert.equal(n.materials[0].qty, 3); assert.equal(n.status, "erledigt"); assert.deepEqual(n.route, ["buero"]);
});
test("Text in der Mitte geändert nach Korrektur: Prüfung bleibt, Hinweis", () => {
  const t = setup({ "Vorlauf 55 Grad": { fields: [F("vl", "55")] } });
  const d = t.draft("Vorlauf 55 Grad"); d.rev.fields[0].value = "52";
  const n = t.reread(d, "Vorlauf 58 Grad");
  assert.equal(n.fields[0].value, "52"); assert.equal(t.toasts.length, 1);
});
test("andere Art nach Korrektur: Geprüftes bleibt, Felder der neuen Art kommen dazu", () => {
  const t = setup({ "befund|Vorlauf 55": { fields: [F("vl", "55")] }, "messung|Vorlauf 55": { fields: [F("vl", "55"), F("zeit", "")] } });
  const d = t.draft("Vorlauf 55"); d.rev.fields[0].value = "52";
  const n = t.reread(d, d.text, "messung");
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value), ["vl=52", "zeit="]);
});
