// Konsortium Lauf 5e–5t: Feldkorrektur per Sprache – übernommen wird nur ein Diktat, das genau aus dem Wert besteht; sonst bleibt das Feld zur Prüfung offen
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { P, Core } = require("./load");
const src = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const part = src.slice(src.indexOf("  // Einheit, die im gesagten Text"), src.indexOf("  function applyFieldSpeech"));
const { spokenUnit, fieldFromSpeech, qtyFromSpeech, checkValues } = new Function("P", "normalize", "FIELD_DEFS", "toNum", "fmtNum", "extract", part + "; return { spokenUnit, fieldFromSpeech, qtyFromSpeech, checkValues };")(P, Core.normalize, Core.FIELD_DEFS, (s) => parseFloat(String(s).replace(",", ".")), (n) => String(n).replace(".", ","), Core.extract);
const say = (key, unit, text) => fieldFromSpeech({ key, unit }, text, Core.extract(text, P, { materialMode: true, extraFields: [], type: "druckprobe" }));
const sayDp = (key, unit, text) => fieldFromSpeech({ key, unit }, text, Core.extract(text, P, { materialMode: true, extraFields: ["zeit", "personen"], type: "druckprobe" }));
const v = (key, unit, text) => sayDp(key, unit, text).value;
test("Einheit nur, wenn gesagt: mbar/Millibar → mbar, bar → bar, ohne Einheit keine", () => {
  for (const k of ["druckabfall", "pruefdruck"]) {
    assert.equal(spokenUnit(k, "15 mbar"), "mbar"); assert.equal(spokenUnit(k, "fünfzehn Millibar"), "mbar");
    assert.equal(spokenUnit(k, "1,5 bar"), "bar"); assert.equal(spokenUnit(k, "Druckabfall 15"), null);
  }
});
test("Diktat besteht genau aus dem Wert: wird übernommen", () => {
  assert.deepEqual(say("druckabfall", "mbar", "Druckabfall 15"), { value: "15", unit: null }); // gewählte Einheit bleibt
  assert.deepEqual(say("druckabfall", "bar", "fünfzehn Millibar"), { value: "15", unit: "mbar" });
  assert.deepEqual(say("pruefdruck", "bar", "15 mbar"), { value: "15", unit: "mbar" });
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck sechs bar."), { value: "6", unit: "bar" });
  assert.equal(v("pruefdruck", "bar", "Prüfdruck beträgt 2"), "2");
  assert.equal(v("vorlauf", "°C", "Vorlauf minus fünf Grad"), "-5");
  assert.equal(v("vorlauf", "°C", "Vorlauf −5 Grad"), "-5");
  assert.equal(v("vorlauf", "°C", "Vorlauf - 5 Grad"), "-5");
  assert.equal(v("vorlauf", "°C", "55 Grad"), "55");
  assert.equal(v("druckabfall", "bar", "Druckabfall 0,2 bar"), "0,2");
  assert.equal(v("zeit", "Std.", "2,5"), "2,5");
  assert.equal(v("zeit", "Std.", "1 Stunde 30 Minuten"), "1,5");
  assert.equal(v("pruefzeit", "min", "Prüfdauer 1 Stunde 30 Minuten"), "90");
  assert.equal(v("pruefzeit", "min", "Prüfdauer anderthalb Stunden"), "90");
  assert.equal(v("pruefzeit", "min", "Prüfdauer eine Stunde fünfundvierzig Minuten"), "105");
  assert.equal(v("personen", "", "3"), "3");
  assert.equal(v("personen", "", "3 Personen"), "3");
  assert.equal(v("druckabfall", "bar", "Kein Druckabfall"), "0");
  assert.equal(v("druckabfall", "bar", "Ein halbes Bar"), "0,5");
  assert.equal(v("druckabfall", "bar", ",5 bar"), "0,5");
});
test("jedes weitere Wort lässt das Feld offen (kein falscher Wert) – alle Codex-/Gemini-Diktate aus 5h–5t", () => {
  for (const [k, u, txt] of [
    ["pruefdruck", "bar", "Prüfdruck 2 bar, Druckabfall 15 Millibar"], ["pruefdruck", "bar", "Prüfdruck 2, Druckabfall 0,1 bar"], ["pruefdruck", "bar", "Prüfdruck 3 oder 4"],
    ["pruefdruck", "bar", "Prüfdruck 3 bar oder 4 bar"], ["pruefdruck", "bar", "Prüfdruck und Druckabfall 0,1 bar"], ["pruefdruck", "bar", "Prüfdruck liegt heute bei 2, Druckabfall 0,1 bar"],
    ["pruefdruck", "bar", "Prüfdruck nach zehn Minuten beträgt 2"], ["vorlauf", "°C", "55, Rücklauf 42 Grad"], ["vorlauf", "°C", "Vorlauf 50 oder 55"],
    ["vorlauf", "°C", "Vorlauf liegt nach der Entlüftung bei 55 Grad an Heizkreis 2"], ["vorlauf", "°C", "Vorlauf an Heizkreis 2 beträgt 55 Grad"],
    ["vorlauf", "°C", "55, Rücklauf am Verteiler im Keller 42 Grad"], ["vorlauf", "°C", "55, Rücklauf 42 Grad, nach zehn Minuten 40 Grad"], ["vorlauf", "°C", "Vorlauf 55, am Rücklauf 42 Grad"],
    ["pruefdruck", "bar", "Prüfdruck nach zehn Sekunden noch nicht abgelesen"], ["pruefdruck", "bar", "Prüfdruck bei Leitung DN 50 noch offen"],
    ["pruefdruck", "bar", "Prüfdruck nach 2 Wochen noch nicht gemessen"], ["pruefdruck", "bar", "Prüfdruck noch offen, Anlagendruck 1,5 bar"],
    ["vorlauf", "°C", "Vorlauf im Heizkreis 2 noch nicht gemessen"], ["vorlauf", "°C", "Vorlauf an DN 50 noch nicht gemessen"], ["vorlauf", "°C", "Vorlauf nach zwei Wochen noch offen"],
    ["druckabfall", "bar", "Vorher kein messbarer Druckabfall, jetzt 0,2 bar"], ["druckabfall", "bar", "Kein Druckabfall bei sechs bar Prüfdruck"], ["druckabfall", "bar", "Druck gehalten bei sechs bar"],
    ["druckabfall", "bar", "2, der Druckverlust liegt bei 15 Millibar"], ["pruefdruck", "bar", "Prüfdruck zwischen 4 und 6 bar"], ["pruefdruck", "bar", "Prüfdruck auf Strang 2 am Vorlauf sechs bar"],
    ["pruefdruck", "bar", "Prüfdruck am Vorlauf sechs bar"], ["pruefdruck", "bar", "Prüfdruck laut Manometer 600 kPa"], ["pruefdruck", "bar", "Prüfdruck nicht sechs bar, ich muss neu messen"],
    ["pruefdruck", "bar", "Prüfdruck laut Manometer 1.500 mbar"], ["pruefdruck", "bar", "Prüfdruck einen halben Bar"], ["pruefdruck", "bar", "Prüfdruck sechs bar nicht erreicht"],
    ["vorlauf", "°C", "Fünf Grad unter null"], ["vorlauf", "°C", "Vorlauf 140 Grad Fahrenheit"], ["vorlauf", "°C", "Störung F28 und F29, Vorlauf lässt sich nicht ablesen"],
    ["pruefzeit", "min", "Prüfdauer zwischen 30 und 45 Minuten"], ["pruefzeit", "min", "Prüfdauer 30 oder 45 Minuten"], ["pruefzeit", "min", "Prüfdauer eine Stunde oder 45 Minuten"],
    ["pruefzeit", "min", "Prüfdauer dreiviertel Stunde oder anderthalb Stunden"], ["pruefzeit", "min", "Prüfdauer insgesamt zweimal dreißig Minuten"],
    ["zeit", "Std.", "Zeit heute 2, Personen 3"], ["druckabfall", "bar", "Druckverlust noch nicht fünfundzwanzig Millibar"], ["pruefzeit", "min", "zweieinhalb"], ["personen", "", "Wir waren 3 Personen, davon 2 Monteure"],
  ]) assert.equal(v(k, u, txt), null, txt);
});
test("Text- und Auswahlfelder: ganzer Wert, Auswahlwert und Status nur bei genauem Treffer", () => {
  assert.equal(v("werkstoff", null, "Rohrwerkstoff PE 100"), "PE 100");
  assert.deepEqual(sayDp("ergebnis", null, "Ergebnislos abgebrochen").value, "Ergebnislos abgebrochen");
  assert.equal(v("medium", null, "Prüfmedium Wasser mit Glykol"), "Wasser mit Glykol");
  assert.equal(v("medium", null, "Prüfmedium Stickstoff"), "Inertgas");
  assert.equal(v("ergebnis", null, "Nicht dicht am Rücklauf"), "Nicht dicht am Rücklauf");
  assert.equal(v("ergebnis", null, "Leckage unter dem Vorlauf festgestellt"), "Leckage unter dem Vorlauf festgestellt");
  assert.deepEqual([v("code", null, "F28"), sayDp("code", null, "F28").sure], ["F28", true]);
  assert.deepEqual((({ value, sure }) => [value, sure])(sayDp("code", null, "Am Display stehen F28 und F29")), ["Am Display stehen F28 und F29", false]);
  assert.equal(sayDp("code", null, "Störcode war F28, jetzt steht F29 am Display").sure, false);
  const st = (txt) => (sayDp("ergebnis", null, txt).option || {}).status || null;
  assert.equal(st("nicht dicht"), "offen");
  for (const txt of ["War undicht", "Keine Leckage festgestellt", "Leckage wurde nicht festgestellt", "Jetzt dicht, vorher undicht am Rücklauf", "Keine weitere Leckage festgestellt", "Nicht dicht am Rücklauf"]) assert.equal(st(txt), null, txt);
  const r = sayDp("medium", null, "Prüfmedium Wasser und Rohrwerkstoff Kupfer");
  assert.equal(r.sure, false); assert.equal(r.value, "Wasser und Rohrwerkstoff Kupfer");
});

