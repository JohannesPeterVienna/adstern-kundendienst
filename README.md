# Servicebericht für SHK · Flowret (Prototyp)

Mobile Feld-App für den SHK-Kundendienst: Foto + Sprache statt Tippen, offline am Gerät gespeichert,
Bericht mit Kundenunterschrift als PDF, Weitergabe an Büro und Lager über den Postausgang.

## Name und Sprachen
- Deutsch: „Servicebericht für SHK“ (Homescreen „Servicebericht“), Englisch (UK): „Flowret“.
- Der Name steht nur im Pack unter `brand` (je Sprache). `build.py` schreibt daraus Seitentitel und Manifeste;
  die App setzt Titel und Manifest beim Sprachwechsel selbst. Bitte den Namen nirgends sonst von Hand eintragen.
- Sprache unter „Mehr“ umschaltbar, sonst die Sprache des Handys. Kern-Texte: `docs/i18n.js` (`T("deutscher Text")`),
  Fachbegriffe: `docs/pack-shk.js` und `docs/pack-shk.en.js` mit denselben ids. Englisch ist britisch (bar, °C, kW);
  eine US-Fassung wäre ein eigenes Pack (psi, °F).

## Aussehen
- Rot (Vorlauf) nur für die Marke und die Haupt-Aktion (Erfassen, Passt, Bericht senden), Blau (Rücklauf) für zweite Aktionen.
- Störungen und Mängel sind Magenta und haben immer ein Warndreieck.
- Haupt-Aktion als breiter Knopf unten (72 px, auch mit Handschuhen), darunter die Leiste Heute · Postausgang · Mehr.
- Gewerk-Marker am Einsatz (Strich links + Symbol): Heizung/Warmwasser rot, Sanitär/Kaltwasser blau, Klima/Kälte türkis.
  Die Zuordnung liefert das SHK-Pack (`trades`, `trade` je Bauteil), der Kern kennt nur die Farbe.
- Anzeige unter „Mehr“: Hell, Keller (dunkel), Sonne (starker Kontrast) oder wie am Handy.
- Schriften: Instrument Sans (Titel), Public Sans (Text). Icon: `docs/icon.svg`, PNG-Größen daneben.

## Was die App kann
- **Heute:** „Schnell erfassen“ für den aktuellen Einsatz (ein Tipp auf Befund, Mangel, Material oder Regie, die Kacheln legt das Pack fest),
  Tagesplan als Zeitleiste mit Gewerk-Markern und alle offenen Punkte über alle Einsätze („Offen bei mir“).
- **Einsatz:** Kunde, Route, Anruf, Anlage mit Typenschild-Foto, frühere Einsätze an derselben Anlage,
  Zeiten „Losgefahren“, „Angekommen“, „Arbeit fertig“ (Fahrzeit und Arbeitszeit).
  Einträge filtern (Alle, Offen, je Art) und nach Zeit oder nach Raum/Bauteil gruppieren.
  Einen Eintrag zur Seite wischen meldet ihn erledigt oder öffnet ihn wieder, mit „Rückgängig“.
- **Erfassen:** Art des Eintrags als Leiste, Beispielsatz je Art, Fotos (antippen zum Einkreisen oder Pfeil setzen,
  das Original bleibt erhalten), Sprechtaste (halten wie ein Funkgerät oder einmal tippen), Original-Aufnahme wird mitgespeichert.
  Kurzes Vibrieren beim Start und Ende der Aufnahme.
- **Prüfen:** erkannte Felder als große Felder, unsichere gelb, Korrektur per Antippen oder Einsprechen.
  Der Raum wird getrennt vom Bauteil erkannt („im Bad“, „im Heizraum“). Pflichtangaben je Art (z. B. Zeit bei Regie)
  stehen als „fehlt“ da, ohne sie wird nicht gespeichert. Schnellwerte zum Antippen, zuletzt Benutztes zuerst.
  Korrekturen merkt sich die App.
- **Regie:** Zeit und Personen aus dem Satz („eineinhalb Stunden zu zweit“, „dreiviertel Stunde mit dem Lehrling“),
  Regiestunden = Zeit × Personen.
- **Typenschild vorlesen** (im Einsatz bei der Anlage): sprechen oder tippen, z. B. „Vaillant ecoTEC plus VC 206 Schrägstrich 5 Bindestrich 5,
  Baujahr 2014, Seriennummer …“. Hersteller, Typ, Baujahr, Seriennummer, Leistung, Kältemittel und Füllmenge landen in der Anlage
  und stehen in jedem Bericht. Gesprochene Zeichen („Schrägstrich“, „Bindestrich“) werden zu / und -.
- **Checklisten** je Gerät und Einsatzart (Wartung, Inbetriebnahme Wärmepumpe), Messwerte in einem Satz einsprechen.
  Punkte mit Fotopflicht öffnen beim Abhaken gleich die Kamera; fehlt ein Pflicht-Foto, geht der Bericht nicht hinaus.
