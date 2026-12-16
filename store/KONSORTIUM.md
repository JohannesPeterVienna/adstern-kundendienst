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

## Lauf 3 – am hochgeladenen Build 1, Stand 6b6827a (01.12.2026)
Codex (read-only, ganzes Repo, 69/69 Tests, Fehlerpfade nachgespielt, `docs/` bytegleich mit AAB und IPA): „keine Freigabe für echte Kundeneinsätze“, 13 Blocker.
DeepSeek (deepseek-chat): 12 Blocker, 5 „sollte“. Gemini: nicht verfügbar (Kontingent bis ca. 4.12.2026).
Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf3/`. Umsetzung in 23830a4 und 280e1a9.

| # | Befund | Wer | Entscheidung | Umsetzung |
|---|---|---|---|---|
| 3.1 | PDF-Knopf vor dem Abschluss bettet auch eine veraltete Unterschrift ein | Codex | übernommen | vor dem Abschluss heißt jedes PDF „ENTWURF – noch nicht abgeschlossen“; Unterschrift nur, wenn sie genau zu diesem Inhalt gehört; bei „nicht anwesend“ nie; Browser-Test mit echtem PDF |
| 3.2 | Fingerabdruck deckt nicht alles, was im PDF steht (Unterzeichner, Zeiten, Betrieb, Sprache, Fotoinhalt, Markierungen) | Codex, DeepSeek | übernommen | Fingerabdruck über Inhalt, Fotos samt Markierung, Ton, Zeiten, Namen, Betrieb, Sprache; Arbeitsende wird beim Unterschreiben festgehalten |
| 3.3 | Fehlendes Original-PDF wird neu erzeugt; Foto, das sich nicht einbetten lässt, fällt still weg | Codex, DeepSeek | übernommen | abgeschlossener Einsatz mit Archiv: nie neu erzeugen, Nachricht bleibt offen; Foto-Fehler stoppt den Abschluss mit Hinweis; kaputte Archivdaten führen nicht zum Absturz |
| 3.4 | Ausnahme beim Erzeugen lässt einen halben Abschluss stehen, der später gespeichert werden kann | Codex, DeepSeek | übernommen | Abschluss gesperrt von der Prüfung bis zum Speichern, Fehler rollt zurück, Sperre in `finally`; während des Abschlusses speichert sonst niemand (auch nicht der Wechsel in den Hintergrund) |
| 3.5 | `setMany`: kein Abbruch bei synchronem Fehler, RAM vor Erfolg, Nutzungszähler bleiben | Codex, DeepSeek | übernommen | Transaktion wird bei Fehler abgebrochen, RAM erst nach Erfolg, Zähler beim gescheiterten Eintrag zurück |
| 3.6 | Lesefehler beim Start ersetzt den Bestand durch Beispiele; Ausweichen auf localStorage versteckt Daten | Codex | übernommen | Lesefehler sperrt jedes Speichern mit Hinweis; Öffnen wird einmal wiederholt; Reste im Ausweichspeicher werden beim nächsten Start übernommen |
| 3.7 | Sicherung: Erweiterung, Gelerntes, Medientypen ungeprüft; Altbestand vor dem Probelauf verändert | Codex, DeepSeek | übernommen | Form von Artikeln, Räumen, Favoriten, Gelerntem, Nutzung, eindeutige Nachrichten-IDs; Bild nur als Bild, Ton nur als Ton; Einspielen, Erweiterung und Erkennung laufen vollständig im Probelauf |
| 3.8 | „Alles löschen“: Erfolg trotz Speicherfehler, Dateifehler verschluckt, auf iOS falscher Ordner, Reste in Einstellungen | Codex | übernommen | erst speichern, dann Dateien löschen; Fehler wird gemeldet; Kamera-Ordner nur auf Android; Einstellungen ganz zurück außer Sprache/Anzeige; Entwürfe leer |
| 3.9 | Zweite Freigabe löscht die Datei der ersten | Codex, DeepSeek | übernommen | Freigabe-Ordner räumt nur der nächste Start |
| 3.10 | Beenden durch das System kostet angefangene Eingaben; neuer Einsatz wechselt ohne Speicherbestätigung | Codex | übernommen | angefangener Eintrag bzw. Einsatz wird beim Wechsel in den Hintergrund gesichert und beim nächsten Start wieder geöffnet (Emulator-Test); neuer Einsatz erst nach bestätigtem Speichern |
| 3.11 | Alter Diktatversuch beendet den neuen; altes „stopped“; leeres Endergebnis löscht Text | Codex | übernommen | Aufräum-Timer an den Versuch gebunden und bei Fehler/Neustart aufgehoben; „stopped“/Fehler des vorigen Versuchs ignoriert; leeres Ergebnis ignoriert; Regressionstest |
| 3.12 | „Weiter“ während des Diktats prüft vor dem letzten Text | Codex | übernommen | „Weiter“ wartet auf das Ende des Diktats; Speichern prüft, dass Text und Prüfung zusammengehören |
| 3.13 | Sprachwechsel ersetzt angefangene Beispiel-Einsätze | Codex | übernommen | nur völlig unberührte Beispiele werden übersetzt; Browser-Test mit Abfahrt |
| 3.14 | Feldtest-Messung startet in der Store-App | Codex | übernommen | in Store-Apps wird gar nicht mehr gemessen |
| 3.15 | Ankunft/Arbeitsende versehentlich überschreibbar | Codex | übernommen | zweiter Tipp nötig, mit Anzeige der alten Zeit |
| 3.16 | Lange Absätze im PDF abgeschnitten | Codex | übernommen | Text und Schlüssel/Wert zeilenweise mit Seitenwechsel (Tabellenzelle länger als eine Seite: 1.1) |
| 3.17 | Zurück-Taste verwirft vorgelesenes Typenschild | DeepSeek | abgelehnt | Zurück ist hier bewusst „Abbrechen“ wie Tippen daneben; das Foto bleibt, Vorlesen ist ein Tipp |
| 3.18 | Kein Schema-Upgrade in IndexedDB | DeepSeek | abgelehnt | Schema ist ein Schlüssel/Wert-Speicher ohne Version der Inhalte; Änderungen am Inhalt werden beim Laden ergänzt (wie bei den Beispielfeldern); bei einem künftigen Schemawechsel Pflicht |
| 3.19 | Deutsche Berechtigungstexte nicht im Xcode-Ziel | DeepSeek | geprüft, abgelehnt | `InfoPlist.strings` (de, en) steht im Ziel unter „Resources“ (`project.pbxproj`) |
| 3.20 | Foto landet bei Zielwechsel während der Verarbeitung am falschen Ort | Codex | 1.1 | sehr kurzes Zeitfenster, kein Datenverlust beim Unterschreiben (Fingerabdruck) |
| 3.21 | Nr. 20–24 aus Lauf 1 | Codex | 1.1 | unverändert vertagt |
| 3.22 | Gerätetest bis zum Empfänger | Codex | übernommen | Android-Emulator und iOS-Simulator, Ergebnis in STAND.md |

Ergebnis: alle Blocker behoben oder begründet abgelehnt. Tests 70/70; Browser-Tests (Update, Fehlerfälle, PDF-Entwurf, Sprachwechsel) ohne Fehler.

## Lauf 4 – Build 3 nach Johannes' iPhone-Test, Stand 9e7d7d8 (01.12.2026)
Anlass: Rückmeldung zu Build 2 auf iPhone 13 Pro Max (Überdeckung, Diktat mit Pausen, zu viele Vorlagen). Prüfgegenstand: Diff c9de90c..9e7d7d8 plus iOS-Quelltext des Sprach-Plugins.
Codex (read-only, 72/72 Tests, Diktatfälle mit der echten Funktion nachgespielt): 3 Blocker, 4 „sollte“, 1 „kann“. DeepSeek (deepseek-chat): Einwände zu (a) und (b), (c) weitgehend erfüllt. Gemini: nicht verfügbar (Kontingent bis ca. 4.12.2026).
Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf4/`.

| # | Befund | Wer | Entscheidung | Umsetzung |
|---|---|---|---|---|
| 4.1 | Startfilter entfernt bearbeitete Alt-Beispiele (z. B. nur „Losgefahren“) und damit evtl. einen wiederherstellbaren Entwurf | Codex | übernommen | entfernt wird nur, was genau dem alten Beispiel (Build 1/2, DE und EN) entspricht und auf das weder Entwurf noch Postausgang zeigt; Browser-Test mit „nur Abfahrt“ |
| 4.2 | „Beispiele löschen“ löscht auch darin begonnene echte Arbeit samt Nachrichten | Codex | übernommen | Rückfrage nennt die Zahl benutzter Beispiele; Wahl „Bearbeitete behalten“ (werden eigene Einsätze) oder „Alle löschen“; Entwurf eines gelöschten Beispiels wird mit geräumt |
| 4.3 | iPhone-Heuristik verdoppelt Korrekturen bzw. verliert kurze Abschnitte | Codex, DeepSeek | übernommen | Entscheidung über Wortüberdeckung in beide Richtungen und gleichen Anfang statt Anfangswort/Länge; Fälle aus dem Bericht als Test (Korrektur, Wachsen um mehrere Wörter, Zahl umgeschrieben, neuer längerer Abschnitt). Grenze bleibt: ohne Zeitangaben des Plugins kann ein neuer Abschnitt, der mit denselben Wörtern beginnt, als Korrektur gelten – Gerätetest durch Johannes |
| 4.4 | Untere Leiste überlagert beim Scrollen weiter Inhalt | Codex | teilweise | Leiste ist jetzt deckend mit Trennlinie, Inhalt lässt sich vollständig darüber schieben; eigener Scrollbereich nur für `main` wäre ein Umbau → nach Rückmeldung von Johannes |
| 4.5 | Wechsel in den Hintergrund während des Diktats: zuletzt gesprochener Teil fehlt im gesicherten Entwurf | Codex | übernommen | der gerade gehörte Text wird beim Sichern an den Entwurf angehängt |
| 4.6 | `setPTTState` nicht abgewartet | Codex | übernommen | Start erst nach gesetztem Halten-Zustand, Versuch wird danach erneut geprüft |
| 4.7 | „Alles löschen“ lässt gespeicherten Entwurf stehen, Bestätigung nennt Postausgang/Entwürfe nicht | Codex | übernommen | gespeicherter Entwurf wird geleert; Text nennt Postausgang und Entwürfe |
| 4.8 | Kennzeichen „Beispiel“ fehlt in Schnellkachel, Erfassen-Taste und Einsatzkopf | Codex, DeepSeek | übernommen | überall ergänzt |
| 4.9 | Safe-Area doppelt verrechnet (Padding an `#app` plus `top` der klebenden Kopfzeile) | DeepSeek | abgelehnt | `top` eines sticky-Elements bezieht sich auf den Sichtbereich, das Padding verschiebt nur die Ausgangslage; mit beiden steht die Kopfzeile am Start und beim Scrollen gleich unter der Statusleiste. Nachgestellt mit 47 px Einzug (Bildschirmfotos vorher/nachher); Codex bestätigt |
| 4.10 | Zwei Tipps zum Löschen sind zu viel Reibung | DeepSeek | abgelehnt | eine Rückfrage bleibt, weil darin begonnene Arbeit stecken kann (4.2) |

### Lauf 4b – Nachprüfung der Korrekturen, Stand fbc4dfd (01.12.2026)
Codex: „keine Freigabe“, Rest-Befunde zu 4.1–4.7. Gemini (wieder verfügbar): keine Blocker, ein „sollte“ zu 4.2. DeepSeek: Blocker zu 4.1/4.2 (Fehlerpfad beim Entwurf), Hinweis zu 4.10.
Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf4b/`.

| # | Befund | Wer | Entscheidung | Umsetzung |
|---|---|---|---|---|
| 4b.1 | Lesefehler beim Entwurf: Filter räumt trotzdem, Wiederherstellung leert den Entwurf | Codex | übernommen | Entwurf wird beim Start einmal gelesen und für Filter und Wiederherstellung genutzt; bei Lesefehler kein Bereinigen und kein Wiederherstellen; nicht zuzuordnender Entwurf bleibt liegen (verfällt nach 3 Tagen) |
| 4b.2 | „benutzt“ übersieht Typenschild, Mannschaft, Unterzeichner; bloß geöffnete Checkliste zählt als benutzt | Codex, Gemini | übernommen | benutzt = weicht in irgendeinem Feld vom Beispiel (beider Sprachen) ab, ohne Termin und ohne leere Checkliste, oder Entwurf/Postausgang zeigt darauf; Browser-Test „Checkliste nur ansehen“ |
| 4b.3 | Entwurf eines gelöschten Beispiels bzw. bei „Alles löschen“ wird getrennt und ungeprüft geleert | Codex, DeepSeek | übernommen | in derselben Transaktion wie der Rest (`save(false, { work: null })`), Test prüft das |
| 4b.4 | Pause: synchron eintreffendes Endergebnis wird doppelt gesichert | Codex | übernommen | gehörter Text wird nur angehängt, wenn das Endergebnis noch nicht im Entwurf steht |
| 4b.5 | Abgelehntes `setPTTState` startet trotzdem | Codex | übernommen | Ablehnung = Startfehler mit Meldung; Test |
| 4b.6 | Diktat: „Kessel und Pumpe geprüft“ → „Kessel“ verdoppelt, „Ventil zu“ → „Ventil ab“ verliert | Codex | begründet abgelehnt (Restgrenze) | Ohne Zeit- oder Abschnittsangaben des Plugins sind diese Folgen von einem neuen Abschnitt nicht zu unterscheiden; die Regel ist auf den gemeldeten Fehler (ganze Sätze gehen verloren) ausgelegt. Jeder Text erscheint vor dem Speichern im Prüfschritt. Nächster Schritt, falls Johannes am Gerät solche Fälle sieht: Plugin um Segment-Zeitstempel erweitern |
| 4b.7 | Untere Leiste überdeckt beim Scrollen weiterhin Inhalt | Codex | abgelehnt | übliches Verhalten einer festen Leiste (wie die Tab-Leiste von iOS); jedes Element lässt sich vollständig darüber schieben. Gemeldet war die obere Überdeckung, die behoben ist |
| 4b.8 | 4.10: Rückfrage hat jetzt bis zu drei Knöpfe | DeepSeek | zur Kenntnis | Drei Knöpfe nur, wenn in Beispielen schon etwas erfasst ist; sonst Abbrechen / Ja, Beispiele löschen |

### Lauf 4c – zweite Nachprüfung, Stand 96866d1 (01.12.2026)
Codex: 4b.4 und 4b.5 behoben, 4b.6–4b.8 begründet; Rest zu 4b.1–4b.3. DeepSeek: ein Blocker zu 4b.2 (Vergleichsquelle). Gemini: nicht verfügbar (leere Antwort). Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf4c/`.

| # | Befund | Wer | Umsetzung |
|---|---|---|---|
| 4c.1 | Lesefehler/liegengelassener Entwurf wird bei der nächsten Pause mit „kein Entwurf“ überschrieben | Codex | bei Lesefehler schreibt auch die Pause nichts; ein beim Start nicht zuzuordnender Entwurf bleibt bis zum Verfall |
| 4c.2 | Entwurf wird über die gerade angezeigte Einsatz-ID zugeordnet | Codex | Entwurf trägt die ID seines Einsatzes (beim Anlegen und Wiederherstellen); Schutz und Sicherung nutzen diese |
| 4c.3 | Seit dem Start gesicherter Entwurf fehlt in der Lösch-Transaktion | Codex | jede bestätigte Sicherung führt den gemerkten Entwurf mit |
| 4c.4 | Vergleich nur gegen aktuelle Beispiele | DeepSeek | Vergleich gegen aktuelle (DE und EN) und frühere Beispiele |
| 4c.5 | Gerätetest mit synchronisierten Web-Dateien | Codex | Gerätetest auf dem Android-Emulator nach `cap sync` mit genau diesem Stand |

### Lauf 4d – dritte Nachprüfung, Stand 5e518b2 (01.12.2026)
Codex: 4c.3, 4c.4, Startfilter, Diktatstart und Pause bestätigt; Rest-Befunde zum Entwurf (teils schon in Build 2 vorhanden). DeepSeek und Gemini: keine Antwort (leer). Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf4d/`.

| # | Befund | Entscheidung | Umsetzung |
|---|---|---|---|
| 4d.1 | „Bearbeitete behalten“: Löschen von B leert den Entwurf von A | übernommen | Einsatz-ID und Entwurf werden getrennt, je nach eigener ID, geleert |
| 4d.2 | Neuer Entwurf überschreibt einen liegengelassenen | abgelehnt | liegengelassen wird nur ein Entwurf, dessen Einsatz fehlt oder abgeschlossen ist; er ist nicht wiederherstellbar, Überschreiben verliert nichts Nutzbares |
| 4d.3 | Sicherung verwirft Korrekturen aus „Prüfen“ | übernommen | Prüfstand wird mitgesichert; hat sich der Text geändert, verlangt Speichern ohnehin eine neue Prüfung |
| 4d.4 | Gesicherte Kopie zu früh/zu spät gelöscht | übernommen | Kopie bleibt bis zum Speichern; Eintrag bzw. neuer Einsatz und das Löschen der Kopie in derselben Transaktion |
| 4d.5 | iOS-Diktat am Gerät prüfen; Web-Dateien vor dem Build synchronisieren | übernommen | Build-Skript synchronisiert (`cap sync`) vor jedem Build; Diktat-Prüffälle gehen an Johannes |

## Lauf 5 – Build 4 (Johannes' Rückmeldungen 01.12.), Stand d0b297b (01.12.2026)
Codex: drei Blocker, vier „Sollte“, zwei „Kann“; 75/75 Tests. **Gemini: nicht verfügbar** (Kontingent des Abos erschöpft, „Resets in 164h“). **DeepSeek: nicht verfügbar** („Insufficient Balance“, Guthaben leer – Aufladen kostet Geld, nur mit Johannes' Ja). Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5/`.

| # | Befund | Entscheidung | Umsetzung |
|---|---|---|---|
| 5.1 | Doppeltipp: zweiter Tipp trifft „Fertig“ (bzw. „Foto“) an derselben Stelle, Diktat endet sofort, leere Prüfung und leerer Eintrag möglich | übernommen | „Fertig“ und „Foto“ ignorieren Tipps in den ersten 1,5 s eines Diktats; nach dem Stopp nur dann Prüfung, wenn Text, Foto oder Ton da ist; Speichern weist einen Eintrag ganz ohne Inhalt ab. Browser-Test flow10 |
| 5.2 | iOS 26: „Fertig“ während Apple das Sprachmodell lädt – Mikrofon geht danach trotzdem an | übernommen | Plugin-Patch (`scripts/patch-plugins.js`, läuft bei jedem `npm install`): die Sitzung merkt sich den Stopp und öffnet das Mikrofon danach nicht mehr. Gerätetest bei Johannes |
| 5.3 | iOS 26: verworfene Hypothese („Gasdruck fünfzehn Millibar“ → „Vordruck“) bleibt im Bericht | übernommen | Neue Erkennung: laufender Abschnitt wird bei jeder Hypothese ersetzt, nur von Apple abgeschlossene Abschnitte werden übernommen; die Raten-Regel gilt nur noch für die bisherige Erkennung. Test mit genau diesem Fall |
| 5.4 | Halten nicht an den Finger gebunden, `pointercancel` fehlt | übernommen | Finger-ID wird gemerkt, nur dessen Loslassen/Abbruch zählt; Abbruch behandelt wie Loslassen |
| 5.5 | Apples Schlussresultat kann nach 3 s noch fehlen | zurückgestellt | Die 3-s-Grenze ist nur die Notbremse, falls kein „stopped“ kommt; Normalfall wartet auf das Plugin. Am Gerät prüfen; bei fehlenden Schlusswörtern Grenze erhöhen |
| 5.6 | Leerlauf-Zähler misst auf iOS < 26 die bisherige Erkennung | übernommen | „neu“ gilt nur ab iOS 26 (Systemversion), auf älteren Geräten zählt nichts |
| 5.7 | Foto während des Diktats beendet es unerwartet | übernommen | Foto beendet das Diktat erst sauber (Text bleibt), öffnet dann die Kamera |
| 5.8 | Kamera-Knopf auf „Heute“ ohne Kundennamen für VoiceOver/TalkBack | übernommen | Bezeichnung „Foto aufnehmen · Kunde“ |
| 5.9 | Update von Build 3, Fachwörter | zur Kenntnis | kein Löschpfad; Wirkung der Fachwörter am Gerät prüfen |

