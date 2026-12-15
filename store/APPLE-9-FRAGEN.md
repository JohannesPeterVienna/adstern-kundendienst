# Antworten auf Apples 9 Fragen (Guideline 4.3 / 4.2.6) – Servicebericht für SHK / Flowret

Stand 15.12.2026, Version 1.0.0, **Einreichungs-Build 11 (8c891a8), 170 Tests** – eingereicht 15.12.2026 08:59. Keine Platzhalter mehr. **Nicht unaufgefordert senden; eine Antwort an Apple geht nur mit Johannes hinaus.** Entwurf für die Prüfnotiz bzw. die Antwort, falls Apple den Fragenkatalog schickt.
Regeln: nur belegbare Aussagen, „we have not found“ statt „no other app“, Betatest ehrlich. Vor dem Absenden Build-Nummer
und gegebenenfalls TestFlight-Angaben ergänzen.

## Englisch (zum Einfügen)

Hello App Review team, thank you for the questions. Our answers:

**1. What does the app do?**
Servicebericht für SHK (English: "Flowret") is a job sheet app for heating, plumbing and HVAC engineers. On site the engineer taps "Speak" (or holds the microphone) and describes the work; the app picks out readings with units (system pressure, expansion vessel pre-charge, flow and return temperature, CO, flue loss), parts with quantities, the boiler's fault code, labour time and follow-up visits, and shows every field for checking before it is saved. Photos can be taken or picked and marked up. Maintenance and commissioning checklists hold readings and an explicit pass/defect rating by the engineer; a pressure test is recorded as its own entry (test pressure, duration, pressure drop, result) and produces a pressure-test report. At sign-off the customer signs on the phone (or the engineer records why nobody could sign); if anything is changed after signing, the app asks for a new signature. The app then creates PDF job sheets that are fixed at that moment and can be shared to the office and the customer through the share sheet. A parts order for the stores, a CSV parts list and a backup file are also produced. Everything is stored on the device; there is no account and no server of ours.

**2. Who is the intended audience?**
Self-employed installers and engineers and the field staff of small heating, plumbing and HVAC businesses in Austria, Germany, Switzerland, the UK and Ireland, who today write paper job sheets or type reports in the evening.

**3. What gap does it fill?**
We compared the apps a heating or plumbing engineer finds for "Servicebericht" or "job sheet" (iReport Business, Service Report (Tagelohn), L-mobile Service, Gas Engineer Software, ServiceM8; listings read on 30 November 2026). Their listings describe form or certificate tools filled in by typing, or job-management systems that work with an account, subscription or back-office system. In those listings we did not find the combination this app offers: a spoken note turned into checked heating and plumbing fields (readings with units, parts with quantities, fault codes, labour time), a signed PDF fixed at sign-off, and no account or server.

**4. Was the app beta tested?**
Not with external testers. Internal TestFlight testing ran from 1 to 15 December 2026 (builds 2 to 11) on an iPhone 13 Pro Max; each build fixed what the previous test found (for example header overlapping content, dictation with pauses, too many sample jobs, a restore that gave up while the Apple ID sign-in was still open). The submitted build is build 11. On the device we confirmed: dictation (build 5), the purchase of the full version through Apple's test environment (build 7), and that the purchase is recognised after deleting and reinstalling the app (build 8). The purchase code (StoreKit 2) has not changed since; builds 9 to 11 changed only the status messages shown during "Restore purchases" and were not re-tested on the device. In the iOS Simulator with a local StoreKit configuration we tested purchase, cancel, restart, restore and Ask to Buy. Automated tests at the submitted state: 170 (speech parsing in German and English, report and checklist logic, purchase and free-job rules, translation completeness).

**5. Is the app a standalone product?**
Yes. It has its own concept, code base, design and copy. It is free to download with three jobs of your own free; further jobs need a one-time in-app purchase ("Full version"), no subscription. Our account also publishes other, unrelated apps (a mileage logbook, a car-detailing inspection app, a symptom diary and a collaborative art project); none of them creates service reports.

**6. Does it add functionality to another app of ours?**
No.

**7. Does it share code with any of our other apps?**
No. It was written from scratch as a web code base (vanilla JavaScript) wrapped with Capacitor; it shares no source files with our other apps.

**8. Does it use any third-party code base, template or generator?**
No template, generator or white-label kit. Open-source libraries only: Capacitor 9 (with its App, Filesystem and Share plugins), the Capgo speech-recognition plugin for Apple's and Android's speech APIs, and jsPDF for creating PDFs. Speech parsing, checklists, reports, UI and all texts are our own.

**9. Was the app created for a client?**
No. Concept, content, design and brand are our own (AdStern, Vienna, Austria), published under our own developer account.

## Deutsche Kurzfassung (für Johannes)
1. Was: Halten-und-Sprechen → erkannte SHK-Felder mit Prüfschritt, Fotos mit Markierung, Checklisten mit Bewertung durch die Fachkraft, Unterschrift (oder Grund), eingefrorene PDFs, Teilen, Lagerbestellung, CSV, Sicherung; alles am Gerät.
2. Wer: Installateure, Heizungsbauer, Klimatechniker und kleine SHK-Betriebe in AT/DE/CH und UK/IE.
3. Lücke: Vergleich mit 5 Apps (`FUNKTIONSVERGLEICH.md`): keine Spracherkennung zu geprüften Fachfeldern, kein fixiertes unterschriebenes PDF, ohne Konto/Server.
4. Betatest: ehrlich „nicht extern“; intern TestFlight Build 2–11 (01.–15.12.) am iPhone 13 Pro Max; am Gerät bestätigt: Diktat (Build 5), Kauf (Build 7), Erkennung nach Neuinstallation (Build 8); Builds 9–11 (nur Meldungen beim Wiederherstellen) am Gerät ungeprüft; Simulator-Kauftests durch Codex; 170 Tests.
5.–9. Eigenständig, kein geteilter Code (andere Apps sind Expo/React Native), nur Open Source, kein Kundenauftrag.
