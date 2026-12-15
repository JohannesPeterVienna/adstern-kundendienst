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

// Lauf 8b (Codex): Artikelgröße ist kein Messwert, Verneinung hängt am Ort
function lesen(lang, text) {
  const ctx = vm.createContext({ navigator: { language: lang } }); ctx.window = ctx;
  for (const file of ["i18n.js", lang === "en" ? "pack-shk.en.js" : "pack-shk.js", "core.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../docs", file), "utf8"), ctx, { filename: file });
  const e = ctx.Core.extract(text, ctx.PACKS[lang], { learned: {}, materialMode: true, extraFields: [] });
  return JSON.parse(JSON.stringify({ ort: e.place ? e.place.id : null, material: e.materials.map(m => m.id), unklar: !!e.materialUnclear, felder: e.fields.map(f => f.key + "=" + f.value + (f.sure ? "" : "?")) }));
}

test("8b/8c – abweichende Artikelgröße: kein Artikel; die Zahl gilt höchstens als unsicherer Messwert (DE und EN, mit und ohne Bindestrich)", () => {
  for (const [lang, text] of [["en", "fitted a pressure relief valve 6-bar"], ["en", "fitted a pressure relief valve 6 bar"], ["en", "fitted a prv 6 bar"], ["de", "Sicherheitsventil sechs bar"], ["de", "Sicherheitsventil 6-bar eingebaut"], ["de", "Zwei Sicherheitsventile, 6 bar, eingebaut."], ["en", "Fitted a 6 bar pressure relief valve."]]) {
    const r = lesen(lang, text);
    assert.deepEqual([r.material, r.unklar], [[], true], text);
    assert.ok(r.felder.every(f => f.endsWith("?")), text + " → " + r.felder);
  }
});

test("8b – passende Artikelgröße wählt den Artikel und erzeugt keinen Messwert; ein eigens genannter Messwert bleibt", () => {
  for (const [lang, text] of [["en", "fitted a pressure relief valve 3 bar"], ["en", "fitted a pressure relief valve 3-bar"], ["de", "Sicherheitsventil drei bar"]])
    assert.deepEqual(lesen(lang, text), { ort: null, material: ["sv"], unklar: false, felder: [] }, text);
  assert.deepEqual(lesen("en", "fitted a pressure relief valve, system pressure 1.4 bar").felder, ["druck=1.4"]);
  assert.deepEqual(lesen("de", "Sicherheitsventil getauscht, Anlagendruck 1,4 bar").felder, ["druck=1,4"]);
});

test("8b – Verneinung gilt nur direkt am Ort", () => {
  assert.equal(lesen("en", "No leaks in the boiler room").ort, "heizraum");
  assert.equal(lesen("en", "No hot water in the basement").ort, "keller");
  assert.equal(lesen("de", "Kein Druck im Keller").ort, "keller");
  assert.equal(lesen("de", "Nicht im Keller, im Heizraum").ort, "heizraum");
  assert.equal(lesen("en", "not in the basement, in the boiler room").ort, "heizraum");
  assert.equal(lesen("de", "Nicht im Keller").ort, null);
  assert.equal(lesen("en", "not in the boiler room").ort, null);
});

test("8b – wird nach einem abgebrochenen Diktat weiter diktiert oder getippt, gilt der Vermerk nicht mehr; der Hinweis kommt je Textstand einmal", () => {
  const { S, A, onSpoken } = start();
  S.draft.text = "";
  onSpoken("draft", "Im Keller zwei Eckventile verbaut", S.draft, true);
  A.review();
  assert.equal(S.draft.rev.place.sure, false);
  assert.match(S.toast.text, /Diktat unterbrochen/);
  S.toast = null; S.draft.rev = null; A.review();
  assert.equal(S.toast, null);
  onSpoken("draft", " Vorlauf 55 Grad", S.draft, false);
  S.draft.rev = null; A.review();
  assert.equal(S.draft.rev.place.sure, true);
});

