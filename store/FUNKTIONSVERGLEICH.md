# Funktionsvergleich – Servicebericht für SHK / Flowret 1.0.0

Stand 30.11.2026. Quelle: die App-Store-Einträge (gelesen am 30.11.2026, nur was dort steht; „–“ = Eintrag sagt nichts dazu).
Auswahl: Apps, die ein Installateur oder Heizungsbauer bei der Suche nach „Servicebericht“ / „job sheet“ findet, je zwei
aus DACH und UK sowie ein bekannter internationaler Außendienst-Planer (ServiceM8). Korrigiert nach Konsortium Lauf 2 (Codex).

| App | Anbieter | Preis laut Eintrag | Bewertung |
|---|---|---|---|
| [iReport Business](https://apps.apple.com/de/app/ireport-business/id508295239) | SNC GmbH | gratis, Vollversion 9,99 € | 4,2 (52) |
| [Service Report (Tagelohn)](https://apps.apple.com/us/app/service-report-tagelohn/id1046333416) | RK-Software | gratis, Module 0,99–11,99 $ | 3,0 (1), letzte Version 2020 |
| [L-mobile Service](https://apps.apple.com/md/app/l-mobile-service/id878156901) | L-mobile solutions | gratis; Anbieter beschreibt ERP-Anbindung und auch Betrieb ohne ERP; iPhone und iPad | – |
| [Gas Engineer Software – GES](https://apps.apple.com/gb/app/gas-engineer-software-ges/id771853285) | Software Works for You | Abo ab 19 £/Jahr je Monteur | 4,7 (1.500) |
| [ServiceM8](https://apps.apple.com/bf/app/servicem8-job-management-app/id378062736) | Eroldawn | Abo 5,49–96,99 $/Monat | – |
| (zusätzlich) [Powered Now](https://apps.apple.com/us/app/powered-now-job-software-app/id622739610) | Powered Now | Abo | 3,8 (13) |

## Funktionen

| Funktion | iReport | Service Report | L-mobile | GES | ServiceM8 | **Wir** |
|---|---|---|---|---|---|---|
| Sprachnotiz → erkannte Felder (Messwerte, Material, Störcode, Zeit) | – | – | – | teilweise (Angebot/Rechnung aus gesprochener Notiz) | teilweise (Sprachassistent) | **ja, DE und EN, mit Prüfschritt** |
| Unterschrift am Gerät | ja | ja | ja | ja | ja | ja (oder Abschluss ohne Unterschrift mit Grund) |
| Bericht als PDF | ja | ja | – | ja | ja | ja, mehrere Berichtsarten je Einsatz |
| Unterschrift fest an den Inhalt gebunden | – (nicht beschrieben) | Unterschrift wird ins PDF geschrieben und entfällt bei Bearbeitung | – | – | – | **ja: PDF beim Abschluss festgeschrieben; Änderung nach der Unterschrift verlangt neue Unterschrift** |
| Fotos | ja | – | – | ja | ja | ja |
| Fotos markieren | Skizzen | – | – | – | ja | ja (Kreis, Pfeil) |
| Ohne Netz | ja (Offline-Berichte laut Eintrag) | – | ja | ja | – | ja (Diktat je nach Handy) |
| Ohne Konto, ohne Cloud | ja (Backend optional) | – | – (je nach Einrichtung) | nein | nein | **ja** |
| Checklisten mit Messwerten (Druck, CO, Abgasverlust) | – | – | Checklisten | Checklisten, Abgaswerte | Checklisten | **ja, SHK-spezifisch** |
| Material / Teile | – | ja (Import) | ja | – | teilweise | ja, plus Bestellung ans Lager und CSV |
| Deutsch und Englisch | ja | ja | ja | nur EN | nur EN | ja |
| Angebote / Rechnungen | – | – | – | ja | ja | **nein** |
| Abgleich mit Büro / Cloud | optional | iCloud (alt) | ERP | ja | ja | **nein** (Teilen, Sicherungsdatei) |
| Firmenlogo im Bericht | – | ja (Zusatzkauf) | – | – | – | **ja** (Logo, Anschrift, Telefon, UID im Kopf; seit Build 5, ohne Zusatzkauf) |
| Preis (unser Stand 14.12.2026; Preise der anderen dort nicht erhoben) | | | | | | Download kostenlos, 3 eigene Einsätze frei, danach einmalig 29,99 € (kein Abo) |

## Was wir haben, was dort fehlt (belegbar)
1. Erkennung aus der Sprachnotiz für SHK: Messwerte mit Einheit, Material mit Menge, Störcode, Arbeitszeit, Folgetermin – mit Prüfschritt, bevor etwas gespeichert wird. Keiner der Einträge beschreibt das für Berichte.
2. Ein unterschriebener Bericht wird beim Abschluss als PDF festgeschrieben und unverändert geteilt; wird nach der Unterschrift noch etwas geändert, verlangt die App eine neue Unterschrift. (Service Report (Tagelohn) löst das anders: die Unterschrift entfällt bei Bearbeitung.)
3. Kein Konto, kein Server: alles am Handy, sofort ohne Einrichtung nutzbar.
4. SHK-Fachinhalt mitgeliefert: Wartungs-, Inbetriebnahme- und Druckprüfprotokoll, Bauteile, Störcodes, Messwerte – auf Deutsch (AT/DE/CH) und britischem Englisch.
5. Bedienung für den Einsatz: große Tasten, Keller- und Sonnen-Modus, Halten-und-Sprechen.

Hinweis: Punkt 1 ist der belegbare Kern. „Keiner der Einträge beschreibt das“ heißt nur: in den gelesenen Einträgen nicht beschrieben, nicht „gibt es nirgends“.

## Lücken (offen, für Johannes zur Entscheidung, kein Hinderungsgrund für den internen Test)
- Angebote und Rechnungen: bewusst nicht – die Zielgruppe rechnet im Büroprogramm ab; der Bericht geht dorthin.
- Abgleich mit dem Büro / mehreren Geräten: braucht einen Server und damit Konto, Datenschutz und laufende Kosten. Kandidat für ein späteres Abo (siehe Codex-Empfehlung im Konsortium).
- Firmenlogo im PDF: seit Build 5 enthalten (14.12.2026).
