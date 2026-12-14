const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const root = path.join(__dirname, "..");

test("8c – echter Capacitor-Copy: keine Schalter, Web-Zweige oder Entwicklungsdateien im iOS-Bündel", t => {
  // Eigene Kopie: prüft den normalen CLI-Einstieg auch ohne vorherigen Build.
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "servicebericht-8c-"));
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  for (const name of ["capacitor.config.js", "package.json", "scripts", "ios"])
    fs.cpSync(path.join(root, name), path.join(work, name), { recursive: true,
      filter: src => !["public", "DerivedData", "build"].includes(path.basename(src)) });
  for (const name of ["docs", "node_modules"])
    fs.symlinkSync(path.join(root, name), path.join(work, name));
  execFileSync(process.execPath, [require.resolve("@capacitor/cli/bin/capacitor"), "copy", "ios"],
    { cwd: work, env: { ...process.env, CAP_TELEMETRY_DISABLED: "1" } });
  const dir = path.join(work, "ios/App/App/public");
  const files = fs.readdirSync(dir, { recursive: true }).filter(f => fs.statSync(path.join(dir, f)).isFile());
  const banned = /Feldtest|Field test|fieldTestCard|exportmetrics|window\.claude|claude\.use|claude\.ai|webkitSpeechRecognition|window\.SpeechRecognition|webspeech|MediaRecorder|serviceWorker|__DEV__|process\.env|togglerec|audioList|<audio\b|WEB-(?:ANFANG|ENDE)|\.webmanifest|\bsw\.js\b/i;
  const query = /URLSearchParams|\.searchParams\b|(?:location|document)\s*(?:\.\s*(?:search|hash|URL|documentURI)\b|\[\s*["'](?:search|hash|href)["']\s*\])|[?&#](?:debug|dev|test|preview|demo|review|qa|mock|sandbox)\w*\b/i;
  let navigation = 0;
  for (const f of files) {
    const source = fs.readFileSync(path.join(dir, f)).toString("utf8");
    assert.doesNotMatch(f + "\n" + source, banned, f);
    let scanned = source;
    if (/^rechtliches\/.*\.html$/.test(f)) {
      const allowed = String.raw`/[?&]app\b/.test(location.search)`;
      assert.ok(scanned.includes(allowed), f);
      scanned = scanned.replace(allowed, "");
      navigation++;
    }
    assert.doesNotMatch(scanned, query, f);
    if (f.endsWith(".js")) new vm.Script(source, { filename: f });
  }
  assert.equal(navigation, 6);
  for (const f of ["index.html", "app.js", "core.js", "demo.en.js", "pack-shk.en.js", "vendor/jspdf.umd.min.js"])
    assert.ok(files.includes(f), f);
  const ctx = vm.createContext({}); ctx.window = ctx;
  vm.runInContext(fs.readFileSync(path.join(dir, "core.js"), "utf8"), ctx);
  assert.equal(ctx.Core.Recorder, undefined);
  assert.equal(typeof ctx.Core.Speech.start, "function");
});

test("8c – Web-Fassung behält Diktat, Recorder, Manifest und Offline-Registrierung", async () => {
  const script = f => fs.readFileSync(path.join(root, "docs", f), "utf8");
  const ctx = vm.createContext({ navigator: { mediaDevices: { getUserMedia() {} } }, MediaRecorder: class {}, webkitSpeechRecognition: class {} });
  ctx.window = ctx;
  vm.runInContext(script("core.js"), ctx);
  await ctx.Core.Speech.init();
  assert.equal(ctx.Core.Speech.kind, "webspeech");
  assert.equal(ctx.Core.Recorder.supported, true);
  ctx.claude = { use: async () => ({ onPartial() {}, onFinal() {}, onState() {} }) };
  await ctx.Core.Speech.init();
  assert.equal(ctx.Core.Speech.kind, "dictation");
  assert.match(script("app.js"), /serviceWorker\.register\("sw\.js"\)/);
  assert.match(script("index.html"), /rel="manifest"/);
  for (const f of ["sw.js", "manifest.webmanifest", "manifest.en.webmanifest"]) assert.ok(script(f));
  for (const f of ["app.js", "core.js", "styles.css", "i18n.js"]) assert.doesNotMatch(script(f), /Feldtest|Field test|fieldTestCard|exportmetrics|\.taps\+\+/i);
});
