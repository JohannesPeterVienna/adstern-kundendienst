# Stand-Blatt – Servicebericht für SHK / Flowret

Dieses Blatt zählt, nicht der Chatverlauf. Nach jedem wesentlichen Schritt ergänzen, committen, pushen.

## Entscheidungen und Regeln von Johannes
- 30.11.2026: Name DACH „Servicebericht für SHK“ (Fallback „Monteurbericht SHK“), Englisch „Flowret“. „Vorlauf“ ist als DE-Marke vergeben, „Sprechzettel“ abgelehnt.
  Wörtlich: „Mir gefällt, das Servicebericht für SHK recht gut … weil SHK, glaube ich, ist für diese Branche so weit bekannt.“
- 30.11.2026: „Bitte mach du das alles und mach es autonom weiter.“
- 30.11.2026, 22:52: „Sofern die App noch nicht uploadreif ist für die beiden App Stores, dann bitte mach das. Teste es in alle Richtungen, mach auch dieses Konsortium der KIs, Codex, DeepSeek und Gemini, und wenn alles klappt, dann sofort hochladen, bitte.“
- 30.11.2026, 22:54: Er hat längst ein Google-Play- und ein Apple-Developer-Konto; an seine bestehende Pipeline anschließen (adstern-steuerung).
- 30.11.2026, 23:00: „Arbeite nun bitte intensiv weiter, autonom. Wenn du von meiner Seite irgendwelche Zugänge oder sonstige Dinge brauchst, gib Bescheid.“
- Repo öffentlich (30.11.2026, statt GitHub Pro). Merges nach main nur nach seinem geschriebenen Ja.
- 30.11.2026, 23:35: „Mach du das alles autonom. Erst wenn du ein Problem siehst, dann komm zu mir.“ (Antwort auf die Bitte um Merge-Ja und App-Einträge)
- 01.12.2026, 02:00: „Bearbeite weiter und stelle fertig. Ich bin bei Testflight registriert … schließe du alles ab, was notwendig ist, um dann diesen Flight hinaufzuladen … wirklich auf Herz und Nieren testen mit dem anderen KI-Konsortium und dann erst hochladen.“

- **14.12.2026, Auftrag Johannes (im Chat ONE / ALL, wörtlich):** „Die App One/All hat sehr gut funktioniert … bei der … Annahme durch den Apple App Store. Jetzt möchte ich bei dem Apple App Store als Nächstes hochladen die SHK … dass du die noch einmal komplett überprüfst mit Codex, DeepSeek und Gemini auch am Ende noch einmal durchgehst und dann auch für den App Store von Apple hochlädst.“ → Hebt für diese App den Upload-Stopp vom 01.12. auf (nur Apple; Ablauf wie ONE / ALL, `adstern-steuerung/CLAUDE.md` „Vorbild für jede Einreichung“). Lage bei Apple am 14.12. (gelesen): keine App in Prüfung; Servicebericht für SHK 1.0 „Prepare for Submission“, Builds 1–4 VALID (Build 4 = f2b6467, in TestFlight seit 02.12.). Offen vor der Einreichung: Gerätetest Build 4 am iPhone, Erlösmodell für 1.0, Store-Eintrag (Screenshots, Texte, Prüfnotiz), Richtlinien-Prüfung Abschnitt für Abschnitt, Konsortium mit allen dreien am Einreichungsstand.

## Rückmeldungen aus Tests
- 01.12.2026 08:09 (Wien), Johannes, Build 2 auf iPhone 13 Pro Max: (a) beim Öffnen eines Einsatzes werden Symbole verdeckt; (b) Tippen-und-Sprechen mit Denkpausen behält nur den letzten Satz, Gedrückthalten geht gut; (c) zu viele Vorlagen – höchstens 1–3 klar erkennbare Beispiele, schnell löschbar, um mit echten Kunden zu beginnen.
  Umsetzung Build 3 (9e7d7d8): (a) Kopfzeile rutschte um die Notch-Höhe über die erste Karte (sticky top = safe-area ohne Abstand darüber) → Abstand oben; untere Tastenleiste fest mit Trennlinie. (b) Apples Erkennung beginnt nach Pausen einen neuen Abschnitt, das Plugin liefert dann nur den neuen Teil → App setzt Abschnitte selbst zusammen; zusätzlich Neustart-Modus des Plugins auf dem iPhone (Aufnahme läuft über Apples Zeitgrenze). (c) nur 3 Beispiele, als „Beispiel“ markiert, oben „Beispiele löschen“ (eigene Einsätze bleiben), unter Mehr wieder ladbar; „Alles löschen“ lädt keine Beispiele mehr.