test("8c – getippter Ersatztext nach Diktatabbruch wird neu und ohne alten Hinweis geprüft", () => {
  const { S, A, onSpoken } = start();
  S.draft.text = "";
  onSpoken("draft", "Im Heizraum", S.draft, true);
  A.review();
  assert.equal(S.draft.rev.place.sure, false);
  S.toast = null;
  S.draft.text = "Zwei Eckventile im Keller eingebaut";
  A.review();
  assert.equal(S.draft.rev.place.id, "keller");
  assert.equal(S.draft.rev.place.sure, true);
  assert.equal(S.toast, null);
});

test("8c – Verneinung: nur Verhältniswörter dürfen zwischen Verneinung und Ort stehen", () => {
  assert.equal(lesen("de", "Heizung funktioniert nicht mehr im Keller").ort, "keller");
  assert.equal(lesen("en", "not working in the basement").ort, "keller");
  assert.equal(lesen("en", "not working in basement").ort, "keller");
  assert.equal(lesen("en", "no basement, in the plant room").ort, "heizraum");
  assert.equal(lesen("de", "kein Keller, im Heizraum").ort, "heizraum");
  assert.equal(lesen("de", "nicht in dem Keller").ort, null);
});

test("8c – ein Entwurf aus einer früheren Fassung behält den Vermerk zum abgebrochenen Diktat", () => {
  const { S, A } = start();
  S.draft.text = "Im Keller zwei Eckventile verbaut"; S.draft.speechCut = true;
  A.review();
  assert.equal(S.draft.rev.place.sure, false);
});

test("8d/8e – ausdrücklich gemessen: der Wert am Artikelwort bleibt lesbar, aber zur Prüfung; ohne Messwort gehört er zum Artikel", () => {
  assert.deepEqual(lesen("de", "Am Sicherheitsventil 3 bar gemessen.").felder, ["druck=3?"]);
  assert.deepEqual(lesen("en", "Measured at the pressure relief valve 3 bar.").felder, ["druck=3?"]);
  assert.deepEqual(lesen("de", "am Sicherheitsventil 2,5 bar gemessen").felder, ["druck=2,5?"]);
  assert.deepEqual(lesen("de", "Sicherheitsventil 3 bar eingebaut").felder, []);
});

test("8e – ein gemessener Anlagenwert im selben Satz wird statt der Zahl am Artikelwort gewählt, aber bei zwei Zahlen nur zur Prüfung; abweichende Größe lässt das Material offen", () => {
  const a = lesen("de", "Sicherheitsventil 3 bar eingebaut, Anlagendruck 1,4 bar gemessen.");
  assert.deepEqual([a.material, a.unklar, a.felder], [["sv"], false, ["druck=1,4"]]);
  const b = lesen("en", "Fitted a 6 bar pressure relief valve and measured system pressure at 1.4 bar.");
  assert.deepEqual([b.material, b.unklar, b.felder], [[], true, ["druck=1.4?"]]);
});

test("8e – ein zweites Kürzel nach dem Störcode macht ihn unsicher; ein folgender Messwert nicht", () => {
  assert.deepEqual(lesen("de", "Störcodes F28 und A9").felder, ["code=F28?"]);
  assert.deepEqual(lesen("en", "Fault codes F28 and A9").felder, ["code=F28?"]);
  assert.deepEqual(lesen("de", "F28 und Vorlauf 55 Grad").felder.slice(0, 1), ["code=F28"]);
});

test("8e – Verneinung mit zwei Beiwörtern; ein anderes Hauptwort nach „kein“ verneint den Ort nicht", () => {
  assert.equal(lesen("de", "Nicht im neu ausgebauten Keller").ort, null);
  assert.equal(lesen("en", "Not in the newly renovated basement").ort, null);
  assert.equal(lesen("de", "Kein Heizkörper im Keller").ort, "keller");
});

test("8e – im Raumdialog bleibt eine nur gelernte Zuordnung Vorschlag; zwei Codes im Codefeld gelten nicht als sicher", () => {
  const { S, A, sheet, speak } = start();
  S.learned = { heizraum: { kind: "place", id: "keller" } };
  A.review(); sheet("place"); speak("Im Heizraum");
  assert.deepEqual([S.draft.rev.place.id, S.draft.rev.place.sure], ["keller", false]);
  A.addfield({ dataset: { k: "code" } }); speak("F28 F29");
  assert.equal(S.draft.rev.fields.find(f => f.key === "code").sure, false);
});

