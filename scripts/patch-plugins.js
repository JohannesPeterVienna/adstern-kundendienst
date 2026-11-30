// Das Plugin für die Spracherkennung (Capacitor-Community, v7) ist noch auf das alte Android-Gradle-Plugin geschrieben.
// AGP 9 (Capacitor 9) lehnt zwei Zeilen darin ab. Läuft nach jedem npm install; harmlos, wenn das Plugin schon passt.
const fs = require("fs");
const f = require("path").join(__dirname, "../node_modules/@capacitor-community/speech-recognition/android/build.gradle");
if (fs.existsSync(f)) {
  const s = fs.readFileSync(f, "utf8");
  const t = s.replace("getDefaultProguardFile('proguard-android.txt')", "getDefaultProguardFile('proguard-android-optimize.txt')").replace(/\blintOptions\s*\{/, "lint {");
  if (t !== s) { fs.writeFileSync(f, t); console.log("speech-recognition: build.gradle an AGP 9 angepasst"); }
}
