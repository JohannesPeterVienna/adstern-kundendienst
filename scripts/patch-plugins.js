// Das Plugin für die Spracherkennung (@capgo, für Capacitor 8 geschrieben) an Capacitor 9 anpassen.
// Läuft nach jedem npm install (postinstall); ändert nichts, wenn das Plugin schon passt.
// iOS: wie die offiziellen Capacitor-Plugins gegen das lokale @capacitor/ios bauen statt gegen capacitor-swift-pm 8 von GitHub,
//      sonst gäbe es zwei Module „Capacitor“ in einer App.
// Android: Gradle-Plugin 9 kennt „lintOptions“ nicht mehr.
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "../node_modules/@capgo/capacitor-speech-recognition");
const fail = (what, s) => { console.warn("speech-recognition: Patch „" + what + "“ passt nicht mehr, bitte prüfen"); process.exitCode = 1; return s; };
const patch = (file, fn) => {
  const f = path.join(dir, file); if (!fs.existsSync(f)) return;
  const s = fs.readFileSync(f, "utf8"), t = fn(s);
  if (t !== s) { fs.writeFileSync(f, t); console.log("speech-recognition: " + file + " angepasst"); }
};
patch("Package.swift", (s) => s
  .replace(/\.package\(url: "https:\/\/github\.com\/ionic-team\/capacitor-swift-pm\.git"[^)]*\)/, '.package(name: "capacitor-ios", path: "../../@capacitor/ios")')
  .replace(/package: "capacitor-swift-pm"/g, 'package: "capacitor-ios"'));
patch("android/build.gradle", (s) => s.replace(/\blintOptions\s*\{/, "lint {"));
// iOS 26 (SpeechAnalyzer), Befunde Konsortium Lauf 5/5b (01.12.2026):
// a) „Fertig“ oder Loslassen, während Apple noch das Sprachmodell vorbereitet, beendete die Sitzung, der laufende Start öffnete
//    danach aber trotzdem das Mikrofon (ohne Anzeige in der App). Jetzt merkt sich die Sitzung den Stopp, öffnet das Mikrofon
//    nicht mehr und gibt die reservierte Sprache wieder frei.
patch("ios/Sources/SpeechRecognitionPlugin/SpeechAnalyzerRecognitionSession.swift", (s) => {
  if (s.includes("feldapp-stopRequested")) return s;
  const a = "    private var isAudioSessionActive = false\n";
  const b = "        try await modelManager.ensureModel(for: transcriber.module, kind: transcriberKind, locale: locale)\n";
  const c = "        try await analyzer.start(inputSequence: inputSequence)\n        startResultTask(for: transcriber)\n        try configureAudioSession()\n";
  const d = "    func stop() async {\n        await requestTeardown(notifyStopped: true, callerIsResultTask: false)\n";
  if (![a, b, c, d].every((x) => s.split(x).length === 2)) return fail("SpeechAnalyzer-Stopp", s);
  const early = "        if stopRequested { self.transcriber = nil; self.analyzer = nil; await modelManager.releaseLocales(); return }\n";
  return s
    .replace(a, a + "    private var stopRequested = false // feldapp-stopRequested\n")
    .replace(b, b + early)
    .replace(c, early + "        try await analyzer.start(inputSequence: inputSequence)\n        startResultTask(for: transcriber)\n        if stopRequested { await requestTeardown(notifyStopped: false, callerIsResultTask: false); return }\n        try configureAudioSession()\n")
    .replace(d, "    func stop() async {\n        stopRequested = true\n        await requestTeardown(notifyStopped: true, callerIsResultTask: false)\n");
});
// b) Jeder von Apple abgeschlossene Abschnitt kommt als „isRestarting“ (= Abschnitt fertig) an, auch beim Stoppen. Vorher kamen
//    Schlussabschnitte nach „Fertig“ wie Zwischenstände und der zweite überschrieb den ersten.
// c) Ein verspätet zurückkehrender Start einer schon beendeten Sitzung darf die nächste Sitzung nicht stören.
// d) isOnDeviceRecognitionAvailable meldet, ob die neue Erkennung (SpeechAnalyzer) gemeint ist („modern“). Die Systemversion
//    im User-Agent taugt dafür nicht (WebKit meldet ab iOS 26 weiter „18“).
patch("ios/Sources/SpeechRecognitionPlugin/SpeechRecognitionPlugin.swift", (s) => {
  if (s.includes("feldapp-segmentFinal")) return s;
  const b1 = "            if isFinal {\n                if self.prepareContinuousRestartIfNeeded(matches: matches, sessionId: sessionId) {\n                    return\n                }\n\n                if options.partialResults {\n                    self.emitPartialResultEvent(\n                        matches: matches,\n                        includeAccumulatedText: !self.accumulatedTranscriptText().isEmpty\n                    )\n";
  const c1 = "            do {\n                try await session.start()\n                if options.partialResults, let call {\n";
  const c2 = "            } catch {\n                call?.reject(error.localizedDescription)\n                self.emitErrorEvent(code: \"MODERN_START_FAILED\"";
  const d1 = "                    let isAvailable = await SpeechAnalyzerRecognitionSupport.supports(locale: locale)\n                    call.resolve([\"available\": isAvailable])\n";
  const d2 = "            call.resolve([\n                \"available\": OnDeviceRecognitionAvailabilityResolver.legacyAvailability(for: locale)\n            ])\n";
  const e1 = "            let locale = Locale(identifier: options.language)\n            if #available(iOS 26.0, *),\n               options.useOnDeviceRecognition,\n               !options.preferLegacyRecognizer,\n               await SpeechAnalyzerRecognitionSupport.supports(locale: locale, kind: options.useDictationTranscriber ? .dictation : .speech) {\n                beginModernRecognition(";
  const e1n = "            let locale = Locale(identifier: options.language)\n            var useModern = false\n            if #available(iOS 26.0, *), options.useOnDeviceRecognition, !options.preferLegacyRecognizer {\n                useModern = await SpeechAnalyzerRecognitionSupport.supports(locale: locale, kind: options.useDictationTranscriber ? .dictation : .speech)\n            }\n            guard activeSessionId == sessionId else { return } // feldapp-afterSupports: während der Prüfung gestoppt\n            if #available(iOS 26.0, *), useModern {\n                beginModernRecognition(";
  const parts = [b1, c1, c2, d1, d2, e1];
  const n = parts.map((x) => s.split(x).length - 1);
  if (n.some((k) => k !== 1)) return fail("SpeechRecognitionPlugin " + n.join(","), s);
  const same = "guard self.modernRecognitionSession === session, self.activeSessionId == sessionId else { return } // feldapp-staleStart\n";
  return s
    .replace(b1, b1.replace("matches: matches,\n                        includeAccumulatedText", "matches: matches,\n                        isRestarting: true, // feldapp-segmentFinal\n                        includeAccumulatedText"))
    .replace(c1, "            do {\n                try await session.start()\n                " + same + "                if options.partialResults, let call {\n")
    .replace(c2, "            } catch {\n                " + same + "                call?.reject(error.localizedDescription)\n                self.emitErrorEvent(code: \"MODERN_START_FAILED\"")
    .replace(d1, d1.replace('["available": isAvailable]', '["available": isAvailable, "modern": true]'))
    .replace(d2, d2.replace("for: locale)\n", "for: locale),\n                \"modern\": false\n"))
    .replace(e1, e1n);
});