test("8d – ein eigens genannter Messwert wird statt der fraglichen Artikelgröße gewählt, bei zwei Zahlen nur zur Prüfung", () => {
  for (const [lang, text, feld] of [["de", "Sicherheitsventil 6 bar eingebaut, Anlagendruck 1,4 bar.", "druck=1,4?"], ["en", "Fitted a pressure relief valve 6 bar, system pressure 1.4 bar.", "druck=1.4?"]]) {
    const r = lesen(lang, text);
    assert.deepEqual([r.material, r.unklar, r.felder], [[], true, [feld]], text);
  }
});

test("8d – zwei Störcodes im ersten Diktat bleiben beide stehen und gelten nicht als sicher", () => {
  assert.deepEqual(lesen("de", "Störcode F28 und F29.").felder, ["code=F28 / F29?"]);
  assert.deepEqual(lesen("en", "Fault codes F28 and F29.").felder, ["code=F28 / F29?"]);
  assert.deepEqual(lesen("de", "Therme zeigt F28, Anlagendruck 1,4 bar").felder, ["code=F28", "druck=1,4"]);
});

test("8d – Verneinung mit Beiwort; eine gelernte Zuordnung geht dem Katalogwort vor", () => {
  assert.equal(lesen("de", "Nicht im alten Keller.").ort, null);
  assert.equal(lesen("en", "Not in the old basement.").ort, null);
  assert.equal(lesen("de", "Kein Druck im Keller").ort, "keller");
  const ctx = vm.createContext({ navigator: { language: "de" } }); ctx.window = ctx;
  for (const file of ["i18n.js", "pack-shk.js", "core.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../docs", file), "utf8"), ctx, { filename: file });
  const e = ctx.Core.extract("Im Heizraum", ctx.PACKS.de, { learned: { heizraum: { kind: "place", id: "keller" } }, extraFields: [] });
  assert.deepEqual([e.place.id, e.place.sure], ["keller", false]);
});

// Lauf 8f: breite Vorsicht statt enger Muster
function roh(lang, text, learned) {
  const ctx = vm.createContext({ navigator: { language: lang } }); ctx.window = ctx;
  for (const file of ["i18n.js", lang === "en" ? "pack-shk.en.js" : "pack-shk.js", "core.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../docs", file), "utf8"), ctx, { filename: file });
  return ctx.Core.extract(text, ctx.PACKS[lang], { learned: learned || {}, materialMode: true, extraFields: [] });
}

test("8f – abweichende Größe irgendwo im Satz: kein Artikel, Zahl höchstens zur Prüfung (mit, Doppelpunkt, Klammer, rated at)", () => {
  for (const [lang, text] of [["de", "Zwei Sicherheitsventile mit 6 bar eingebaut"], ["de", "Zwei Sicherheitsventile: 6 bar eingebaut"], ["en", "Fitted two pressure relief valves rated at 6 bar"], ["en", "Fitted two pressure relief valves (6 bar)"]]) {
    const r = lesen(lang, text);
    assert.deepEqual([r.material, r.unklar, r.felder], [[], true, ["druck=6?"]], text);
  }
  for (const [lang, text] of [["de", "Sicherheitsventil mit 3 bar eingebaut."], ["en", "Fitted pressure relief valve with 3 bar."]])
    assert.deepEqual(lesen(lang, text).felder, ["druck=3?"], text);
});

test("8f – ein Kürzel vor dem Störcode macht ihn unsicher", () => {
  assert.deepEqual(lesen("de", "Störcodes A9 und F28").felder, ["code=F28?"]);
  assert.deepEqual(lesen("en", "Fault codes A9 and F28").felder, ["code=F28?"]);
});

