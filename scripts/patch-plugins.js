// Das Plugin für die Spracherkennung (@capgo, für Capacitor 8 geschrieben) an Capacitor 9 anpassen.
// Läuft nach jedem npm install (postinstall); ändert nichts, wenn das Plugin schon passt.
// iOS: wie die offiziellen Capacitor-Plugins gegen das lokale @capacitor/ios bauen statt gegen capacitor-swift-pm 8 von GitHub,
//      sonst gäbe es zwei Module „Capacitor“ in einer App.
// Android: Gradle-Plugin 9 kennt „lintOptions“ nicht mehr.
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "../node_modules/@capgo/capacitor-speech-recognition");
const patch = (file, fn) => {
  const f = path.join(dir, file); if (!fs.existsSync(f)) return;
  const s = fs.readFileSync(f, "utf8"), t = fn(s);
  if (t !== s) { fs.writeFileSync(f, t); console.log("speech-recognition: " + file + " angepasst"); }
};
patch("Package.swift", (s) => s
  .replace(/\.package\(url: "https:\/\/github\.com\/ionic-team\/capacitor-swift-pm\.git"[^)]*\)/, '.package(name: "capacitor-ios", path: "../../@capacitor/ios")')
  .replace(/package: "capacitor-swift-pm"/g, 'package: "capacitor-ios"'));
patch("android/build.gradle", (s) => s.replace(/\blintOptions\s*\{/, "lint {"));
// iOS 26 (SpeechAnalyzer): „Fertig“ oder Loslassen, während Apple noch das Sprachmodell vorbereitet, beendete die Sitzung,
// der bereits laufende Start öffnete danach aber trotzdem das Mikrofon (ohne Anzeige in der App). Jetzt merkt sich die Sitzung
// den Stopp und öffnet das Mikrofon dann nicht mehr (Befund Konsortium Lauf 5, 01.12.2026).
patch("ios/Sources/SpeechRecognitionPlugin/SpeechAnalyzerRecognitionSession.swift", (s) => {
  if (s.includes("feldapp-stopRequested")) return s;
  const a = "    private var isAudioSessionActive = false\n";
  const b = "        try await modelManager.ensureModel(for: transcriber.module, kind: transcriberKind, locale: locale)\n";
  const c = "        try await analyzer.start(inputSequence: inputSequence)\n        startResultTask(for: transcriber)\n        try configureAudioSession()\n";
  const d = "    func stop() async {\n        await requestTeardown(notifyStopped: true, callerIsResultTask: false)\n";
  if (![a, b, c, d].every((x) => s.split(x).length === 2)) { console.warn("speech-recognition: SpeechAnalyzer-Stopp-Patch passt nicht mehr, bitte prüfen"); process.exitCode = 1; return s; }
  return s
    .replace(a, a + "    private var stopRequested = false // feldapp-stopRequested\n")
    .replace(b, b + "        if stopRequested { return }\n")
    .replace(c, "        if stopRequested { return }\n        try await analyzer.start(inputSequence: inputSequence)\n        startResultTask(for: transcriber)\n        if stopRequested { await requestTeardown(notifyStopped: false, callerIsResultTask: false); return }\n        try configureAudioSession()\n")
    .replace(d, "    func stop() async {\n        stopRequested = true\n        await requestTeardown(notifyStopped: true, callerIsResultTask: false)\n");
});