- 01.12.2026 11:45 (Wien), Johannes nach Test: „Sonst haben die Tests soweit gut funktioniert, mit der Ausnahme, dass die Sprache nicht wirklich toll erkannt wurde. Vielleicht gibt es ein besseres Sprachmodul oder besseres System, um es auch zu korrigieren … denn am Schluss kommt auch grammatikalisch ein korrekter Satz heraus.“ Außerdem: Statistik suchen (AT, DE, CH, international), woher die meisten Installateure kommen; eventuell Türkisch, Bosnisch o. Ä. ergänzen.
  Statistik: `/mnt/project-files/kundendienst-app/recherche/installateure-herkunft.md` (Empfehlung Türkisch, BKS, Polnisch, Rumänisch, dann Arabisch/Ukrainisch; CH: Französisch, Italienisch).
- 01.12.2026 11:47, Johannes: „Vielleicht sollte das nicht der Startscreen sein mit den Beispielen … wenn ich die Beispiele gelöscht habe … recht übersichtlich gegliedert.“ → Build 4: Erststart leer mit „Ersten Einsatz anlegen“, Beispiele per Knopf (d13742a).
- 01.12.2026 11:48, Johannes: Erfassen braucht einen zweiten Tipp oben; „2 kleinen Buttons … Sprache bzw. … Foto“. 11:49: „wenn man da auf dauerhaft klicken muss, beziehungsweise Start und Stopp, dass man sich verklickt.“ → Build 4: unten „Sprechen“ (startet sofort) und Kamera (öffnet sofort); beim Diktat unten groß „Fertig“, Doppeltipp < 1,5 s und Tipps ins Textfeld beenden nicht, Laufzeit sichtbar (d13742a).
- Spracherkennung: Build 4 nutzt ab iOS 26 Apples neue Erkennung am Gerät (SpeechAnalyzer) mit SHK-Fachwörtern (96dc5ca). Cloud-Korrektur/Fremdsprachen: Entscheidungskarte an Johannes 01.12. ~12:10, Empfehlung Hybrid (Gerät gratis, EU-Cloud mit KI-Korrektur und Übersetzung im Abo, ca. 1–2 Cent je Bericht).
- 01.12.2026 11:57, Johannes wählt auf der Karte: „Hybrid: Gerät + Cloud im Abo“. Offen: Ja zur Nutzung seines Google-Cloud-Rechnungskontos (neues Projekt, Vertex AI Frankfurt, Budget 10 €/Monat) oder eigenes OpenAI-Konto – Karte 11:59.
- 01.12.2026 12:16 (Wien), Johannes wählt auf der Karte „Darf ich für die Cloud-Erkennung dein bestehendes Google-Cloud-Rechnungskonto nutzen?“: „Ja, Google Cloud EU (Empf.)“ (neues Projekt „servicebericht-sprache“, Gemini über Vertex AI in Frankfurt, Budgetgrenze 10 €/Monat mit Warnung).
- 01.12.2026 12:19–12:30 (Wien): Projekt `servicebericht-sprache` angelegt, mit „Mein Rechnungskonto“ verknüpft, Budget „Servicebericht Sprache 10 EUR“ (Warnungen bei 50/90/100 %), Vertex AI, Cloud Run, Secret Manager aktiviert; Dienstkonto `sprache-proxy` nur mit Rolle „Vertex AI User“ (noch kein Schlüssel). Skript `_werkzeug/sb-gcp-einrichten.sh`. Probelauf mit erfundenen SHK-Sätzen (DE, TR, BKS, PL, RO): `_werkzeug/sprachprobe/`.
- 01.12.2026 KI-Konsortium Lauf 5 (Build 4): Codex 3 Blocker (Doppeltipp auf „Fertig“, Mikrofon nach Stopp auf iOS 26, verworfene Hypothese im Bericht) – alle behoben (ba0f2a4), Nachprüfung Lauf 5b läuft. Gemini-Abo: Kontingent erschöpft (7 Tage) → Gemini prüft ab jetzt über Vertex AI im Projekt `servicebericht-sprache`. DeepSeek: Guthaben leer („Insufficient Balance“) → nicht verfügbar; Aufladen nur mit Johannes' Ja.
- 01.12.2026 12:26 (Wien) Probelauf Cloud-Erkennung: Gemini 3.5 Flash über Vertex AI mit EU-Datenverarbeitung (Endpunkt „eu“; Gemini 2.5 für neue Projekte gesperrt, kein Pro-Modell in der EU). Erfundene SHK-Diktate DE/TR/HR/PL/RO → jedes Mal korrekter deutscher Berichtstext, Messwerte richtig, einmal „Fehler 28“ statt „F28“. 5–7 s, ca. 1.300 Token (< 1 Cent) je Diktat. Bericht: Projektdateien `kundendienst-app/recherche/cloud-sprachprobe.md`, Skript `_werkzeug/sprachprobe/probe.py`.
- Lauf 5b (Codex) fand zwei weitere Blocker (Schlussabschnitte, späte Starts) → behoben in 9a217fe, Nachprüfung Lauf 5c läuft (Codex + Gemini 3.5 Flash EU).
- 01.12.2026 bis 13:05 (Wien): Läufe 5c–5f. Codex fand in jeder Runde weitere Fälle (zuletzt meist schon in Build 3 vorhanden, z. B. Einheit bei Feldkorrektur, Anliegen-Diktat beim Speichern); alle behoben, 84 Tests, Browser-Flows grün. Gemini 3.5 Flash (EU) gab ab Lauf 5d die Freigabe. Tabelle in `store/KONSORTIUM.md`.