### Lauf 5b – Nachprüfung, Stand ba0f2a4 (01.12.2026)
Codex: 5.1 und Mikrofonstart aus 5.2 bestätigt, „FREIGABE: nein“ wegen zwei neuer Blocker. Gemini: über Vertex AI EU (siehe unten). DeepSeek: nicht verfügbar (Guthaben leer). Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5b/`.

| # | Befund | Entscheidung | Umsetzung |
|---|---|---|---|
| 5b.1 | Blocker: Liefert Apple nach „Fertig“ zwei Schlussabschnitte, überschreibt der zweite den ersten | übernommen | Plugin-Patch: jeder von Apple abgeschlossene Abschnitt kommt als „Abschnitt fertig“ (auch beim Stoppen); Test „Pumpe geprüft“ + „Ventil dicht“ |
| 5b.2 | Blocker: verspätete Rückkehr eines gestoppten Starts stört die nächste Sitzung | übernommen | Plugin-Patch: nach dem Start (Erfolg und Fehler) wird geprüft, ob die Sitzung noch die aktive ist |
| 5b.3 | Sprachreservierung bei frühem Stopp nicht freigegeben | übernommen | früher Rücksprung gibt die Sprache frei |
| 5b.4 | Zweiter Finger, `skipup` nicht an den Finger gebunden, `pointercancel` < 650 ms läuft weiter | übernommen | fremde Finger beim Halten ignoriert, Sperre je Finger-ID, Abbruch des haltenden Fingers beendet immer |
| 5b.5 | Foto per 350-ms-Timer | übernommen (anders) | Kamera öffnet sofort im selben Tipp (das Handy erlaubt sie nur direkt aus dem Tipp), das Diktat wird im selben Moment ausdrücklich beendet; der Schlusstext läuft wie bei „Fertig“ in den Entwurf |
| 5b.6 | Systemversion aus dem User-Agent unzuverlässig (WebKit meldet ab iOS 26 weiter 18) | übernommen | Plugin meldet selbst, ob die neue Erkennung gemeint ist („modern“); Test mit 18er-Kennung |
| 5b.7 | 1,5-s-Sperre ohne sichtbare Rückmeldung | zur Kenntnis | Laufzeitanzeige und „Mikrofon startet…“ sind sichtbar; nach Johannes' Gerätetest entscheiden |
| — | Absicherung | neu | Test `tests/plugin-patch.test.js` prüft, dass alle Plugin-Patches nach `npm install` wirklich angewendet sind |

### Lauf 5c – zweite Nachprüfung, Stand 9a217fe (01.12.2026)
Codex: „FREIGABE: nein“, drei Blocker. Gemini (3.5 Flash über Vertex AI, EU): Befunde 5.1–5b.6 bestätigt, ein Blocker (Foto). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5c/`.

| # | Befund | Wer | Entscheidung | Umsetzung |
|---|---|---|---|---|
| 5c.1 | Stopp während Apples Sprachprüfung (`supports`): alte Sitzung wird trotzdem eingetragen, weitere Starts „bereits aktiv“ | Codex | übernommen | Plugin-Patch: nach der Prüfung erneut prüfen, ob der Versuch noch aktiv ist |
| 5c.2 | Spätes „stopped“ eines vor „started“ beendeten Versuchs beendet das neue Diktat | Codex | übernommen | Kennung schon bei „startingListening“ merken; beendete Versuche kommen in eine Sperrliste, ihre Meldungen zählen nicht. Regressionstest mit genau dieser Folge (schlug vorher fehl) |
| 5c.3 | App-Kopien in `ios/…/public` und `android/…/public` sind älter als `docs/` | Codex | zur Kenntnis | Die Kopien entstehen erst beim Bauen; das Build-Skript führt vor jedem Build `npm ci` und `cap sync` aus. Lauf 5d prüft deshalb eine frische Kopie mit frisch installiertem Plugin |
| 5c.4 | Foto während des Diktats: Kamera kann öffnen, bevor der Schlusstext ankommt | Gemini | übernommen | Foto beendet während eines Diktats nur das Diktat („Diktat beendet. Für das Foto nochmal tippen.“); der nächste Tipp öffnet die Kamera |
| 5c.5 | Zweiter Finger auf „Fertig“/„Foto“ beim Halten | Codex | übernommen | beim Halten der Sprechtaste ignorieren „Fertig“ und „Foto“ jeden Tipp |
| 5c.6 | Sprachreservierung im alten Patchstand am Mac | Codex | zur Kenntnis | betrifft die alte, nicht neu installierte Kopie am Mac; frische Installation gibt frei (Test prüft den Patch) |
| 5c.7 | 3-s-Grenze, Textereignisse ohne Sitzungs-ID | Codex | zurückgestellt | wie 5.5: Gerätetest bei Johannes; danach ggf. Plugin um Sitzungs-ID in Textereignissen erweitern |

### Lauf 5d – dritte Nachprüfung an frischer Kopie (npm ci), Stand 472fe5f (01.12.2026)
Codex: 80/80 Tests, 5c.1/5c.4/5c.5 bestätigt, „FREIGABE: nein“ (drei Blocker, davon zwei schon vor Build 4 vorhanden). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5d/`.

| # | Befund | Entscheidung | Umsetzung |
|---|---|---|---|
| 5d.1 | Startmeldung von A kommt erst nach dem Start von B, dann „stopped(A)“ → B endet | übernommen | Sitzungs-IDs werden den Startaufrufen in Reihenfolge zugeordnet (das Plugin vergibt sie auf iOS und Android fortlaufend nur in start(); vor dem Vergeben abgelehnte Aufrufe bekommen keine, auf iOS kann eine schon vergebene ID danach noch abgelehnt werden – Test in Lauf 5e); Meldungen fremder Versuche zählen nicht. Zwei Regressionstests (einer schlug ohne die Änderung fehl) |
| 5d.2 | Feld-„Übernehmen“ während des Diktats: Schlusswert landet im nächsten geöffneten Feld | übernommen | Diktat ist an das Feld gebunden, für das es gestartet wurde; „Übernehmen“ beendet erst das Diktat und übernimmt nach dem Schlusswert |
| 5d.3 | Typenschild-„Übernehmen“ verwirft den Schlusstext | übernommen | wie 5d.2 für das Schild |
| 5d.4 | „Aus der Galerie“ ohne denselben Schutz wie „Foto“ | übernommen | gemeinsame Prüfung für Foto und Galerie |
| 5d.5 | Patch-Test prüft die Sprachfreigabe nicht | übernommen | Test prüft beide frühen Rücksprünge auf `releaseLocales()` |

### Lauf 5e – vierte Nachprüfung an frischer Kopie, Stand e07f252 (01.12.2026)
Codex: alle fünf Lauf-5d-Abläufe behoben, 82/82 Tests, „FREIGABE: nein“ wegen vier weiterer Fälle (alle schon in Build 3 vorhanden). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5e/`.

| # | Befund | Entscheidung | Umsetzung |
|---|---|---|---|
| 5e.1 | Feldkorrektur per Sprache: „15 mbar“ in einem bar-Feld wird 15 bar | übernommen | gesagte Einheit wird mit dem Wert übernommen |
| 5e.2 | „Fertig“ beim Material verwirft die diktierte Menge | übernommen | Schließen während eines Feld-/Material-Diktats wartet auf den Schlusswert, wendet ihn an und schließt dann |
| 5e.3 | Erneutes Übernehmen löscht den Freitext des Typenschilds | übernommen | Freitext wird beim Öffnen mitgeladen |
| 5e.4 | Schlusstext kann nach Wechsel in einem anderen Entwurf landen | übernommen | Diktat schreibt in den Entwurf, für den es gestartet wurde |
| 5e.5 | „Entfernen“ und manuelle Auswahl schließen den Dialog, Diktat läuft unsichtbar weiter | übernommen | beide beenden das Diktat |
| 5e.6 | Begründung 5d.1 zu weit gefasst | übernommen | Text korrigiert, Test „ID vergeben, danach Ablehnung“ |

### Lauf 5f – fünfte Nachprüfung, Stand 5dc56d4 (01.12.2026)
Codex: 83/83 Tests, „FREIGABE: nein“ (zwei Blocker NEU aus 5e, einer ALT). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5f/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5f.1 | NEU (5e.1) | „Druckabfall 15“ ohne Einheit stellt ein mbar-Feld auf bar | nur eine ausdrücklich gesagte Einheit wird übernommen (Wörter aus dem Pack, z. B. „Millibar“); ohne Einheit bleibt die gewählte. Test `tests/feld-einheit.test.js` für beide Druckfelder |
| 5f.2 | NEU (5e.3) | Ergänzung am Typenschild überschreibt von Hand korrigiertes Baujahr | gespeicherter Text wird nicht neu gelesen, nur das neu Diktierte |
| 5f.3 | ALT | „Einsatz speichern“ während des Anliegen-Diktats speichert leeres Anliegen | Speichern wartet auf den Schlusstext; Anliegen-Diktat an den Einsatzentwurf gebunden |
| 5f.4 | ALT | „15 mbar“ im bar-Feld Druckabfall ergibt 15 bar | durch 5f.1 behoben (Einheit aus dem gesagten Text, unabhängig von der Feldzuordnung des Parsers) |
| 5f.5 | ALT | „Material entfernen“ stoppt das Diktat nicht | stoppt jetzt |
| 5f.6 | NEU | Kommentar zu 5d.1 | angepasst |

### Lauf 5g – sechste Nachprüfung an frischer Kopie, Stand 7a733b2 (01.12.2026)
Codex: 84/84 Tests, alle 5f-Abläufe bestätigt behoben, „FREIGABE: nein“ (zwei Blocker NEU). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar (Guthaben leer). Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5g/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5g.1 | NEU (5f.1) | „Prüfdruck 2 bar, Druckabfall 15 Millibar“ ergibt im Feld Prüfdruck 2 mbar | Einheit wird nur aus dem Text des zugehörigen Feldtreffers gelesen, nicht aus dem ganzen Diktat. Test mit genau diesem Satz |
| 5g.2 | NEU (5f.2) | Freitext vor dem alten Baujahr geändert → gespeichertes Baujahr wird überschrieben | bereits gespeicherte Schildfelder werden beim erneuten Lesen nicht überschrieben; neu gelesen werden nur fehlende Angaben |
| 5g.3 | ALT | „fünfzehn Millibar“ bleibt als Text im Wertefeld | ohne Feldname wird der eine Treffer mit passender Einheit aus dem Parser übernommen (Zahlwörter inklusive); Test prüft Wert und Einheit |
| 5g.4 | NEU | Kommentar im catch zu 5d.1 ungenau | „abgelehnt: noch ausstehende Zuordnung entfernen“ |

### Lauf 5h – siebte Nachprüfung an frischer Kopie, Stand 4340438 (01.12.2026)
Codex: 85/85 Tests, alle 5g-Befunde bestätigt behoben, „FREIGABE: nein“ (ein Blocker NEU). Gemini 3.5 Flash (EU): „FREIGABE: ja“, keine Befunde. DeepSeek: nicht verfügbar (Guthaben leer). Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5h/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5h.1 | NEU (5g.3) | „Prüfdruck 2, Druckabfall 0,1 bar“ im Feld Prüfdruck ergibt 0,1 bar | wird der eigene Feldname gesagt, gilt die Zahl direkt danach (gewählte Einheit bleibt, außer sie wird beim Wert gesagt); die Ersatzzuordnung greift nur noch ohne Feldnamen. Drei Tests mit genau diesem Satz |
| 5h.2 | ALT | Bewusst geleertes Baujahr bleibt im Berichtskopf | Übernehmen schreibt auch den leeren Wert in die Gerätedaten |

### Lauf 5i – achte Nachprüfung an frischer Kopie, Stand 87d4e32 (01.12.2026)
Codex: 85/85 Tests, beide 5h-Fälle bestätigt behoben, „FREIGABE: nein“ (zwei Blocker NEU). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5i/`. Hinweis: Johannes' eigener `npm test` am Mac (14:46) zeigte 84/85 mit ENOENT im Plugin, weil gleichzeitig der Build `npm ci` im selben Ordner ausführte; der Build-Arbeitsbaum (87d4e32, Plugin 8.6.0, Patch-Marken gesetzt) bestand 85/85.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5i.1 | NEU (5h.1) | „Prüfdruck liegt heute bei 2, Druckabfall 0,1 bar“ ergibt 0,1 bar (12-Zeichen-Grenze) | erste Zahl nach dem Feldnamen ohne Längengrenze, solange kein anderer Feldname davor steht; sonst bleibt der alte Wert und das Feld wird zur Prüfung offen markiert. Zwei Tests |
| 5i.2 | NEU (5h.2) | Gelöschtes Baujahr kehrt nach Bearbeitung des Schildtexts zurück | bewusst geleerte Schildfelder werden gespeichert (`cleared`) und beim erneuten Lesen des alten Texts geschützt |
| 5i.3 | ALT | Geleerter Hersteller/Typ bleibt im Berichtskopf | Gerätename wird auch leer übernommen |

### Lauf 5j – neunte Nachprüfung an frischer Kopie, Stand 4c695eb (01.12.2026)
Codex: 85/85 Tests, die 5i-Abläufe bestätigt behoben, „FREIGABE: nein“ (drei Blocker NEU). Gemini 3.5 Flash (EU): Anfrage ohne Antwort (Fehlermeldung statt Ergebnis), wird in Lauf 5k wiederholt. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5j/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5j.1 | NEU (5i.2) | Altdaten aus Build 3 ohne Löschvermerk: geleertes Baujahr kehrt nach Bearbeitung zurück | ohne Löschvermerk gilt der gespeicherte Feldstand für alle Schildfelder; Bearbeiten des alten Texts überschreibt nichts, nur angehängter Text wird gelesen |
| 5j.2 | NEU (5i.1) | Text-/Auswahlfelder („Rohrwerkstoff PVC“) behalten den Altwert | Zahlensuche nach dem Feldnamen nur noch für Messfelder mit Einheit; Textfelder übernehmen wie bisher. Zwei Tests |
| 5j.3 | NEU (5i.1) | „Übernehmen“ während des Diktats bestätigt einen ungeklärten Altwert | bei unklarem Schlusswert bleibt der Dialog offen, Hinweis „Wert nicht eindeutig. Bitte prüfen.“; Bestätigen erst mit erneutem Tipp |

### Lauf 5k – zehnte Nachprüfung an frischer Kopie, Stand fa517a8 (01.12.2026)
Codex: 85/85 Tests, die drei 5j-Fälle bestätigt behoben, „FREIGABE: nein“ (zwei Blocker NEU, zwei ALT als SOLLTE). Gemini 3.5 Flash (EU, Wiederholung nach 429 in 5j): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5k/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5k.1 | NEU | „Prüfdruck nach zehn Minuten beträgt 2“ ergibt 10 bar | Zahlen mit fremder Einheit (Minuten, Grad, Prozent …) zählen nicht; nur wenn nach dem Feldnamen genau eine Zahl bleibt, gilt sie, sonst bleibt das Feld offen. Tests für beide Fälle |
| 5k.2 | NEU | getippte Korrektur geht beim Übernehmen während des Diktats verloren | beim Tipp wird der sichtbare Wert gesichert; nur ein eindeutiger Schlusswert ersetzt ihn |
| 5k.3 | ALT | Diktat ohne erkannten Text bestätigt den Wert | Dialog bleibt offen, Hinweis „Nichts gehört. Bitte prüfen.“ |
| 5k.4 | ALT | „Rohrwerkstoff PE 100“ ergibt „100“ | Text- und Auswahlfelder ohne Katalogtreffer übernehmen den gesagten Wert vollständig (ohne Feldnamen). Test |

### Lauf 5l – elfte Nachprüfung an frischer Kopie, Stand 72d9d52 (01.12.2026)
Codex: 85/85 Tests, die vier 5k-Fälle bestätigt behoben, „FREIGABE: nein“ (drei Blocker NEU, zwei SOLLTE). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5l/`.

Die Feldkorrektur per Sprache ist jetzt nach einer einzigen Regel aufgebaut statt durch Einzelfälle: Zahlenfelder (Messgrößen des Packs und die Kernfelder Zeit/Personen) werten nur den Abschnitt nach dem eigenen Feldnamen aus; eine Zahl mit eigener Einheit gilt, sonst eine Zahl ohne Einheit; Zahlen mit fremder Einheit zählen nicht; mehrere gleichwertige oder keine Zahl = unklar, Feld bleibt offen. Textfelder übernehmen den gesagten Wert ohne Feldnamen.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5l.1 | NEU (5k.1) | „Vorlauf … 55 Grad an Heizkreis 2“ ergibt 2 °C, ebenso Abgasverlust 7 % → 2 | Zahl mit eigener Einheit hat Vorrang (Einheitswörter je Einheit, Deutsch und Englisch). Tests |
| 5l.2 | NEU (5k.4) | Kernfelder Zeit/Personen speichern den ganzen Satz | Zeit und Personen sind Zahlenfelder. Tests |
| 5l.3 | NEU | „×“ während des Diktats mit unklarem Schlusswert verliert die getippte Korrektur | auch Schließen sichert den sichtbaren Wert vor dem Diktatstopp |
| 5l.4 | ALT | „Prüfdruck 3 bar oder 4 bar“ bestätigt 3 bar | zwei Werte mit eigener Einheit = unklar. Test |
| 5l.5 | NEU | „Für Leitung zehn Rohrwerkstoff PE 100“ ergibt „f PE 100“ | Feldname wird im Originaltext gesucht. Test |

### Lauf 5m – zwölfte Nachprüfung an frischer Kopie, Stand 8b8580b (01.12.2026)
Codex: 85/85 Tests, die fünf 5l-Fälle bestätigt behoben, „FREIGABE: nein“ (drei Blocker, drei SOLLTE). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5m/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5m.1 | NEU | „55, Rücklauf 42 Grad“ im Feld Vorlauf ergibt 42; „2, der Druckabfall liegt bei 15 Millibar“ im Prüfdruck ergibt 15 mbar | Abschnitt endet immer am nächsten anderen Feldnamen (Wortgrenzen), auch ohne eigenen Feldnamen; dazu zählen die Kernfelder Zeit/Personen |
| 5m.2 | NEU | „Prüfdruck nach zehn Sekunden noch nicht abgelesen“ ergibt 10 bar | Zeitwörter (Sekunden, Minuten, Stunden, Tage, Jahre …) gelten immer als fremde Einheit → unklar |
| 5m.3 | ALT | getippte Korrektur geht beim Loslassen der Sprechtaste mit unklarem Schlusswert verloren | bei unklarem Schlusswert bleibt immer der sichtbare Eingabewert, unabhängig vom Weg (Loslassen, Übernehmen, ×) |
| 5m.4 | ALT | Parsertreffer überstimmt die Feldregel („Vorlauf an Heizkreis 2 beträgt 55 Grad“ → 2) | die Feldregel entscheidet; der Parsertreffer gilt nur, wenn der Abschnitt keine Zahl enthält |
| 5m.5 | NEU | „Zeit heute 2, Personen 3“ bleibt unklar | durch 5m.1 behoben |
| 5m.6 | ALT | „Prüfmedium Wasser mit Glykol“ ergibt nur „Wasser“ | Katalogwert nur, wenn er den ganzen gesagten Wert abdeckt; sonst bleibt der volle Text |

Alle Fälle aus 5m als Tests in `tests/feld-einheit.test.js`.

