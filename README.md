# Kundendienst · Feld-App (Prototyp 0.1)

Mobile Feld-App für den SHK-Kundendienst: Foto + Sprache statt Tippen, offline am Gerät gespeichert,
Bericht mit Kundenunterschrift als PDF, Weitergabe an Büro und Lager über den Postausgang.

## Aufbau
- `docs/core.js` – Universal-Kern: Speicher (IndexedDB), Erkennung Sprache → Felder, Sprach-Adapter, Fotos. Kein SHK-Wort.
- `docs/pack-shk.js` – SHK-Pack als reine Konfiguration: Einsatzarten, Eintragstypen, Bauteile, Artikel, Messwerte, Störcodes, Wartungschecklisten.
- `docs/app.js` – Bildschirme: Heute, Einsatz, Erfassen, Prüfen, Checkliste, Abschluss, Postausgang, Einstellungen.
- `docs/sw.js`, `manifest.webmanifest` – installierbar und offline (Service Worker).
- `build.py` – baut `dist/kundendienst.html` (eine Datei, für claude.ai).

## Lokal starten
    cd docs && python3 -m http.server 8080
Dann http://localhost:8080 öffnen. Für Kamera, Mikrofon und Offline-Modus am Handy muss die App über HTTPS laufen
(z. B. GitHub Pages, Netlify oder Cloudflare Pages: einfach den Ordner `docs` hochladen).

## Noch nicht drin
- Server / Sync zwischen Geräten (Postausgang geht derzeit über Teilen bzw. Kopieren)
- Audio der Original-Sprachnotiz (nur der Text wird gespeichert)
- Anbindung an Branchensoftware
