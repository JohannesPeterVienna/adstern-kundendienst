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

## Lauf 2 – vor dem Upload, Stand cfe1a5e (30.11.2026)
Codex (read-only, ganzes Repo, 60/60 Tests, Plugin-Ereignisse nachgespielt): „keine Freigabe“, 9 Blocker.
DeepSeek (deepseek-chat; der Reasoner brauchte zweimal das ganze Limit zum Denken): 5 Blocker, 17 „sollte“.
Gemini: nicht verfügbar (Kontingent erschöpft bis ca. 4.12.2026). Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261130-lauf2/`.

| # | Befund | Wer | Entscheidung | Umsetzung |
|---|---|---|---|---|
| 2.1 | Geänderter Messwert behält altes „In Ordnung“ | Codex | übernommen | neuer Wert hebt die Bewertung auf (Diktat und Hand), Fokus bleibt; Browser-Test |
| 2.2 | Speichern nicht atomar; Eintrag meldet „Gespeichert“ vor dem Schreiben; Abschluss wechselt auch bei Fehler | Codex, DeepSeek | übernommen | `Store.setMany` in einer IndexedDB-Transaktion (auch `abort`); Eintrag und Abschluss erst nach Erfolg übernommen, sonst zurückgerollt, Doppeltipp gesperrt; Browser-Test mit Speicherfehler |
| 2.3 | Unterschrift deckt spätere Änderungen; fehlende PDFs übersprungen; Fehler beim Einbetten verschluckt | Codex | übernommen | Fingerabdruck des Inhalts beim Unterschreiben, Abschluss verlangt sonst neue Unterschrift; Abschluss nur, wenn alle PDFs samt Unterschrift entstehen |
| 2.4 | Eingefrorene PDFs nach Sprachwechsel nicht gefunden | DeepSeek | geprüft, abgelehnt | Berichts-IDs (`haupt`, `regie`, `maengel`, `druckprobe`) sind in DE und EN gleich; Codex bestätigt bytegleiche PDF nach Sprachwechsel |
| 2.5 | Sicherung: Einsatz ohne `asset` usw. macht den Bestand unbrauchbar; Einstellungen ungeprüft | Codex, DeepSeek | übernommen | Pflichtfelder, Listen, eindeutige IDs, Einstellungen gegen Liste; Probelauf aller Ansichten vor dem Übernehmen |
| 2.6 | Datenschutz: Ton aus Web-Sicherung, Löschen unvollständig, Cache, Kamera-Original (Android), Zwischenablage, Telefon, DSGVO-Begründung | Codex, DeepSeek | übernommen | Store-Fassung übernimmt keinen Ton; „Alles löschen“ löscht alles außer Sprache/Anzeige; Teilen-Kopien je Freigabe in eigenem Ordner, beim Start geräumt; Texte DE/EN präzisiert |
| 2.7 | Android: „Druck Druck“ beim Neustart, Endtext nur letzter Abschnitt; Version aus User-Agent | Codex | übernommen | Ereignisformate des Plugins einzeln ausgewertet; nur gemeldetes Android 13+ nutzt segmentierte Sitzung, sonst Neustart-Modus; Tests mit nachgebildetem Plugin |
| 2.8 | Überlappende Startversuche; iOS-Fehlercodes | Codex, DeepSeek | übernommen | Versuchskennung vor der Berechtigung; 1110 nichts gehört, 1700/201 nicht erlaubt, kLSR 301 Abbruch ohne Fehler; Aufräumen nach 3 s ohne „stopped“ |
| 2.9 | Android-Zurück verwirft Feldeingabe; neue Prüfung überschreibt Korrekturen; neuer Einsatz ohne Rückfrage | Codex | übernommen | Zurück schließt Felder wie der Knopf; Korrekturen bleiben bei unverändertem Text; Rückfrage beim neuen Einsatz |
| 2.10 | Postausgang „übergeben“ ohne Einsatz/Anhänge | Codex | übernommen | fehlt Einsatz, Vorlage oder Datei, bleibt die Nachricht offen |
| 2.11 | Store-Texte: „merkt sich jedes Wort“, „mit Handschuh“ | Codex, DeepSeek | übernommen | auf Bauteil/Raum/Artikel eingeschränkt, Handschuh gestrichen (auch Screenshot 3/5) |
| 2.12 | Apple App Privacy / Google Data safety zu fest formuliert | Codex, DeepSeek | teilweise | Faktenbasis ergänzt; Apple: Audio vorsichtig angegeben (Abwägung dokumentiert); Google: „geteilt“ und Verschlüsselung als rechtsverbindliche Wahl für Johannes markiert |
| 2.13 | Feldtest-Messung läuft in der Store-App | Codex, DeepSeek | übernommen | in Store-Apps keine Messung mehr |
| 2.14 | Apple-Prüfpfad, 9 Antworten, Wettbewerbsvergleich zu weit | Codex, DeepSeek | übernommen | Reihenfolge Foto/Weiter, Halten oder Tippen, Druckprobe genau, Beta-Antwort ohne nicht erledigten Simulatorlauf, Vergleich korrigiert (L-mobile, Tagelohn, iReport, keine Rangbehauptung) |
| 2.15 | PDF-Namenskollision beim Teilen | Codex | übernommen | eigener Ordner je Freigabe |
| 2.16 | Daten nach Update (Hauptkritik bei Konkurrenz) | Johannes (über Koordinator) | übernommen | Ursprung der App fest eingetragen (Schema/Host), Speicher als dauerhaft angemeldet, Tests auf Schlüssel/Datenbank; Browser-Test alt→neu: Einsätze, Postausgang, Gelerntes, eingefrorene PDFs bytegleich |
| 2.17 | Nr. 20–24 aus Lauf 1 (Rückgängig Unterschrift, Gelerntes einzeln löschen, Nachtrag, Barrierefreiheit Checkliste, Foto-Zeit im PDF) | Codex | 1.1 | unverändert vertagt, keine Datenverlust- oder Rechtswirkung |
| 2.18 | Gerätetest bis zum Empfänger | Codex | übernommen | vor TestFlight/Play-Freigabe an Testgruppe: Simulator/Emulator-Lauf, Ergebnis in STAND.md |

Ergebnis: alle Blocker behoben oder begründet abgelehnt. Tests 69/69; Browser-Test (Update und Fehlerfälle) ohne Fehler.