test("Materialmenge per Sprache: nur Zahl mit passendem Mengenwort (Läufe 5z, 6a, 6b)", () => {
  assert.equal(qtyFromSpeech("drei", "Stk."), 3);
  assert.equal(qtyFromSpeech("1 Komma 5 Liter", "l"), 1.5);
  assert.equal(qtyFromSpeech("zwei Stück", "Stk."), 2);
  assert.equal(qtyFromSpeech("zwei Meter", "m"), 2);
  for (const [t, u] of [["ein Viertel Liter", "l"], ["drei Viertel Liter", "l"], ["zwei Rollen", "m"], ["1.500 Meter", "m"], ["zwei Liter", "Stk."], ["zwei oder drei", "Stk."]])
    assert.equal(qtyFromSpeech(t, u), null, t + " [" + u + "]");
});

test("Checkliste per Sprache: nur „Name Wert [eigene Einheit]“ zählt (Läufe 6h–6l)", () => {
  const items = [{ id: "druck", unit: "bar", measure: "druck" }, { id: "vordruck", unit: "bar", measure: "vordruck" }];
  const cv = (t) => checkValues(t, items);
  assert.deepEqual(cv("Vordruck 0,8 bar"), { vals: { vordruck: "0,8" }, off: 0 });
  // Lauf 6l: ein Diktat = ein Prüfpunkt; ein zweiter Wert macht das Diktat unklar
  assert.deepEqual(cv("Anlagendruck 1,6 bar und Vordruck 1 bar"), { vals: {}, off: 1 });
  assert.deepEqual(cv("Anlagendruck 1,6 bar, Sollwert Vordruck 1,5 bar"), { vals: {}, off: 1 });
  assert.deepEqual(cv("Anlagendruck 0,5 bar").vals, { druck: "0,5" });
  assert.deepEqual(checkValues("Vorlauf minus fünf Grad", [{ id: "vl", unit: "°C", measure: "vorlauf" }]).vals, { vl: "-5" });
  for (const t of ["Vordruck 800 Millibar", "Vordruck 80 Kilopascal", "Vordruck null Komma acht bar", "Vordruck 1,5 bar nicht erreicht", "Vordruck 1.500 Millibar", "Vordruck 1.500 bar",
    "Anlagendruck null Komma fünf bar", "Prüfdruck sechs bar", "Sollwert Vordruck 1,5 bar"])
    assert.deepEqual(cv(t).vals, {}, t);
  const gas = [{ id: "co", unit: "ppm", measure: "co" }, { id: "co2", unit: "%", measure: "co2" }];
  for (const t of ["CO nicht gemessen, nur CO2.", "CO2 9,5 Prozent"]) assert.equal(checkValues(t, gas).vals.co, undefined, t);
});
test("Materialmenge mit führendem Dezimalzeichen", () => {
  assert.equal(qtyFromSpeech(",5 liter", "l"), 0.5);
});
test("Feldname endet als ganzes Wort: „CO2“ ist kein CO-Wert (Lauf 6m)", () => {
  const r = fieldFromSpeech({ key: "co", unit: "ppm", label: "CO", value: "45" }, "CO2", { fields: [] });
  assert.ok(r.value == null || r.sure === false, JSON.stringify(r));
  assert.equal(fieldFromSpeech({ key: "co", unit: "ppm", label: "CO", value: "45" }, "CO 12 ppm", { fields: [] }).value, "12");
});
