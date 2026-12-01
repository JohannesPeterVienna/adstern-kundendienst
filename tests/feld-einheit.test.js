// Konsortium Lauf 5e–5g: Feldkorrektur per Sprache übernimmt Wert und nur eine beim Wert gesagte Einheit
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { P, Core } = require("./load");
const src = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const part = src.slice(src.indexOf("  function spokenUnit"), src.indexOf("  function applyFieldSpeech"));
const { spokenUnit, fieldFromSpeech } = new Function("P", "toNum", "fmtNum", part + "; return { spokenUnit, fieldFromSpeech };")(P, (s) => parseFloat(String(s).replace(",", ".")), (n) => String(n).replace(".", ","));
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
});