## Kennung und Versionen
- Bundle ID / applicationId `at.adstern.servicebericht`; Version 1.0.0, aktuell Build 3 (versionCode 3, CFBundleVersion 3).
- Capacitor 9, iOS über Swift Package Manager, Android Ziel-API 37.

## KI-Konsortium
- Lauf 1 (vor dem Upload), Stand 9b88e8f, 30.11.2026 22:59, Paket `~/Developer/Codex-Pruefpakete/servicebericht-20261130/` (MacBook Air):
  - Codex: 5 Blocker, 8 „sollte“, Monetarisierung → `CODEX-PRUEFUNG.md`
  - DeepSeek: 9 Blocker, 9 „sollte“ (erster Aufruf brach wegen Längengrenze leer ab, zweiter mit größerem Limit) → `DEEPSEEK-PRUEFUNG.md`
  - Gemini: **nicht verfügbar** (agy: Kontingent erschöpft, Rücksetzung ca. 4.12.2026)
  - Claude-Prüfer (Korrektheit): 8 Befunde
  - Konsolidierung und Erledigung: `store/KONSORTIUM.md`; umgesetzt in 6bae9c0.
- Lauf 2 (Stand cfe1a5e): Codex 9 Blocker, DeepSeek 5 Blocker, Gemini nicht verfügbar. Alle behoben oder begründet abgelehnt → `store/KONSORTIUM.md`.
- Lauf 3 (am hochgeladenen Build 1, Stand 6b6827a, 01.12.2026): Codex und DeepSeek (12 Blocker, 5 „sollte“), Gemini nicht verfügbar (Kontingent bis ca. 4.12.). 3.1–3.16 und 3.22 behoben (280e1a9, 305a202), 3.17–3.19 begründet abgelehnt, 3.20–3.21 auf 1.1. Die Korrekturen nach Lauf 3 sind durch 70 Tests, Browser-Klicktests und die Gerätetests belegt; Build 2 = Stand 03b72aa.
- Läufe 4, 4b, 4c, 4d (01.12.2026, Build 3, Stände 9e7d7d8 bis 5e518b2): Lauf 4 Codex + DeepSeek; 4b Codex + DeepSeek + Gemini (Gemini: keine Blocker); 4c Codex + DeepSeek (Gemini lieferte nichts); 4d nur Codex (DeepSeek, Gemini lieferten nichts). Alle Befunde behoben (fbc4dfd, 96866d1, 5e518b2, 2f12750) oder begründet abgelehnt (4.9, 4.10, 4b.6, 4b.7, 4d.2) → `store/KONSORTIUM.md`. Danach nur noch 9d6beaf (Zurück-Taste Rechtsseiten, auf dem Android-Emulator belegt).
- Offen: Lauf „nach Fertigstellung“ mit allen drei, sobald Gemini wieder zuverlässig antwortet.

