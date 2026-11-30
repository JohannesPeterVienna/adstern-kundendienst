"""Baut aus src/ eine einzelne HTML-Datei für das claude.ai-Artifact (alles inline)."""
import pathlib, re
src = pathlib.Path(__file__).parent / "docs"
out = pathlib.Path(__file__).parent / "dist"; out.mkdir(exist_ok=True)
css = (src / "styles.css").read_text()
js = "\n".join((src / f).read_text() for f in ["pack-shk.js", "demo.js", "core.js", "app.js"]).replace("</script", "<\\/script")
html = f"""<title>Vorlauf Kundendienst</title>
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
print("ok", len(html))
