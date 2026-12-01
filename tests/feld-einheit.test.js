// Konsortium Lauf 5e–5r: Feldkorrektur per Sprache – nur ein eindeutiger Wert wird übernommen, sonst bleibt das Feld zur Prüfung offen
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { P, Core } = require("./load");
const src = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const part = src.slice(src.indexOf("  // Einheit, die im gesagten Text"), src.indexOf("  function applyFieldSpeech"));
const { spokenUnit, fieldFromSpeech } = new Function("P", "normalize", "FIELD_DEFS", "toNum", "fmtNum", part + "; return { spokenUnit, fieldFromSpeech };")(P, Core.normalize, Core.FIELD_DEFS, (s) => parseFloat(String(s).replace(",", ".")), (n) => String(n).replace(".", ","));
const say = (key, unit, text) => fieldFromSpeech({ key, unit }, text, Core.extract(text, P, { materialMode: true, extraFields: [], type: "druckprobe" }));
const sayDp = (key, unit, text) => fieldFromSpeech({ key, unit }, text, Core.extract(text, P, { materialMode: true, extraFields: ["zeit", "personen"], type: "druckprobe" }));
const v = (key, unit, text) => sayDp(key, unit, text).value;
test("Einheit nur, wenn gesagt: mbar/Millibar → mbar, bar → bar, ohne Einheit keine", () => {
  for (const k of ["druckabfall", "pruefdruck"]) {
    assert.equal(spokenUnit(k, "15 mbar"), "mbar"); assert.equal(spokenUnit(k, "fünfzehn Millibar"), "mbar");
    assert.equal(spokenUnit(k, "1,5 bar"), "bar"); assert.equal(spokenUnit(k, "Druckabfall 15"), null);
  }
});
test("eindeutige Diktate werden übernommen", () => {
  assert.deepEqual(say("druckabfall", "mbar", "Druckabfall 15"), { value: "15", unit: null }); // gewählte Einheit bleibt
  assert.deepEqual(say("druckabfall", "bar", "fünfzehn Millibar"), { value: "15", unit: "mbar" });
  assert.deepEqual(say("pruefdruck", "bar", "15 mbar"), { value: "15", unit: "mbar" });
  assert.equal(v("pruefdruck", "bar", "Prüfdruck nach zehn Minuten beträgt 2"), "2");
  assert.equal(v("vorlauf", "°C", "Vorlauf minus fünf Grad"), "-5");
  assert.equal(v("vorlauf", "°C", "Vorlauf −5 Grad"), "-5");
  assert.equal(v("vorlauf", "°C", "Vorlauf - 5 Grad"), "-5");
  assert.equal(v("druckabfall", "bar", "Ein halbes Bar Druckabfall"), "0,5");
  assert.equal(v("pruefdruck", "bar", "Prüfdruck auf Strang: 2 sechs bar"), "6");
  assert.equal(v("vorlauf", "°C", "Vorlauf bei Kessel Nr. 1 55 Grad"), "55");
  assert.equal(v("vorlauf", "°C", "Vorlauf an Heizkreis 2 beträgt 55 Grad"), "55");
  assert.equal(v("pruefdruck", "bar", "Prüfdruck auf Strang 2 sechs bar"), "6");
  assert.equal(v("zeit", "Std.", "Es waren 2,5"), "2,5");
  assert.equal(v("zeit", "Std.", "1 Stunde 30 Minuten"), "1,5");
  assert.equal(v("pruefzeit", "min", "Prüfdauer 1 Stunde 30 Minuten"), "90");
  assert.equal(v("pruefzeit", "min", "Prüfdauer anderthalb Stunden"), "90");
  assert.equal(v("pruefzeit", "min", "Prüfdauer eine Stunde fünfundvierzig Minuten"), "105");
  assert.equal(v("personen", "", "Wir waren zu 3"), "3");
  assert.equal(v("personen", "", "Wir waren 3 Personen, davon 2 Monteure"), "3");
  assert.equal(v("druckabfall", "bar", "Kein messbarer Druckabfall"), "0");
  assert.equal(v("druckabfall", "bar", "Druckabfall jetzt 0,2 bar"), "0,2");
});
test("mehrdeutige Diktate lassen das Feld offen (kein falscher Wert)", () => {
  for (const [k, u, txt] of [
    ["pruefdruck", "bar", "Prüfdruck 2 bar, Druckabfall 15 Millibar"], ["pruefdruck", "bar", "Prüfdruck 3 oder 4"], ["pruefdruck", "bar", "Prüfdruck 3 bar oder 4 bar"],
    ["pruefdruck", "bar", "Prüfdruck und Druckabfall 0,1 bar"], ["vorlauf", "°C", "55, Rücklauf 42 Grad"], ["vorlauf", "°C", "Vorlauf 50 oder 55"],
    ["pruefdruck", "bar", "Prüfdruck nach zehn Sekunden noch nicht abgelesen"], ["pruefdruck", "bar", "Prüfdruck bei Leitung DN 50 noch offen"],
    ["pruefdruck", "bar", "Prüfdruck nach 2 Wochen noch nicht gemessen"], ["pruefdruck", "bar", "Prüfdruck noch offen, Anlagendruck 1,5 bar"],
    ["vorlauf", "°C", "Vorlauf im Heizkreis 2 noch nicht gemessen"], ["druckabfall", "bar", "Vorher kein messbarer Druckabfall, jetzt 0,2 bar"],
    ["pruefdruck", "bar", "Prüfdruck zwischen 4 und 6 bar"], ["pruefzeit", "min", "Prüfdauer zwischen 30 und 45 Minuten"],
    ["pruefzeit", "min", "Prüfdauer 30 oder 45 Minuten"], ["pruefzeit", "min", "Prüfdauer eine Stunde oder 45 Minuten"],
    ["pruefdruck", "bar", "Prüfdruck auf Strang 2 am Vorlauf sechs bar"], ["druckabfall", "bar", "Kein Druckabfall bei sechs bar Prüfdruck"],
    ["druckabfall", "bar", "Druck gehalten bei sechs bar"], ["vorlauf", "°C", "Störung F28, Vorlauf lässt sich nicht ablesen"],
    ["pruefdruck", "bar", "Prüfdruck laut Manometer 600 kPa"], ["pruefdruck", "bar", "Prüfdruck nicht sechs bar, ich muss neu messen"],
    ["pruefzeit", "min", "Prüfdauer dreiviertel Stunde oder anderthalb Stunden"],
  ]) assert.equal(v(k, u, txt), null, txt);
});
test("Text- und Auswahlfelder: ganzer Wert, Katalogwert nur bei genauem Treffer", () => {
  assert.equal(v("werkstoff", null, "Rohrwerkstoff PE 100"), "PE 100");
  assert.equal(v("medium", null, "Prüfmedium Wasser mit Glykol"), "Wasser mit Glykol");
  assert.equal(v("medium", null, "Prüfmedium Stickstoff"), "Inertgas");
  assert.equal(v("ergebnis", null, "Nicht dicht am Rücklauf"), "Nicht dicht am Rücklauf");
  assert.equal(v("ergebnis", null, "Leckage unter dem Vorlauf festgestellt"), "Leckage unter dem Vorlauf festgestellt");
  assert.equal(v("code", null, "Am Display steht F.28"), "F28");
  assert.equal(sayDp("code", null, "Störcode war F28, jetzt steht F29 am Display").sure, false);
  const st = (txt) => (sayDp("ergebnis", null, txt).option || {}).status || null;
  assert.equal(st("nicht dicht"), "offen");
  for (const txt of ["Keine Leckage festgestellt", "Leckage wurde nicht festgestellt", "Jetzt dicht, vorher undicht am Rücklauf", "Keine weitere Leckage festgestellt"]) assert.equal(st(txt), null, txt);
  // andere Feldangabe im Satz: Text bleibt erhalten, Feld aber zur Prüfung offen
  const r = sayDp("medium", null, "Prüfmedium Wasser und Rohrwerkstoff Kupfer");
  assert.equal(r.sure, false); assert.match(r.value, /Wasser/);
});
