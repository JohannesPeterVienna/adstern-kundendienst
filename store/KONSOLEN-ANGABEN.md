# Angaben in App Store Connect und Play Console – Servicebericht für SHK / Flowret 1.0.0

Stand 30.11.2026, Google-Play-Teil nachgeführt am 16.12.2026 (Kauf über Google Play Billing ab Android-Build 12; Konsortium Lauf 11a). Grundlage ist das tatsächliche Verhalten des Builds (Code-Stand siehe STAND.md) und die
Datenschutzerklärung `docs/rechtliches/datenschutz.html`. Ändert sich das Verhalten, zuerst hier und in der
Datenschutzerklärung anpassen.

## Was die App mit Daten tut (Faktenbasis)

| Datenfluss | Wohin | Wann |
|---|---|---|
| Einsätze, Kundendaten, Einträge, Fotos, Unterschrift, Einstellungen | nur im Speicher der App am Gerät (IndexedDB der WebView) | immer |
| Kauf der Vollversion (Android) | Google Play Billing Library 8.3.0 im Gerät ↔ Google Play (Kaufdialog, Besitzabfrage, Bestätigung des Kaufs mit dem Kauf-Token); an AdStern geht nichts, es gibt keinen eigenen Server | beim Kauf, beim Start, bei Rückkehr in die App, beim Wiederherstellen |
| Ton beim Diktieren | Spracherkennung des Systems: iPhone `SFSpeechRecognizer` (auf dem Gerät, wenn für die Sprache verfügbar, sonst Apple-Server); Android der auf dem Gerät eingestellte Erkennungsdienst (meist Google; ob auf dem Gerät oder auf Servern, entscheidet dieser Dienst, nicht die App) | solange die Sprechtaste gehalten wird oder nach kurzem Tippen bis zum nächsten Tippen; die App speichert keinen Ton und übernimmt auch aus Sicherungen keinen |
| Empfängeradresse, bei Fehler Nachrichtentext | Zwischenablage des Geräts | beim Teilen einer Nachricht |
| Telefonnummer eines Einsatzes | Telefon-App | nur auf Tipp |
| Kopien geteilter PDFs; Android: Original der Kamera-App | Cache bzw. Bilderordner der App | werden beim nächsten Start und bei „Alles löschen“ entfernt |
| Berichte, Nachrichten, Sicherung, CSV | Teilen-Menü des Systems an eine App, die der Nutzer wählt | nur auf Tipp |
| Adresse eines Einsatzes | Google Maps (Browser/App) | nur auf Tipp „Route“ |
| Analyse, Werbung, Absturzberichte, Konto | keine | – |
| Vollversion (iPhone-App) | Apple (StoreKit) | Abfrage von Besitz und Preis beim Start (der Preis beim Öffnen der Ansicht „Vollversion“ erneut, falls er noch fehlt); „Käufe wiederherstellen“ gleicht den Besitz ab; Kauf nur auf Tipp „Vollversion kaufen“. Die App erhält keine Zahlungsdaten und überträgt keine Inhalte |
| Zähler der eigenen Einsätze | Gerätespeicher; auf dem iPhone zusätzlich der Schlüsselbund des Geräts (Android: nur App-Speicher, nach Neuinstallation 0) | verlässt das Gerät nicht |

Berechtigungen: iOS Kamera, Mikrofon, Spracherkennung, Fotos (Zwecktexte DE/EN in `Info.plist` und `de.lproj`).
Android `RECORD_AUDIO`, `INTERNET` (WebView, Spracherkennung). Kein `CAMERA` (Fotos über die Kamera-App des Systems),
kein Standort, keine Kontakte.

## Apple App Store Connect

**App-Datenschutz („App Privacy“)**
- Werden Daten erfasst? **Ja** – nur eine Kategorie:
  - **Audiodaten** (Audio Data): Zweck **App-Funktionalität**; **nicht** mit der Identität verknüpft; **kein** Tracking.
  - Begründung und Abwägung (Konsortium Lauf 2): Apple verlangt die Angabe nur für Daten, die der Entwickler oder seine
    Partner erheben; was Apple selbst über `SFSpeechRecognizer` erhält, fiele nicht darunter, und AdStern erhält keinen Ton.
    Wir geben Audio trotzdem an, weil das Diktat über ein Drittanbieter-Plugin (Capgo) läuft und eine zu weite Angabe
    keine Ablehnung riskiert, eine zu enge schon. Deckt sich mit `PrivacyInfo.xcprivacy` (NSPrivacyCollectedDataTypeAudioData,
    Linked false, Tracking false, Zweck AppFunctionality). Entscheidung bei Johannes, ob „Keine Daten erfasst“ gewählt wird.