test("8f – ein Verneinungswort im Satzteil vor dem Ort lässt ihn als Vorschlag stehen; ohne Verneinung bleibt er sicher", () => {
  for (const [lang, text] of [["de", "Nicht unten im Keller"], ["en", "Not down in the basement"], ["de", "Nicht im sehr nett ausgebauten Keller."], ["de", "Kein Druck im Keller"], ["en", "No leaks in the boiler room"]])
    assert.equal(roh(lang, text).place.sure, false, text);
  assert.equal(roh("de", "Im Keller zwei Eckventile verbaut").place.sure, true);
  assert.equal(roh("de", "Nicht im Keller, im Heizraum").place.sure, true);
});

test("8f – im Bauteildialog bleibt eine nur gelernte Zuordnung Vorschlag", () => {
  const { S, A, sheet, speak } = start();
  const P = roh("de", "Gastherme").component, other = roh("de", "Wärmepumpe").component;
  S.learned = { [P.raw]: { kind: "component", id: other.id } };
  A.review(); sheet("component"); speak("Gastherme");
  assert.deepEqual([S.draft.rev.component.id, S.draft.rev.component.sure], [other.id, false]);
});

test("8g – zwei Werte zur Wahl (Istwert am Artikel, Sollwert danach): der erste im Text, nur zur Prüfung", () => {
  assert.deepEqual(lesen("de", "Sicherheitsventil geprüft, aktuell 1,4 bar. Sollwert 2 bar.").felder, ["druck=1,4?"]);
  assert.deepEqual(lesen("en", "Checked the pressure relief valve, currently 1.4 bar. Target 2 bar.").felder, ["druck=1.4?"]);
});

test("8g – die Bezeichnung eines Messfelds im Satzteil davor nimmt eine Größe direkt am Artikel nicht aus", () => {
  for (const [lang, text] of [["de", "Anlagendruck stabil, zwei 6 bar Sicherheitsventile eingebaut"], ["en", "System stable, fitted two 6 bar pressure relief valves"]]) {
    const r = lesen(lang, text);
    assert.deepEqual([r.material, r.unklar, r.felder], [[], true, ["druck=6?"]], text);
  }
});

test("8g – „statt“ zwischen zwei Kürzeln und „niemals“ vor dem Ort: nicht sicher", () => {
  assert.deepEqual(lesen("de", "Störcode A9 statt F28").felder, ["code=F28?"]);
  assert.deepEqual(lesen("en", "Fault code A9 instead of F28").felder, ["code=F28?"]);
  assert.equal(roh("de", "Niemals im Keller gearbeitet").place.sure, false);
  assert.equal(roh("en", "Never worked in the basement").place.sure, false);
});

test("9a – mehrere Zahlen für dasselbe Feld (Ist und Soll, beide Reihenfolgen): keine gilt als sicher", () => {
  for (const [lang, text] of [["de", "Sicherheitsventil geprüft, aktuell 1,4 bar. Anlagendruck soll 2 bar betragen."], ["de", "Sollwert 2 bar. Am Sicherheitsventil aktuell 1,4 bar gemessen."], ["en", "Checked the pressure relief valve, currently 1.4 bar. Target system pressure 2 bar."], ["de", "Anlagendruck 1,4 bar, später 1,8 bar"]]) {
    const f = lesen(lang, text).felder.filter(x => x.startsWith("druck="));
    assert.ok(f.length === 1 && f[0].endsWith("?"), text + " → " + f);
  }
  assert.deepEqual(lesen("de", "Anlagendruck 1,4 bar, Vordruck 0,8 bar").felder.sort(), ["druck=1,4", "vordruck=0,8"]);
  assert.deepEqual(lesen("de", "Gastherme gewartet, Anlagendruck 1,5 bar").felder, ["druck=1,5"]);
});