### Lauf 5n – dreizehnte Nachprüfung an frischer Kopie, Stand bfdfe58 (01.12.2026)
Codex: 85/85 Tests, die sechs 5m-Fälle bestätigt behoben, „FREIGABE: nein“ (vier Blocker NEU, fünf SOLLTE). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5n/`.

Ursache der vier Blocker: die Feldregel aus 5l/5m ignorierte, was der Parser schon richtig erkennt (Vorzeichen, Zeitausdrücke, Synonyme, Personen, Codes). Jetzt arbeiten beide zusammen: Angaben anderer Felder, die der Parser mit Feldwort erkennt („Druckverlust liegt bei 15 Millibar“), werden ausgeblendet; der Parsertreffer für das eigene Feld gilt, wenn er im eigenen Abschnitt liegt und der Feldregel nicht widerspricht.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5n.1 | NEU | „Vorlauf minus fünf Grad“ ergibt +5 | Vorzeichen „minus“/„-“ wird ausgewertet; Parsertreffer gilt bei gleichem Betrag |
| 5n.2 | NEU | „1 Stunde 30 Minuten“ ergibt 1 Std. bzw. 30 min | Zeitfelder übernehmen den Parsertreffer (1,5 Std. / 90 min) |
| 5n.3 | NEU | Synonyme anderer Felder („Druckverlust“, „Rücklauftemperatur“) begrenzen nicht | Parsertreffer anderer Felder mit Feldwort werden ausgeblendet |
| 5n.4 | NEU | „Wir waren 3 Personen, davon 2 Monteure“ ergibt 2 | Personen übernehmen den Parsertreffer („3 Personen“) |
| 5n.5 | NEU | Textfeld läuft ins nächste Feld („Wasser, Prüfdruck sechs bar“) | Textfelder enden am nächsten Feldnamen |
| 5n.6 | NEU | Störcode „F.28“ speichert ganzen Satz | erkannter Wert ohne Katalog (Code) wird übernommen |
| 5n.7 | ALT | „DN 50“ und „nach 2 Wochen“ werden Prüfdruck | Nennweiten und Wochen/Monate zählen nicht → unklar |
| 5n.8 | ALT | „Prüfdruck noch offen, Anlagendruck 1,5 bar“ ergibt 1,5 bar | Parsertreffer nur aus dem eigenen Abschnitt → unklar |
| 5n.9 | ALT | gesprochenes „nicht dicht“ setzt den Status nicht | gesprochener Katalogwert setzt den Status wie der Auswahltipp |

Alle Fälle als Tests in `tests/feld-einheit.test.js` (85/85).

### Lauf 5o – vierzehnte Nachprüfung an frischer Kopie, Stand 8b956db (01.12.2026)
Codex: 85/85 Tests, die neun 5n-Fälle bestätigt behoben, „FREIGABE: nein“ (drei Blocker NEU, drei SOLLTE). Gemini 3.5 Flash (EU): ein Blocker „`fieldDef` nicht definiert“ – **begründet abgelehnt**: `fieldDef` ist in `docs/app.js:36` im selben Gültigkeitsbereich definiert und wird schon von „fpreset“ genutzt; die Browser-Abläufe mit Feldkorrektur laufen ohne Skriptfehler. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5o/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5o.1 | NEU | „55, Rücklauf am Verteiler im Keller 42 Grad“ im Vorlauf ergibt 42 | ohne eigenen Feldnamen endet der Abschnitt am ersten anderen Feldnamen |
| 5o.2 | NEU | „Kein Druckabfall bei sechs bar Prüfdruck“ ergibt 6 bar | Angabe ohne Ziffer („kein …“) ist ausdrücklich und gilt |
| 5o.3 | NEU | „Nicht dicht am Rücklauf“ wird abgeschnitten | Textfelder enden nur an einer weiteren Angabe mit Zahl; Status aus erkanntem „nicht dicht“ |
| 5o.4 | NEU | „Prüfdauer anderthalb Stunden“ bleibt unklar | überlappender fremder Treffer (Arbeitszeit, gleiche Wörter) verdeckt den eigenen nicht mehr |
| 5o.5 | ALT | „Vorlauf an DN 50 …“ / „nach zwei Wochen …“ werden Temperatur | Parsertreffer mit Zahl gilt nur, wenn die Feldregel dieselbe Zahl findet |
| 5o.6 | ALT | „eine Stunde dreißig Minuten“ ergibt 60 min | Zahlwörter 13–19 und Zehner bis 100 im Pack ergänzt |

Alle Fälle als Tests (85/85), Browser-Abläufe ohne Fehler.

### Lauf 5p – fünfzehnte Nachprüfung an frischer Kopie, Stand c99259e (01.12.2026)
Codex: 85/85 Tests, die sechs 5o-Fälle bestätigt behoben, „FREIGABE: nein“ (zwei Blocker NEU, vier SOLLTE). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5p/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5p.1 | NEU | „55, Rücklauf 42 Grad, nach zehn Minuten 40 Grad“ im Vorlauf ergibt 40 | Abschnittsgrenzen werden im vollständigen Text bestimmt (andere Feldnamen und erkannte Feldangaben), erst dann werden Zahlen bewertet |
| 5p.2 | NEU | „Jetzt dicht, vorher undicht …“ setzt Status auf offen | Status aus gesprochenem Katalogwert nur, wenn keine gegenteilige Auswahl im selben Satz vorkommt |
| 5p.3 | NEU | Textfeldgrenzen („… am Rücklauf von Heizkreis zwei“ abgeschnitten; „Wasser, Druckverlust 15 Millibar“ zu lang) | Ortsangaben („am/an/im … <Feldwort>“) sind keine Grenze; erkannte Feldwörter (Synonyme) sind Grenzen |
| 5p.4 | NEU | „Prüfdruck am Vorlauf sechs bar“ bleibt unklar | durch Ortsangaben-Regel behoben |
| 5p.5 | ALT | „eine Stunde fünfundvierzig Minuten“ = 60 min; „30 oder 45 Minuten“ = 30 | zusammengesetzte Zahlwörter 21–99 im Pack; zwei Dauern mit eigener Einheit = unklar |
| 5p.6 | ALT | „Kein messbarer Druckabfall …“ ergibt 6 bar | Nullangaben mit „messbar/spürbar“ ergänzt |
| 5p.7 | ALT | „Arbeitszeit eine Stunde, Prüfdauer eine halbe Stunde“ | zurückgestellt: Zuordnung von zwei Dauern in einem Satz ist eine Parser-Erweiterung; der Prüfschritt zeigt den Wert vor dem Speichern |

Tests 85/85 (alle Fälle außer 5p.2 und 5p.7 als Testfälle; 5p.2 von Hand am Parserergebnis nachvollzogen), Browser-Abläufe ohne Fehler.

### Lauf 5q – sechzehnte Nachprüfung an frischer Kopie, Stand ea027fb (01.12.2026)
Codex: 85/85 Tests, die 5p-Reproduktionen bestätigt behoben, „FREIGABE: nein“ (zwei Blocker NEU, drei SOLLTE). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5q/`.

Grundsatz ab hier: Bei Gegenüberstellungen in einem Satz („vorher … jetzt …“, „30 oder 45“) übernimmt die App keinen Wert, sondern lässt das Feld zur Prüfung offen. Der Monteur sieht das Feld und bestätigt selbst.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5q.1 | NEU | „Vorlauf 55, am Rücklauf 42 Grad“ ergibt 42 | Ortsangabe gilt nur, solange im Abschnitt davor noch keine Zahl steht |
| 5q.2 | NEU | „Vorher kein messbarer Druckabfall, jetzt 0,2 bar“ ergibt 0 | Gegenüberstellung mit mehreren Angaben → unklar, Feld offen |
| 5q.3 | NEU | „Keine Leckage festgestellt“ setzt Status auf offen | verneinter Treffer ändert den Status nicht |
| 5q.4 | NEU | Textfeldgrenze („Wasser, Rohrwerkstoff Kupfer“; „Leckage zwischen Vorlauf und Rücklauf …“) | jeder weitere Feldname beendet den Wert, außer nach Orts- oder Verbindungswort (am, zwischen, und, von …) |
| 5q.5 | ALT | „30 oder 45 Minuten“, „eine Stunde oder 45 Minuten“ | durch 5q.2 unklar |

Alle Fälle als Tests (85/85), Browser-Abläufe ohne Fehler.

### Lauf 5r – siebzehnte Nachprüfung an frischer Kopie, Stand f07b860 (01.12.2026)
Codex: 85/85 Tests, die 5q-Fälle bestätigt behoben, „FREIGABE: nein“ (drei Blocker NEU, drei SOLLTE). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5r/`.

**Neuaufbau statt weiterer Einzelregeln.** Seit Lauf 5h hat jede Regel für zusammengesetzte Sätze neue Randfälle erzeugt. Die Feldkorrektur per Sprache ist deshalb jetzt bewusst vorsichtig: Übernommen wird nur ein eindeutiger Wert. Steht im Satz eine andere Feldangabe, eine Gegenüberstellung mit mehreren Angaben („vorher … jetzt …“, „oder“, „zwischen … und …“, „bis“) oder „noch nicht gemessen/offen/ungefähr“, bleibt das Feld zur Prüfung offen (alter bzw. getippter Wert bleibt, Hinweis „Wert nicht eindeutig. Bitte prüfen.“). Kennungen vor einer Zahl (DN, Nr., Heizkreis, Strang … – als `idWords` im Pack) und Zahlen mit fremder Einheit zählen nicht. Textfelder übernehmen den ganzen gesagten Wert; ein Auswahlwert (und dessen Status) nur bei genauem Treffer. Steht in einem Textfeld-Diktat eine andere Feldangabe, wird der Text eingetragen, das Feld bleibt aber offen.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5r.1 | NEU | „Prüfdruck auf Strang 2 am Vorlauf sechs bar“ → 2 bar | andere Feldangabe im Satz → offen; „Strang 2“ ist Kennung („Prüfdruck auf Strang 2 sechs bar“ → 6) |
| 5r.2 | NEU | Textfeldgrenzen („Leckage unter dem Vorlauf“, „Wasser und Rohrwerkstoff Kupfer“) | Textfelder schneiden nicht mehr; bei anderer Feldangabe ganzer Text, Feld offen |
| 5r.3 | NEU | „Leckage wurde nicht festgestellt“ setzt Status offen | Status nur bei genauem Auswahltreffer |
| 5r.4 | NEU | „Druckabfall jetzt 0,2 bar“ bleibt offen | Gegenüberstellung nur bei mehr als einer Angabe → 0,2 |
| 5r.5 | ALT | „zwischen 4 und 6 bar“, „zwischen 30 und 45 Minuten“ | Spannen → offen |
| 5r.6 | ALT | „Vorlauf im Heizkreis 2 noch nicht gemessen“ → 2 °C | „noch nicht gemessen“ → offen; Heizkreis ist Kennung |

`tests/feld-einheit.test.js` neu gegliedert: eindeutige Diktate (16 Fälle), mehrdeutige Diktate bleiben offen (alle Codex-Fälle aus 5h–5r, 18 Fälle), Text- und Auswahlfelder inkl. Status. 87/87 Tests, Browser-Abläufe ohne Fehler.

### Lauf 5s – achtzehnte Nachprüfung an frischer Kopie, Stand b2a8bda (01.12.2026)
Codex: 87/87 Tests, die sechs 5r-Fälle bestätigt behoben, „FREIGABE: nein“ (drei Blocker NEU, drei SOLLTE ALT). Gemini 3.5 Flash (EU): „FREIGABE: nein“ (ein Blocker NEU, zwei SOLLTE, ein KANN). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5s/`.

| # | Quelle | Befund | Umsetzung |
|---|---|---|---|
| 5s.1 | Codex NEU | „Druck gehalten bei sechs bar“ im Druckabfall → 6 bar | Nullangabe neben einer Zahl → offen |
| 5s.2 | Codex NEU | „Vorlauf −5 Grad“ / „- 5“ → +5 | Minus-, Gedanken- und Bindestrich mit/ohne Abstand als Vorzeichen |
| 5s.3 | Codex NEU | „Ein halbes Bar“ → 1 bar | „ein halbes/ein halber/einhalb“ = 0,5 im Pack |
| 5s.4 | Codex ALT | „Störung F28, Vorlauf …“ → 28 °C | erkannte Codes zählen nicht als Zahl; mit „nicht ablesen“ ohnehin offen |
| 5s.5 | Codex ALT | „600 kPa“ → 600 bar; „nicht sechs bar“ → 6 bar | kPa/Pa/psi/°F als fremde Einheit; verneinte Zahl → offen |
| 5s.6 | Codex ALT | zwei Codes („war F28, jetzt F29“); „dreiviertel Stunde oder anderthalb Stunden“ | Code mit Gegenüberstellung oder mehreren Treffern → eingetragen, aber offen; Zeitfelder mit Gegenüberstellung → offen |
| 5s.7 | Gemini NEU | Kennung mit Satzzeichen („Nr. 1“, „Strang: 2“) wird Messwert | Satzzeichen vor dem Abgleich entfernt. Tests |
| 5s.8 | Gemini NEU | Treffer anderer Felder ohne Wortgrenze („pe“ in „Temperatur“) | Abgleich mit Wortgrenzen |
| 5s.9 | Gemini ALT | Sitzungshänger, wenn iOS-Finalisierung blockiert | zurückgestellt wie 5.5/5c.7: Gerätetest bei Johannes, danach ggf. nativer Timeout |
| 5s.10 | Gemini KANN | Umschaltmodus statt Halten für Handschuhe | begründet abgelehnt: vorhanden – kurzer Tipp startet, zweiter Tipp beendet; Halten ist nur die Zusatzbedienung |

Alle Codex-/Gemini-Diktate als Tests (87/87), Browser-Abläufe ohne Fehler.

### Lauf 5t – neunzehnte Nachprüfung an frischer Kopie, Stand 05714da (01.12.2026)
Codex: 87/87 Tests, die 5s-Diktate bestätigt, „FREIGABE: nein“ (vier Blocker NEU, zwei SOLLTE ALT): weitere Codes, Tausenderpunkt „1.500 mbar“, „einen halben Bar“, „fünf Grad unter null“, „zweimal dreißig Minuten“, „140 Grad Fahrenheit“, „sechs bar nicht erreicht“. Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5t/`.

**Ursache und endgültige Lösung.** Jede Regel, die aus einem freien Satz den richtigen Wert heraussucht, hat neue Gegenbeispiele erzeugt (Läufe 5h–5t). Die Feldkorrektur per Sprache ist deshalb jetzt **streng**: Übernommen wird nur, wenn das Diktat nach dem eigenen Feldnamen (und Füllwörtern wie „ist/beträgt/liegt bei“) **genau aus dem Wert besteht** – Zahl mit optionalem Vorzeichen und optionaler eigener Einheit („6 bar“, „minus 5 Grad“, „fünfzehn Millibar“) oder ein Ausdruck, den der Parser vollständig erkannt hat („anderthalb Stunden“, „kein Druckabfall“, „3 Personen“, „F28“). Jedes weitere Wort lässt das Feld zur Prüfung offen; der alte bzw. getippte Wert bleibt, Hinweis „Wert nicht eindeutig. Bitte prüfen.“. Ein Tausenderpunkt ist mehrdeutig → offen. Textfelder übernehmen den ganzen gesagten Text; Auswahlwert und Status nur bei genauem Treffer; mit anderer Feldangabe oder mehreren Codes wird der Text eingetragen, das Feld bleibt offen. Die zusätzlichen Regeln aus 5l–5s (Abschnitte, Kennungswörter, Gegenüberstellungswörter) sind damit überflüssig und entfernt.

| # | Befund | Ergebnis mit der strengen Regel |
|---|---|---|
| 5t.1 | „Störung F28 und F29, Vorlauf lässt sich nicht ablesen“ → 29 °C | offen |
| 5t.2 | „1.500 mbar“ → 1,5 mbar | offen (Tausenderpunkt) |
| 5t.3 | „einen halben Bar“ → 1 bar; „fünf Grad unter null“ → +5 | offen |
| 5t.4 | „zweimal dreißig Minuten“ → 30 min | offen |
| 5t.5 | „F28 und F29“ → F28 sicher | eingetragen, offen |
| 5t.6 | „140 Grad Fahrenheit“, „sechs bar nicht erreicht“ | offen |

`tests/feld-einheit.test.js`: 19 genau gesagte Werte werden übernommen; **alle 43 Codex-/Gemini-Diktate aus 5h–5t** bleiben offen; Text-/Auswahlfelder inkl. Status. 87/87 Tests, Browser-Abläufe ohne Fehler.

### Lauf 5u – zwanzigste Nachprüfung an frischer Kopie, Stand b58ec73 (01.12.2026)
Codex: 87/87 Tests, 5t.1–5t.4 und 5t.6 bestätigt, „FREIGABE: nein“ (drei Blocker, ein SOLLTE). Gemini 3.5 Flash (EU): „FREIGABE: JA“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5u/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5u.1 | NEU | „Druckverlust noch nicht fünfundzwanzig Millibar“ → 25 mbar sicher (Parserausdruck = ganzes Diktat) | Parserausdruck nur in zugelassenen Formen: Nullangabe ohne Ziffer, Dauer mit Zeitwort, Personenzahl; nie mit „nicht/noch“ |
| 5u.2 | ALT | „F28 und F29“ zeigt im offenen Feld nur „F28“ | bei Teiltreffer bleibt der ganze gesagte Text im offenen Feld. Test prüft Text und Offenbleiben |
| 5u.3 | NEU | „War undicht“ setzt Wert undicht und Status offen | „war“ wird nicht mehr als Füllwort entfernt → kein genauer Treffer, Text bleibt, Status unverändert |
| 5u.4 | ALT | „zweieinhalb“ in Prüfdauer [min] → 150 min | Dauer ohne Zeitwort wird nicht aus dem Parser übernommen → offen |

87/87 Tests, Browser-Abläufe ohne Fehler.

### Lauf 5v – einundzwanzigste Nachprüfung an frischer Kopie, Stand 892a7c7 (01.12.2026)
Codex: 87/87 Tests, die vier 5u-Befunde bestätigt behoben, „FREIGABE: nein“ (ein Blocker NEU, ein Blocker ALT, ein SOLLTE ALT). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5v/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5v.1 | NEU | „Ergebnislos abgebrochen“ → „los abgebrochen“ | Feldname wird nur als eigenes Wort abgetrennt. Test |
| 5v.2 | ALT | getippte Feldkorrektur fehlt in der Sicherung beim Wechsel in den Hintergrund | beim Pausieren der App wird der sichtbare Feldwert unbestätigt in den Entwurf übernommen |
| 5v.3 | ALT | „,5 bar“ → 5 bar | führendes Dezimalzeichen bleibt → 0,5. Test |

87/87 Tests, Browser-Abläufe ohne Fehler.

### Lauf 5w – zweiundzwanzigste Nachprüfung an frischer Kopie, Stand faf3542 (01.12.2026)
Codex: 87/87 Tests, die drei 5v-Befunde bestätigt behoben, 240 zusätzliche Prüffälle zu Messfeldern korrekt, „FREIGABE: nein“ (ein Blocker ALT, drei SOLLTE ALT). Gemini 3.5 Flash (EU): „FREIGABE: nein“ (ein Blocker, ein KANN). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5w/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5w.1 | ALT (Codex, Blocker) | getippte Feldkorrektur (6 → 4,5 bar) geht verloren, wenn die App während des offenen Felds zwischen online/offline wechselt (Neuaufbau des Dialogs) | jede Eingabe im offenen Feld wird als unbestätigter Entwurf am Dialog gehalten und beim Neuaufbau wieder angezeigt; Sprache und Einheitenwechsel setzen ihn zurück. Browser-Ablauf `flow11`: vor dem Fix rot (6), danach grün (4,5 bleibt, wird übernommen) |
| 5w.2 | Gemini (Blocker) | Pause-Handler: `S.draft.rev.fields` könne bei fehlendem `rev` abstürzen | begründet abgelehnt: ein Felddialog öffnet nur in der Prüfansicht, und die setzt `d.rev` beim Betreten (app.js „d.rev = { component …“). Trotzdem zusätzlich `S.draft.rev &&` vorgeschaltet, kostet nichts |
| 5w.3 | Gemini (KANN) | `labelAt` könnte fehlen | abgelehnt: steht direkt vor `fieldFromSpeech` in app.js, 87/87 Tests rufen es auf |
| 5w.4 | ALT (Codex, SOLLTE) | „Sicherheitsventil sechs bar“ → Artikel „Sicherheitsventil 3 bar“ | zurückgestellt auf Build 5: seit Build 3 vorhanden, kein Rückschritt; der Artikel steht sichtbar in der Prüfansicht und lässt sich antippen und ändern |
| 5w.5 | ALT (Codex, SOLLTE) | Raumdialog: „Nicht im Keller, im Heizraum“ → Keller | zurückgestellt auf Build 5 (wie 5w.4); Raum bleibt in der Prüfansicht sichtbar und änderbar |
| 5w.6 | ALT (Codex, SOLLTE) | „EA und A9“ im Störcodefeld bleibt vollständig, aber als sicher markiert | zurückgestellt auf Build 5: der ganze Wortlaut bleibt erhalten (kein Datenverlust), nur die Prüfmarkierung fehlt |

87/87 Tests, Browser-Abläufe `flow10`, `flow7`, `flow11` ohne Fehler.

### Lauf 5x – dreiundzwanzigste Nachprüfung an frischer Kopie, Stand 42f367d (01.12.2026)
Codex: 87/87 Tests, 5w.1–5w.3 bestätigt behoben, 5w.4–5w.6 als begründet zurückgestellt akzeptiert, 240 zusätzliche Messfeld-Fälle ohne falsche Übernahme, „FREIGABE: nein“ (ein Blocker ALT). Gemini 3.5 Flash (EU): „FREIGABE: NEIN“ (ein Blocker, ein SOLLTE, ein KANN). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5x/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5x.1 | ALT (Codex, Blocker) | bestätigte Feldkorrektur (Vorlauf 55 → 52 °C) springt auf 55 zurück, wenn danach die Art geändert oder der Text ergänzt wird (erneutes Einlesen) | beim Einlesen merkt sich jedes Feld, was der Text ergab (`base`). Beim erneuten Einlesen bleiben Felder, die in der Prüfung geändert oder von Hand ergänzt wurden; alle anderen folgen dem neuen Text, neue Felder kommen dazu. Browser-Ablauf `flow12`: vor dem Fix rot (55), danach grün (52 bleibt nach Artwechsel und ergänztem Text; neuer „Rücklauf 40“ erscheint) |
| 5x.2 | Gemini (Blocker) | ein Geräusch während des offenen Felds überschreibe die getippte Eingabe mit dem alten Wert | begründet abgelehnt: ohne eindeutigen Wert übernimmt der Sprachzweig zuerst den sichtbaren (getippten) Wert ins Feld und schreibt genau diesen zurück (app.js, Zweig `nv.value == null`); nur ein Diktat, das genau aus einem Wert besteht, ersetzt die Eingabe – das ist gewollt |
| 5x.3 | Gemini (SOLLTE) | „zwei komma fünf bar“ bleibe offen | abgelehnt: die eigene Einheit des Felds ist erlaubt; `normalize` ergibt „2,5 bar“, die Regel übernimmt 2,5 (Testfälle mit „1,5 bar“) |
| 5x.4 | Gemini (KANN) | iOS 26: `releaseLocales()` im Fehlerpfad von `start()` | zurückgestellt (nur Ressourcenfreigabe, kein Fehlverhalten), Gerätetest steht aus |

87/87 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 5y – vierundzwanzigste Nachprüfung an frischer Kopie, Stand 5564ff1 (01.12.2026)
Codex: 87/87 Tests, 5x.1–5x.3 bestätigt (5x.1 für neue Entwürfe), 108 zusätzliche Messfeld-Fälle ohne falsche Übernahme, „FREIGABE: nein“ (vier Blocker, alle zum erneuten Einlesen; einer NEU, drei ALT). Gemini 3.5 Flash (EU): „FREIGABE: ja“ (ein SOLLTE = Codex 5y.2, ein KANN). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5y/`.

