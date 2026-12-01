// Konsortium Lauf 5e/5f: Feldkorrektur per Sprache übernimmt nur eine ausdrücklich gesagte Einheit
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { P } = require("./load");
const src = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const spokenUnit = new Function("P", src.slice(src.indexOf("  function spokenUnit"), src.indexOf("  function applyFieldSpeech")) + "; return spokenUnit;")(P);
test("Druckfelder: mbar/Millibar → mbar, bar → bar, ohne Einheit bleibt die gewählte", () => {
  for (const k of ["druckabfall", "pruefdruck"]) {
    assert.equal(spokenUnit(k, "15 mbar"), "mbar");
    assert.equal(spokenUnit(k, "fünfzehn Millibar"), "mbar");
    assert.equal(spokenUnit(k, "1,5 bar"), "bar");
    assert.equal(spokenUnit(k, "Druckabfall 15"), null);
  }
});
