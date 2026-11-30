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