test("9a – Bezeichnung weit vor der Zahl nimmt eine Artikelgröße nicht aus; weiteres Kürzel im Satz, Berichtigungswörter", () => {
  const r = lesen("de", "Anlagendruck stabil und zwei für 6 bar ausgelegte Sicherheitsventile eingebaut");
  assert.deepEqual([r.material, r.unklar, r.felder], [[], true, ["druck=6?"]]);
  assert.deepEqual(lesen("de", "Störcode A9, statt F28").felder, ["code=F28?"]);
  assert.deepEqual(lesen("en", "Fault code A9, instead of F28").felder, ["code=F28?"]);
  assert.deepEqual(lesen("de", "Therme zeigt F28, Anlagendruck 1,4 bar").felder, ["code=F28", "druck=1,4"]);
  assert.equal(roh("de", "Keinesfalls im Keller gearbeitet").place.sure, false);
  assert.equal(roh("de", "Nicht die Gastherme, sondern die Wärmepumpe repariert").component.sure, false);
  assert.equal(roh("de", "Gastherme gewartet, Anlagendruck 1,5 bar").component.sure, true);
});

test("9a – Datenschutzerklärung beschreibt die Abfrage bei Apple beim Start", () => {
  assert.match(fs.readFileSync(path.join(__dirname, "../docs/rechtliches/datenschutz.html"), "utf8"), /fragt beim Start[^.]*bei Apple ab/);
  assert.match(fs.readFileSync(path.join(__dirname, "../docs/rechtliches/privacy.html"), "utf8"), /At start-up[^.]*asks Apple/);
  for (const f of ["datenschutz.html", "privacy.html"]) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, "../docs/rechtliches", f), "utf8"), /laden sie nichts aus dem Internet|nothing is loaded from the internet/);
});

test("9b – ein eigens benannter anderer Messwert im Satz entkräftet den passenden Artikel nicht (Rückschritt gegenüber Build 5)", () => {
  const r = lesen("de", "Sicherheitsventil 3 bar eingebaut, Vordruck 0,8 bar gemessen");
  assert.deepEqual([r.material, r.unklar, r.felder], [["sv"], false, ["vordruck=0,8"]]);
});

test("9b – Wortteil ist keine Feldbezeichnung; Kürzel mit Punkt oder mehr Stellen; Verneinung nach dem Ort; „statt“ vor dem Bauteil", () => {
  const r = lesen("de", "Sicherheitsventil mit Maximalanlagendruck 6 bar eingebaut");
  assert.deepEqual([r.material, r.unklar, r.felder], [[], true, ["druck=6?"]]);
  assert.deepEqual(lesen("de", "Störcode F.28 durch A9 ersetzt").felder, ["code=F28?"]);
  assert.deepEqual(lesen("de", "Störcode A1234 statt F28").felder, ["code=F28?"]);
  assert.equal(roh("de", "Keller wurde nicht betreten").place.sure, false);
  assert.equal(roh("de", "Statt Gastherme Wärmepumpe repariert").component.sure, false);
  assert.deepEqual(lesen("de", "Therme zeigt F28. Anlagendruck 1,4 bar. Vorlauf 55 Grad.").felder.sort(), ["code=F28", "druck=1,4", "vorlauf=55"]);
});

test("9b – bei zwei unbenannten Werten gilt der erste im Text, zur Prüfung; Kurzfassung der Datenschutzerklärung nennt die Abfrage bei Apple", () => {
  assert.deepEqual(lesen("de", "Am Sicherheitsventil 1,4 bar gemessen. Sollwert 2 bar.").felder, ["druck=1,4?"]);
  assert.match(fs.readFileSync(path.join(__dirname, "../docs/rechtliches/datenschutz.html"), "utf8"), /class="kurz"[^]*?fragt außerdem bei Apple ab/);
  assert.match(fs.readFileSync(path.join(__dirname, "../docs/rechtliches/privacy.html"), "utf8"), /class="kurz"[^]*?also asks Apple/);
});

test("9c – „gemessen“ gilt für die Zahl am Artikel, wenn es im selben Satzteil steht; ein weiterer Messwert danach ändert das nicht (Rückschritt gegenüber Build 5)", () => {
  assert.deepEqual(lesen("de", "Am Sicherheitsventil 3 bar gemessen, Vorlauf 55 Grad.").felder.sort(), ["druck=3?", "vorlauf=55"]);
  const r = lesen("de", "Sicherheitsventil 3 bar eingebaut, Vordruck 0,8 bar gemessen");
  assert.deepEqual([r.material, r.felder], [["sv"], ["vordruck=0,8"]]);
});