## Gerätetests Build 3 (01.12.2026, MacBook Air)
- Android-Emulator (Debug 9d6beaf): Erfassen, Prüfen, Zurück, Speichern, Unterschrift, Abschluss, PDFs, Teilen, Neustart, Update-Installation, Entwurf nach Prozess-Abbruch – bestanden; Zurück-Taste auf der Datenschutzseite führt zurück in die App (09:20).
- iOS-Simulator (9e7d7d8): Heute mit Beispielkarte, Schnellkarte und „Beispiel“-Marke vollständig unter der Kopfzeile.
- Release-Build 3: 74/74 Tests, AAB und Archiv aus 9d6beaf.

## Gerätetests Build 2 (01.12.2026, MacBook Air)
- Android-Emulator (AVD ServiceberichtQA, API 37, Debug-Build gleicher Stand): native Plugins, PDF offline, fester Ursprung https://localhost, keine Schein-Spracherkennung; Erfassen → Prüfen (F28, 1,4 bar) → Zurück-Taste → Speichern → Unterschrift → Abschluss → eingefrorene PDFs → System-Teilen. Im Vorlauf: Neustart, Update-Installation mit Datenerhalt, Entwurf nach Prozess-Abbruch wieder da, Zurück von Datenschutzseite. Ein Lauf blieb wegen Überlast des Macs (3 Emulatoren, Last >400) nach dem Teilen hängen – kein App-Fehler.
- iOS-Simulator (iPhone 17, iOS 27): Start auf Deutsch, Erfassen → Prüfen → Speichern → Abschluss (Maestro); nach Beenden und Neustart Daten erhalten (Bildschirmfoto). Längerer Maestro-Lauf (Unterschrift, Teilen) scheiterte zweimal am Start des Testtreibers wegen Überlast – nachholen, sobald der Mac frei ist; dieselben Schritte sind auf Android und im Browser grün.

