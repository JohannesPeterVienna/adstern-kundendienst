# Vorlauf · Kundendienst (Prototyp)

Mobile Feld-App für den SHK-Kundendienst: Foto + Sprache statt Tippen, offline am Gerät gespeichert,
Bericht mit Kundenunterschrift als PDF, Weitergabe an Büro und Lager über den Postausgang.

## Aussehen „Vorlauf“
- Rot (Vorlauf) nur für die Marke und die Haupt-Aktion (Erfassen, Passt, Bericht senden), Blau (Rücklauf) für zweite Aktionen.
- Störungen und Mängel sind Magenta und haben immer ein Warndreieck.
- Haupt-Aktion als breiter Knopf unten (72 px, auch mit Handschuhen), darunter die Leiste Heute · Postausgang · Mehr.
- Gewerk-Marker am Einsatz (Strich links + Symbol): Heizung/Warmwasser rot, Sanitär/Kaltwasser blau, Klima/Kälte türkis.
  Die Zuordnung liefert das SHK-Pack (`trades`, `trade` je Bauteil), der Kern kennt nur die Farbe.
- Anzeige unter „Mehr“: Hell, Keller (dunkel), Sonne (starker Kontrast) oder wie am Handy.
- Schriften: Instrument Sans (Titel), Public Sans (Text). Icon: `docs/icon.svg`, PNG-Größen daneben.

## Was die App kann
- **Heute:** Tagesplan als Zeitleiste mit Gewerk-Markern und alle offenen Punkte (Material bestellen, Folgetermine) über alle Einsätze.
- **Einsatz:** Kunde, Route, Anruf, Anlage mit Typenschild-Foto, frühere Einsätze an derselben Anlage,
  Zeiten „Losgefahren“, „Angekommen“, „Arbeit fertig“ (Fahrzeit und Arbeitszeit).
- **Erfassen:** Fotos (antippen zum Einkreisen oder Pfeil setzen, das Original bleibt erhalten),
  Sprechtaste (halten wie ein Funkgerät oder einmal tippen), Original-Aufnahme wird mitgespeichert.
- **Prüfen:** erkannte Felder als große Felder, unsichere gelb, Korrektur per Antippen oder Einsprechen.
  Korrekturen merkt sich die App.
- **Checklisten** je Gerät (Wartung), Messwerte in einem Satz einsprechen.
- **Abschluss:** Unterschrift, PDF-Bericht, Nachricht ans Büro im Postausgang. Offene Punkte später
  „als erledigt melden“, der Verlauf bleibt sichtbar.
- **Mehr:** Anzeige (Hell, Keller, Sonne), Betrieb und E-Mail-Adressen, Sicherung speichern und einspielen (JSON), Materialliste als CSV für das Büro.

## Aufbau
- `docs/core.js` – Universal-Kern: Speicher (IndexedDB), Erkennung Sprache → Felder, Sprach-Adapter, Aufnahme, Fotos. Kein SHK-Wort.
- `docs/pack-shk.js` – SHK-Pack als reine Konfiguration: Marke, Gewerke, Einsatzarten, Eintragstypen, Bauteile, Artikel, Messwerte, Störcodes, Wartungschecklisten, Beispielsätze.
- `docs/app.js` – Bildschirme: Heute, Einsatz, Erfassen, Prüfen, Checkliste, Abschluss, Postausgang, Mehr.
- `docs/styles.css` – Design-Tokens „Vorlauf“ (Hell, Keller, Sonne) und alle Bausteine.
- `docs/sw.js`, `manifest.webmanifest` – installierbar und offline (Service Worker).
- `build.py` – baut `dist/kundendienst.html` (eine Datei, für claude.ai).

## Starten und prüfen
    npm start        # http://localhost:8080
    npm test         # Erkennung + Gegenprobe „Kern enthält kein SHK-Wort“
    npm run build    # dist/kundendienst.html

Für Kamera, Mikrofon und Offline-Modus am Handy muss die App über HTTPS laufen.
GitHub Pages: Einstellungen → Pages → Branch `main`, Ordner `/docs`.

## Noch nicht drin
- Server / Sync zwischen Geräten (Postausgang geht derzeit über Teilen bzw. Kopieren)
- Büro-Ansicht (Auftrag D aus dem Startplan)
- Anbindung an Branchensoftware
