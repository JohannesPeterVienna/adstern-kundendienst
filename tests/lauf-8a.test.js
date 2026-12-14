const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Echte App-Aktionen und Ansichten, je Start ein neues Fenster. Nur der Webspeicher wird geteilt.
function start(storage = new Map()) {
  const noop = () => {};
  const root = { addEventListener: noop, setAttribute: noop, appendChild: noop, querySelector: () => null };
  const ctx = vm.createContext({
    document: { ...root, documentElement: root, body: root, createElement: () => ({ ...root }), getElementById: id => id === "app" ? root : null, querySelectorAll: () => [] },
    navigator: { language: "de", onLine: true }, setTimeout: noop, clearTimeout: noop,
    addEventListener: noop, scrollTo: noop,
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) }
  });
  ctx.window = ctx;
  for (const file of ["i18n.js", "pack-shk.js", "demo.js", "core.js", "app.js"]) {
    let source = fs.readFileSync(path.join(__dirname, "../docs", file), "utf8");
    if (file === "app.js") source = source.slice(0, source.indexOf("  (async function boot()")) +
      "window.api = { S, A, seed, onSpoken, saveWork, restoreWork, aggregateMaterials, applyExt, Store }; })();";
    vm.runInContext(source, ctx, { filename: file });
  }
  const { S, A, seed, Store } = ctx.api;
  Store.kind = "ls";
  S.jobs = seed();
  S.jobId = S.jobs[0].id;
  S.view = "capture";
  S.draft = { jobId: S.jobId, text: "Notiz", type: "material", photos: [], audio: [] };
  const sheet = kind => A.sheet({ dataset: { kind } });
  const speak = text => ctx.api.onSpoken("field", text, S.sheet, false);
  return { ...ctx.api, sheet, speak, root };
}

test("5w.4 – abweichende Artikelkenngröße lässt das Material offen", () => {
  const { S, A, root } = start();
  for (const text of ["Sicherheitsventil sechs bar", "Zwei Sicherheitsventile sechs bar"]) {
    S.draft.text = text;
    A.review();
    assert.equal(S.draft.rev.materials.length, 0);
    assert.match(root.innerHTML, /Artikel wählen/);
    assert.match(S.toast.text, /Artikelgröße unklar/);
  }
  S.draft.text = "Sicherheitsventil drei bar";
  A.review();
  assert.equal(S.draft.rev.materials[0].id, "sv");
});

test("5w.5 – Raumkorrektur berücksichtigt die Verneinung", () => {
  const { S, A, sheet, speak } = start();
  A.review(); sheet("place"); speak("Nicht im Keller, im Heizraum");
  assert.equal(S.draft.rev.place?.id, "heizraum");
  sheet("place"); speak("Nicht im Keller");
  assert.equal(S.sheet?.kind, "place");
  assert.equal(S.draft.rev.place?.id, "heizraum");
});

test("5w.6 – mehrere Störcodes behalten Wortlaut und Prüfmarkierung", () => {
  const { S, A, speak } = start();
  A.review(); A.addfield({ dataset: { k: "code" } }); speak("EA und A9");
  const f = S.draft.rev.fields[0];
  assert.equal(f.value, "EA und A9");
  assert.equal(f.sure, false);
});

test("6f.5 – erste Prüfung markiert Werte aus abgebrochenem Diktat", () => {
  const { S, A, onSpoken } = start();
  S.draft.text = "";
  onSpoken("draft", "Im Keller zwei Eckventile verbaut, Vorlauf 55 Grad", S.draft, true);
  A.review();
  const r = S.draft.rev;
  assert.equal(r.fields[0].value, "55");
  for (const item of [r.place, r.materials[0], r.fields[0]]) assert.equal(item.sure, false);
});

test("6o.1 – offener Materialdialog überlebt einen Neustart bis zur Bestätigung", async () => {
  const storage = new Map();
  const before = start(storage);
  before.A.review(); before.sheet("addmaterial");
  before.A.pickart({ dataset: { v: "eckventil" } });
  before.A.qtyset({ dataset: { q: "2" } });
  before.S.extNew.article = "Eigener Artikel";
  assert.equal(await before.saveWork(), true);
  const after = start(storage);
  after.S.workRef = await after.Store.get("work", null);
  await after.restoreWork();
  assert.equal(after.S.view, "review");
  assert.equal(after.S.sheet.kind, "addmaterial");
  assert.equal(after.S.draft.rev.materials.length, 0);
  assert.equal(after.S.sheet.tmp.id, "eckventil");
  assert.equal(after.S.sheet.tmp.qty, 2);
  assert.equal(after.S.extNew.article, "Eigener Artikel");
  after.A.closesheet(null);
  assert.equal(after.S.draft.rev.materials.length, 1);
  await after.saveWork();
  assert.equal((await after.Store.get("work")).pendingMaterial, undefined);
});

test("6o.2 – eigener Artikelname gewinnt im leeren Materialdialog", () => {
  const { S, A, applyExt, sheet, speak } = start();
  S.ext.articles.push({ id: "own-ring", label: "O-Ringe", unit: "Stk.", syn: ["o-ringe"] });
  applyExt(); A.review(); sheet("addmaterial"); speak("zwei O-Ringe");
  const m = S.sheet.tmp;
  assert.deepEqual([m.id, m.qty, m.unit, m.sure], ["own-ring", 2, "Stk.", true]);
});

test("6o.3 – Materialsumme in Kilogramm ergibt numerisch 0,3", () => {
  const { aggregateMaterials } = start();
  const entries = [0.1, 0.2].map(qty => ({ materials: [{ id: "a", label: "A", unit: "kg", qty }] }));
  assert.equal(aggregateMaterials(entries)[0].qty, 0.3);
});