- Alle anderen Kategorien: nicht erfasst (bleiben am Gerät).
- Tracking: nein. Keine Drittanbieter-SDKs für Werbung oder Analyse.

**Weitere Felder**
- Datenschutz-URL, Support-URL: siehe `STORE-TEXTE.md`.
- Altersfreigabe: alle Fragen „Keine“ → 4+. Kein uneingeschränkter Webzugriff (nur eigene Seiten und der Link zu Google Maps im Systembrowser).
- Exportkontrolle: `ITSAppUsesNonExemptEncryption = false` steht im Build (nur Standardverschlüsselung des Systems).
- EU-Händlerstatus (DSA): Händler; Angaben wie bei den anderen AdStern-Apps (Konto-Einstellung, nicht je App).
- Geräte: nur iPhone (TARGETED_DEVICE_FAMILY = 1).
- Anmeldung für die Prüfung: nicht nötig.

**Prüfnotiz (Notes, Englisch)**
```
No login. All app code and assets are bundled; nothing is switched on remotely. iOS may download an Apple speech model for the language.

On a fresh install "Today" is empty. Tap "Try it first: load 3 example jobs" (if jobs exist but no examples: "More" > "Data" > "Load example jobs"). Example PDFs carry "SAMPLE – not a real job"; remove them with "Delete examples" on "Today".

REVIEW PATH
1. On "Today", open the example job "Mr & Mrs Hughes" and tap "Arrived".
2. Tap "Speak" (first time: allow microphone and speech) and say: "Boiler showing F28, ignition electrode worn, fitted a new one, system pressure 1.4 bar". Tap "Done". Without a microphone: tap the tile "Diagnosis", type the sentence, tap "Next".
3. The app shows what it picked out (F28, 1.4 bar, "Ignition electrode"). Tap "OK".
4. Optional, in a further entry: "Photo" / "From gallery" adds a photo; tap it to mark it up.
5. Tap "Sign-off". Sign, or tap "Customer not present" and give a reason. Tap "Send report". In "Outbox", "Share / email" opens the share sheet.
6. "More": "Your business" (company details, "Choose logo"), display modes, "Save backup", "Restore backup", "Parts list (CSV)", "Language · Sprache", "Help and legal".

IN-APP PURCHASE (one non-consumable product "Full version", ID at.adstern.servicebericht.vollversion)
- To see it immediately: "More" > card "Full version" > "View full version". The purchase button reads "Buy full version · [localized price] once". After the purchase the screen shows "Full version unlocked. Thank you!" and the entry under "More" reads "View purchase". If the price cannot be loaded it shows "Try again" instead.
- Three own jobs are free in total, with all functions ("Create your first job" / "New job"). Example jobs do not count; edited examples kept as own jobs ("Keep edited ones") do; without the full version that needs a free job per example. Creating a fourth job opens the same purchase screen before anything is entered.
- Started jobs can always be completed; reports stay readable and shareable without it.
- "Restore purchases" is on the same screen.
- The number of jobs created is stored on the device (app storage and keychain) so that deleting jobs, "Delete everything" or reinstalling does not reset it. It is sent nowhere.
- Ask to Buy: shown as pending, unlocks once Apple confirms.
- No subscription, no other purchases, Family Sharing off.

BEHAVIOUR THAT DEPENDS ON TIME, COUNT OR STATE
- Free jobs: three, as above. No trial; nothing unlocks by date.
- Example jobs not yet started are moved to today at launch.
- An entry or new job left unsaved when the app goes to the background is restored at the next launch for up to three days.
- Speech: tap the microphone to start and again to stop; holding it records until release. If Apple's newer on-device recognition returns no words in two dictations longer than 4 s, the app uses Apple's standard speech recognition instead from then on (local reliability fallback).
- If entry dictation is interrupted (call, app in background), recognized component, place, readings and parts are marked for checking.

TECHNOLOGY AND DATA
Native iOS app (Capacitor) around our own bundled web code. Native: Apple speech recognition, camera, photo picker, StoreKit 2, keychain, file system, share sheet. Jobs, checklists, photos, signature and PDF work offline; dictation depends on speech recognition for the language; purchase and restore need Apple.
No account, no server of ours. Ownership and price are requested from Apple at launch. Otherwise data stays on the device unless the user acts: sharing a report, message, parts list or backup, "Directions" (opens the address in the maps app/browser), tapping a phone number, buying/restoring through Apple. Audio is captured only during dictation and processed by Apple's speech recognition (on device when available, otherwise Apple's servers). The app stores no audio.
Languages: German, English. Help pages in the app carry "?app" only to show a back link.
```

