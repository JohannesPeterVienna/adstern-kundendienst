// Konsortium Läufe 5x–6a: erneutes Einlesen nach der Prüfung (Text geändert, Art geändert)
// Regel: ohne Nutzeränderung alles neu lesen; mit Nutzeränderung bleibt die Prüfung, angehängter Text wird nur ergänzt
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const part = src.slice(src.indexOf("  // Erneutes Einlesen nach der Prüfung"), src.indexOf("  function readDraft"));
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
  const reread = (d, text, type = d.type) => { const o = [d.text, d.type]; d.text = text; d.type = type; d.ask = api.rereadDraft(d, o[0], o[1]); return d.rev; };
  return { draft, reread, toasts };
}

test("ohne Nutzeränderung: alles neu gelesen, keine Rückfrage", () => {
  const t = setup({ "Vorlauf 55": { fields: [F("vl", "55")] }, "Vorlauf 60": { fields: [F("vl", "60")] } });
  const d = t.draft("Vorlauf 55");
  assert.equal(t.reread(d, "Vorlauf 60").fields[0].value, "60"); assert.equal(d.ask, false);
});
test("Art hin und zurück ohne Eingriff = direkt gelesen (5z.2)", () => {
  const t = setup({ "mangel|Dichtung porös": { status: "offen", route: ["buero"] }, "befund|Dichtung porös": { status: "erledigt", route: [] } });
  const d = t.draft("Dichtung porös", "mangel");
  t.reread(d, d.text, "befund"); const r = t.reread(d, d.text, "mangel");
  assert.equal(r.status, "offen"); assert.deepEqual(r.route, ["buero"]);
});
test("Text nach Korrektur geändert: nichts wird still zusammengeführt, der Nutzer entscheidet (5x–6c)", () => {
  const A = "Vorlauf 55, zwei Eckventile";
  for (const B of [A + " und im Keller noch drei Eckventile", "Rücklauf 40, zwei Eckventile", "Vorlauf 55 Korrektur Druckabfall 1 mbar", "Ein Eckventil"]) {
    const t = setup({ [A]: { fields: [F("vl", "55")], materials: [M("eckventil", 2)], status: "offen", route: ["lager"] } });
    const d = t.draft(A), before = JSON.stringify(Object.assign(d.rev, { component: { id: "gastherme" } }));
    t.reread(d, B);
    assert.equal(d.ask, true, B); assert.equal(JSON.stringify(d.rev), before, B);
  }
});
test("Text und Art gleichzeitig nach Korrektur geändert: Rückfrage (6c.6)", () => {
  const t = setup({ "arbeit|Vorlauf 50": { fields: [F("vl", "50")] } });
  const d = t.draft("Vorlauf 50", "arbeit"); d.rev.fields[0].value = "52";
  t.reread(d, "Vorlauf 55. Zwei Eckventile verbaut.", "messung"); assert.equal(d.ask, true);
});
test("nur die Art nach Korrektur geändert: Prüfung bleibt unverändert, kein Wert aus dem Text kommt dazu (6b.1, 6d.2)", () => {
  const t = setup({ "arbeit|Vorlauf 55, zwei Eckventile": { fields: [F("vl", "55")], materials: [M("eckventil", 2)] }, "messung|Vorlauf 55, zwei Eckventile": { fields: [F("vl", "55"), F("rl", "40")], materials: [M("eckventil", 2)] } });
  const d = t.draft("Vorlauf 55, zwei Eckventile", "arbeit"); d.rev.fields[0].value = "52"; d.rev.materials[0].qty = 1;
  t.reread(d, d.text, "messung"); const n = t.reread(d, d.text, "arbeit");
  assert.equal(d.ask, false);
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value), ["vl=52"]);
  assert.deepEqual(n.materials.map((m) => m.id + "×" + m.qty), ["eckventil×1"]);
});
test("Entwurf aus älterer Version (ohne revRead) gilt als geprüft: Rückfrage statt still neu lesen", () => {
  const t = setup({});
  const d = { text: "Abgasrohr lose", type: "mangel", rev: { component: null, place: null, fields: [F("vl", "52")], materials: [M("eckventil", 3)], status: "erledigt", route: [] } };
  t.reread(d, "Abgasrohr lose Foto gemacht"); assert.equal(d.ask, true); assert.equal(d.rev.materials[0].qty, 3);
});
test("nach „Prüfung behalten“ bleibt die Prüfung geprüft, auch wenn ein Wert wieder dem Gelesenen gleicht (6e.1)", () => {
  const t = setup({ "befund|Vorlauf 55": { fields: [F("vl", "55")] }, "messung|Vorlauf 60": { fields: [F("vl", "60")] } });
  const d = t.draft("Vorlauf 55"); d.rev.fields[0].value = "52";
  t.reread(d, "Vorlauf 60"); assert.equal(d.ask, true);
  d.revKept = true; // Wahl „Prüfung behalten“ (rereadkeep)
  d.rev.fields[0].value = "55";
  const n = t.reread(d, d.text, "messung");
  assert.equal(n.fields[0].value, "55"); assert.equal(d.ask, false);
});