test("9d – „Am …, 3 … gemessen“ mit Beistrich: der Wert bleibt als Vorschlag erhalten (Rückschritt gegenüber Build 5)", () => {
  assert.deepEqual(lesen("de", "Am Sicherheitsventil, 3 bar gemessen.").felder, ["druck=3?"]);
  assert.deepEqual(lesen("de", "Zwei Sicherheitsventile, 6 bar, eingebaut.").felder, ["druck=6?"]);
  assert.deepEqual(lesen("de", "Sicherheitsventil 3 bar eingebaut").felder, []);
});

// Lauf 9b.5 (bekannte Grenzen aus 1.0.0, behoben in 1.0.1): bei Mehrdeutigkeit nur ein Vorschlag
function felder(lang, text, type) {
  const ctx = vm.createContext({ navigator: { language: lang } }); ctx.window = ctx;
  for (const file of ["i18n.js", lang === "en" ? "pack-shk.en.js" : "pack-shk.js", "core.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../docs", file), "utf8"), ctx, { filename: file });
  return Array.from(ctx.Core.extract(text, ctx.PACKS[lang], { learned: {}, materialMode: true, extraFields: [], type }).fields, f => f.key + "=" + f.value + (f.unit ? " " + f.unit : "") + (f.sure ? "" : "?"));
}

test("9b.5 – Null-Aussage und Zahl für dasselbe Feld: die Zahl gilt, zur Prüfung; der Wert wandert nicht in ein anderes Feld", () => {
  const f = felder("de", "Druckprobe mit Wasser, 6 bar, 2 Stunden, zunächst kein Druckabfall, am Ende Druckabfall 0,5 bar", "druckprobe");
  assert.ok(f.includes("druckabfall=0,5 bar?"), String(f));
  assert.ok(f.includes("pruefdruck=6 bar"), String(f));
  assert.deepEqual(felder("de", "Druckprobe 6 bar, 2 Stunden, kein Druckabfall, dicht", "druckprobe").filter(x => /druckabfall|pruefdruck/.test(x)), ["druckabfall=0 bar", "pruefdruck=6 bar"]);
});

test("9b.5 – gleiche Zahl mit anderer Einheit oder anderem Vorzeichen ist ein anderer Wert: nur zur Prüfung", () => {
  assert.deepEqual(felder("de", "Sollwert 1 bar, gemessener Prüfdruck 1 mbar", "druckprobe").filter(x => x.startsWith("pruefdruck")).map(x => x.endsWith("?")), [true]);
  assert.deepEqual(felder("de", "Vorlauf sollte minus 5 Grad sein, gemessen 5 Grad"), ["vorlauf=-5 °C?"]);
  assert.deepEqual(felder("de", "Vorlauf 55 Grad, Rücklauf 45 Grad"), ["vorlauf=55 °C", "ruecklauf=45 °C"]);
});

test("9b.5 – zweite Nennung desselben Felds wird nicht als anderes Feld gelesen", () => {
  assert.deepEqual(felder("de", "Vordruck 0,8 bar, stattdessen Vordruck 1,2 bar"), ["vordruck=0,8 bar?"]);
  assert.deepEqual(felder("de", "Vordruck 0,8 bar, Anlagendruck 1,5 bar"), ["vordruck=0,8 bar", "druck=1,5 bar"]);
});

// Lauf 10a (Codex, DeepSeek, Gemini): die Regeln aus 9b.5 dürfen nichts verschlechtern, was Build 11 richtig las
test("10a – eindeutige Messungen bleiben sicher: Vorgabewort in einem anderen Satz oder Satzteil, oder mit „gemessen“", () => {
  for (const [lang, text] of [["de", "Temperatur im Soll. Vorlauf 55 Grad gemessen."], ["en", "As specified, flow 55 degrees measured."], ["en", "As it should, flow reads 55 degrees."], ["en", "On target. Flow 55 degrees measured."], ["de", "Temperatur im Soll Vorlauf 55 Grad gemessen"]])
    assert.ok(felder(lang, text).includes("vorlauf=55 °C"), text + " → " + felder(lang, text));
});

