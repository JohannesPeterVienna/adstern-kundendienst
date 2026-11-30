# Prüfauftrag KI-Konsortium: „Servicebericht für SHK“ / „Flowret“ – vor dem ersten Hochladen (Stufe b)

Stand: Repo JohannesPeterVienna/adstern-kundendienst (öffentlich), Branch `store-huelle`, Commit siehe STAND.txt.
Lokal: ~/Developer/AdStern-Apps/adstern-kundendienst (nur lesen, nichts ändern).

## Was die App ist
Feld-App für Installateure (Sanitär, Heizung, Klima). Der Monteur spricht und fotografiert statt zu tippen; die App erkennt
Tätigkeit, Material mit Menge, Messwerte, Störcode und Arbeitszeit, füllt Checklisten, holt die Unterschrift des Kunden und
erzeugt PDF-Berichte (Störungsbericht, Wartungsprotokoll, Regiebericht, Mängelbericht, Druckprüfprotokoll). Alles bleibt am
Gerät (IndexedDB), kein Server, kein Login. Weitergabe an Büro/Lager/Kunde über das Teilen-Menü des Handys.
Deutsch (AT/DE) und Englisch (UK), umschaltbar. Web-App in `docs/` (Vanilla JS), als Store-App mit Capacitor 9 (`android/`, `ios/`).
Kennung at.adstern.servicebericht. Namen: DE „Servicebericht für SHK“, EN „Flowret: Plumber Job Sheets“.
Store-Texte: store/STORE-TEXTE.md, Konsolen-Angaben: store/KONSOLEN-ANGABEN.md, Funktionsvergleich und Apples 9 Fragen im Ordner store/. Technische Store-Schritte: STORE.md im Repo.

## Bitte prüfen und konkrete Verbesserungen vorschlagen (mit Datei/Zeile, Beleg, Wirkung, Aufwand)
1. Funktionalität: fehlt etwas, das ein Installateur am ersten Tag braucht? Mehrwert gegenüber Mitbewerbern (z. B. Handwerker-Apps mit Formularen)?
2. Layout und Gestaltung (docs/styles.css, Bildschirme in docs/app.js).
3. Programmierung: Fehler, Sicherheit (z. B. HTML-Einfügen über esc()), Datenverlust, Performance; native Teile in docs/core.js (Speech, Kind „native“) und docs/app.js (shareAny).
4. Usability und Barrierefreiheit (Handschuhe, Sonne, große Knöpfe, Screenreader-Beschriftungen).
5. Rechtliches und Store-Richtlinien: Apple App Review Guidelines (v. a. 2.1, 4.2, 5.1.1), Google Play (Data safety, Berechtigungen), DSGVO; Datenschutz-Manifest ios/App/App/PrivacyInfo.xcprivacy; Berechtigungstexte ios/App/App/Info.plist und de.lproj/en.lproj.
6. Monetarisierung: sinnvolle Abo-/Kaufmodelle für diese Zielgruppe, ohne die Annahme im Store zu gefährden.

Antwort auf Deutsch, Befunde nach Schwere geordnet (BLOCKER / SOLLTE / KANN). Nur lesen, keine Dateien ändern.