- **Druckprobe** als eigene Eintragsart: Rohrwerkstoff, Prüfmedium, Prüfdruck, Prüfdauer, Druckabfall und Ergebnis aus einem Satz
  („mit Wasser, 6 bar, 2 Stunden, kein Druckabfall, dicht“), Auswahlwerte zum Antippen, „undicht“ hält den Eintrag offen.
  Dazu ein eigenes Druckprüfprotokoll mit Tabelle.
- **Material:** Vorschläge zuerst (Favoriten des Betriebs, zuletzt benutzt), fehlende Artikel gleich beim Erfassen anlegen.
- **Abschluss:** Personal und Arbeitszeit pro Person (mit −15/+15 anpassbar, ohne Tastatur), dann die Berichte:
  Hauptbericht immer, Regiebericht nur mit Regie-Einträgen, Mängelliste mit Mangel-Einträgen und Checklisten-Mängeln.
  Über der Unterschrift steht, was der Kunde je Bericht bestätigt. Alle PDFs gehen gemeinsam ans Büro (Postausgang),
  auf Wunsch gleichzeitig direkt an den Kunden (E-Mail-Adresse beim Einsatz, Schalter im Abschluss).
  Offene Punkte später „als erledigt melden“, der Verlauf bleibt sichtbar.
- **Mehr:** Anzeige (Hell, Keller, Sonne), Betrieb und E-Mail-Adressen, Sicherung speichern und einspielen (JSON), Materialliste als CSV für das Büro.
  Eigene Artikel und Räume des Betriebs mit Favoriten; die Liste lässt sich als Datei weitergeben und am anderen Handy einspielen.
  Feldtest: Sekunden und Tipps pro Eintrag, getrennt nach Normal, Handschuhe, Keller und Sonne, als CSV.

## Aufbau
- `docs/core.js` – Universal-Kern: Speicher (IndexedDB), Erkennung Sprache → Felder (auch Raum, Zeit, Personen),
  Arbeitszeit pro Person, Auswahl und Aufbau der Berichte, Sprach-Adapter, Aufnahme, Fotos. Kein SHK-Wort.
  Seit Ausbaustufe 4 auch: Schild am Gerät lesen (`readPlate`), Checklisten mit Fotopflicht, Auswahlfelder, Dauer-Felder,
  Felder nur für bestimmte Eintragsarten, Berichtsbausteine Tabelle und Bemerkungen, eigene Liste des Betriebs (wird zur Laufzeit dazugemischt).
- `docs/pack-shk.js` – SHK-Pack als reine Konfiguration: Marke, Gewerke, Einsatzarten, Eintragstypen mit Pflichtangaben
  und Beispielsätzen, Schnellkacheln, Rollen (Monteur, Helfer, Lehrling), Räume, Bauteile, Artikel, Messwerte, Störcodes,
  Wartungschecklisten und Berichtsvorlagen (`reports`: welche Bausteine in welcher Reihenfolge, Titel, Bestätigungstext),
  Typenschild (`plate`: Hersteller, Angaben, Hinweis), Druckprobe mit Druckprüfprotokoll, Checkliste „Inbetriebnahme Wärmepumpe“,
  Text der Kunden-E-Mail (`customerMail`).
- `packs/pack-fensterbau.js` – Gegenprobe, wird nicht ausgeliefert: ein Mini-Pack für Fensterbau im selben Format.
  `tests/zweites-gewerk.test.js` zeigt, dass der Kern es ohne Änderung trägt und keines seiner Wörter kennt.
- `docs/app.js` – Bildschirme: Heute, Einsatz, Erfassen, Prüfen, Checkliste, Abschluss, Postausgang, Mehr.
- `docs/styles.css` – Design-Tokens (Hell, Keller, Sonne) und alle Bausteine.
- `docs/i18n.js` – Texte der Oberfläche auf Englisch (Kern); `tests/i18n.test.js` prüft, dass keiner fehlt.
- `docs/demo.js`, `docs/demo.en.js` – Beispiel-Einsätze je Sprache.
- `docs/sw.js`, `manifest.webmanifest` – installierbar und offline (Service Worker).
- `build.py` – baut `dist/kundendienst.html` (eine Datei, für claude.ai).

## Starten und prüfen
    npm start        # http://localhost:8080
    npm test         # Erkennung, Regie und Berichte, Gegenproben „Kern enthält kein SHK-Wort“ und „zweites Gewerk“
    npm run build    # dist/kundendienst.html

Für Kamera, Mikrofon und Offline-Modus am Handy muss die App über HTTPS laufen.
GitHub Pages: Einstellungen → Pages → Branch `main`, Ordner `/docs`.

## Noch nicht drin
- Server / Sync zwischen Geräten (Postausgang geht derzeit über Teilen bzw. Kopieren)
- Büro-Ansicht (Auftrag D aus dem Startplan)
- Anbindung an Branchensoftware