## Was nach außen ging
- 30.11.2026 23:50 (Wien): App-Eintrag „Servicebericht für SHK“ in App Store Connect angelegt (Bundle ID at.adstern.servicebericht, SKU servicebericht-shk, Deutsch), nach Johannes' Ja auf der Karte.
- 30.11.2026 23:52: iOS-Build 1.0.0 (1) zu App Store Connect/TestFlight hochgeladen (Stand 6f259c0). Keine Einreichung zur Prüfung.
- Android: AAB 1.0.0 (1) signiert mit Upload-Schlüssel `_schluessel/servicebericht/upload.jks` (SHA-256 BB:5E:6B:…:E6:E2), liegt in `_builds/servicebericht/`; Manifest nur INTERNET, RECORD_AUDIO. In der Play Console am 30.11. 23:57 angelegt (Deutsch, App, kostenlos, Erklärungen bestätigt auf Johannes' ausdrückliche Anweisung) und per API in den internen Test geladen: versionCode 1, Release „completed“ (Werkzeug `_werkzeug/sb-play-intern.py`).
- 30.11.2026 23:56: PR #5 und #6 nach main (fast-forward 3daf9a1), auf Johannes' getipptes Ja.

- 01.12.2026 03:37 (Wien): iOS-Build 1.0.0 (2) zu App Store Connect hochgeladen (Stand 03b72aa). Keine Einreichung zur Prüfung.
- 01.12.2026 ~03:36: Android 1.0.0 (2) per API in den internen Test: Release „completed“, Track aktiv, „Kandidat 2“. Datei `_builds/servicebericht/servicebericht-1.0.0-2.aab`.
- 01.12.2026 09:23 (Wien): Android 1.0.0 (3) per API in den internen Test: versionCode 3, Release „completed“ (Stand 9d6beaf, `_builds/servicebericht/servicebericht-1.0.0-3.aab`).
- 01.12.2026 09:22 und 09:24: iOS-Upload Build 3 zweimal abgelehnt: „App Store Connect access for CUB7689PVD is required“ – Xcode-Anmeldung (Settings › Accounts) am MacBook Air abgelaufen. Archiv /tmp/sb.xcarchive (CFBundleVersion 3, Stand 9d6beaf) liegt bereit.
- 01.12.2026 11:08 (Wien): App-Store-Connect-API-Teamschlüssel „Claude Upload MacBook Air“ (App Manager, Key ID PBZ45S2H85) angelegt, auf Johannes' Ja (Karte 11:07). Datei nur in `_schluessel/appstoreconnect/` (LIESMICH.txt). Upload damit scheiterte am Signieren: Cloud-Signieren nur für Admins, am Mac nur ein Entwicklungszertifikat.
- 01.12.2026 11:25 (Wien): Auf Johannes' Ja (Karte 11:23) Apple-Distribution-Zertifikat T286CUWS3Y per API angelegt (gültig bis 01.12.2027), privater Schlüssel nur am MacBook Air (`_schluessel/appstoreconnect/verteilung/`, Schlüsselbund). Dazu App-Store-Profil „Servicebericht App Store MacBook Air“ (8bc849c2-…, bis 01.12.2027); Upload mit manueller Signatur `/tmp/sb-upload-manuell.plist` und API-Schlüssel, ohne Xcode-Anmeldung.
- 01.12.2026 11:29 (Wien): iOS-Build 1.0.0 (3) zu App Store Connect hochgeladen (Stand 9d6beaf), 11:31 VALID und per API der Gruppe „AdStern intern“ zugewiesen (IN_BETA_TESTING). Keine Einreichung zur Prüfung.
- Tester: TestFlight-Gruppe „AdStern intern“ (intern, Tester Johannes). Play: Liste „Bestandwerk – interner Eigentümertest“ (Johannes' Google-Konto); Teilnahme-Link https://play.google.com/apps/internaltest/4700267744565618272

- 01.12.2026 13:08 (Wien), Johannes: „Korrigiere die Fehler, sieh dir die Bestandsstellungen an und reiche es nachher wieder hoch, aber bitte bei Apple jetzt vorerst nicht.“ Die vermeintliche Play-Ablehnung war die GitHub-Mail „Run failed: Android-Testversion“ (96dc5ca, Maven-Server „429 Too Many Requests“, spätere Läufe grün); Johannes 13:12: „Du hast recht, das ist von GitHub.“ **Regel: Apple-Uploads pausiert bis zu Johannes' Freigabe; Build 4 nur in den internen Play-Test.**
- 01.12.2026 13:15 (Wien), Johannes hebt die Pause auf: „Nein, bitte Apple weiterhin auch dort hochladen, wenn alles passt. Ich habe es nur zur Sicherheit gesagt, dass nicht bei Apple etwas eingereicht wird, was woanders schon eine Absage gegeben hat. Aber das war ein Fehler von mir.“ **Regel: Build 4 geht nach bestandener Prüfung wieder in beide Stores (Play intern + TestFlight).**

- 01.12.2026 13:23 (Wien): Lauf 5h am Stand 4340438 gestartet. Gemini 3.5 Flash (EU) gab „FREIGABE: ja“, die Codex-Prüfung und Release-Build 4 liefen noch, als der MacBook-Air-Akku leer wurde (4 %). **Nächster Schritt, sobald der Mac wieder an ist:** Lauf 5h (Codex) und `sb-build.sh` neu starten, Befunde abarbeiten, dann Build 4 in Play intern und zu TestFlight hochladen.

- 01.12.2026 14:42–20:00 (Wien): Läufe 5h–5w (Codex + Gemini 3.5 Flash EU, DeepSeek ohne Guthaben). Ergebnis: Feldkorrektur per Sprache ist jetzt **streng** – übernommen wird nur ein Diktat, das genau aus dem Wert besteht, sonst bleibt das Feld offen mit Hinweis „Wert nicht eindeutig. Bitte prüfen.“. Getippte Korrekturen überleben Pause und Neuaufbau. Alle Befunde in `store/KONSORTIUM.md` (Tabellen 5h–5w); 5w.4–5w.6 (ALT, seit Build 3, kein Datenverlust) auf Build 5 zurückgestellt.
- 01.12.2026 ~20:00 (Wien): Stand 42f367d → Lauf 5x und Build 4 (`sb-build4v`) gestartet. **Zuordnung vor Upload (Johannes' Wunsch): Build 4 = Commit, an dem der letzte Lauf ohne Blocker war; wird hier nachgetragen.** Zur Nachprüfung von Johannes (ENOENT bei `npm test`): Ursache war das gleichzeitige `npm ci` eines laufenden Builds im selben Ordner; im Build-Arbeitsbaum ist Plugin 8.6.0 mit den Patch-Markierungen nachgewiesen.
- 01.12.–02.12.2026 (Wien): Läufe 5x–6l (Codex + Gemini 3.5 Flash EU; DeepSeek ohne Guthaben). Neu seit 5w: Nach eigenen Korrekturen im Prüfschritt fragt die App bei geändertem Text „Neu lesen / Prüfung behalten“ statt still zusammenzuführen; abgebrochene Spracherkennung (Netz, Zeitlimit) übernimmt nichts und meldet es; Checkliste per Sprache: ein Diktat = ein Prüfpunkt („Vordruck 0,8 bar“), alles andere bleibt offen mit Hinweis; Materialmenge nur vor dem Artikelwort („3 Meter Kupferrohr“), Maße wie 1" oder 90° bleiben offen. Zurückgestellt auf Build 5 (ALT, begründet): 5w.4–5w.6, 5x.4, 6f.4, 6f.5. Abgelehnt (begründet): 6h.4, 6i.4. Alles in `store/KONSORTIUM.md`.
- 02.12.2026: Stand 1f9d216 → Lauf 6m und Build 4 (`/tmp/sb-build4zl.log`) gestartet.
- 02.12.2026: Lauf 6m (Stand 1f9d216): Gemini „FREIGABE: ja“, Codex drei ALT-Blocker (CO2 als CO-Wert, Zollmaß als Rohrlänge, Gefäßvolumen als Menge) → in 005e80e behoben, 98/98 Tests. Build aus 1f9d216 wird nicht hochgeladen. ~00:15 Lauf 6n und Build 4 (`/tmp/sb-build4zm.log`) am Stand 005e80e gestartet; ~00:35 ging das MacBook Air offline (Ruhezustand). **Wartet auf:** MacBook Air wieder online → Ergebnis Lauf 6n lesen, dann Build 4 in Play intern und TestFlight.
- 02.12.2026 ~01:45 (Wien): MacBook Air wieder online. Lauf 6n (005e80e): Gemini „ja“, Codex zwei ALT-Fälle (eigener Artikel vs. Katalog-Synonym, Mengenkorrektur in falscher Einheit) → in f2b6467 behoben. Lauf 6o (f2b6467): Gemini „ja“, Codex nur noch ALT-Fälle wie in Build 3 → begründet auf Build 5 zurückgestellt (`store/KONSORTIUM.md`, Lauf 6o). **Buildzuordnung Build 4: Commit f2b6467 = Lauf 6o = Build `/tmp/sb-build4zn.log`, AAB `servicebericht-1.0.0-4.aab`, iOS CFBundleVersion 4** (Tabelle in `store/KONSORTIUM.md`).
- 02.12.2026 ~02:03 (Wien): **Android 1.0.0 (4) per API in den internen Test:** versionCode 4, Release „completed“ (Stand f2b6467, `servicebericht-1.0.0-4.aab`, NOTIZ „Build 4: Sprachkorrektur übernimmt nur eindeutige Werte …“).
- 02.12.2026 ~02:05 (Wien): iOS-Export Build 4 gescheitert: `codesign … errSecInternalComponent`. Ursache: Bildschirm des MacBook Air gesperrt (CGSSessionScreenIsLocked), der Verteilungsschlüssel im Schlüsselbund ist dann für codesign nicht zugänglich. Archiv `/tmp/sb.xcarchive` (CFBundleVersion 4, Stand f2b6467) liegt bereit. **Wartet auf:** Johannes entsperrt den Mac → Export mit `sb-upload-manuell.plist` + API-Schlüssel wiederholen, dann `node sb-zuweisen.js 4`.
- 02.12.2026 08:24 (Wien): Mac entsperrt, iOS-Export Build 4 neu gestartet. Er wartet auf das Schlüsselbund-Fenster „codesign möchte auf den Schlüssel zugreifen“. **Wartet auf:** Johannes gibt dort sein Mac-Passwort ein und wählt „Immer erlauben“ (08:35 im Thread und im Projekt-Chat gefragt).
- 02.12.2026 08:52 (Wien): **iOS-Build 1.0.0 (4) zu App Store Connect hochgeladen** (Stand f2b6467, Archiv CFBundleVersion 4), nachdem Johannes den Schlüsselbund-Zugriff freigegeben hatte. Um ~09:20 war er VALID und ist per API der Gruppe „AdStern intern“ zugewiesen (IN_BETA_TESTING). Keine Einreichung zur Prüfung. **Build 4 ist damit in beiden internen Tests.**

## Worauf gewartet wird
- Johannes: Build 4 testen (Play intern und TestFlight), vor allem Diktat mit Korrektur, die Rückfrage „Neu lesen / Prüfung behalten“, Checkliste und Material per Sprache. Gerätetest am iPhone steht aus.
- Für Build 5 zurückgestellt: 5w.4–5w.6, 5x.4, 6f.4, 6f.5, 6o.1–6o.3 (`store/KONSORTIUM.md`).
- Johannes: Build 3 testen, vor allem Tippen-und-Sprechen mit Pausen. Bekannte Restunschärfe: wenn Apple nach der Pause den ganzen Satz neu schreibt und dabei Wörter ändert, kann ein Wort doppelt oder ersetzt erscheinen; der Prüfschritt zeigt den Text vor dem Speichern.
- Johannes: TestFlight-Einladung (E-Mail von Apple, Status „eingeladen“) annehmen, Build 2 installieren; Android über den Play-Testlink. Dann Rückmeldung.
- Build 2 ist in TestFlight „AdStern intern“ zugewiesen (01.12.2026 ~03:45, Status IN_BETA_TESTING, Verschlüsselung: keine nicht befreite).
- Apple-Regel „nur eine neue App in Prüfung“: Lipödem / Kaution prüfen, bevor bei Apple eingereicht wird (TestFlight-Upload ist davon nicht betroffen).

## Nächster Schritt
iOS-Upload Build 3 nach Xcode-Anmeldung; Rückmeldung von Johannes zu Build 3; Preise/Abos (5 Berichte/Monat gratis, 12,99 €/Monat oder 119 €/Jahr, weiterer Monteur 7,99 €) einbauen; Store-Eintrag (Screenshots, Texte) fertigstellen; Konsortium-Lauf mit Gemini nachholen (Läufe 4c/4d ohne Gemini); erst dann Einreichung zur Prüfung (Apple-Regel „eine neue App in Prüfung“ beachten).

## Belege und Dateien
- Store: `store/STORE-TEXTE.md`, `store/KONSOLEN-ANGABEN.md`, `store/FUNKTIONSVERGLEICH.md`, `store/APPLE-9-FRAGEN.md`, `store/KONSORTIUM.md`
- Rechtsseiten: `docs/rechtliches/` (DE/EN)
- Technik: `STORE.md`
