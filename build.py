"""Baut aus docs/ eine einzelne HTML-Datei für das claude.ai-Artifact (alles inline)
und schreibt Name, Kurzname und Beschreibung der App aus den Packs (brand) in die Manifeste.
Der App-Name steht nur im Pack; hier und in index.html wird er nie von Hand eingetragen."""
import json, pathlib, re, subprocess
root = pathlib.Path(__file__).parent
src = root / "docs"
out = root / "dist"; out.mkdir(exist_ok=True)

# Marken der Packs lesen (Node lädt die Pack-Dateien wie der Browser)
brands = json.loads(subprocess.check_output(["node", "-e", """
global.window = {};
require('./docs/pack-shk.js'); require('./docs/pack-shk.en.js');
const o = {}; for (const [l, p] of Object.entries(window.PACKS)) o[l] = Object.assign({ locale: p.locale }, p.brand);
console.log(JSON.stringify(o));
"""], cwd=root))

base = json.loads((src / "manifest.webmanifest").read_text())
for lang, b in brands.items():
    m = dict(base, name=b["name"], short_name=b.get("short") or b["name"], description=b.get("storeSubtitle", ""), lang=b["locale"])
    name = "manifest.webmanifest" if lang == "de" else f"manifest.{lang}.webmanifest"
    (src / name).write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n")

idx = (src / "index.html").read_text()
de = brands["de"]
idx = re.sub(r'(<meta name="apple-mobile-web-app-title" content=")[^"]*(")', lambda m: m.group(1) + de.get("short", de["name"]) + m.group(2), idx)
idx = re.sub(r"<title>[^<]*</title>", "<title>" + de["name"] + "</title>", idx)
(src / "index.html").write_text(idx)

css = (src / "styles.css").read_text()
files = ["i18n.js", "pack-shk.js", "pack-shk.en.js", "demo.js", "demo.en.js", "core.js", "app.js"]
js = "\n".join((src / f).read_text() for f in files).replace("</script", "<\\/script")
html = f"""<title>{de["name"]}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500;600;700&family=Public+Sans:wght@400;500;600;700&display=swap">
<style>
{css}
</style>
<div id="app"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script>
{js}
</script>
"""
(out / "kundendienst.html").write_text(html)
print("ok", len(html), {l: b["name"] for l, b in brands.items()})