**Ursache und Lösung als Ganzes:** Das erneute Einlesen ersetzte bisher die ganze Prüfung durch das neu Gelesene. Jetzt gilt eine Regel (`mergeRev` in app.js): Was in der Prüfung geändert, ergänzt oder entfernt wurde (Felder, Material, Bauteil, Raum, Status, Weiterleitung), bleibt. Was unberührt ist, folgt dem neuen Text. Neu Erkanntes kommt dazu. Entwürfe aus älteren Versionen gelten als geprüft.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5y.1 | NEU | Ergebnis „undicht“ bleibt, Status springt nach Ergänzung von „offen“ auf „erledigt“ | Status zählt jetzt mit: ein in der Prüfung (auch über das Ergebnis) gesetzter Status bleibt, auch bei Artwechsel. Test |
| 5y.2 | ALT (auch Gemini SOLLTE) | Entwurf aus Build 3 ohne `base`: Korrektur 52 springt auf 55 | ohne `base` gilt der Wert als geprüft und bleibt; neu erkannte Felder kommen dazu. Test |
| 5y.3 | ALT | entferntes Feld erscheint nach Ergänzung wieder als sicher | Entfernen merkt sich den Feldschlüssel (bzw. das Material); beim erneuten Einlesen kommt es nicht wieder. Wird es von Hand neu hinzugefügt, wird die Sperre aufgehoben. Test |
| 5y.4 | ALT | korrigierte Materialmenge (3) springt auf 2 | Material nach derselben Regel. Test |
| 5y.5 | Gemini (KANN) | `stampBase` verändert die frisch gelesenen Objekte | abgelehnt: die Objekte stammen aus dem gerade erzeugten Leseergebnis und werden nirgends sonst verwendet |

`tests/neu-einlesen.test.js` (7 Fälle, alle Befunde aus 5x/5y). 94/94 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 5z – fünfundzwanzigste Nachprüfung an frischer Kopie, Stand 887e737 (01.12.2026)
Codex: 94/94 Tests, die vier 5y-Fälle bestätigt behoben, 240 Messfeld-Kombinationen korrekt, „FREIGABE: nein“ (vier Blocker NEU zum erneuten Einlesen, ein SOLLTE NEU, ein SOLLTE ALT). Gemini 3.5 Flash (EU): „FREIGABE: JA“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf5z/`.

**Nachschärfung der Regel:** Ob etwas „vom Nutzer geändert“ ist, wird nicht mehr am Wert erraten, sondern ausdrücklich vermerkt: Status (`statusSet`, auch wenn das Ergebnis ihn setzt), Weiterleitung je Empfänger (`routeAdd`/`routeDel`), und jede gelesene Position trägt ihre Herkunft (`from`). Eine geänderte Position belegt ihre Herkunft; von Hand ergänzte Positionen belegen nichts.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 5z.1 | NEU | Ergebnis „undicht“ setzt Status „offen“, der schon offen war → später „erledigt“ | Status zählt als gesetzt, sobald Nutzer oder Ergebnis ihn setzt, auch bei gleichem Wert. Test |
| 5z.2 | NEU | Mangel → Befund → Mangel ohne Eingriff: „erledigt“, ohne Empfänger | Status/Weiterleitung folgen ohne Nutzereingriff immer der aktuellen Art. Test (Art hin und zurück = direkt gelesen), Browser-Ablauf `flow12` |
| 5z.3 | NEU | ersetzter Artikel (Eckventil → Flexschlauch) kommt nach Ergänzung zusätzlich zurück | Position behält ihre Herkunft; die geänderte Position belegt sie. Test |
| 5z.4 | NEU | von Hand ergänzte Position desselben Artikels verdrängt die diktierte (3 → 1) | von Hand ergänzte Positionen belegen keine gelesene Position → 2 + 1 bleiben. Test |
| 5z.5 | NEU (SOLLTE) | ergänzter Empfänger sperrt neu diktierten | Empfänger einzeln: ergänzt bleibt, abgewählt bleibt weg, neu diktiert kommt dazu. Test |
| 5z.6 | ALT (SOLLTE) | Materialdialog: „1 Komma 5 Liter“ → 1 | Menge wird aus dem normalisierten Text gelesen → 1,5 |

`tests/neu-einlesen.test.js` jetzt 13 Fälle. 100/100 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6a – sechsundzwanzigste Nachprüfung an frischer Kopie, Stand aa292b5 (01.12.2026)
Codex: 100/100 Tests, die sechs 5z-Beispiele bestätigt behoben, 60 reine Zahlendiktate korrekt, 120 Varianten mit Zusatzwörtern offen gelassen, „FREIGABE: nein“ (vier Blocker: drei NEU, einer ALT). Gemini 3.5 Flash (EU): Antwort ohne Freigabezeile (unvollständig). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6a/`.

**Ursache:** Läufe 5x–6a haben gezeigt, dass jedes Zusammenführen von alter Prüfung und neu gelesenem Gesamttext neue Randfälle erzeugt (Herkunft, Zwischenformate, gelernte Zuordnungen). **Neue, einfachere Regel (`rereadDraft` in app.js), ersetzt `mergeRev`:**
1. Hat der Nutzer in der Prüfung nichts geändert (Prüfung = gespeichertes Leseergebnis `revRead`), wird alles neu gelesen.
2. Hat er etwas geändert, bleibt die Prüfung, wie sie ist. Nur ein **angehängter** Text wird zusätzlich und ohne Vorgaben der Art gelesen und ergänzt: neue Felder, Material als neue Positionen, Empfänger dazu, Status höchstens auf „offen“. Ein schon vorhandenes Feld wird nicht überschrieben, aber zur Prüfung markiert.
3. Andere Art nach Änderung: Geprüftes bleibt, Felder der neuen Art kommen dazu.
4. Text in der Mitte geändert nach Änderung: Prüfung bleibt, Hinweis „Text geändert. Deine Korrekturen bleiben, bitte die Prüfung kontrollieren.“
5. Entwürfe aus älteren Versionen (ohne `revRead`) gelten als geprüft → keine Zwischenformate mehr nötig.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6a.1 | NEU | Materialdialog: „ein Viertel Liter“ → 1 l sicher | Menge nur, wenn das Diktat genau aus Zahl und höchstens einem Mengenwort besteht; sonst bleibt die Menge, Hinweis „Wert nicht eindeutig“ |
| 6a.2 | NEU | korrigierte Position verbraucht später diktierte Position desselben Artikels (1 + 1 statt 1 + 2) | angehängter Text wird für sich gelesen, Material kommt als neue Position dazu → 1 + 2. Test |
| 6a.3 | NEU | Entwurf aus 887e737 verliert Prüfentscheidungen | Zwischenformat entfällt: Entwurf ohne `revRead` gilt als geprüft, bleibt. Test |
| 6a.4 | ALT | Build-3-Entwurf: abgewähltes Büro kehrt nach Ergänzung zurück | angehängter Text wird ohne die Vorgabe-Empfänger der Art gelesen; bestehende Abwahl bleibt. Test |

`tests/neu-einlesen.test.js` neu (8 Fälle, alle Befunde 5x–6a). 95/95 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6b – siebenundzwanzigste Nachprüfung an frischer Kopie, Stand a2fd4cb (01.12.2026)
Codex: 95/95 Tests, 6a.1–6a.4 bestätigt behoben, „FREIGABE: nein“ (fünf Blocker NEU). Gemini 3.5 Flash (EU): „FREIGABE: nein“ (ein Blocker, ein SOLLTE). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6b/`.

**Nachschärfung:** Statt den angehängten Text allein zu lesen, werden jetzt **alter und neuer Text vollständig gelesen und verglichen** (`addNew` in app.js). Ergänzt wird nur der Unterschied. Damit gilt der Satzzusammenhang (Material-Aufzählungen), Änderungen in der Mitte des Texts werden erkannt, und gelernte Zuordnungen wirken auf beide Lesungen gleich.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6b.1 | NEU | Artwechsel nach Korrektur liest Material jedes Mal neu dazu (1 + 2 + 2) | Artwechsel ergänzt nur fehlende Felder der neuen Art. Test |
| 6b.2 | NEU | „… und einen Flexschlauch“ angehängt: Flexschlauch fehlt (Zusatz ohne Materialzusammenhang gelesen) | Vergleich der vollständigen Lesungen: je Artikel kommt die Mehrmenge als neue Position dazu. Test |
| 6b.3 | NEU | Zusatz „Korrektur, Druckabfall 1 mbar“: 1 bar bleibt sicher | Vergleich von Zahl **und Einheit**; geänderter Wert im Text markiert den geprüften Wert zur Prüfung. Test |
| 6b.4 | NEU | „Vorlauf 50“ → „Vorlauf 50,5“: 50 bleibt sicher | gleiche Regel: der Vergleich der Lesungen erkennt 50 → 50,5, Wert wird zur Prüfung markiert. Test |
| 6b.5 | NEU | Materialdialog: „zwei Rollen“ bei Einheit m → 2 m; „1.500 Meter“ → 1,5 m | `qtyFromSpeech`: Mengenwort muss zur Einheit der Position passen, Tausenderpunkt lässt offen. Test |
| 6b.6 | Gemini (Blocker) | Build-3-Entwurf ohne `revFor` verdopple Material beim ersten Öffnen | ohne `revFor` zählt der aktuelle Text als schon gelesen → nichts wird neu gelesen. Test |
| 6b.7 | Gemini (SOLLTE) | „Wert nicht eindeutig“ bei Tastatureingabe der Menge | abgelehnt: die Mengenprüfung läuft nur im Sprachpfad (`applyFieldSpeech`), Tasten (−/+/Schnellwerte) setzen die Menge direkt |

98/98 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6c – achtundzwanzigste Nachprüfung an frischer Kopie, Stand 03cb2d0 (01.12.2026)
Codex: 98/98 Tests, 126 Messfeldproben ohne falsche Übernahme, 6a.1–6a.4, 6b.1, 6b.2, 6b.4–6b.7 bestätigt, „FREIGABE: nein“ (sechs Blocker NEU, alle zum Zusammenführen nach Textänderung). Gemini 3.5 Flash (EU): Antwort unbrauchbar (nur Gedankengang, keine Freigabezeile). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6c/`.

**Ergebnis der Läufe 5x–6c:** Jedes automatische Zusammenführen von Korrekturen mit einem geänderten Text erzeugt neue Randfälle, in denen still ein falscher oder unvollständiger Bericht entsteht. **Entscheidung (Claude, Lead):** Es wird nicht mehr still zusammengeführt. Neue Regel (`rereadDraft`):
1. Prüfung unverändert → alles neu lesen (wie bisher).
2. Prüfung korrigiert und danach Text geändert → **Rückfrage** „Text nach deinen Korrekturen geändert“: **Neu lesen** (Korrekturen verworfen, ausdrücklich gesagt) oder **Prüfung behalten** (Änderung trägt der Monteur in der Prüfung nach). Bis zur Wahl wird nichts gespeichert; Speichern führt wieder zur Rückfrage.
3. Nur die Art geändert → Geprüftes bleibt, fehlende Felder der neuen Art kommen dazu (gleicher Text, kein Widerspruch möglich).
4. Ältere Entwürfe ohne `revRead` gelten als korrigiert → Rückfrage statt still neu lesen.

| # | Befund | Umsetzung |
|---|---|---|
| 6c.1 | „Korrektur, Druckabfall 1 mbar“: 1 bar bleibt, Prüfdruck 1 mbar kommt dazu | kein Zusammenführen mehr → Rückfrage. Test |
| 6c.2 | „Im Keller noch drei Eckventile“ fehlt | Rückfrage. Test |
| 6c.3 | Menge hin und zurück → 2 + 1 | Rückfrage. Test |
| 6c.4 | von Hand ergänzter Vorlauf 50 bleibt trotz „Vorlauf 55“ sicher | Rückfrage. Test |
| 6c.5 | ersetzter Vorlauf bleibt im Bericht | Rückfrage. Test |
| 6c.6 | Text und Art gleichzeitig geändert → Textänderung verschluckt | Rückfrage; bei „behalten“ kommen die Felder der neuen Art dazu. Test |

`tests/neu-einlesen.test.js` neu (7 Fälle). 95/95 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` (mit Rückfrage: behalten → 52, neu lesen → 55 + Rücklauf 40) ohne Fehler.

### Lauf 6d – neunundzwanzigste Nachprüfung an frischer Kopie, Stand 9ab476f (01./02.12.2026)
Codex: 95/95 Tests, alle sechs 6c-Fälle lösen die Rückfrage aus und lassen die Prüfung unverändert, 240 Messfeldproben ohne falsche Übernahme, „FREIGABE: nein“ (zwei Blocker NEU, beide zum Artwechsel). Gemini 3.5 Flash (EU): „FREIGABE: ja“ (ein SOLLTE, ein KANN). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6d/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6d.1 | NEU | Rückfrage geschlossen, dann Art gewechselt → Text ohne Entscheidung als geprüft gespeichert | Artwechsel bei noch nicht entschiedener Textänderung öffnet die Rückfrage erneut, sonst nichts. Browser-Ablauf `flow12` |
| 6d.2 | NEU | „Prüfung behalten“ mit Artwechsel liest fehlende Felder aus dem Text (verneinter Rücklauf 40 sicher) | Artwechsel ergänzt keine Werte mehr; fehlende Felder der neuen Art erscheinen wie bisher als leere Chips zum Eintragen. Test |
| 6d.3 | Gemini (SOLLTE) | Altentwurf ohne `revFor`: Typfelder würden nicht ergänzt | erledigt durch 6d.2 (keine Ergänzung mehr; leere Chips erscheinen immer) |
| 6d.4 | Gemini (KANN) | Rückfragetext zu lang | gekürzt: „Neu lesen: Korrekturen gehen verloren. Behalten: Änderung hier selbst nachtragen.“ |

94/94 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6e – dreißigste Nachprüfung an frischer Kopie, Stand aff5b59 (02.12.2026)
Codex: 94/94 Tests, beide 6d-Blocker bestätigt behoben, 192 Messfeldproben ohne falsche Übernahme, Rückfrage in allen 6c/6d-Fällen, „FREIGABE: nein“ (zwei Blocker NEU). Gemini 3.5 Flash (EU): „FREIGABE: JA“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6e/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6e.1 | NEU | nach „Prüfung behalten“ Wert wieder auf den gelesenen gesetzt → reiner Artwechsel liest still neu (60 °C sicher) | „Prüfung behalten“ wird am Entwurf vermerkt (`revKept`); danach gilt die Prüfung immer als geprüft, Neu lesen nur noch ausdrücklich. Test |
| 6e.2 | ALT, neue Wirkung | Erkennung bricht ab (z. B. NETWORK): Zwischenstand „Leckage“ wird als Schlusswortlaut übernommen → „undicht“ sicher, Status „offen“ | der Sprachadapter kennzeichnet einen Zwischenstand bei Abbruch (`final(text, true)`); im Feld steht er nur sichtbar zur Prüfung, Feldwert bleibt unbestätigt, Status unverändert, Hinweis „Wert nicht eindeutig“. Andere Dialoge übernehmen nichts. Test im Sprachadapter |

95/95 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6f – einunddreißigste Nachprüfung an frischer Kopie, Stand dc19688 (02.12.2026)
Codex: 95/95 Tests, 6c/6d/6e.1 bestätigt behoben, 192 Messfeldproben richtig (48 übernommen, 144 offen), „FREIGABE: nein“ (ein Blocker NEU, drei ALT, ein SOLLTE ALT). Gemini 3.5 Flash (EU): „FREIGABE: ja“ (keine Befunde). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6f/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6f.1 | NEU | nach Abbruch stand der Zwischenstand im Eingabefeld; × schrieb ihn über den bisherigen Wert | bei Abbruch bleiben Eingabefeld und bisheriger Wert unverändert, das Feld wird nur zur Prüfung markiert |
| 6f.2 | ALT, neue Wirkung | iOS meldet 301 ohne Nutzerstopp → Zwischenstand „Leckage“ wird „undicht“, Status offen | der Adapter merkt sich den Nutzerstopp; 301 ohne Stopp gilt als Abbruch (Zwischenstand gekennzeichnet → wird nicht übernommen). Test |
| 6f.3 | ALT | Checkliste: abgebrochenes Diktat löscht Wert und Bewertung | abgebrochenes Checklistendiktat ändert nichts, Hinweis „Wert nicht eindeutig“ |
| 6f.4 | ALT | Android `continuousPTT`: nach `NO_MATCH` startet das Plugin dieselbe Sitzung neu, der Adapter hat sie schon beendet → späterer Abschnitt fehlt im Entwurf | **begründet auf Build 5 zurückgestellt:** liegt im Android-Plugin-Ablauf (Neustart nach Pause), besteht unverändert seit Build 3 (im internen Test), Build 4 verschlechtert ihn nicht. Behebung braucht einen Gerätetest am Android-Telefon; der fehlende Abschnitt ist für den Monteur sichtbar (Text endet), kein falscher Wert |
| 6f.5 | ALT (SOLLTE) | abgebrochenes Diktat in den Entwurfstext wird bei der ersten Prüfung als sicher gelesen | zurückgestellt auf Build 5: Text steht sichtbar im Entwurf, seit Build 3 unverändert |

95/95 Tests, Browser-Abläufe `flow7`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6g – zweiunddreißigste Nachprüfung an frischer Kopie, Stand d6ad195 (02.12.2026)
Codex: 95/95 Tests, 6f.1–6f.3 bestätigt behoben, 144 Messfeldproben richtig, 6c–6e ohne stilles Zusammenführen, „FREIGABE: nein“ (zwei Blocker ALT). Gemini 3.5 Flash (EU): „FREIGABE: ja“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6g/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6g.1 | ALT, neue Wirkung | Typenschild: „Übernehmen“ während des Vorlesens, dann Abbruch → Zwischenstand „2114“ ersetzt die Seriennummer und wird gespeichert | Abbruch im Schilddialog: Zwischenstand wird nicht übernommen, das vorgemerkte Speichern entfällt, der Dialog bleibt offen mit Hinweis. Gleiches für die Störungsbeschreibung beim neuen Einsatz (Text bleibt sichtbar, kein automatisches Speichern) |
| 6g.2 | ALT | Checklisten-Diktat landet im Einsatz, der beim Schlusstext offen ist (B statt A), überschreibt dort Wert und Bewertung | der Einsatz wird beim Start des Diktats festgehalten; der Schlusstext gilt nur für diesen |

95/95 Tests, Browser-Abläufe `flow7`, `flow8`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6h – dreiunddreißigste Nachprüfung an frischer Kopie, Stand 3656295 (02.12.2026)
Codex: 95/95 Tests, 6g.1 und 6g.2 bestätigt behoben, 96 Messfeldproben richtig, Rückfrage-Regeln bestanden, „FREIGABE: nein“ (zwei Blocker ALT, ein SOLLTE ALT). Gemini 3.5 Flash (EU): „FREIGABE: NEIN“ (ein Blocker). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6h/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6h.1 | ALT | Checkliste: „Vordruck 800 Millibar“ → 800 bar, Bewertung gelöscht | die gesagte Einheit direkt nach dem Wert wird geprüft: mbar wird in bar umgerechnet (0,8 bar), jede andere fremde Einheit überschreibt nichts (Hinweis „Wert nicht eindeutig“) |
| 6h.2 | ALT | Materialdialog: „ein Viertel Liter Inhibitor“ ersetzt 4 m Kupferrohr durch 4 l Inhibitor sicher | Artikel ohne sicher erkannte Menge ersetzt die Position nur, wenn keine Zahl gesagt wurde und die Einheit gleich bleibt; sonst bleibt die Position und wird zur Prüfung markiert |
| 6h.3 | ALT (SOLLTE) | Typenschild: Abbruch vor dem ersten Zwischenstand speichert trotzdem | bei Fehler entfällt das vorgemerkte Speichern von Schild und Störungsbeschreibung auch ohne Text |
| 6h.4 | Gemini (Blocker) | Schild- und Störungsdiktat werden an den bisherigen Text angehängt („2114 2115“) | begründet abgelehnt: Anhängen ist gewollt (mehrmals vorlesen, z. B. Zeile für Zeile); der Text und die erkannten Felder stehen vor „Übernehmen“ sichtbar und änderbar im Dialog; seit Build 2 so |

95/95 Tests, Browser-Abläufe `flow7`, `flow8`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6i – vierunddreißigste Nachprüfung an frischer Kopie, Stand 3656295→3980da1 (02.12.2026)
Codex (an 3980da1): 95/95 Tests, 6h.1–6h.3 bestätigt behoben, 256 Messfeldproben richtig, Rückfrage-Regeln bestanden, „FREIGABE: nein“ (zwei Blocker ALT, ein SOLLTE ALT). Gemini 3.5 Flash (EU): 6h bestätigt, ein Blocker. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6i/`.