**Antworten auf Apples 9 Fragen (4.3 / 4.2.6)** – siehe `APPLE-9-FRAGEN.md`.

## Google Play Console

**App-Inhalte**
- Datenschutzerklärung: URL aus `STORE-TEXTE.md`.
- App-Zugriff: „Alle Funktionen sind ohne besondere Zugriffsrechte verfügbar“ (keine Anmeldung).
- Werbung: **Nein**.
- Inhaltsbewertung (IARC): Kategorie „Dienstprogramm, Produktivität, Kommunikation oder Sonstiges“; keine Gewalt, Sexualität,
  Glücksspiel, Drogen; kein Austausch von Inhalten zwischen Nutzern; keine Standortfreigabe. **Seit Build 12: „Kauf digitaler Waren“ = JA**
  (In-App-Kauf „Vollversion“). Der Fragebogen vom 30.11. („keine Käufe“) ist damit veraltet und muss neu abgegeben werden.
- Zielgruppe: 18 und älter. Nicht für Kinder.
- Nachrichten-App: Nein. Gesundheit: Nein. Finanzfunktionen: keine. Behörden-App: Nein.
- Datensicherheit (Data safety):
  - Erfasst oder teilt die App Daten? **Ja**
  - Verschlüsselung bei der Übertragung: Kaufabfrage und Kaufbestätigung (Kauf-Token) laufen über die Play-Billing-Bibliothek verschlüsselt zu Google Play; sonst überträgt die App selbst nichts; den Transport des Erkennungsdienstes kontrolliert
    sie nicht. Antwort nach Googles Hilfe zu Systemdiensten wählen (Johannes, rechtsverbindlich).
  - Löschung anfragen: nicht zutreffend für gespeicherte Daten (es werden keine gespeichert); Löschung in der App: „Mehr“ → „Daten“
  - Datentyp **Audio → Sprach- oder Tonaufnahmen**: erfasst, **optional** (Tippen geht immer), Zweck **App-Funktionen**,
    nicht in der App gespeichert. „Geteilt“: Der Ton geht an den Erkennungsdienst des Systems (meist Google), nicht an einen
    Dienst, den AdStern beauftragt. Vorsichtige Wahl (Konsortium Lauf 2, DeepSeek): **geteilt = Ja, Zweck App-Funktionen**.
    Johannes entscheidet beim Ausfüllen; die Angabe ist rechtsverbindlich.
  - Datentyp **Finanzdaten → Kaufverlauf** (ab Build 12): **erfasst, nicht geteilt, optional** (nur wer kauft), Zweck **App-Funktionen**
    (Freischaltung). Begründung: Die Play-Billing-Bibliothek in der App fragt Käufe ab und bestätigt sie mit dem Kauf-Token gegenüber
    Google Play. Ob das im Sinne von Google „Erhebung durch die App“ ist, ist nicht eindeutig; vorsichtige Wahl wie bei ONE / ALL
    („Bisherige Käufe“ angegeben). Zahlungsdaten (Karte usw.) sieht die App nie.
  - Alle anderen Datentypen: nicht erfasst (Fotos, Kontakte/Kundendaten, Dateien bleiben am Gerät; Teilen ist eine
    Aktion des Nutzers und gilt nicht als Weitergabe).
  - Hinweis: Für Apps nur im internen Test verlangt Google den Abschnitt noch nicht; vor geschlossenem Test ausfüllen.
- Berechtigungen: `RECORD_AUDIO` ist eine Laufzeitberechtigung (der Nutzer erlaubt sie beim ersten Diktat) und braucht
  keine eigene Play-Erklärung. Keine Berechtigungen, für die Play eine Erklärung verlangt (kein Standort, keine
  Fotos/Videos-Berechtigung, keine exakten Alarme, kein Vordergrunddienst, kein `CAMERA`).
- Ziel-API 37 (variables.gradle), Mindest-API 26; 16-KB-Seitengröße: Capacitor 9 ohne eigene native Bibliotheken.

**Store-Eintrag**: Texte aus `STORE-TEXTE.md`; Symbol 512×512 aus `resources/icon.png`; Vorstellungsgrafik 1024×500
und mindestens 4 Screenshots: `store/grafiken/` (werden aus dem echten Build erzeugt).

**Tracks**: zuerst **Interner Test**. Ob das Konto die Regel „geschlossener Test mit 12 Testern über 14 Tage“ erfüllen
muss, hängt vom Kontotyp ab (bei den anderen AdStern-Apps nachsehen, bevor Produktion beantragt wird).
