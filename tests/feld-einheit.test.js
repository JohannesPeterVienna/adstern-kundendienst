// Konsortium Lauf 5e–5q: Feldkorrektur per Sprache übernimmt Wert und nur eine beim Wert gesagte Einheit
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { P, Core } = require("./load");
const src = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const part = src.slice(src.indexOf("  // Einheit, die im gesagten Text"), src.indexOf("  function applyFieldSpeech"));
const { spokenUnit, fieldFromSpeech } = new Function("P", "normalize", "FIELD_DEFS", "toNum", "fmtNum", part + "; return { spokenUnit, fieldFromSpeech };")(P, Core.normalize, Core.FIELD_DEFS, (s) => parseFloat(String(s).replace(",", ".")), (n) => String(n).replace(".", ","));
const say = (key, unit, text) => fieldFromSpeech({ key, unit }, text, Core.extract(text, P, { materialMode: true, extraFields: [], type: "druckprobe" }));
test("Einheit nur, wenn gesagt: mbar/Millibar → mbar, bar → bar, ohne Einheit keine", () => {
  for (const k of ["druckabfall", "pruefdruck"]) {
    assert.equal(spokenUnit(k, "15 mbar"), "mbar"); assert.equal(spokenUnit(k, "fünfzehn Millibar"), "mbar");
    assert.equal(spokenUnit(k, "1,5 bar"), "bar"); assert.equal(spokenUnit(k, "Druckabfall 15"), null);
  }
});
test("Feldkorrektur: Wert und Einheit gehören zusammen", () => {
  assert.deepEqual(say("druckabfall", "mbar", "Druckabfall 15"), { value: "15", unit: null }); // gewählte Einheit bleibt
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck 2 bar, Druckabfall 15 Millibar"), { value: "2", unit: "bar" });
  assert.deepEqual(say("druckabfall", "bar", "Prüfdruck 2 bar, Druckabfall 15 Millibar"), { value: "15", unit: "mbar" });
  assert.deepEqual(say("druckabfall", "bar", "fünfzehn Millibar"), { value: "15", unit: "mbar" }); // Zahlwort, ohne Feldnamen
  assert.deepEqual(say("pruefdruck", "bar", "15 mbar"), { value: "15", unit: "mbar" });
  // Lauf 5h: Feldname ohne Einheit, anderes Feld mit Einheit – Wert nach dem eigenen Feldnamen, gewählte Einheit bleibt
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck 2, Druckabfall 0,1 bar"), { value: "2", unit: null });
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck zwei, Druckabfall null Komma eins bar"), { value: "2", unit: null });
  assert.deepEqual(say("druckabfall", "bar", "Prüfdruck 2, Druckabfall 0,1 bar"), { value: "0,1", unit: "bar" });
  // Lauf 5i: längerer Satz zwischen Feldname und Zahl; unklarer Wert bleibt offen
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck liegt heute bei 2, Druckabfall 0,1 bar"), { value: "2", unit: null });
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck und Druckabfall 0,1 bar"), { value: null, unit: null });
  // Lauf 5j: Text- und Auswahlfelder übernehmen frei Diktiertes
  assert.equal(say("werkstoff", null, "Rohrwerkstoff PVC").value, "PVC");
  // Lauf 5k: Zahl mit fremder Einheit zählt nicht; Werkstoff bleibt vollständig
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck nach zehn Minuten beträgt 2"), { value: "2", unit: null });
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck 3 oder 4"), { value: null, unit: null });
  assert.equal(say("werkstoff", null, "Rohrwerkstoff PE 100").value, "PE 100");
  // Lauf 5l: eigene Einheit gewinnt, Kernfelder Zeit/Personen bleiben Zahlen, Feldname im Originaltext
  const sayAny = (key, unit, text) => fieldFromSpeech({ key, unit }, text, Core.extract(text, P, { materialMode: true, extraFields: [] }));
  assert.equal(sayAny("vorlauf", "°C", "Vorlauf liegt nach der Entlüftung bei 55 Grad an Heizkreis 2").value, "55");
  assert.equal(sayAny("abgasverlust", "%", "Abgasverlust liegt nach der Wartung bei 7 Prozent an Kessel 2").value, "7");
  assert.equal(sayAny("zeit", "Std.", "Es waren 2,5").value, "2,5");
  assert.equal(sayAny("personen", "", "Wir waren zu 3").value, "3");
  assert.equal(say("werkstoff", null, "Für Leitung zehn Rohrwerkstoff PE 100").value, "PE 100");
  assert.deepEqual(say("druckabfall", "bar", "Druckabfall 15"), { value: "15", unit: null });
  assert.deepEqual(say("pruefdruck", "bar", "Prüfdruck 3 bar oder 4 bar"), { value: null, unit: null });
  // Lauf 5m: Abschnitt endet am nächsten Feldnamen auch ohne eigenen Feldnamen; Sekunden zählen nicht; Parsertreffer überstimmt die Regel nicht
  assert.equal(sayAny("vorlauf", "°C", "55, Rücklauf 42 Grad").value, "55");
  assert.deepEqual(say("pruefdruck", "bar", "2, der Druckabfall liegt bei 15 Millibar"), { value: "2", unit: null });
  assert.equal(say("pruefdruck", "bar", "Prüfdruck nach zehn Sekunden noch nicht abgelesen").value, null);
  assert.equal(sayAny("vorlauf", "°C", "Vorlauf an Heizkreis 2 beträgt 55 Grad").value, "55");
  assert.equal(sayAny("vorlauf", "°C", "Vorlauf 50 oder 55").value, null);
  assert.equal(sayAny("zeit", "Std.", "Zeit heute 2, Personen 3").value, "2");
  assert.equal(say("medium", null, "Prüfmedium Wasser mit Glykol").value, "Wasser mit Glykol");
  assert.equal(say("medium", null, "Prüfmedium Stickstoff").value, "Inertgas");
  // Lauf 5n: Vorzeichen, Zeitausdrücke, Synonyme anderer Felder als Grenze, Personen, Textfeldgrenze, Code, Nennweite, Wochen, Abschnitt ohne Wert
  const sayDp = (key, unit, text) => fieldFromSpeech({ key, unit }, text, Core.extract(text, P, { materialMode: true, extraFields: ["zeit", "personen"], type: "druckprobe" }));
  assert.equal(sayDp("vorlauf", "°C", "Vorlauf minus fünf Grad").value, "-5");
  assert.equal(sayDp("zeit", "Std.", "1 Stunde 30 Minuten").value, "1,5");
  assert.equal(sayDp("pruefzeit", "min", "Prüfdauer 1 Stunde 30 Minuten").value, "90");
  assert.equal(sayDp("pruefdruck", "bar", "2, der Druckverlust liegt bei 15 Millibar").value, "2");
  assert.equal(sayDp("vorlauf", "°C", "55, Rücklauftemperatur 42 Grad").value, "55");
  assert.equal(sayDp("personen", "", "Wir waren 3 Personen, davon 2 Monteure").value, "3");
  assert.equal(sayDp("medium", null, "Prüfmedium Wasser, Prüfdruck sechs bar").value, "Wasser");
  assert.equal(sayDp("code", null, "Am Display steht F.28").value, "F28");
  assert.equal(sayDp("pruefdruck", "bar", "Prüfdruck bei Leitung DN 50 noch offen").value, null);
  assert.equal(sayDp("pruefdruck", "bar", "Prüfdruck nach 2 Wochen noch nicht gemessen").value, null);
  assert.equal(sayDp("pruefdruck", "bar", "Prüfdruck noch offen, Anlagendruck 1,5 bar").value, null);
  // Lauf 5o
  assert.equal(sayDp("vorlauf", "°C", "55, Rücklauf am Verteiler im Keller 42 Grad").value, "55");
  assert.equal(sayDp("druckabfall", "bar", "Kein Druckabfall bei sechs bar Prüfdruck").value, "0");
  assert.equal(sayDp("ergebnis", null, "Nicht dicht am Rücklauf").value, "Nicht dicht am Rücklauf");
  assert.equal(sayDp("pruefzeit", "min", "Prüfdauer anderthalb Stunden").value, "90");
  assert.equal(sayDp("vorlauf", "°C", "Vorlauf an DN 50 noch nicht gemessen").value, null);
  assert.equal(sayDp("vorlauf", "°C", "Vorlauf nach zwei Wochen noch offen").value, null);
  assert.equal(sayDp("pruefzeit", "min", "Prüfdauer eine Stunde dreißig Minuten").value, "90");
  // Lauf 5p
  assert.equal(sayDp("vorlauf", "°C", "55, Rücklauf 42 Grad, nach zehn Minuten 40 Grad").value, "55");
  assert.equal(sayDp("pruefdruck", "bar", "Prüfdruck am Vorlauf sechs bar").value, "6");
  assert.equal(sayDp("ergebnis", null, "Nicht dicht am Rücklauf von Heizkreis zwei").value, "Nicht dicht am Rücklauf von Heizkreis zwei");
  assert.equal(sayDp("medium", null, "Prüfmedium Wasser, Druckverlust 15 Millibar").value, "Wasser");
  assert.equal(sayDp("pruefzeit", "min", "Prüfdauer eine Stunde fünfundvierzig Minuten").value, "105");
  assert.equal(sayDp("pruefzeit", "min", "Prüfdauer 30 Minuten oder 45 Minuten").value, null);
  assert.equal(sayDp("druckabfall", "bar", "Kein messbarer Druckabfall bei sechs bar Prüfdruck").value, "0");
  // Lauf 5q
  assert.equal(sayDp("vorlauf", "°C", "Vorlauf 55, am Rücklauf 42 Grad").value, "55");
  assert.equal(sayDp("druckabfall", "bar", "Vorher kein messbarer Druckabfall, jetzt 0,2 bar").value, null);
  assert.equal(sayDp("medium", null, "Prüfmedium Wasser, Rohrwerkstoff Kupfer").value, "Wasser");
  assert.equal(sayDp("ergebnis", null, "Leckage zwischen Vorlauf und Rücklauf von Heizkreis zwei").value, "Leckage zwischen Vorlauf und Rücklauf von Heizkreis zwei");
  assert.equal(sayDp("pruefzeit", "min", "Prüfdauer 30 oder 45 Minuten").value, null);
  assert.equal(sayDp("pruefzeit", "min", "Prüfdauer eine Stunde oder 45 Minuten").value, null);
  assert.match(String(say("medium", null, "Prüfmedium Glykol").value), /Glykol/);
});