**Regel statt Einzelfall (wie bei den Messfeldern):** Checkliste und Materialdialog übernehmen nur noch ein Diktat, das genau aus dem Erwarteten besteht.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6i.1 | ALT | Checkliste: „Vordruck 80 Kilopascal“ → 80 bar, Bewertung gelöscht | nach dem Wert ist nur erlaubt: nichts, die eigene Einheit, mbar (umgerechnet), „und“ oder der Beginn des nächsten Messwerts. Jedes andere Wort (z. B. eine fremde Einheit) überschreibt nichts, Hinweis „Wert nicht eindeutig“ |
| 6i.2 | ALT | Material: „Null Komma fünf Liter Inhibitor“ → 5 l sicher (Teiltreffer) | neben dem Artikelwort darf nur eine vollständig erkannte Menge stehen (`qtyFromSpeech`, gleiche Regel wie ohne Artikel); sonst bleibt die Position und wird markiert |
| 6i.3 | ALT (SOLLTE) | „anderthalb Liter Inhibitor“ bei 4 l → 4 l sicher | nur ein reiner Artikelname behält die bisherige Menge; mit nicht erkannter Mengenangabe bleibt die Position zur Prüfung |
| 6i.4 | Gemini (Blocker) | iOS 26 (SpeechAnalyzer): Sitzung ende bei `isFinal` nicht, Mikrofon bleibe aktiv | begründet abgelehnt: der SpeechAnalyzer liefert fertige Abschnitte, während das Diktat weiterläuft (unser Patch meldet sie als Abschnittsende); die App zeigt dabei weiter „hört zu“, beendet wird durch Stopp/Loslassen des Nutzers. Das Ende nach Stopp ist mit 5.5/5c.7/5s.9 (Gerätetest ausstehend) erfasst. Seit Build 3 unverändert |

95/95 Tests, Browser-Abläufe `flow7`, `flow8`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6j – fünfunddreißigste Nachprüfung an frischer Kopie, Stand 80656d1 (02.12.2026)
Codex: 95/95 Tests, 6i.1–6i.3 bestätigt behoben, 280 Messfeldproben richtig, Rückfrage-Regeln bestanden, „FREIGABE: nein“ (drei Blocker ALT, einer NEU, ein SOLLTE NEU). Gemini 3.5 Flash (EU): „FREIGABE: NEIN“. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6j/`.

**Lösung als Ganzes:** Die Checkliste nutzt jetzt **dieselbe Funktion wie die Messfelder** (`fieldFromSpeech`) über `checkValues`: Je Messwert wird sein Abschnitt (vom Namen bis zum nächsten Messwert) geprüft. Zwischen Name und Zahl dürfen nur Wörter der Bezeichnung oder „ist/beträgt …“ stehen; ab der Zahl gilt die strenge Regel (nur Wert und eigene Einheit). Ein mehrdeutiger Tausenderpunkt lässt alles offen. Keine eigene mbar-Umrechnung mehr (fremde Einheit = offen).

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6j.1 | ALT | „Vordruck null Komma acht bar“ → 8 bar, Bewertung gelöscht | „null Komma“ steht zwischen Name und Zahl → offen. Test |
| 6j.2 | ALT | „Vordruck 1,5 bar nicht erreicht“ → 1,5 bar | strenge Regel ab der Zahl → offen. Test |
| 6j.3 | NEU | „Vordruck 1.500 Millibar“ → 0,0015 bar | Tausenderpunkt am Original erkannt → offen; mbar-Umrechnung entfällt. Test |
| 6j.4 | ALT | Material „,5 Liter Inhibitor“ → 5 l sicher | Dezimalzeichen vor einer Ziffer bleibt beim Abtrennen des Artikels; `qtyFromSpeech` liest „,5“ als 0,5. Test |
| 6j.5 | NEU (SOLLTE) | „1 Komma 5 Liter Inhibitor“ blieb offen | gleiche Ursache wie 6j.4, behoben → 1,5 l |

`tests/feld-einheit.test.js` um Checklisten- und Mengenfälle erweitert. 97/97 Tests, Browser-Abläufe `flow7`, `flow8`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6k – sechsunddreißigste Nachprüfung an frischer Kopie, Stand bcbea02 (02.12.2026)
Codex: 97/97 Tests, 6j.1–6j.5 bestätigt behoben, „FREIGABE: nein“ (drei Blocker ALT, ein SOLLTE NEU). Gemini 3.5 Flash (EU): Antwort unbrauchbar (nur Gedankengang). DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6k/`.

**Ursache:** Die Checkliste stützte sich noch auf die Fundstellen des allgemeinen Parsers, der „null Komma“, „Prüfdruck“ oder „Sollwert“ überspringt. **Neu (`checkValues`):** kein allgemeiner Parser mehr. Das Diktat wird an den Bezeichnungen der Prüfpunkte geteilt; jeder Abschnitt muss genau „Bezeichnung Wert [eigene Einheit]“ sein (`fieldFromSpeech`). Steht vor der ersten Bezeichnung etwas anderes, bleibt alles offen.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6k.1 | ALT | „Anlagendruck null Komma fünf bar“ / „Anlagendruck ,5 bar“ → 5 bar | Abschnitt „null Komma 5 bar“ ist nicht genau ein Wert → offen; „,5 bar“ → 0,5. Test |
| 6k.2 | ALT | „Prüfdruck sechs bar“ überschreibt Anlagendruck; „Sollwert Vordruck 1,5 bar“ ersetzt den Istwert | „Prüfdruck“ ist keine Bezeichnung eines Prüfpunkts → kein Treffer; Text vor der ersten Bezeichnung („Sollwert“) → offen. Test |
| 6k.3 | ALT | Material „1.000 Meter Kupferrohr“ → 1 m sicher | Tausenderpunkt wird am Originaldiktat geprüft → Position bleibt, markiert |
| 6k.4 | NEU (SOLLTE) | Checkliste „Vorlauf minus fünf Grad“ blieb offen | Abschnitt „minus 5 grad“ geht vollständig an `fieldFromSpeech` → −5. Test |

97/97 Tests, Browser-Abläufe `flow7`, `flow8`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6l – siebenunddreißigste Nachprüfung an frischer Kopie, Stand 50837e8 (02.12.2026)
Codex: 97/97 Tests, 6k.1–6k.4 bestätigt behoben, „FREIGABE: nein“ (drei Blocker, davon einer NEU). Gemini 3.5 Flash (EU): ein Hinweis zur Mehrdeutigkeit kurzer Bezeichnungen. DeepSeek: nicht verfügbar. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6l/`.

**Neu (`checkValues`):** ein Diktat = ein Prüfpunkt. Die Bezeichnung muss am Anfang stehen und als ganzes Wort enden; danach muss genau „Wert [eigene Einheit]“ folgen. Ein zweiter Wert, ein Sollwert oder ein Zusatz machen das Diktat unklar (Hinweis, nichts wird gesetzt). **Material:** eine Menge zählt nur vor dem Artikelwort („zwei Eckventile“, „3 Meter Kupferrohr“). Eine Zahl dahinter oder ein Maßzeichen (", °, Zoll, Grad) lässt die Position zur Prüfung offen.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6l.1 | NEU | „CO nicht gemessen, nur CO2.“ setzt CO auf 2 ppm | Bezeichnung muss als ganzes Wort enden und direkt vom Wert gefolgt sein → offen. Test |
| 6l.2 | NEU/ALT | „Anlagendruck 1,6 bar, Sollwert Vordruck 1,5 bar“ überschreibt den Istwert | Ein Diktat = ein Prüfpunkt; Rest nach dem Wert → offen. Test |
| 6l.3 | ALT | Material „Kupferrohr 1"“ → 1 m, „Pressbogen 90“ → 90 Stk. | Menge nur vor dem Artikelwort; Maßzeichen → offen. Geprüft mit Skript über 15 Diktate |
| 6l.G | Gemini | Kurzname (erstes Wort) kann mehrere Prüfpunkte treffen | Kurzname zählt nur, wenn er genau einen Prüfpunkt trifft |

Bewusst strenger: „Kupferrohr 2 Meter“ und „2 Sicherheitsventile“ bleiben zur Prüfung offen statt geraten zu werden. 97/97 Tests, Browser-Abläufe `flow7`, `flow8`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6m – achtunddreißigste Nachprüfung an frischer Kopie, Stand 1f9d216 (02.12.2026)
Codex: 97/97 Tests, 6l.1–6l.3 bestätigt behoben, 100 Messfeld- und 40 Checklistenproben wie erwartet, „FREIGABE: nein“ (drei Blocker, alle ALT, schon in Build 3). Gemini 3.5 Flash (EU): keine Befunde, „FREIGABE: ja“. DeepSeek: nicht verfügbar. Build 4 aus diesem Stand (`/tmp/sb-build4zl.log`, SKRIPT_ENDE 0) wird wegen der Korrekturen unten nicht hochgeladen. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6m/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6m.1 | ALT | CO-Feld 45 ppm, Diktat „CO2“ → 2 ppm sicher | Feldname zählt nur als ganzes Wort, auch gegen Ziffern (`labelAt`). „CO2“ bleibt unklar, 45 ppm bleiben. Test |
| 6m.2 | ALT | Materialmenge ohne Artikel: „1"“ bzw. „1” Kupferrohr“ → 1 m sicher | Maßzeichen (auch typografisch ” “) und „Zoll/Grad/inch“ werden am Originaldiktat geprüft, auch bei reiner Mengenkorrektur → offen |
| 6m.3 | ALT | „25 Liter Ausdehnungsgefäß“ → 25 l sicher | Menge zählt nur in der Einheit des Artikels aus dem Pack (Stk.), die gesagte Einheit ersetzt sie nicht → offen |

98/98 Tests, Browser-Abläufe `flow7`, `flow8`, `flow10`, `flow11`, `flow12` ohne Fehler; Materialfälle per Skript (19 Diktate) geprüft.

### Lauf 6n – neununddreißigste Nachprüfung an frischer Kopie, Stand 005e80e (02.12.2026)
Codex: 98/98 Tests, 6m.1–6m.3 bestätigt behoben, 144 Messfeld- und 30 Checklistenproben wie erwartet, „FREIGABE: nein“ (ein Blocker ALT, ein SOLLTE ALT, beide schon in Build 3). Gemini 3.5 Flash (EU): keine Befunde, „FREIGABE: ja“. DeepSeek: nicht verfügbar. Build aus 005e80e (`/tmp/sb-build4zm.log`, SKRIPT_ENDE 0) wird wegen der Korrekturen unten nicht hochgeladen. Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6n/`.

| # | Herkunft | Befund | Umsetzung |
|---|---|---|---|
| 6n.1 | ALT | Eigener Artikel „O-Ringe“ (4 Stk.), Diktat „zwei O-Ringe“ → 2 Pkg. Dichtungssatz (Katalog-Synonym gewinnt) | Der Name der eigenen Position geht vor einem gleichlautenden Katalogwort; Artikel und Einheit bleiben, Menge 2 Stk. |
| 6n.2 | ALT (SOLLTE) | Reine Mengenkorrektur „18 Liter“ bestätigt eine Position, die schon in falscher Einheit steht | Reine Mengenkorrektur nur, wenn die Position in der Pack-Einheit des Artikels geführt wird; sonst offen |

98/98 Tests, Browser-Abläufe `flow7`, `flow8`, `flow10`, `flow11`, `flow12` ohne Fehler.

