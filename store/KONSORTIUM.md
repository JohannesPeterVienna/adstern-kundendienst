# KI-Konsortium – Konsolidierung (Claude als Lead)

## Lauf 1 – vor dem ersten Upload, Stand 9b88e8f (30.11.2026)
Teilnehmer: Codex (read-only, ganzes Repo), DeepSeek (Prüfauftrag, Store-Texte, Info.plist, Privacy-Manifest,
Android-Manifest, core.js, app.js), Claude-Prüfer (Korrektheit, Playwright mit nachgebildetem Plugin).
Gemini: nicht verfügbar (Kontingent erschöpft, Rücksetzung ca. 4.12.2026) – vermerkt, die übrigen prüften.
Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261130/` am MacBook Air.

| # | Befund | Wer | Entscheidung | Umsetzung (6bae9c0) |
|---|---|---|---|---|
| 1 | Diktat setzt Prüfpunkt automatisch auf „In Ordnung“ | Codex | übernommen | Diktat trägt nur den Wert ein; Hinweis beim Abschluss für unbewertete Werte |
| 2 | Speicherfehler werden verschluckt, Erfolg trotzdem gemeldet | Codex, DeepSeek | übernommen | `save()` meldet Fehler; Abschluss meldet Erfolg erst nach dem Speichern. Einzelschlüssel je Einsatz und Medien getrennt: für 1.1 vorgemerkt |
| 3 | Unterschrift und geteilter Inhalt nicht fest verbunden | Codex | übernommen | PDFs werden beim Abschluss eingefroren und unverändert geteilt |
| 4 | Sicherungsdatei: keine Prüfung, unescapte `src` | Codex, DeepSeek | übernommen | vollständige Prüfung vor dem Einspielen; Bild/Ton nur als eingebettete Daten; alter Stand bleibt bei Fehler |
| 5 | Datenschutz-Versprechen weiter als das Verhalten (Spracherkennung, Route), kein Datenschutz-Link in der App | Codex, DeepSeek | übernommen | Rechtsseiten DE/EN, Link unter „Mehr“, einmaliger Hinweis beim ersten Diktat, iPhone erkennt auf dem Gerät wenn möglich, Store-Texte präzisiert |
| 6 | Android-Diktat endet an der ersten Sprechpause | Claude | übernommen | keepListeningMs (Android 13+), continuousPTT (ältere) |
| 7 | Kamera verweigert → Foto-Knopf stumm; keine Galerie | Claude, DeepSeek | übernommen | CAMERA-Recht entfernt, Hinweis ohne Foto, „Aus der Galerie“ |
| 8 | Fehlercodes der Spracherkennung falsch zugeordnet; späte Ereignisse; Tippen während „startet“ | Claude, Codex | übernommen | genaue Zuordnung, Sitzungsbindung, Start-Abbruch kein Fehler |
| 9 | Android-Zurück-Taste verlässt die App | Claude | übernommen | @capacitor/app, Ebenen/Seite zurück, Rückfrage bei ungespeichertem Eintrag |
| 10 | „Heute“ zeigt alle Tage | Codex, DeepSeek | übernommen | heute + aufklappbar „offen von früher“, „später“, „frühere Berichte“ |
| 11 | „minus 5 Grad“ → 5; „F.28“ nicht erkannt | Codex | übernommen | Vorzeichen und Punkt erkannt, Tests DE/EN |
| 12 | Abschluss unmöglich ohne anwesenden Kunden | Codex | übernommen | Abschluss ohne Unterschrift mit Grund, im PDF ausgewiesen |
| 13 | Postausgang meldet „übergeben“ trotz fehlender Anhänge | Codex, DeepSeek | übernommen | Nachricht bleibt offen, Hinweis |
| 14 | jsPDF offline? | DeepSeek | geprüft, kein Befund | jsPDF liegt lokal in `docs/vendor/`; Hinweistext korrigiert |
| 15 | Deutsche Berechtigungstexte fehlen | DeepSeek | abgelehnt (Datei lag DeepSeek nicht vor) | `de.lproj/InfoPlist.strings` ist im Projekt (Codex bestätigt) |
| 16 | Originalton in der Web-Fassung standardmäßig an | Codex | übernommen | nur noch auf Wunsch |
| 17 | Feldtest-Karte in der Store-App | Claude (Store-Prüfer) | übernommen | nur in der Web-Fassung |
| 18 | „New {jobl}“ in Englisch; falscher Fehlertext bei CSV/JSON | Claude | übernommen | behoben |
| 19 | Store-Texte: „offline“, „Zeitstempel“, Notizen im Feld | Codex, DeepSeek | übernommen | `STORE-TEXTE.md` neu, kopierfertig |
| 20 | Unterschrift: Name nicht Pflicht, Löschen ohne Rückgängig | DeepSeek | teilweise, 1.1 | Name bleibt freiwillig (Kunde verweigert oft Blockschrift); Rückgängig für 1.1 |
| 21 | Gelernte Korrekturen nicht löschbar | DeepSeek | 1.1 | – |
| 22 | Einsatz wieder öffnen / Nachtrag | DeepSeek | 1.1 | – |
| 23 | Barrierefreiheit Checkliste (Benennung je Prüfpunkt, Fokus) | Codex | 1.1 | – |
| 24 | Foto-Zeitangabe im PDF | Codex | Store-Text angepasst, Funktion 1.1 | – |
| 25 | Monetarisierung: Einmalkauf (~29,99 €) statt Abo, Abo erst mit Büro-Abgleich | Codex | an Johannes (Geld/Preis) | – |

Ergebnis: alle Blocker übernommen oder begründet abgelehnt. Tests 60/60, Klick-Test DE/EN ohne Fehler.

## Lauf 2 – am neuen Stand
offen
