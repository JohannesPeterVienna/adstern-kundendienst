// Die Anpassungen am Sprach-Plugin (scripts/patch-plugins.js) müssen nach npm install wirklich drin sein
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../node_modules/@capgo/capacitor-speech-recognition/ios/Sources/SpeechRecognitionPlugin");
test("iOS-Plugin: Stopp während der Modellvorbereitung, Schlussabschnitte, späte Starts, Meldung „modern“", () => {
  const sess = fs.readFileSync(path.join(dir, "SpeechAnalyzerRecognitionSession.swift"), "utf8");
  const plug = fs.readFileSync(path.join(dir, "SpeechRecognitionPlugin.swift"), "utf8");
  assert.equal((sess.match(/if stopRequested/g) || []).length, 3);
  assert.match(sess, /func stop\(\) async \{\n\s+stopRequested = true/);
  assert.equal((sess.match(/if stopRequested \{ self.transcriber = nil; self.analyzer = nil; await modelManager.releaseLocales\(\); return \}/g) || []).length, 2, "frühe Rücksprünge geben die Sprache frei");
  assert.match(plug, /feldapp-segmentFinal/);
  assert.equal((plug.match(/feldapp-staleStart/g) || []).length, 2);
  assert.match(plug, /feldapp-afterSupports/);
  assert.match(plug, /"modern": true/); assert.match(plug, /"modern": false/);
});
