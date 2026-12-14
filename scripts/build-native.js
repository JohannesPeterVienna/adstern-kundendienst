// Nur die unten aufgeführten Produktionsdateien dürfen in eine Store-App.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const assets = [
  "index.html", "styles.css", "i18n.js", "app.js", "core.js",
  "demo.js", "demo.en.js", "pack-shk.js", "pack-shk.en.js",
  "icon.svg", "icon-192.png", "apple-touch-icon.png",
  "fonts/fonts.css", "fonts/InstrumentSans-latin.woff2", "fonts/InstrumentSans-latin-ext.woff2",
  "fonts/PublicSans-latin.woff2", "fonts/PublicSans-latin-ext.woff2",
  "fonts/OFL-InstrumentSans.txt", "fonts/OFL-PublicSans.txt",
  "vendor/jspdf.umd.min.js", "vendor/jspdf.LICENSE",
  "rechtliches/seite.css", "rechtliches/datenschutz.html", "rechtliches/privacy.html",
  "rechtliches/nutzungsbedingungen.html", "rechtliches/terms.html", "rechtliches/support.html", "rechtliches/help.html",
];

function stripWeb(source, file) {
  const clean = source.replace(/\/\*WEB-ANFANG\*\/([\s\S]*?)\/\*WEB-ENDE\*\/|<!--WEB-ANFANG-->([\s\S]*?)<!--WEB-ENDE-->/g, (block, js, html) => {
    if (/WEB-(ANFANG|ENDE)/.test(js ?? html)) throw Error("Verschachtelte Markierung in " + file);
    return "";
  });
  if (/WEB-(ANFANG|ENDE)/.test(clean)) throw Error("Offene Markierung in " + file);
  return clean;
}

function buildNative(dest = path.join(root, "build/native-web")) {
  fs.rmSync(dest, { recursive: true, force: true });
  for (const file of assets) {
    const src = path.join(root, "docs", file), target = path.join(dest, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (["index.html", "styles.css", "i18n.js", "app.js", "core.js"].includes(file))
      fs.writeFileSync(target, stripWeb(fs.readFileSync(src, "utf8"), file));
    else fs.copyFileSync(src, target);
  }
}
module.exports = buildNative;
if (require.main === module) buildNative();