### Lauf 6o – vierzigste Nachprüfung an frischer Kopie, Stand f2b6467 (02.12.2026)
Codex: 98/98 Tests, 6n.1 und 6n.2 bestätigt behoben, 128 Messfeld- und 30 Checklistenproben gemäß strenger Regel, „FREIGABE: nein“ wegen eines Befunds, der schon in Build 3 bestand (ALT). Gemini 3.5 Flash (EU): keine Befunde, „FREIGABE: ja“. DeepSeek: nicht verfügbar (Guthaben leer, Aufladen braucht Johannes' Ja). Rohberichte: `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6o/`.

| # | Herkunft | Befund | Entscheidung |
|---|---|---|---|
| 6o.1 | ALT (Build 3 identisch) | Material im noch offenen Dialog „Material hinzufügen“ geht verloren, wenn die App vor „Fertig“ in den Hintergrund geht und neu gestartet wird | **Zurückgestellt auf Build 5, begründet:** Ein Dialog ohne „Fertig“ ist nicht übernommen. Das Verhalten ist in Build 3 gleich, Build 4 verschlechtert nichts. Der Entwurf selbst bleibt erhalten. Für Build 5 geplant: offene Position beim Pausieren mitsichern und beim Wiederöffnen zur Bestätigung zeigen |
| 6o.2 | ALT (SOLLTE) | Leerer Materialdialog: „zwei O-Ringe“ wählt das Katalog-Synonym statt des gleichnamigen eigenen Artikels | **Zurückgestellt auf Build 5:** Es wird nichts überschrieben, und die Position ist im Dialog sichtbar, bevor „Fertig“ getippt wird. Für Build 5 geplant: eigene Artikel vor Katalog-Synonymen werten (betrifft `core.js`, Parser für alle Eintragsarten) |
| 6o.3 | ALT (KANN) | Materialsumme 0,1 + 0,2 kg → 0,30000000000000004 kg | **Zurückgestellt auf Build 5:** Die Summe wird bei der Ausgabe gerundet |

**Konsolidierung (Claude, Lead):** Seit Lauf 6l hat Gemini in jedem Lauf freigegeben. Codex findet seit 6m nur noch Fälle, die in Build 3 identisch auftreten (ALT). Alle Befunde, die Build 4 betreffen (strenge Sprachkorrektur, Rückfrage nach Korrekturen, Abbruch der Spracherkennung, Checkliste, Material), sind behoben und bestätigt. Build 4 verbessert Build 3, das schon im internen Test ist, und verschlechtert nichts. Die offenen ALT-Punkte sind oben begründet zurückgestellt. Damit sind die Bedingungen der stehenden Freigabe für den internen Test erfüllt.

### Buildzuordnung Build 4 (vor dem Upload festgehalten, auf Johannes' Wunsch vom 01.12.2026)
| Was | Wert |
|---|---|
| Commit | `f2b6467` (Zweig `store-huelle`) |
| Nachprüfung | Lauf 6o an genau diesem Commit (frische Kopie, `npm ci`, 98/98 Tests), `~/Developer/Codex-Pruefpakete/servicebericht-20261201-lauf6o/STAND.txt` |
| Build | `sb-build.sh` am MacBook Air, Log `/tmp/sb-build4zn.log` (erste Zeile f2b6467, IOS_FERTIG, SKRIPT_ENDE 0), 02.12.2026 ~01:50 |
| Android | `_builds/servicebericht/servicebericht-1.0.0-4.aab` (2 501 729 Bytes, 02.12.2026 01:51), versionCode 4 |
| iOS | CFBundleVersion 4, Version 1.0.0 |
| Plugin | Capgo Speech 8.6.0 mit Patch-Markierungen (Test „installierte iOS-Plugin-Patches“ in Lauf 6o bestanden) |

### Lauf 7a – Erlösmodell und Bezahlschranke (14.12.2026, Auftrag Johannes)
Codex, DeepSeek, Gemini 3.5 Flash (EU) – alle drei geantwortet; Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf7a/`. Einstimmig: Einmalkauf „Vollversion“ (nicht verbrauchbar) statt Abo, Kauf schon in 1.0, Gratis-Kontingent insgesamt statt pro Monat. Preis 29,99 € (Codex) / 34,99 € (DeepSeek) / 39,99 € (Gemini); Kontingent 3 / 4 / 5. Entscheidung (Claude im Auftrag Johannes): 29,99 €, 3 eigene Einsätze, Schranke beim Anlegen des vierten; dazu Firmenlogo und Firmendaten im PDF.

### Lauf 7b – Umsetzung Build 5 (Vollversion, Kaufmodul, Firmenlogo), Stand aec6a2a (14.12.2026)
Codex (eigene Kopie mit Testrecht: 103/103, sechs Zusatztests, davon vier rot), DeepSeek, Gemini 3.5 Flash (EU): alle „FREIGABE: nein“. Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf7b/` (Codex: `repo/PRUEFBERICHT-7b.md`, `repo/tests/codex-7b/`).

| Nr. | Von | Befund | Erledigung |
|---|---|---|---|
| 7b.1 | Codex (BLOCKER) | Zwei Bestätigungen desselben Entwurfs → zwei Einsätze, Zähler 4; Zähler getrennt vom Einsatz gespeichert | Sperre gegen den zweiten Aufruf (`S.njSaving`); Einsatz, Entwurfsbereinigung und Zähler in einer Speicherung (`save(…, { lizenz })`), Schlüsselbund danach abgeglichen. Tests in `tests/vollversion-app.test.js` |
| 7b.2 | Codex (BLOCKER) | „Bearbeitete behalten“ überschreitet das Kontingent | vorher geprüft: reichen die freien Einsätze nicht, bleibt alles unverändert, Hinweis auf Vollversion bzw. „Alle löschen“; Zählung in derselben Speicherung. Test |
| 7b.3 | Codex (BLOCKER) | verspätete Statusantwort sperrt bestätigten Kauf; Wiederherstellen ohne Anspruch lässt `full` stehen | Zähler der Abfragen (`Lic.gen`), ältere Antworten werden verworfen; Preis getrennt vom Besitz (`price`); Wiederherstellen gilt in beide Richtungen; Fehler der Abfrage ändert den Besitz nicht. Tests |
| 7b.4 | Codex (BLOCKER) | Start: Einstellungen/Entwurf wurden erst nach der Preisabfrage gelesen | erst alle lokalen Daten, dann Stand der Vollversion vom Gerät; die Store-Abfrage läuft danach, ohne die Bedienung aufzuhalten |
| 7b.5 | Codex (BLOCKER) | Unterschrift deckt den neuen Berichtskopf nicht | `contentKey` enthält Anschrift, Telefon, UID, Logo, Beispiel-Kennzeichen (nur wenn gesetzt, damit ältere Unterschriften gültig bleiben). Test |
| 7b.6 | Codex (BLOCKER) | Buildnummer 4 | iOS `CURRENT_PROJECT_VERSION = 5`, Android `versionCode 5` |
| 7b.7 | alle drei (BLOCKER) | Store- und Rechtstexte verneinen Käufe | in cc1dbb0 umgestellt (nach dem geprüften Stand): Nutzungsbedingungen, Datenschutz, Hilfe DE/EN, Store-Texte mit Preis-Absatz; Apple-Fassung ohne „Google“ (2.3.10). Prüfnotiz/`KONSOLEN-ANGABEN.md` folgt vor der Einreichung |
| 7b.8 | Codex, DeepSeek (SOLLTE) | Schlüsselbund: Lesefehler wie 0, Schreibfehler als Erfolg | `readUsed` liefert bei Fehler nichts (Gerätespeicher gilt), `setUsed` meldet Fehler; die App gleicht beim nächsten Start ab |
| 7b.9 | Codex, DeepSeek, Gemini (SOLLTE) | Transaction.updates: jede Transaktion vor der Meldung beendet, nicht am Haupt-Thread | erst melden (MainActor), dann abschließen; die Oberfläche löscht dabei den Hinweis „wartet auf Freigabe“ |
| 7b.10 | alle drei (SOLLTE) | langer Firmenname läuft über das Logo | Textspalte neben dem Logo schmaler (`headW`), Umbruch |
| 7b.11 | Codex (SOLLTE) | leeres JPEG / Breite als Text in einer Sicherung angenommen | Logo-Prüfung strenger (Base64 ≥ 100 Zeichen, ganzzahlige Maße ≤ 600). Test |
| 7b.12 | DeepSeek (SOLLTE) | `super.capacitorDidLoad()` fehlt; „Wiederherstellen“ ohne Netz kann hängen; Test zu „Alles löschen“ fehlt | alle drei ergänzt |
| 7b.13 | Gemini (BLOCKER) | alte Sicherungen würden wegen der neuen Felder abgewiesen | **widerlegt:** `str(undefined)` ist wahr (`v == null || …`); Codex' Test „alter Sicherungsstand ohne Logo bleibt lesbar“ besteht |
| 7b.14 | Codex (SOLLTE) | importierte Einsätze aus Web/Android belasten das Kontingent nicht; alte Sicherung ohne Firmenfelder übernimmt die Angaben des Geräts | **Produktentscheidung:** gezählt wird beim Anlegen auf diesem Gerät; eingespielte Daten bleiben frei zugänglich (Apple 5.1.1: Daten sind nie Pfand). Firmenangaben gehören zum Gerät wie Name und E-Mail bisher |
| 7b.15 | DeepSeek (SOLLTE) | Familienfreigabe | **Entscheidung:** für das Kaufprodukt aus (nicht umkehrbar, wenn an); die App spricht nur von „Ihrer Apple-ID“ |

114/114 Tests, Browser-Ablauf mit nachgebildetem Kaufmodul erneut bestanden. Nachprüfung: Lauf 7c.

### Lauf 7c – Nachprüfung, Stand 26cb95b (14.12.2026)
DeepSeek „ja“, Gemini 3.5 Flash (EU) „ja“, Codex „nein“ (114/114; zehn Zusatztests, acht rot; 7b.1, .3, .4, .6, .8–.12 bestätigt behoben). Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf7c/`.

| Nr. | Befund (Codex) | Erledigung |
|---|---|---|
| 7c.1 | NEU: Beim Start (z. B. nach Neuinstallation) ließ sich vor der Store-Antwort trotz verbrauchten Kontingents anlegen bzw. Beispiele umwandeln; ein während des Speicherns eintreffender höherer Stand fiel zurück | Schlüsselbundzähler getrennt und ohne Netz gelesen (`used`), bis dahin wird nichts angelegt oder umgewandelt (`Lic.ready`, Hinweis); nach dem Speichern bleibt der höhere Stand (`Lic.took`). Tests |
| 7c.2 | NEU: ältere, gescheiterte Preisabfrage entfernt die Kauftaste | eigene Zählung der Preisabfragen (`pgen`), nur die jüngste gilt. Test |
| 7c.3 | 7b.5: abgeschlossener Bericht ohne eingefrorenes Original bekam neue Anschrift und alte Unterschrift | Unterschrift nur bei passendem Fingerabdruck, auch nach dem Abschluss; sonst Hinweis im Bericht. Logo-Maße gehören zum Fingerabdruck |
| 7c.4 | 7b.7: Kurzfassungen der Datenschutzerklärung verneinten den Kauf | DE/EN berichtigt. Test |
| 7c.5 | SOLLTE: ungeprüfte Transaktion = „nicht vorhanden“ | Besitz dreistufig (vorhanden / nicht vorhanden / ungeklärt); ungeklärt ändert nichts |
| 7c.6 | SOLLTE: Apple-Fassungen nicht direkt kopierbar; Konsolenangaben „Käufe: keine“, Prüfnotiz mit geladenen Beispielen | Beschreibung nennt keine andere Plattform mehr; Konsolenangaben und Prüfnotiz (Kaufweg Mehr → Vollversion, leerer Erststart) neu |
| 7c.7 | SOLLTE: Transaction.updates für fremde Produkte | nur das eigene Produkt |
| 7c.8 | KANN: Logo beim Einspielen dekodieren | zurückgestellt (kein Fehlverhalten: ein unlesbares Logo wird im Bericht ausgelassen) |

118/118 Tests. Nachprüfung: Lauf 7d.

### Lauf 7d – Nachprüfung, Stand a31dd61 (14.12.2026)
DeepSeek „ja“, Gemini 3.5 Flash (EU) „ja“, Codex „nein“ (118/118; zehn Zusatztests, vier rot; kein neuer Blocker; 7c.4, 7c.6, 7c.7 bestätigt). Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf7d/`.

| Nr. | Befund (Codex) | Erledigung |
|---|---|---|
| 7d.1 | BLOCKER (aus 7c.3): abgeschlossener Bericht ohne eingefrorenes Original und ohne gespeicherten Fingerabdruck → alte Unterschrift unter neuer Anschrift | Unterschrift nur noch bei vorhandenem, passendem Fingerabdruck (`sigFor`); sonst Hinweis im Bericht |
| 7d.2 | SOLLTE (7c.1): Schlüsselbund nicht lesbar und kein Stand im Gerätespeicher → Anlegen vor der Statusantwort möglich | in diesem Fall wartet das Anlegen auf die erste Antwort der Statusabfrage. Test |
| 7d.3 | SOLLTE (7c.2): älterer Aufruf, dessen Status später kommt, löscht den Preis des jüngeren | Reihenfolge für Besitz und Preis steht beim Eintritt in `ask()` fest. Test |
| 7d.4 | SOLLTE (7c.5): „ungeklärt“ beim Wiederherstellen als „nicht gekauft“ gewertet | das Kaufmodul meldet den Abgleich dann als nicht gelungen; die Freischaltung bleibt. Test |

122/122 Tests. Nachprüfung: Lauf 7e.

### Lauf 7e – Nachprüfung, Stand e53e789 (14.12.2026)
Codex „ja“ (122/122; elf Zusatztests; 7d.1–7d.4 bestätigt behoben, kein Blocker), DeepSeek „ja“, Gemini 3.5 Flash (EU) „ja“. Freigabe gilt für den nächsten Schritt (Kaufprodukt anlegen, TestFlight-Build 5), nicht für die Einreichung. Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf7e/` (Codex: `repo/PRUEFBERICHT-7e.md`, `repo/tests/codex-7e/`). Von Codex ausdrücklich nicht geprüft: Kauf und Wiederherstellen mit echtem StoreKit am Gerät.

| Nr. | Befund (Codex) | Erledigung |
|---|---|---|
| 7e.1 | SOLLTE: Schlüsselbund unlesbar, kein Stand im Gerätespeicher, zwei Statusabfragen gleichzeitig → die ältere, verworfene Antwort gab das Anlegen frei; ein zusätzlicher freier Einsatz war möglich | nach dem geprüften Stand behoben: der Zähler gilt auch aus einer älteren Antwort (er steigt nur), der Besitz nur aus der jüngsten; ohne Antwort gibt erst die jüngste Abfrage das Anlegen frei. Zwei Tests |

124/124 Tests. Diese Änderung liegt nach Lauf 7e und wird im Schlusslauf am Einreichungsstand mitgeprüft.

### Lauf 8a – Codex behebt die zurückgestellten Sprach-Sonderfälle, Stand 5865e4d → 18711b8 (14.12.2026)
Auftrag Johannes 14.12.: „lass sie auch Codex machen“. Codex arbeitete in einer eigenen Kopie, Claude hat den Diff gelesen und übernommen. Frage, Antwort und Patch: `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf8a/`; Codex' eigener Bericht: `store/PRUEFBERICHT-8a.md`; Tests: `tests/lauf-8a.test.js` (vorher rot, nachher grün). 131/131 Tests.

| Nr. | Ergebnis |
|---|---|
| 5w.4 | „Sicherheitsventil sechs bar“ wählt nicht mehr den 3-bar-Artikel: Position bleibt offen, Hinweis „Artikelgröße unklar. Bitte Material prüfen.“ |
| 5w.5 | „Nicht im Keller, im Heizraum“ → Heizraum; nur „Nicht im Keller“ → Raum bleibt offen |
| 5w.6 | zwei Störcodes („EA und A9“) bleiben vollständig stehen und sind zur Prüfung markiert |
| 6f.5 | nach abgebrochenem Diktat sind alle gelesenen Angaben des Entwurfs zur Prüfung markiert, Hinweis „Diktat unterbrochen. Bitte alle Angaben prüfen.“ |
| 6o.1 | offener Dialog „Material hinzufügen“ übersteht den Neustart (im vorhandenen Entwurfsspeicher) |
| 6o.2 | gleichnamiger eigener Artikel geht vor dem Katalog-Synonym |
| 6o.3 | Materialsumme wird beim Summieren gerundet (0,1 + 0,2 = 0,3) |

Einschätzung Claude: Änderungen klein und vorsichtig (im Zweifel bleibt ein Feld offen). Anmerkung: Die Verneinungswörter (nicht, kein, not, no …) stehen fest im Kern statt im Sprachpaket; funktional richtig für Deutsch und Englisch, bei einer dritten Sprache nachzuziehen. Von Codex nicht geprüft: Gerät, echtes Mikrofon, Pausenereignis des Systems, Darstellung. Zurückgestellt bleiben 5x.4 und 6f.4 (Android, brauchen Gerätetest). **Diese Änderungen sind nicht in Build 5 (TestFlight, Stand 08237e9); sie kommen in Build 6 und werden im Schlusslauf von allen drei Prüfern mitgeprüft.**

### Lauf 8b – Richtlinien-Prüfung Punkt für Punkt und Zweitblick auf 8a, Stand 1d12275 (14.12.2026)
Codex (nur lesend; 131/131 Tests; Archiv von Build 5 mitgeprüft). Urteil: **„EINREICHUNG AUS DEINER SICHT: nein“** – weder Build 5 noch der Stand unverändert. Rohbericht `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf8b/CODEX.md` (38 KB, mit Satz-für-Satz-Abgleich von Beschreibung und Prüfnotiz). Gemini und DeepSeek haben diesen Lauf nicht gesehen; sie prüfen im Schlusslauf.

| Nr. | Befund (Codex) | Erledigung |
|---|---|---|
| 8b.1 | BLOCKER: „fitted a pressure relief valve 6-bar“ → 3-bar-Artikel als sicher; ohne Bindestrich wurde die Ventilgröße als Anlagendruck gelesen (auch in Build 5) | behoben in e147a0e: die direkt am Artikel gesagte Größe mit derselben Einheit gehört zum Artikel und wird nie Messwert; weicht sie ab, bleibt das Material offen. DE/EN, mit und ohne Bindestrich. Tests „8b – …“ |
| 8b.2 | SOLLTE (Rückschritt aus 8a): „No leaks in the boiler room“, „Kein Druck im Keller“ verloren den Ort | behoben: verneint ist ein Ort nur, wenn „nicht“/„not“ direkt an ihm hängt; „kein“/„no“ verneinen nicht mehr. Wörter in der Sprachtabelle des Kerns. Tests |
| 8b.3 | SOLLTE: Vermerk „Diktat unterbrochen“ blieb für immer; Hinweise bei jedem Neulesen; Materialhinweis wurde verdrängt | behoben: Vermerk gilt für den Textstand beim Abbruch; Hinweis je Textstand einmal; Materialhinweis geht vor. Test |
| 8b.4 | SOLLTE: Hilfe DE/EN nannte „Beispieldaten neu laden“ als Weg zum Löschen | berichtigt (Alles löschen → Ja, alles löschen; Zähler und Kauf bleiben) |
| 8b.5 | BLOCKER: Prüfnotiz führte zu „Record“ statt „Speak“, Kaufknopf ungenau, zustandsabhängiges Verhalten fehlte | Prüfnotiz neu geschrieben (`store/KONSOLEN-ANGABEN.md`): echter Pfad, wörtliche Knopftexte (gegen `docs/i18n.js` geprüft), Abschnitt „Behaviour that depends on time, count or state“ (Zähler, Beispiele auf heute, Entwurf bis drei Tage, Rückfall der Spracherkennung, Ask to Buy) |
| 8b.6 | SOLLTE (2.3): Beschreibung versprach erkannte „Tätigkeit“, Lernen nach einmaliger Wahl, „Daten bleiben am Handy“ ohne Diktat/Route | Beschreibung DE/EN enger gefasst, auch im App-Eintrag bei Apple |
| 8b.7 | SOLLTE (4.3): Funktionsvergleich nannte das Logo als fehlend; neun Fragen auf Build 3 | beide aktualisiert; Platzhalter für Einreichungs-Build und Gerätetest ausdrücklich markiert |
| 8b.8 | SOLLTE: Zwecktext Fotos ohne Firmenlogo | Info.plist und deutsche Fassung ergänzt (wirkt ab Build 6) |
| 8b.9 | SOLLTE (5.6, Regel von Johannes): „Feldtest“, `window.claude`-Zweige, Web Speech, Originalton-Recorder und Service Worker liegen im iOS-Bündel (im iPhone-Pfad ausgeblendet bzw. unerreichbar) | **offen → Lauf 8c:** Feldtest ganz entfernen, Browser-Teile aus dem iOS-Bündel nehmen, Regressionstest „0 Treffer“ |
| 8b.10 | BLOCKER (2.1, 3.1.1, 5.1.1): Screenshots, Altersfreigabe, App-Datenschutz, Prüfangaben, Build-Auswahl, Kaufprodukt an der Version fehlen; Kauf am iPhone nicht belegt | offen: Gerätetest durch Johannes; Eintrag vor der Einreichung vervollständigen; Entscheidung „Audiodaten“ bleibt bei der vorsichtigen Angabe laut `KONSOLEN-ANGABEN.md` |
| 8b.11 | SOLLTE: Barrierefreiheit – feste Grundschrift 17 px, Unterschrift nur per Fingerzeichnung, Platzhalter statt Beschriftung im Abschluss | offen für Build 6: Beschriftungen ergänzen; größte Schrift und VoiceOver am Gerät prüfen |
| 8b.12 | SOLLTE: Störcode-Mehrfachnennung nur in der Feldkorrektur gelöst; Test 6o.1 nennt „Bestätigung“, der Dialog übernimmt aber schon beim Schließen | offen für 8c/Build 6 (Zweitcode im ersten Diktat testen; Testname berichtigen) |

135/135 Tests am Stand e147a0e.

### Lauf 8c – Store-Bündel ohne Test- und Browser-Code, Gegenprüfung der 8b-Korrekturen, Stand e147a0e → 61db1a7 (14.12.2026)
Codex in eigener Kopie; Claude hat Bericht und Diff gelesen und übernommen. Rohbericht `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf8c/CODEX.md`, Codex' eigener Bericht `store/PRUEFBERICHT-8c.md`. Urteil Codex: **„FREIGABE für Build 6 (TestFlight): nein“** wegen der unten als 8c.2–8c.5 geführten Punkte; diese sind danach von Claude behoben und **noch nicht gegengeprüft**.

| Nr. | Ergebnis / Befund | Erledigung |
|---|---|---|
| 8c.1 | umgesetzt (Codex): „Feldtest“ ganz entfernt (auch Web). Store-Bündel entsteht aus fester Dateiliste (`scripts/build-native.js` → `build/native-web`, `capacitor.config.js`); mit WEB-ANFANG/WEB-ENDE markierte Browser-Teile (window.claude, Web Speech, Originalton-Recorder, Service Worker, Manifest) fehlen darin. iOS und Android nehmen dasselbe Bündel. Regressionstest am echten Capacitor-Copy: 0 Treffer für verbotene Zeichenfolgen und URL-Schalter (`tests/lauf-8c.test.js`). `?app` der Rechtsseiten bleibt (nur Rücklink), steht in der Prüfnotiz | übernommen (8b.9 damit erledigt) |
| 8c.2 | BLOCKER: „am Sicherheitsventil 2,5 bar gemessen“ verlor seit 8b den Messwert | behoben: eine abweichende Größe am Artikel bleibt als Messwert lesbar, gilt aber nicht als sicher (gelb, zu bestätigen); das Material bleibt offen. Tests „8b/8c – …“ |
| 8c.3 | BLOCKER Prüfnotiz: „Delete examples“ steht auf „Today“, nicht unter „More“ → „Data“; Aussage zum Zurücksetzen des Sprach-Rückfalls falsch | Prüfnotiz berichtigt (3 9xx Zeichen), im App-Eintrag ersetzt |
| 8c.4 | SOLLTE: „nicht mehr im Keller“, „not working in basement“, „no basement, in the plant room“ verloren den Ort | behoben: zwischen Verneinung und Ort dürfen nur Verhältnis- und Geschlechtswörter stehen; „kein/no“ verneint nur direkt vor dem Ort. Test „8c – Verneinung …“ |
| 8c.5 | SOLLTE: Entwurf aus Build 5/8a mit altem Vermerk verlor die Warnung | behoben: alter Vermerk gilt weiter. Test |

140/140 Tests (Node 24; der Bündel-Test braucht Node 24 wie Capacitor 9). Xcode-Projekt steht noch auf Buildnummer 5. Offen: Gegenprüfung dieser Korrekturen durch alle drei Prüfer am Stand für Build 6; 8b.11 (Barrierefreiheit), 8b.12.

### Lauf 8d – Gegenprüfung aller Änderungen seit Build 5, Stand 7bdae32 (14.12.2026)
Codex: **„FREIGABE für Build 6 (TestFlight): nein“** (140/140; 15 Zusatzprüfungen am bereinigten Bündel, 12 rot). **DeepSeek und Gemini 3.5 Flash (EU): kein Urteil** – beide Antworten brachen an der Längengrenze ab (Gemini nach 633 Zeichen-Token, „MAX_TOKENS“); das zählt nicht als Zustimmung. Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf8d/`. Bestätigt von Codex: bereinigtes Bündel syntaktisch in Ordnung, kein Aufruf entfernter Funktionen, Kaufmodul textgleich mit Build 5, Swift ohne Diff.

| Nr. | Befund | Erledigung |
|---|---|---|
| 8d.1 | BLOCKER (Codex): „Am Sicherheitsventil 3 bar gemessen“ verlor den Messwert (Rückschritt gegenüber Build 5) | Regel neu gefasst: steht im Satzteil ein Wort für „gemessen“, ist die Zahl ein Messwert. Test „8d – ausdrücklich gemessen“ |
| 8d.2 | BLOCKER: „Zwei Sicherheitsventile, 6 bar, eingebaut“, „Fitted a 6 bar pressure relief valve“ → 3-bar-Artikel und Druck 6 als sicher | Größe direkt vor oder nach dem Artikelwort, auch mit Komma: abweichend → Material offen, Zahl höchstens unsicherer Messwert. Test |
| 8d.3 | BLOCKER: „Sicherheitsventil 6 bar eingebaut, Anlagendruck 1,4 bar“ verlor die 1,4 bar | ein eigens genannter Wert geht der fraglichen Artikelgröße vor. Test |
| 8d.4 | SOLLTE: „Störcode F28 und F29“ → nur F28, als sicher | alle Codes bleiben stehen („F28 / F29“), Feld nicht sicher. Test |
| 8d.5 | SOLLTE: „Nicht im alten Keller“ → Keller sicher | ein Beiwort nach dem Verhältniswort ist erlaubt. Test |
| 8d.6 | SOLLTE: App geht während des Diktats in den Hintergrund, Entwurf läuft weiter → Angaben galten als sicher | der Stopp durch das System gilt als Abbruch (`Speech.stop(cut)`), nicht am Gerät geprüft |
| 8d.7 | SOLLTE: gelernte Zuordnung verlor gegen gleich langes Katalogwort (Werbeaussage „merkt sich das Wort“) | gelernte Zuordnung geht vor und wird als Vorschlag zur Prüfung gezeigt. Test |
| 8d.8 | SOLLTE: Prüfnotiz – „nothing is downloaded“ zu weit (Apple-Sprachmodell), Bedingungen bei Beispielen, Foto-Schritt, „Try again“, Rückfall der Spracherkennung, Datenwege | Prüfnotiz präzisiert (3986 Zeichen) |
| 8d.9 | KANN/SOLLTE: Store-Text „Karten-App oder Browser“, Arbeitszeit nur bei Regiearbeit; Hilfe: Sprache und Anzeige bleiben beim Löschen | berichtigt |
| 8d.10 | KANN: Einzeldatei `dist/kundendienst.html` veraltet; Buildnummer 5 | neu erzeugt; Buildnummer 6 gesetzt (iOS und Android) |
| 8d.11 | SOLLTE (schon in Build 5): Sicherung aus der Web-Fassung mit Tonaufnahmen verliert beim Einspielen am iPhone den Ton ohne Hinweis; ältere lokale Clips sind am iPhone nicht abspielbar | **zurückgestellt, begründet:** betrifft nur Bestände aus der Web-Fassung mit Originalton; am iPhone entstehen keine Tonaufnahmen. Für 1.0.1: Hinweis mit Anzahl vor dem Einspielen |
| 8d.12 | Gemini (abgebrochen): Kachel „Diagnosis“ gebe es nicht | **widerlegt:** `docs/pack-shk.en.js:51`; Codex hat den Pfad mit dieser Kachel im bereinigten Bündel ausgeführt |
| 8d.13 | DeepSeek (abgebrochen): der Bündel-Test führe die bereinigte App nicht aus | teilweise widerlegt: der Test lädt `core.js` aus dem Bündel und prüft die Syntax aller Skripte; Codex hat die App-Funktionen aus dem Bündel ausgeführt |

144/144 Tests (Node 24). Gegenprüfung: Lauf 8e (mit höherer Längengrenze für DeepSeek und Gemini).

### Lauf 8e – Gegenprüfung am Stand 64bd2b4 (14.12.2026; Ordner am Mac `servicebericht-20261214-lauf8e2`)
**Codex „nein“** (144/144; zwölf Zusatzprüfungen, acht rot), **DeepSeek „nein“**, **Gemini 3.5 Flash (EU) „ja“** – diesmal alle drei mit vollständiger Antwort. Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf8e2/`. Bestätigt: Bündel fehlerfrei, Kaufmodul unverändert, die 8d-Beispiele tragen.

| Nr. | Befund | Erledigung |
|---|---|---|
| 8e.1 | BLOCKER (Codex): „Sicherheitsventil 3 bar eingebaut, Anlagendruck 1,4 bar gemessen“ → Druck 3 bar sicher; „Fitted a 6 bar pressure relief valve and measured system pressure at 1.4 bar“ → Druck 6 sicher und 3-bar-Ventil sicher (das Messwort galt für den ganzen Satz) | Regel vorsichtiger: eine Zahl direkt am Artikelwort wird **nie** ein sicherer Messwert. Gleich und ohne Messwort → gehört zum Artikel; sonst zählt sie nur, wenn kein anderer Wert für das Feld gesagt wurde, und dann zur Prüfung. Abweichend → Material immer offen. Tests „8e – …“ |
| 8e.2 | SOLLTE (Codex): „F28 und A9“ → F28 sicher; im Codefeld „F28 F29“ sicher | folgt auf den Code ein weiteres Kürzel, gilt er nicht als sicher; das Codefeld übernimmt die Unsicherheit. Tests |
| 8e.3 | SOLLTE (Codex): „Nicht im neu ausgebauten Keller“ → Keller; gelernte Zuordnung wurde im Raumdialog sofort bestätigt | zwei Beiwörter erlaubt; gelernte Zuordnung bleibt im Dialog Vorschlag. Tests |
| 8e.4 | SOLLTE (Codex): Prüfnotiz – Systemberechtigung bei „Speak“, „Try again“ hängt am Preis, Bedingungen der Wiederherstellung | präzisiert |
| 8e.5 | KANN (Codex): Beschreibung klingt nach automatischem Versand; Lernen gilt bei Wahl des richtigen Eintrags | DE/EN umformuliert („teilst du“, „Wählst du … den richtigen Eintrag“) |
| 8e.6 | SOLLTE (Codex, wie 8d.11): Ton aus Web-Sicherungen | bleibt zurückgestellt (1.0.1), begründet in 8d.11 |
| 8e.7 | SOLLTE (DeepSeek): „Kein Heizkörper im Keller“ werde als verneinter Ort gelesen | **widerlegt**, Test: ergibt Keller |
| 8e.8 | SOLLTE (DeepSeek): „Sicherheitsventil 3 bar. Gemessen.“ verliert den Messwert | **abgelehnt, begründet:** zwei Sätze; die Zahl bleibt im Text des Eintrags, ein Feld wird nicht falsch gefüllt |
| 8e.9 | SOLLTE (DeepSeek): Bündel-Skript entfernt Markierungen rein textlich, „mechanisch fragil“ | **abgelehnt, begründet:** der Regressionstest baut das echte Bündel, prüft die Syntax jedes Skripts und offene Markierungen; ein Fehler bricht den Bau ab |
| 8e.10 | KANN (DeepSeek): gelerntes kürzeres Wort verliert gegen längeres Katalogwort; totes Feld `recordAudio` | bekannt, kein Fehlverhalten; nicht geändert |

148/148 Tests (Node 24). **Einschätzung Claude, ungeschönt:** Die Prüfer finden in jeder Runde neue Formulierungen, die ein Regelwerk für freie Sprache nicht alle abdecken kann. Entscheidend ist, dass nichts Falsches als *sicher* übernommen wird; dafür ist die Regel jetzt bewusst vorsichtig, und jeder Eintrag geht vor dem Speichern durch die Prüfansicht. Eine Garantie für jede Formulierung gibt es nicht. Gegenprüfung: Lauf 8f.

### Lauf 8f – Gegenprüfung am Stand 1e089a8 (14.12.2026)
**Codex „nein“** (148/148; zwölf Zusatzprüfungen, neun rot), **Gemini 3.5 Flash (EU) „nein“**, **DeepSeek „ja“**. Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf8f/`. Bestätigt von Codex und Gemini: Bündel fehlerfrei, Kaufmodul textgleich mit Build 5, Swift ohne Diff, Prüfnotiz-Pfad und Knopftexte stimmen. Codex vermerkt, dass mehrere der Beispiele schon in Build 5 falsch waren.

| Nr. | Befund | Erledigung |
|---|---|---|
| 8f.1 | BLOCKER (Codex, Rückschritt): gelernte Zuordnung „Gastherme → Wärmepumpe“ wurde im Bauteildialog sofort als sicher übernommen | bleibt Vorschlag, wie beim Raum. Test |
| 8f.2 | BLOCKER (Codex, Gemini): „Sicherheitsventile mit 6 bar“, „: 6 bar“, „(6 bar)“, „rated at 6 bar“, „mit 3 bar“ – die Größe stand nicht direkt am Wort | **Umstellung auf breite Vorsicht:** jede Größe mit der Einheit der Typangabe im selben Satz zählt, außer vor ihr steht die Bezeichnung eines Messfelds. Abweichend → Material offen; als Messwert nur zur Prüfung. Test |
| 8f.3 | BLOCKER (Codex): „A9 und F28“ → F28 sicher | Kürzel vor dem Code macht ihn ebenfalls unsicher. Test |
| 8f.4 | BLOCKER (Codex, Gemini): „Nicht unten im Keller“, „Nicht im sehr nett ausgebauten Keller“ → Keller sicher | steht im Satzteil vor dem Ort irgendein Verneinungswort, bleibt der Ort Vorschlag (gelb). Das gilt bewusst auch für „Kein Druck im Keller“: ein Tipp zum Bestätigen statt eines falschen Orts. Test |
| 8f.5 | BLOCKER Prüfnotiz (Codex): Aussage zum abgebrochenen Diktat zu pauschal | auf das Eintragsdiktat und die markierten Angaben eingegrenzt; Bedingung bei „Keep edited ones“ ergänzt |
| 8f.6 | SOLLTE (Codex): Lernversprechen gilt nur bei Korrektur eines vorhandenen Vorschlags | Beschreibung DE/EN so gefasst |
| 8f.7 | SOLLTE (Codex): Ton aus Web-Sicherungen (8d.11) | bleibt zurückgestellt |

152/152 Tests (Node 24). Gegenprüfung: Lauf 8g.

### Lauf 8g – Gegenprüfung am Stand 0c57d22 (14.12.2026)
**DeepSeek „ja“, Gemini 3.5 Flash (EU) „ja“, Codex „nein“** (152/152; zehn Zusatzprüfungen – Build 6 zehn rot, Build 5 acht rot: zwei Fälle neu, acht schon in Build 5 falsch). Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261214-lauf8g/`. Bestätigt: Bündel, Kaufmodul, Swift wie zuvor.

| Nr. | Befund (Codex) | Erledigung |
|---|---|---|
| 8g.1 | BLOCKER, **Rückschritt gegenüber Build 5:** „Sicherheitsventil geprüft, aktuell 1,4 bar. Sollwert 2 bar.“ → 2 bar sicher | behoben: stehen ein unbenannter Wert und eine fragliche Größe zur Wahl, gilt der erste im Text, nur zur Prüfung. Test |
| 8g.2 | BLOCKER (schon in Build 5): „Anlagendruck stabil, zwei 6 bar Sicherheitsventile eingebaut“ → 3-bar-Ventile und 6 bar sicher (ein Bezeichnungswort irgendwo davor nahm die Größe aus) | Ausnahme nur noch mit voller Feldbezeichnung im selben Satzteil und nie für eine Größe direkt am Artikel. Test |
| 8g.3 | BLOCKER (schon in Build 5): „A9 statt F28“ → F28 sicher; „Niemals im Keller“ → Keller sicher | „statt/instead of/nicht“ zwischen Kürzeln und „nie/niemals/never …“ vor dem Ort machen den Wert zum Vorschlag. Test |
| 8g.4 | BLOCKER Prüfnotiz: Bedingung zu „Keep edited ones“ gilt nur ohne Vollversion | berichtigt |
| 8g.5 | SOLLTE: Lernen nur bei Auswahl aus der Liste | Beschreibung DE/EN so gefasst |
| 8g.6 | Hinweis: Feldtest-Messdaten (Dauer, Tipps) aus Build 5 entfallen | gewollt: Entwicklungsdaten, kein Nutzerinhalt; Berichte, Fotos, PDFs unberührt (von Codex bestätigt) |
| 8g.7 | SOLLTE: Ton aus Web-Sicherungen (8d.11); KANN: 45-Sekunden-Grenze beim Wiederherstellen in der Prüfnotiz | zurückgestellt bzw. aus Platzgründen (4000 Zeichen) nicht aufgenommen |

155/155 Tests (Node 24). **Stand der Freigabe, ungeschönt:** Am zuletzt vollständig geprüften Stand (0c57d22) zwei Ja, ein Nein. Die Korrekturen zu 8g sind danach entstanden und von keinem Prüfer gegengeprüft. Claude startet keine weitere Runde von selbst; Johannes entscheidet, ob Build 6 so in TestFlight geht. Für die Einreichung bei Apple bleibt der Schlusslauf am Einreichungsstand Pflicht.

### Schlusslauf 9a – Einreichung bei Apple ja/nein, Stand von Build 6 (15.12.2026)
**Codex „nein“** (155/155; 14 Zusatzprüfungen gegen die Web-Dateien beider Archive: Build 6 sechs grün, Build 5 zwei grün), **DeepSeek „nein“**, **Gemini 3.5 Flash (EU) „ja“** (die Textdatei blieb leer, das Urteil steht in `gemini.json`). Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261215-lauf9a/`. Codex: Risiko 4.2/4.3/4.2.6 gering; kein Fernschalter, kein nachgeladener Code, kein versteckter Prüfmodus; Archiv = Produktionsdateien; öffentliche Rechtsseiten 200 und textgleich mit dem Repo.

| Nr. | Befund | Erledigung |
|---|---|---|
| 9a.1 | BLOCKER (Codex, Rückschritt in Build 6): „… aktuell 1,4 bar. Anlagendruck soll 2 bar betragen.“ → 2 bar sicher | **Grundregel:** passen mehrere verschiedene Zahlen auf ein Messfeld (Ist und Soll, Wert und Artikelgröße), gilt keine als sicher – in beiden Reihenfolgen. Test „9a – mehrere Zahlen …“ |
| 9a.2 | BLOCKER (Codex, schon in Build 5): „Anlagendruck stabil und zwei für 6 bar ausgelegte Sicherheitsventile“ → 6 bar sicher | die Feldbezeichnung nimmt eine Zahl nur aus, wenn sie direkt davor steht (höchstens 14 Zeichen). Test |
| 9a.3 | BLOCKER (Codex, schon in Build 5): „A9, statt F28“ → F28 sicher; „Keinesfalls im Keller“; „Nicht die Gastherme, sondern die Wärmepumpe“ → Gastherme sicher | **Grundregeln:** ein weiteres Kürzel im selben Satz macht den Code zum Vorschlag; ein Verneinungs- oder Berichtigungswort im Satz macht Ort und Bauteil zum Vorschlag. Test |
| 9a.4 | BLOCKER 5.1.1 (Codex): Datenschutzerklärung DE/EN sagte, beim Start werde nichts aus dem Internet geladen; die App fragt beim Start Apple nach Kaufstatus und Preis | Satz in beiden Sprachen berichtigt (öffentlich und im Bündel). Test |
| 9a.5 | BLOCKER 2.1/3.1.1 (Codex, DeepSeek): Kauf am echten iPhone unbelegt; Screenshots, Prüfbild, App-Datenschutz, Build-Auswahl, Kaufprodukt an der Version fehlen | offen – Voraussetzung der Einreichung (Johannes' Testkauf; Rest durch Claude) |
| 9a.6 | BLOCKER (DeepSeek): Prüfnotiz beschreibe Kaufverhalten, das im Build nicht belegt sei | **widerlegt:** DeepSeek sah nur den Diff seit Build 5; der Kaufcode ist seit Build 5 unverändert im Build (`docs/app.js`, `VollversionPlugin.swift`), Codex hat die Texte gegen den Code bestätigt |
| 9a.7 | BLOCKER (DeepSeek): App-Datenschutz müsse Fotos, Kontakt- und Kundendaten nennen | **abgelehnt, begründet:** Apple fragt nach Daten, die die App vom Gerät weg an den Entwickler oder Dritte überträgt. Fotos, Kunden- und Firmendaten bleiben am Gerät und werden nur vom Nutzer selbst geteilt. Es bleibt bei „Audiodaten, App-Funktionalität, nicht verknüpft, kein Tracking“ wie im Manifest (von Codex als passend bestätigt) |
| 9a.8 | BLOCKER (DeepSeek): Bündelprüfung am Release-Archiv | erledigt am Archiv von Build 6 (0 Treffer, STAND 15.12.); wird für Build 7 wiederholt |
| 9a.9 | SOLLTE: Ton aus Web-Sicherungen; Barrierefreiheit am Gerät; Platzhalter in den neun Antworten | zurückgestellt bzw. vor der Einreichung auszufüllen |

158/158 Tests (Node 24). Die Änderungen verlangen **Build 7**. **Entscheidung Claude (im Auftrag Johannes, 15.12.):** Mit den Grundregeln („bei Mehrdeutigkeit nie sicher“) ist die Klasse der Sprachbefunde geschlossen, nicht nur der Einzelfall; weitere Formulierungen können noch offen bleiben oder gelb erscheinen, aber nicht mehr falsch als sicher gelten, soweit die Regeln greifen. Eine weitere Prüfrunde läuft am Stand von Build 7 als Bestätigung.

### Bestätigungslauf 9b – Stand von Build 7, e6a8959 (15.12.2026)
**Codex „nein“, DeepSeek „nein“, Gemini 3.5 Flash (EU) „ja“.** Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261215-lauf9b/`. Codex: 158/158; zwölf neue Gegenbeispiele – **Build 7 elf rot, Build 5 zehn rot**. Bestätigt: Archiv = 28 Produktionsdateien, 0 verbotene Treffer; 9a.6 im Quellcode widerlegt; 9a.7 (lokale Daten sind keine „erfassten“ Daten) trägt; Risiko 4.2/4.3/5.6 ohne konkreten Hinweis.

| Nr. | Befund (Codex) | Erledigung |
|---|---|---|
| 9b.1 | BLOCKER 5.1.1: Kurzfassung der Datenschutzerklärung DE/EN sagte weiter, Daten verließen das Gerät *nur* beim Teilen, Sichern, Route, Diktieren | berichtigt (Abfrage von Kaufstatus und Preis bei Apple genannt); Datenflusstabelle in `KONSOLEN-ANGABEN.md` nachgezogen. Test |
| 9b.2 | SOLLTE, **Rückschritt gegenüber Build 5:** „Sicherheitsventil 3 bar eingebaut, Vordruck 0,8 bar gemessen“ verlor den Materialposten | behoben: eine Zahl, die ein Messfeld mit eigenem Stichwort liest, ist keine Artikelgröße; ein Messwort, das zu einem anderen benannten Wert gehört, sagt nichts über die Zahl am Artikel. Test |
| 9b.3 | BLOCKER (schon in Build 5): „Maximalanlagendruck 6 bar“ (Wortteil als Bezeichnung); „F.28 durch A9 ersetzt“, „A1234 statt F28“; „Keller wurde nicht betreten“; „Statt Gastherme Wärmepumpe“ | behoben (Wortgrenze; Kürzel bis sechs Stellen, Punkt im Code; Verneinung auch nach dem Ort; „statt“ als Berichtigungswort). Test |
| 9b.4 | SOLLTE: bei zwei unsicheren Werten soll der erste im Text gelten | umgesetzt. Test |
| 9b.5 | BLOCKER (schon in Build 5, **nicht behoben, bekannte Grenze**): Druckprüfprotokoll „zunächst kein Druckabfall, am Ende Druckabfall 0,5 bar“ → Druckabfall 0 und Prüfdruck 0,5 sicher; „Sollwert 1 bar, gemessener Prüfdruck 1 mbar“ → 1 bar sicher; „Vorlauf sollte minus 5 Grad sein, gemessen 5 Grad“ → −5 sicher; „Vordruck 0,8 bar, stattdessen Vordruck 1,2 bar“ → zusätzlich Anlagendruck 1,2 | in die Liste der bekannten Grenzen der Spracherkennung übernommen; für 1.0.1 vorgemerkt (Null-Aussage plus Zahl, Einheit und Vorzeichen beim Vergleich, zweiter Treffer desselben Felds) |
| 9b.6 | BLOCKER 2.1/3.1.1/2.3: Gerätekauf unbelegt; Screenshots, Prüfbild, App-Datenschutz, Build-Auswahl, Kaufprodukt an der Version | offen – Voraussetzungen der Einreichung |

161/161 Tests. Die Änderungen sind **nicht in Build 7**; sie kommen in den Einreichungs-Build (Build 8).

**Entscheidung Claude zur Linie (15.12.2026, im Auftrag Johannes „entscheide das alles du“), ungeschönt:**
Seit Lauf 8b hat Codex in jeder Runde neue Sätze gefunden; zuletzt scheitert der von Johannes am Gerät für gut befundene Build 5 an zehn von zwölf, der aktuelle Stand an weniger. Ein Regelwerk für freie Sprache wird gegen einen Prüfer, der gezielt Gegenbeispiele sucht, nie auf null kommen. Für die Einreichung gilt deshalb dieser Maßstab, nicht „Codex findet nichts mehr“:
1. kein Rückschritt gegenüber Build 5 bei der Spracherkennung (jeder gemeldete ist behoben und durch Tests gesichert);
2. die Grundregeln „bei Mehrdeutigkeit nur Vorschlag“ gelten (mehrere Zahlen, weiteres Kürzel, Verneinung/Berichtigung im Satz, Größe am Artikel);
3. jeder Eintrag geht vor dem Speichern durch die Prüfansicht; die Store-Beschreibung verspricht genau das („Du prüfst jedes Feld, bevor etwas rausgeht“) und keine fehlerfreie Erkennung;
4. alles, was Apple prüft (Kauf, Angaben, Prüfnotiz, Datenschutz, Bündel), muss belegt stimmen.
Die verbleibenden Sprachfälle sind Qualitätsthemen für 1.0.1, kein Ablehnungsgrund nach Apples Richtlinien. Codex' Einschätzung „nein“ wird hier bewusst und begründet nicht übernommen, soweit sie sich auf weitere Sprach-Gegenbeispiele stützt; soweit sie sich auf Kauf, Bilder und Datenschutz stützt, wird sie geteilt.

### Praktischer Test durch Codex im Simulator und Bestätigung am Gerät (15.12.2026)
Auftrag Johannes: „Lass das Codex testen, bitte, die SHK-App.“ Stand 6b0c885 (App-Code = Stand nach Lauf 9b, Buildnummer 7), eigene Kopie, neu angelegter Simulator iPhone 17 Pro Max (iOS 27.2), XCUITest mit lokalem StoreKit-Test (`SKTestSession`). Auftrag, Bericht und Belege: Mac `~/Developer/Codex-Pruefpakete/servicebericht-20261215-geraetetest/` (`frage.txt`, `CODEX.md`, `repo/GERAETETEST-2026-12-15.md`, `repo/belege/`, `repo/bilder/`, `repo/output/pdf/`). Nichts hochgeladen, nichts eingereicht, Simulator wieder heruntergefahren.

| Was | Ergebnis |
|---|---|
| Bau und Tests | 161/161; Debug-Bau für den Simulator gelungen, App gestartet |
| Kauf (lokaler Test-Store) | drei eigene Einsätze frei; beim vierten Kaufansicht mit 29,99 €; Abbruch → gesperrt, keine Transaktion; Kauf → „Vollversion freigeschaltet. Danke!“, vierter Einsatz speicherbar; Neustart → bleibt freigeschaltet; Transaktionen gelöscht → wieder gesperrt; Wiederherstellen bei vorhandenem Kauf → freigeschaltet; Ask to Buy mit späterer Freigabe → schaltet von selbst frei; Zähler nach Neuinstallation und nach „Alles löschen“ weiter 4 |
| Wiederherstellen **nach Deinstallation** | im Simulator in zwei Versuchen **nicht gelungen**: die lokale Test-Sitzung enthielt nach der Neuinstallation keine Transaktion mehr. Codex: daraus lässt sich kein Fehler der App bei echter Apple-Kaufhistorie ableiten. Einschätzung Claude: Grenze des lokalen Test-Stores (er merkt sich Käufe nicht über das Löschen der App hinweg), kein App-Befund; am echten Gerät prüfbar |
| Prüfpfad der Apple-Prüfnotiz (Englisch, getippt) | jeder Schritt und Knopftext stimmt; Beispielsatz ergibt F28, 1.4 bar, „1 pcs Ignition electrode“; „Share / email“ öffnet das Teilen-Menü mit dem PDF. Mikrofonpfad nicht geprüft |
| Firmenlogo im PDF | Logo rechts, Firma, Anschrift, UID links, eine A4-Seite, kein Überlauf (`output/pdf/SHK-Firmenbericht.pdf`) |
| Bildschirmfotos | 20 PNG, 1320×2868, DE und EN, normale und größte Schrift |
| Echtes iPhone | nur abgefragt: installiert ist 1.0.0 (7). Kein Kaufversuch |
| Große Schrift, VoiceOver | Schalter per VoiceOver-Doppeltipp bedienbar; Labels ausgelesen |

Befunde: **SOLLTE** – die Bedienungshilfen-Schrift des Systems wirkt nicht (feste 17 px; bekannt als 8b.11, bleibt für 1.0.1); die rote Haupttaste auf „Heute“ war abgeschnitten („Sprechen · Fam. Huber (Beispiel“, Symbol angeschnitten) → **behoben:** nur der Kundenname wird gekürzt, das Symbol bleibt ganz, der Zusatz „(Beispiel)“ entfällt dort (steht auf der Karte). **KANN** – „ORIGINAL VOICE NOTE“ steht auch über getipptem Text; zwei Knöpfe im Abschluss heißen für VoiceOver beide „PDF“ → 1.0.1.

**Kauf am echten Gerät:** Johannes, 15.12.2026, iPhone 13 Pro Max, TestFlight Build 7: „Der Kauf hat funktioniert.“ Damit sind Produkteinrichtung bei Apple, Preis und Freischaltung am Gerät belegt. „Käufe wiederherstellen“ nach Neuinstallation am Gerät: nicht ausdrücklich bestätigt.

### Schlusslauf 9c – Stand von Build 9, 620411e (15.12.2026)
**DeepSeek „ja“, Gemini 3.5 Flash (EU) „ja“, Codex „nein“** (162/162; vier Zusatzprüfungen, drei rot). Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261215-lauf9c/`. Codex: Prüfnotiz stimmt Satz für Satz (auch „Restore purchases“); für den Wartehinweis nach 45 s keine Offenlegungspflicht nach 2.3.1/5.6; kein weiterer Blocker zu 2.3, 4.2, 4.3, 5.1.1, 5.6; Archiv Build 9 = 28 Produktionsdateien; alle sechs öffentlichen Rechtsseiten 200 und bytegleich mit den Quellen.

| Nr. | Befund (Codex) | Erledigung |
|---|---|---|
| 9c.1 | BLOCKER (neuer Code, 2.1/3.1.1): eine späte Wiederherstellungs-Antwort wurde ungeprüft angewendet – ein inzwischen bestätigter Kauf konnte wieder gesperrt, ein inzwischen verneinter Besitz freigeschaltet werden | behoben: die späte Antwort wird nicht mehr übernommen; sie löst nur eine frische Abfrage des aktuellen Stands beim Store aus (`ask()`), und dieser gilt. Drei Tests in `tests/vollversion-app.test.js` (spät und richtig; spät „nicht gekauft“ nach Kauf; spät „gekauft“ bei verneintem Stand) |
| 9c.2 | BLOCKER (Rückschritt gegenüber Build 5): „Am Sicherheitsventil 3 bar gemessen, Vorlauf 55 Grad.“ verlor die 3 bar | behoben: „gemessen“ gilt für die Zahl am Artikel, wenn es im selben Satzteil steht; ein weiterer Messwert danach ändert das nicht. Test „9c – …“; der Fall „3 bar eingebaut, Vordruck 0,8 bar gemessen“ bleibt grün |
| 9c.3 | SOLLTE: Datenflusstabelle (wann der Preis abgefragt wird) | präzisiert |
| 9c.4 | KANN: Sprach-Rückfall „ohne erfolgreiches Diktat dazwischen“ in der Prüfnotiz | nicht aufgenommen (4000-Zeichen-Grenze; die Notiz nennt den Rückfall) |

165/165 Tests. Die Änderungen verlangen **Build 10**. Vor der Einreichung: kurzer Gegenlauf nur zu 9c.1 und 9c.2 am Stand von Build 10.

### Gegenlauf 9d – Stand von Build 10, 61ddbf3 (15.12.2026)
**DeepSeek „ja“, Gemini 3.5 Flash (EU) „ja“, Codex „nein“** (165/165; acht Zusatzprüfungen, fünf rot). Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261215-lauf9d/`. Codex bestätigt: 9c.1 (Besitzfehler) und die beiden Sprachfälle aus 9c.2 sind behoben.

| Nr. | Befund (Codex) | Erledigung |
|---|---|---|
| 9d.1 | BLOCKER (neuer Code): nach der Wartefrist blieb bei gescheitertem Abgleich „läuft noch“ stehen; bei gelungenem Abgleich, aber ungeklärtem Besitz erschien „kein Kauf gefunden“ | behoben: scheitert der späte Abgleich oder bleibt der Besitz ungeklärt → „Wiederherstellen ist gerade nicht möglich …“; „kein Kauf gefunden“ nur nach eindeutiger Antwort des Stores (`ask()` meldet das zurück). Tests |
| 9d.2 | SOLLTE: eine ältere Wiederherstellung konnte die „Danke!“-Meldung eines späteren Kaufs ersetzen; `gen`-Vergleich ungenau | behoben: jeder Kauf und jedes Wiederherstellen hat eine eigene Vorgangsnummer (`Lic.op`); gemeldet wird nur für den jüngsten Vorgang. Test |
| 9d.3 | BLOCKER (Rückschritt gegenüber Build 5): „Am Sicherheitsventil, 3 bar gemessen.“ (mit Beistrich) verlor den Druck | behoben: „gemessen“ zählt auch im Satzteil der Zahl selbst. Test „9d – …“ |

170/170 Tests. **Build 11.** Codex' Befunde betrafen in 9c und 9d jeweils Code, den Claude in derselben Nacht geschrieben hatte – die Gegenläufe waren also nötig und berechtigt. Gegenlauf 9e nur zu diesen Punkten.

### Gegenlauf 9e – Stand von Build 11, 8c891a8 (15.12.2026)
**Codex „ja“, DeepSeek „ja“, Gemini 3.5 Flash (EU) „ja“** – der erste Lauf mit drei Ja. Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261215-lauf9e/` (`CODEX.md`, `DEEPSEEK.md`, `GEMINI.md`). Codex: 170/170 Tests; beide Kaufabläufe mit nachgebildeten Store-Antworten und die beiden Sprachfälle gegen die Archive nachgestellt; alle 28 Web-Produktionsdateien bytegleich mit dem iOS-Archiv von Build 11. „Kein BLOCKER für Build 11.“

| Nr. | Befund | Erledigung |
|---|---|---|
| 9e.1 | Codex, SOLLTE (Rest von 9d.1): zwei nachstellbare Fälle mit falscher Statusmeldung beim Wiederherstellen. (a) War die Vollversion schon freigeschaltet und bleibt der Besitz beim Abgleich ungeklärt, erscheint „Vollversion wiederhergestellt“. (b) Verneint die erste Abfrage den Besitz und liefert eine neuere Abfrage während des Preisabrufs „ungeklärt“, erscheint trotzdem „kein Kauf gefunden“. In beiden Fällen bleibt der zuletzt bestätigte Besitzstand erhalten – es wird nichts falsch gesperrt oder freigeschaltet | **offen, für 1.0.1 vorgemerkt** (`docs/app.js` Zeilen ~265 und ~314: beide endgültigen Meldungen an eine beim Anzeigen noch aktuelle, eindeutige Besitzantwort binden). Kein neuer Build dafür: nur der Meldungstext ist betroffen, nicht der Besitz |
| 9e.2 | Codex, Hinweis: echter StoreKit-Vorgang auf Build 11 nicht geprüft; im Versionseintrag war zuletzt Build 9 belegt | Build 11 vor dem Absenden zuordnen und zurücklesen. Kauf am Gerät: belegt für Build 7, Erkennung nach Neuinstallation für Build 8; das Kaufmodul (Swift) ist seit Build 5 unverändert, geändert wurde nur die Meldungslogik in `docs/app.js` (Builds 9–11) – **am Gerät mit Build 11 ungeprüft** |
| 9e.3 | DeepSeek, KANN: `pendingMaterial` wird beim Wiederaufnehmen nicht eigens validiert (kosmetisch) | für 1.0.1 vorgemerkt |
| 9e.4 | Gemini: keine Befunde; Rechtstexte, PrivacyInfo und Zwecktexte stimmig | – |

**Archivprüfung Build 11** (`/tmp/sb11.xcarchive`, `App.app/public`, 15.12.2026 08:40): CFBundleVersion 11; je **0 Treffer** für `Feldtest`, `Field test`, `window.claude`, `claude.use`, `webkitSpeechRecognition`, `MediaRecorder`, `serviceWorker`, `__DEV__`, `process.env`, `WEB-ANFANG`, `WEB-ENDE`, `fieldTestCard`, `exportmetrics`, `URLSearchParams` und die URL-Schalter (`?debug`, `?test`, `?demo` …); kein `sw.js`, kein Manifest. Die Dateien `demo.js`/`demo.en.js` sind die in der Prüfnotiz offengelegten Beispielberichte.

### Zweig `v1.0.1` – Vorarbeit nach der Einreichung von 1.0.0 (15.12.2026, noch ohne Konsortiumslauf, kein Build)
| Nr. | Punkt | Erledigung |
|---|---|---|
| 9e.1 | ungenaue Meldungen beim Wiederherstellen | behoben: beide endgültigen Meldungen nur nach eindeutiger, noch jüngster Antwort des Stores; `ask()` meldet „eindeutig“ nur, wenn bis zum Ende keine neuere Abfrage begonnen hat. Zwei Tests |
| 9b.5 | vier bekannte Grenzen der Spracherkennung | behoben nach der Linie „bei Mehrdeutigkeit nur Vorschlag“: (a) Null-Aussage und Zahl für dasselbe benannte Feld → die Zahl, zur Prüfung, und sie wandert nicht in ein anderes Feld; (b) gleiche Zahl mit anderer Einheit oder anderem Vorzeichen zählt als anderer Wert → zur Prüfung; (c) Vorgabewort am Wert („sollte“, „Sollwert“, „should“, „target“ …) → zur Prüfung; (d) eine zweite benannte Nennung desselben Felds wird nicht als anderes Feld gelesen. Drei Tests; die 14 Beispiel- und Prüfsätze werden unverändert gelesen |

| 8d.11 | Ton aus Web-Sicherungen ging am iPhone ohne Hinweis verloren | behoben: vor dem Einspielen steht die Zahl der Tonaufnahmen und dass sie nicht übernommen werden (nur iPhone-App, nur wenn welche enthalten sind). Zwei Tests |
| 8b.11 (Teil) | zwei Knöpfe hießen für VoiceOver beide „PDF“ | behoben: Beschriftung mit dem Berichtsnamen bzw. „Bericht als PDF“. Test. Offen bleibt der Rest von 8b.11 (Systemschriftgröße, Unterschrift) – nur am Gerät prüfbar |

178/178 Tests (neue Datei `tests/v101.test.js`); die neuen Tests scheitern ohne die Korrekturen. **Ungeprüft:** kein Gegenlauf der drei Prüfer, nicht am Gerät. Vor einem Build 1.0.1: Konsortium am genauen Stand. Offen für 1.0.1: Rest von 8b.11 (Systemschriftgröße, Unterschrift), 9e.3, Kaufschranke für Android vor einer Play-Veröffentlichung.

### Lauf 10a – Zweig `v1.0.1`, Stand 162878a (15.12.2026)
**Codex „nein“, DeepSeek „nein“, Gemini 3.5 Flash (EU) „nein“** – zu Recht. Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261215-lauf10a/`; Codex' Vergleichstest gegen Build 11: `repo/tests/codex-9e/vergleich.test.js` (9 von 10 rot). 9e.1, 8d.11 und die PDF-Beschriftungen wurden von allen bestätigt.

| Nr. | Befund | Erledigung |
|---|---|---|
| 10a.1 | Codex, BLOCKER (Rückschritt): „Kein Druckabfall. Ohne Druckabfall bei 6 bar.“ / „No pressure drop initially. No drop at 6 bar.“ → statt 0 und Prüfdruck 6 nur „Druckabfall 6?“ | behoben: alle Null-Aussagen des Felds werden ausgeblendet; die Zahl gilt nur, wenn danach noch eine eigene benannte Nennung mit Zahl übrig ist. Test |
| 10a.2 | Codex, BLOCKER (Rückschritt): „Vordruck 1 bar. Vordruck stabil. Vorlauf 55 Grad.“ verlor den Vorlauf; DeepSeek/Gemini: Ausblenden zu grob | behoben: eine weitere Nennung wird nur ausgeblendet, wenn zwischen Name und Zahl kein Satzzeichen und kein anderer Feldname steht. Test |
| 10a.3 | Codex, SOLLTE (Rückschritt): Vorgabewort in einem anderen Satz/Satzteil machte eindeutige Messungen zum Vorschlag; Gemini: 14-Zeichen-Fenster übersieht „Sollwert für den Druck beträgt 1,5 bar“ | behoben: das Vorgabewort zählt im Treffer selbst oder im selben Satzteil (bis 40 Zeichen) davor, nicht über ein Satzzeichen hinweg und nicht, wenn im Satzteil „gemessen“ steht. Tests in beide Richtungen |
| 10a.4 | DeepSeek, BLOCKER/SOLLTE: „Vorlauf sollte 55 Grad sein“, „CO should be 20 ppm“ sind jetzt nur Vorschlag | **bewusst so, begründet:** eine Vorgabe ist keine Messung; nach der Linie „bei Mehrdeutigkeit nur Vorschlag“ zeigt die App den Wert zur Prüfung, übernimmt ihn aber weiter. Als gewollte Änderung gegenüber Build 11 festgehalten (Test) |
| 10a.5 | Codex, SOLLTE (schon in Build 11): „Prüfdruck minus 1 bar, danach 1 bar“ → +1 sicher | behoben: ein Minus-Wort direkt vor einer Zahl ohne Feldnamen zählt als Vorzeichen (ein Strich dort nicht: „2-3 bar“ bleibt ein Bereich). Test |
| 10a.6 | DeepSeek, KANN: Prüfung „Muster beginnt mit Buchstaben“ war zufällig | vereinfacht (optionales `(?:` und dann ein Buchstabe) |
| 10a.7 | Codex, KANN: englischer Hinweis idiomatischer, Einzahl | offen (Text für 1.0.1 noch einmal ansehen) |
| 10a.8 | alle: Version 1.0.1 und neue Buildnummer; DeepSeek: Prüfnotiz um die Änderungen ergänzen (Codex und Gemini: Notiz bleibt sachlich richtig) | vor dem Build: Version/Buildnummer setzen; „Neuigkeiten“-Text; Prüfnotiz Satz für Satz gegen den Build lesen |

183/183 Tests. Unterschiede zu Build 11 bei 17 Vergleichssätzen: nur die gewollten (Vorzeichen, Null-Aussage plus Zahl, Vorgabe am Wert). Gegenlauf 10b gestartet.

### Gegenlauf 10b – Zweig `v1.0.1`, Stand 3fc6ca6 (15.12.2026)
**Codex „nein“, DeepSeek „nein“ (ohne Blocker), Gemini 3.5 Flash (EU) „ja“.** Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261215-lauf10b/`. Die Beispielsätze aus 10a.1–10a.5 sind von Codex als behoben bestätigt.

| Nr. | Befund | Erledigung |
|---|---|---|
| 10b.1 | Codex, BLOCKER (Rückschritt): „Kein Druckabfall. Kein erkennbarer Druckverlust bei 6 bar.“ (auch EN) → „Druckabfall 6?“ statt 0 und Prüfdruck 6 | behoben: eine weitere Nennung verdrängt die Null nur, wenn sie im selben Satzteil nicht selbst verneint ist (`LANG.none`). Test |
| 10b.2 | Codex, BLOCKER (Rückschritt): „… des Vordrucks Wasserdruck 1,5 bar“ verlor den Anlagendruck; EN „… flue loss 5 percent“ den Abgasverlust. DeepSeek: Schutz kannte nur Anzeigenamen | behoben: vor dem Ausblenden wird mit den tatsächlichen Mustern der anderen Felder geprüft, ob eines die Zahl benannt beansprucht. Test |
| 10b.3 | Codex, SOLLTE (Rückschritt): „Vorlauf im Soll bei 55 Grad gemessen.“, „On target with flow at 55 degrees.“ nur Vorschlag; DeepSeek: Vorgabewörter zu breit („Ventil soll …“) | behoben: Vorgabewörter enger (DE „sollte/sollten/Sollwert/Vorgabewert“, EN „should be/should read/supposed to be/setpoint/target value/specified value“ – nicht mehr „soll“, „target“, „specified“ allein); „gemessen“ hebt die Vorgabe auch im Treffer auf. Test |
| 10b.4 | Codex/DeepSeek, KANN: englischer Hinweis bei einer Aufnahme („1 audio recordings“) | behoben: Wortlaut ohne Mehrzahlproblem, DE und EN („Tonaufnahmen in dieser Sicherung: {x}. …“) |
| 10b.5 | DeepSeek, SOLLTE/KANN: Einheitenvergleich nur im Treffer; Null-Wort ohne Wortgrenze; Dock-Knopf ohne Test | nicht geändert (kein Rückschritt gegenüber Build 11; festgehalten) |
| 10b.6 | alle: Version/Buildnummer, „Neuigkeiten“; DeepSeek und Gemini: Prüfnotiz um die Änderungen ergänzen (Codex: Notiz bleibt richtig) | vor dem Build 1.0.1 |

186/186 Tests. Vergleich mit Build 11 an 28 Sätzen: 19 gleich, 9 verschieden – alle neun gewollt (Null-Aussage plus eigene Zahl, zweite Nennung desselben Felds, Vorgabe am Wert, Minus-Wort). **Ehrlich:** Zweimal hintereinander haben meine neuen Regeln Sätze verschlechtert, die Build 11 konnte; die Gegenläufe waren nötig. Vor einem Build 1.0.1 ist ein weiterer Lauf am genauen Stand Pflicht.

### Gegenlauf 10c – Zweig `v1.0.1`, Stand 6004a18 (15.12.2026) – und Wechsel der Linie
**Codex „nein“, DeepSeek „nein“, Gemini 3.5 Flash (EU) „ja“.** Rohberichte `~/Developer/Codex-Pruefpakete/servicebericht-20261215-lauf10c/`. Codex: sechs weitere Sätze (je drei DE/EN), die Build 11 richtig liest und der Zweig verschlechterte („Druckverlust bei 6 bar ausgeschlossen“, „… des Vordrucks Anlagendruck 1 bar“, „Sollwert erreicht bei Vorlauf 55 Grad“). DeepSeek: „Kunde sollte informiert werden“ im selben Satzteil.

**Lehre (Claude, ungeschönt):** Drei Läufe hintereinander fanden neue Rückschritte derselben Art. Der Fehler lag im Ansatz: Die Regeln (a) „Null-Aussage plus Zahl“ und (d) „zweite Nennung“ haben Werte umgehängt und Felder ausgeblendet; jede solche Regel hat offene Ränder. **Neue Linie für 1.0.1:** Gegenüber Build 11 wird nie ein Feld entfernt, hinzugefügt oder ein Wert einem anderen Feld zugeordnet. In erkannten Zweifelsfällen sinkt nur die Sicherheit („zur Prüfung“). Einzige Wertänderung: ein Minus-Wort direkt vor einer Zahl ohne Feldnamen kehrt das Vorzeichen um – dann immer zur Prüfung.

| Punkt | Stand nach dem Umbau |
|---|---|
| 9b.5 (a) Null-Aussage und eigene, nicht verneinte Zahl für dasselbe Feld | Wert und Zuordnung wie Build 11 (0; die Zahl bleibt, wo Build 11 sie hinlegt), aber **zur Prüfung** statt sicher. Der Fehler selbst (0 statt 0,5) ist damit **nicht behoben, nur sichtbar gemacht** |
| 9b.5 (b) gleiche Zahl, anderes Vorzeichen oder andere Einheit | zur Prüfung (unverändert seit 10a) |
| 9b.5 (c) Vorgabe am Wert | zur Prüfung; nicht bei „gemessen“ und nicht bei „erreicht/eingehalten/reached/met …“ im Satzteil |
| 9b.5 (d) zweite Nennung desselben Felds | **zurückgenommen** – bleibt bekannte Grenze wie in Build 11 („Vordruck 0,8 bar, stattdessen Vordruck 1,2 bar“ → Vordruck 0,8 zur Prüfung, zusätzlich Anlagendruck 1,2) |
| Minus-Wort vor der Zahl | Vorzeichen wird gelesen, immer zur Prüfung |

**Absicherung statt Einzelfunde:** neuer Test `tests/vergleich-build11.test.js` vergleicht den Zweig mit einer eingefrorenen Kopie des eingereichten Stands (`tests/fixtures/build11/`, aus 8c891a8) an 12 000 erzeugten Sätzen (DE und EN, fester Zufallsgenerator) und an allen 24 Sätzen aus den Läufen 10a–10c: gleiche Felder, gleiche Werte, gleiche Einheiten, gleiches Material, gleicher Ort, gleiches Bauteil; erlaubt ist nur „sicher → zur Prüfung“ und das Minus-Wort. Der Test hat beim ersten Lauf selbst eine Lücke gefunden (Minus-Wort ohne Prüfmarke) – behoben. Zusätzlich einmalig 80 000 Sätze mit anderen Zufallswerten (je 40 000 DE/EN): **bestanden, 0 Abweichungen** außerhalb der erlaubten.

Verbleibendes Restrisiko: Herabstufungen auf „zur Prüfung“ in Sätzen, in denen ein Vorgabewort zufällig im selben Satzteil steht („Kunde sollte informiert werden Vorlauf 55 Grad“ ohne Satzzeichen). Das kostet einen Tipp zur Bestätigung, verliert aber nichts. **Kein weiterer Lauf jetzt; der nächste Konsortiumslauf gehört vor den Build 1.0.1.**
