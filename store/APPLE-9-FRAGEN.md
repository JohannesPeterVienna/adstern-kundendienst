# Antworten auf Apples 9 Fragen (Guideline 4.3 / 4.2.6) – Servicebericht für SHK / Flowret

Stand 01.12.2026, Version 1.0.0 (Build 3). Entwurf für die Prüfnotiz bzw. die Antwort, falls Apple den Fragenkatalog schickt.
Regeln: nur belegbare Aussagen, „we have not found“ statt „no other app“, Betatest ehrlich. Vor dem Absenden Build-Nummer
und gegebenenfalls TestFlight-Angaben ergänzen.

## Englisch (zum Einfügen)

Hello App Review team, thank you for the questions. Our answers:

**1. What does the app do?**
Servicebericht für SHK (English: "Flowret") is a job sheet app for heating, plumbing and HVAC engineers. On site the engineer holds one button and describes the work; the app picks out readings with units (system pressure, expansion vessel pre-charge, flow and return temperature, CO, flue loss), parts with quantities, the boiler's fault code, labour time and follow-up visits, and shows every field for checking before it is saved. Photos can be taken or picked and marked up. Maintenance and commissioning checklists hold readings and an explicit pass/defect rating by the engineer; a pressure test is recorded as its own entry (test pressure, duration, pressure drop, result) and produces a pressure-test report. At sign-off the customer signs on the phone (or the engineer records why nobody could sign); if anything is changed after signing, the app asks for a new signature. The app then creates PDF job sheets that are fixed at that moment and can be shared to the office and the customer through the share sheet. A parts order for the stores, a CSV parts list and a backup file are also produced. Everything is stored on the device; there is no account and no server of ours.

**2. Who is the intended audience?**
Self-employed installers and engineers and the field staff of small heating, plumbing and HVAC businesses in Austria, Germany, Switzerland, the UK and Ireland, who today write paper job sheets or type reports in the evening.

**3. What gap does it fill?**
We compared the apps a heating or plumbing engineer finds for "Servicebericht" or "job sheet" (iReport Business, Service Report (Tagelohn), L-mobile Service, Gas Engineer Software, ServiceM8; listings read on 30 November 2026). Their listings describe form or certificate tools filled in by typing, or job-management systems that work with an account, subscription or back-office system. In those listings we did not find the combination this app offers: a spoken note turned into checked heating and plumbing fields (readings with units, parts with quantities, fault codes, labour time), a signed PDF fixed at sign-off, and no account or server.

**4. Was the app beta tested?**
[Vor dem Absenden ergänzen: TestFlight-Gruppe, Anzahl Tester, Zeitraum, Änderungen daraus. Bis dahin nur den folgenden Text verwenden.]
Not with external testers yet; internal TestFlight and Google Play internal testing started on 1 December 2026 with build 2; build 3 the same day fixed what the first iPhone test found (header overlapping content, dictation with pauses keeping only the last sentence, too many sample jobs). Testing so far: 74 automated tests (speech parsing in German and English for readings, signs, units, parts, fault codes and times; report and checklist logic; translation completeness; the speech-plugin adapter including a stale-session case; data kept across updates), scripted browser tests through every screen in both languages including an update from the previous build with existing data and simulated storage failures, an automated run of the native Android build on an emulator (capture, review, back button, save, sign-off, frozen PDFs, system share sheet, restart, reinstall with data kept, draft kept after the process is killed), a run of the native iOS build in the iOS 27 simulator (capture, review, save, sign-off), and an independent read-only review of the code, store texts and privacy statements by external AI reviewers in seven rounds, with every finding fixed or documented.

**5. Is the app a standalone product?**
Yes. It has its own concept, code base, design and copy. Our account also publishes other unrelated utilities (for example a working-time record and a deposit-return assistant for tenants); none of them creates service reports.

**6. Does it add functionality to another app of ours?**
No.

**7. Does it share code with any of our other apps?**
No. It was written from scratch as a web code base (vanilla JavaScript) wrapped with Capacitor; our other apps are built with Expo/React Native and share no source files with it.

**8. Does it use any third-party code base, template or generator?**
No template, generator or white-label kit. Open-source libraries only: Capacitor 9 (with its App, Filesystem and Share plugins), the Capgo speech-recognition plugin for Apple's and Android's speech APIs, and jsPDF for creating PDFs. Speech parsing, checklists, reports, UI and all texts are our own.

**9. Was the app created for a client?**
No. Concept, content, design and brand are our own (AdStern, Vienna, Austria), published under our own developer account.

## Deutsche Kurzfassung (für Johannes)
1. Was: Halten-und-Sprechen → erkannte SHK-Felder mit Prüfschritt, Fotos mit Markierung, Checklisten mit Bewertung durch die Fachkraft, Unterschrift (oder Grund), eingefrorene PDFs, Teilen, Lagerbestellung, CSV, Sicherung; alles am Gerät.
2. Wer: Installateure, Heizungsbauer, Klimatechniker und kleine SHK-Betriebe in AT/DE/CH und UK/IE.
3. Lücke: Vergleich mit 5 Apps (`FUNKTIONSVERGLEICH.md`): keine Spracherkennung zu geprüften Fachfeldern, kein fixiertes unterschriebenes PDF, ohne Konto/Server.
4. Betatest: ehrlich „noch nicht extern“; intern TestFlight + Play-interner Test ab Build 2 (01.12.), Build 3 mit den Korrekturen aus dem ersten iPhone-Test; 74 Tests, Klick-Tests, Android-Emulator, iOS-Simulator, Konsortium in sieben Läufen (1–3, 4, 4b, 4c, 4d). **Empfehlung:** kurze TestFlight-Gruppe mit 3–5 Installateuren vor der Store-Einreichung (kostet Zeit, kein Geld).
5.–9. Eigenständig, kein geteilter Code (andere Apps sind Expo/React Native), nur Open Source, kein Kundenauftrag.
