// Daten überleben ein App-Update: gespeichert wird im Speicher des Web-Ursprungs der App. Ändert sich der Ursprung
// (Schema oder Hostname), sieht die neue Version einen leeren Speicher. Deshalb sind beide fest eingetragen.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");

test("Ursprung der App ist fest: gleiche Daten nach jedem Update", () => {
  const c = JSON.parse(fs.readFileSync(path.join(root, "capacitor.config.json"), "utf8"));
  assert.deepEqual(c.server, { androidScheme: "https", iosScheme: "capacitor", hostname: "localhost" });
  assert.equal(c.appId, "at.adstern.servicebericht");
});

test("Speicherschlüssel und Datenbankname bleiben, wie sie in Version 1.0 sind", () => {
  const core = fs.readFileSync(path.join(root, "docs/core.js"), "utf8");
  const app = fs.readFileSync(path.join(root, "docs/app.js"), "utf8");
  assert.match(core, /indexedDB\.open\("feldapp"/);
  assert.match(core, /"feldapp:" \+ key/);
  for (const k of ["jobs", "outbox", "learned", "settings", "usage", "ext"]) assert.match(app, new RegExp('Store\\.get\\("' + k + '"'));
});

test("Gespeichert wird in einem Zug (alles oder nichts)", () => {
  const app = fs.readFileSync(path.join(root, "docs/app.js"), "utf8");
  assert.match(app, /Store\.setMany\(Object\.assign\(\{ jobs: S\.jobs, outbox: S\.outbox, learned: S\.learned, settings: S\.settings, usage: S\.usage, ext: S\.ext \}, extra \|\| \{\}\)\)/);
  // „Alles löschen“ leert den gesicherten Entwurf in derselben Transaktion
  assert.match(app, /save\(false, \{ work: null \}\)/);
});