test("10a – Vorgabe am Wert oder im selben Satzteil davor: nur zur Prüfung", () => {
  assert.deepEqual(felder("de", "Vorlauf sollte 55 Grad sein"), ["vorlauf=55 °C?"]);
  assert.deepEqual(felder("de", "Sollwert für den Druck beträgt 1,5 bar"), ["druck=1,5 bar?"]);
  assert.deepEqual(felder("en", "CO should be 20 ppm"), ["co=20 ppm?"]);
});

test("10a – eine zweite Nennung ohne eigene Zahl nimmt keinem anderen Feld den Wert", () => {
  for (const [lang, text] of [["de", "Vordruck 1 bar. Vordruck stabil. Vorlauf 55 Grad."], ["en", "Pre-charge 1 bar. Pre-charge stable. Flow 55 degrees."]])
    assert.ok(felder(lang, text).includes("vorlauf=55 °C"), text + " → " + felder(lang, text));
});

test("10a – mehrere Null-Aussagen: der Wert bleibt 0, die Zahl danach gehört zum anderen Feld (DE und EN)", () => {
  for (const [lang, text, d, p] of [["de", "Kein Druckabfall. Ohne Druckabfall bei 6 bar.", "druckabfall=0 bar", "pruefdruck=6 bar"], ["en", "No pressure drop initially. No drop at 6 bar.", "druckabfall=0 bar", "pruefdruck=6 bar"]]) {
    const f = felder(lang, text, "druckprobe"); assert.ok(f.includes(d) && f.includes(p), text + " → " + f);
  }
  assert.ok(felder("en", "No pressure drop initially, then pressure drop 0.5 bar.", "druckprobe").includes("druckabfall=0.5 bar?"));
});

test("10a – Minus-Wort vor einer Zahl ohne Feldnamen zählt als Vorzeichen; ein Strich dort ist ein Bereich", () => {
  assert.ok(felder("de", "Prüfdruck minus 1 bar, danach 1 bar.", "druckprobe").includes("pruefdruck=-1 bar?"));
  assert.deepEqual(felder("de", "Druckprobe 2-3 bar", "druckprobe").filter(x => x.startsWith("pruefdruck")), ["pruefdruck=3 bar"]);
});

// Gegenlauf 10b (Codex): weitere Sätze, die Build 11 richtig las
test("10b – eine verneinte weitere Nennung bleibt eine Null-Aussage; die Zahl gehört zum anderen Feld (DE und EN)", () => {
  for (const [lang, text] of [["de", "Kein Druckabfall. Kein erkennbarer Druckverlust bei 6 bar."], ["en", "No pressure drop. No detectable pressure loss at 6 bar."]]) {
    const f = felder(lang, text, "druckprobe"); assert.ok(f.includes("druckabfall=0 bar") && f.includes("pruefdruck=6 bar"), text + " → " + f);
  }
});

test("10b – beansprucht ein anderes Feld die Zahl mit seinem eigenen Namen, bleibt sie dort (DE und EN)", () => {
  assert.ok(felder("de", "Vordruck 1 bar. Nach Kontrolle des Vordrucks Wasserdruck 1,5 bar.").includes("druck=1,5 bar"));
  assert.ok(felder("en", "Pre-charge 1 bar. Pre-charge stable and flue loss 5 percent.").some(x => /=5 %$/.test(x)), String(felder("en", "Pre-charge 1 bar. Pre-charge stable and flue loss 5 percent.")));
  assert.deepEqual(felder("de", "Vordruck 0,8 bar, stattdessen Vordruck 1,2 bar"), ["vordruck=0,8 bar?"]);
});

test("10b – „im Soll“ / „on target“ beschreiben einen erreichten Zustand: der Messwert bleibt sicher", () => {
  for (const [lang, text] of [["de", "Vorlauf im Soll bei 55 Grad gemessen."], ["en", "On target with flow at 55 degrees."], ["de", "Ventil soll getauscht werden Vorlauf 55 Grad"]])
    assert.ok(felder(lang, text).includes("vorlauf=55 °C"), text + " → " + felder(lang, text));
});
