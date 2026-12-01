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
test("korrigierter Wert, Status, Menge, Entferntes und Abwahl bleiben; Ergänztes kommt dazu (5x.1, 5y.1–4, 5z.1/3/4/5, 6a.2)", () => {
  const A = "Vorlauf 55, Druckprobe dicht, zwei Eckventile, ein Flexschlauch";
  const t = setup({
    [A]: { fields: [F("vl", "55"), F("erg", "dicht"), F("rl", "40")], materials: [M("eckventil", 2), M("flexschlauch", 1)], status: "erledigt", route: ["lager", "buero"] },
    [A + " und zwei Eckventile fürs Bad"]: { fields: [F("vl", "55"), F("erg", "dicht"), F("rl", "40")], materials: [M("eckventil", 4), M("flexschlauch", 1)], status: "erledigt", route: ["lager", "buero"] },
  });
  const d = t.draft(A), r = d.rev;
  r.fields[0].value = "52"; r.fields[1].value = "undicht"; r.status = "offen"; r.fields.splice(2, 1); r.removed = ["rl"];
  r.materials[0].qty = 3; Object.assign(r.materials[1], { id: "eckventil", label: "eckventil" }); r.materials.push(M("eckventil", 1));
  r.route = ["meister"];
  const n = t.reread(d, A + " und zwei Eckventile fürs Bad");
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value + (f.sure ? "" : "?")), ["vl=52", "erg=undicht"]);
  assert.equal(n.status, "offen"); assert.deepEqual(n.route, ["meister"]);
  assert.deepEqual(n.materials.map((m) => m.id + "×" + m.qty), ["eckventil×3", "eckventil×1", "eckventil×1", "eckventil×2"]);
});
test("Ergänzung im Materialkontext (6b.2): neuer Artikel kommt dazu", () => {
  const A = "Im Bad zwei Eckventile verbaut";
  const t = setup({ [A]: { materials: [M("eckventil", 2)] }, [A + " und einen Flexschlauch"]: { materials: [M("eckventil", 2), M("flexschlauch", 1)] } });
  const d = t.draft(A); d.rev.materials[0].qty = 1;
  assert.deepEqual(t.reread(d, A + " und einen Flexschlauch").materials.map((m) => m.id + "×" + m.qty), ["eckventil×1", "flexschlauch×1"]);
});
test("Artwechsel nach Korrektur zählt Material nicht doppelt (6b.1)", () => {
  const A = "Im Bad zwei Eckventile verbaut";
  const t = setup({ ["arbeit|" + A]: { materials: [M("eckventil", 2)] }, ["material|" + A]: { materials: [M("eckventil", 2)] } });
  const d = t.draft(A, "arbeit"); d.rev.materials[0].qty = 1;
  t.reread(d, A, "material"); const n = t.reread(d, A, "arbeit");
  assert.deepEqual(n.materials.map((m) => m.id + "×" + m.qty), ["eckventil×1"]);
});
test("geänderte Einheit oder Dezimalstelle im Text markiert den geprüften Wert (6b.3, 6b.4)", () => {
  const t = setup({ "Druckabfall 1 bar": { fields: [F("da", "1", "bar")] }, "Druckabfall 1 bar Korrektur Druckabfall 1 mbar": { fields: [F("da", "1", "mbar")] }, "Vorlauf 50": { fields: [F("vl", "50", "°C")] }, "Vorlauf 50,5": { fields: [F("vl", "50,5", "°C")] } });
  const d = t.draft("Druckabfall 1 bar"); d.rev.place = { id: "bad" };
  assert.equal(t.reread(d, "Druckabfall 1 bar Korrektur Druckabfall 1 mbar").fields[0].sure, false);
  const e = t.draft("Vorlauf 50"); e.rev.place = { id: "bad" };
  const n = t.reread(e, "Vorlauf 50,5"); assert.equal(n.fields[0].value, "50"); assert.equal(n.fields[0].sure, false);
});
test("ergänzter Text: neues Feld dazu, Status nur auf offen, Empfänger dazu", () => {
  const A = "Vorlauf 55", B = "Vorlauf 55. Rücklauf 40, Dichtung bestellen";
  const t = setup({ [A]: { fields: [F("vl", "55")], status: "erledigt", route: [] }, [B]: { fields: [F("vl", "55"), F("rl", "40")], status: "offen", statusSure: true, route: ["lager"] } });
  const d = t.draft(A); d.rev.fields[0].value = "52";
  const n = t.reread(d, B);
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value + (f.sure ? "" : "?")), ["vl=52", "rl=40"]);
  assert.equal(n.status, "offen"); assert.deepEqual(n.route, ["lager"]);
});
test("ergänzter Text ohne Statuswort setzt nichts zurück, abgewähltes Büro bleibt weg (6a.4)", () => {
  const t = setup({ "Abgasrohr lose": { status: "offen", route: ["buero"] }, "Abgasrohr lose Foto gemacht": { status: "offen", route: ["buero"] } });
  const d = t.draft("Abgasrohr lose"); d.rev.route = [];
  const n = t.reread(d, "Abgasrohr lose Foto gemacht");
  assert.equal(n.status, "offen"); assert.deepEqual(n.route, []);
});
test("Entwurf aus älterer Version (ohne revRead) gilt als geprüft, ohne revFor wird nichts doppelt gelesen", () => {
  const t = setup({ "Abgasrohr lose, zwei Eckventile": { materials: [M("eckventil", 2)], route: ["buero"] } });
  const d = { text: "Abgasrohr lose, zwei Eckventile", type: "mangel", rev: { component: null, place: null, fields: [F("vl", "52")], materials: [M("eckventil", 3)], status: "erledigt", route: [] } };
  const n = t.reread(d, d.text);
  assert.equal(n.fields[0].value, "52"); assert.deepEqual(n.materials.map((m) => m.qty), [3]); assert.equal(n.status, "erledigt"); assert.deepEqual(n.route, []);
});
test("andere Art nach Korrektur: Geprüftes bleibt, Felder der neuen Art kommen dazu", () => {
  const t = setup({ "befund|Vorlauf 55": { fields: [F("vl", "55")] }, "messung|Vorlauf 55": { fields: [F("vl", "55"), F("zeit", "")] } });
  const d = t.draft("Vorlauf 55"); d.rev.fields[0].value = "52";
  const n = t.reread(d, d.text, "messung");
  assert.deepEqual(n.fields.map((f) => f.key + "=" + f.value), ["vl=52", "zeit="]);
});
