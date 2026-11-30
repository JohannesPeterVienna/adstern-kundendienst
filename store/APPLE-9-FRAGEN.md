# Antworten auf Apples 9 Fragen (Guideline 4.3 / 4.2.6) – Servicebericht für SHK / Flowret

Stand 30.11.2026, Version 1.0.0. Entwurf für die Prüfnotiz bzw. die Antwort, falls Apple den Fragenkatalog schickt.
Regeln: nur belegbare Aussagen, „we have not found“ statt „no other app“, Betatest ehrlich. Vor dem Absenden Build-Nummer
und gegebenenfalls TestFlight-Angaben ergänzen.

## Englisch (zum Einfügen)

Hello App Review team, thank you for the questions. Our answers:

**1. What does the app do?**
Servicebericht für SHK (English: "Flowret") is a job sheet app for heating, plumbing and HVAC engineers. On site the engineer holds one button and describes the work; the app picks out readings with units (system pressure, expansion vessel pre-charge, flow and return temperature, CO, flue loss), parts with quantities, the boiler's fault code, labour time and follow-up visits, and shows every field for checking before it is saved. Photos can be taken or picked and marked up. Maintenance, commissioning and pressure-test checklists hold readings and an explicit pass/defect rating by the engineer. At sign-off the customer signs on the phone (or the engineer records why nobody could sign), and the app creates PDF job sheets that are fixed at that moment and can be shared to the office and the customer through the share sheet. A parts order for the stores, a CSV parts list and a backup file are also produced. Everything is stored on the device; there is no account and no server of ours.

**2. Who is the intended audience?**
Self-employed installers and engineers and the field staff of small heating, plumbing and HVAC businesses in Austria, Germany, Switzerland, the UK and Ireland, who today write paper job sheets or type reports in the evening.

**3. What gap does it fill?**
We compared the apps a heating or plumbing engineer finds for "Servicebericht" or "job sheet" (iReport Business, Service Report (Tagelohn), L-mobile Service, Gas Engineer Software, ServiceM8; comparison dated 30 November 2026, listings on file). According to their listings they are form or certificate tools that are filled in by typing, or job-management systems that need an account, a subscription or an ERP connection. We have not found one that turns a spoken note into checked trade-specific fields (readings with units, parts with quantities, fault codes, labour time), fixes the signed PDF so it cannot change afterwards, and works without any account or server.

**4. Was the app beta tested?**
[Ehrlich, Stand heute:] Not with external testers yet. Testing was internal: 60 automated tests cover the speech parsing in German and English (readings, signs, units, parts, fault codes, times), the report and checklist logic and the translation completeness; scripted browser tests click through every screen in both languages; the iOS and Android builds were run in the simulator/emulator along the review path; and an independent read-only review by three AI reviewers (code, store rules, privacy) was done before this submission, with every finding fixed or documented. [Falls TestFlight läuft: Anzahl Tester, Zeitraum, getestete Abläufe, Änderungen daraus.]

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
4. Betatest: ehrlich „noch nicht extern“, intern Tests, Klick-Tests, Simulator, Konsortium. **Empfehlung:** kurze TestFlight-Gruppe mit 3–5 Installateuren vor der Store-Einreichung (kostet Zeit, kein Geld).
5.–9. Eigenständig, kein geteilter Code (andere Apps sind Expo/React Native), nur Open Source, kein Kundenauftrag.
