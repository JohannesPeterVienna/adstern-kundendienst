# Angaben in App Store Connect und Play Console – Servicebericht für SHK / Flowret 1.0.0

Stand 30.11.2026. Grundlage ist das tatsächliche Verhalten des Builds (Code-Stand siehe STAND.md) und die
Datenschutzerklärung `docs/rechtliches/datenschutz.html`. Ändert sich das Verhalten, zuerst hier und in der
Datenschutzerklärung anpassen.

## Was die App mit Daten tut (Faktenbasis)

| Datenfluss | Wohin | Wann |
|---|---|---|
| Einsätze, Kundendaten, Einträge, Fotos, Unterschrift, Einstellungen | nur im Speicher der App am Gerät (IndexedDB der WebView) | immer |
| Ton beim Diktieren | Spracherkennung des Systems: iPhone `SFSpeechRecognizer` (auf dem Gerät, wenn für die Sprache verfügbar, sonst Apple-Server); Android der auf dem Gerät eingestellte Erkennungsdienst (meist Google; ob auf dem Gerät oder auf Servern, entscheidet dieser Dienst, nicht die App) | solange die Sprechtaste gehalten wird oder nach kurzem Tippen bis zum nächsten Tippen; die App speichert keinen Ton und übernimmt auch aus Sicherungen keinen |
| Empfängeradresse, bei Fehler Nachrichtentext | Zwischenablage des Geräts | beim Teilen einer Nachricht |
| Telefonnummer eines Einsatzes | Telefon-App | nur auf Tipp |
| Kopien geteilter PDFs; Android: Original der Kamera-App | Cache bzw. Bilderordner der App | werden beim nächsten Start und bei „Alles löschen“ entfernt |
| Berichte, Nachrichten, Sicherung, CSV | Teilen-Menü des Systems an eine App, die der Nutzer wählt | nur auf Tipp |
| Adresse eines Einsatzes | Google Maps (Browser/App) | nur auf Tipp „Route“ |
| Analyse, Werbung, Absturzberichte, Konto | keine | – |
| Kauf der Vollversion (iPhone-App) | Apple (StoreKit) | nur auf Tipp „Vollversion kaufen“; die App erhält keine Zahlungsdaten, nur Besitz und Preis |
| Zähler der eigenen Einsätze | Gerätespeicher und Schlüsselbund des Geräts | verlässt das Gerät nicht |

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
No login is needed. All application code and assets are bundled in the app; nothing is downloaded or switched on remotely.

START
On a fresh install, "Today" is empty. Tap "Try it first: load 3 example jobs". (If jobs already exist: "More" > "Data" > "Load example jobs".) Example jobs are marked as samples, their PDFs carry "SAMPLE – not a real job", and they can be removed with "More" > "Data" > "Delete examples".

REVIEW PATH (about 2 minutes)
1. On "Today", open the first example job "Mr & Mrs Hughes" and tap "Arrived".
2. Tap "Speak". Recording starts at once. Say for example: "Boiler showing F28, ignition electrode worn, fitted a new one, system pressure 1.4 bar". Tap "Done".
   Without a microphone: tap the tile "Diagnosis" instead, type the same sentence and tap "Next".
3. The app shows what it picked out (fault code F28, system pressure 1.4 bar, part "Ignition electrode") for checking. Yellow items need a tap to confirm. Tap "OK" to save the entry.
4. Optional: "Photo" or "From gallery" adds a photo; tap it to mark it up with a circle or an arrow.
5. Tap "Sign-off". Sign with a finger, or tap "Customer not present" and enter a reason. Tap "Send report". The report is created as a PDF and waits in "Outbox", where "Share / email" opens the system share sheet.
6. "More" contains "Your business" (company details and "Choose logo" for the report header), display modes, "Save backup", "Restore backup", "Parts list (CSV)", "Language · Sprache" and "Help and legal".

IN-APP PURCHASE (one non-consumable product "Full version", ID at.adstern.servicebericht.vollversion)
- To see it immediately: "More" > card "Full version" > "View full version". The purchase button reads "Buy full version · [localized price] once". After the purchase the screen shows "Full version unlocked. Thank you!" and the entry under "More" reads "View purchase". If the price cannot be loaded (no connection), the screen shows "Try again" instead of the purchase button.
- Three jobs of your own are free in total, with all functions. They are created with "Create your first job" or "New job". Example jobs do not count; if edited examples are kept as own jobs ("Keep edited ones"), each of them counts. Trying to create a fourth job opens the same purchase screen before anything is entered.
- Jobs already started can always be completed, and all reports stay readable, shareable and can be backed up without the purchase.
- "Restore purchases" is on the same screen.
- The number of jobs created is stored on the device (app storage and the device keychain) so that deleting jobs, "Delete everything" or reinstalling does not reset it. It is not sent anywhere.
- If a purchase needs approval (Ask to Buy), the app says so and unlocks by itself once Apple confirms it.
- No subscription, no account, no other purchases. Family Sharing is off for this product.

BEHAVIOUR THAT DEPENDS ON TIME, COUNT OR STATE
- Free jobs: the count of three described above. There is no trial period and nothing that unlocks by date.
- Example jobs that have not been started are moved to today's date at launch so that "Today" is never empty of them.
- An entry that was started but not saved is restored at the next launch for up to three days ("Your unfinished entry is back.").
- Speech: a short tap on the microphone starts and a second tap stops dictation; holding it records until release. If Apple's newer on-device speech recognition returns no words twice in a row on this device, the app uses Apple's standard speech recognition instead; a successful dictation resets this. This is a local reliability fallback, not a different feature.
- If dictation is interrupted (call, app in background), the recognized values are marked for checking.

TECHNOLOGY AND DATA
The app is a native iOS app built with Capacitor around our own bundled web code. Native features: Apple speech recognition, camera and photo picker, StoreKit 2, keychain, file system and the share sheet for PDF export. Jobs, checklists, photos, signature and PDF creation work offline; dictation depends on speech recognition being available for the language, and purchase and restore need a connection to Apple.
There is no account and no server of ours. Jobs, photos and reports stay on the device unless the user acts: sharing a report or backup, tapping "Directions" (opens the address in the maps app/browser), tapping a phone number, or buying/restoring through Apple. Audio is captured only while dictation is active and is processed by Apple's speech recognition, on the device when available for the language, otherwise by Apple's servers. The app stores no audio.
Languages: German and English ("More" > "Language · Sprache").
```

**Antworten auf Apples 9 Fragen (4.3 / 4.2.6)** – siehe `APPLE-9-FRAGEN.md`.

## Google Play Console

**App-Inhalte**
- Datenschutzerklärung: URL aus `STORE-TEXTE.md`.
- App-Zugriff: „Alle Funktionen sind ohne besondere Zugriffsrechte verfügbar“ (keine Anmeldung).
- Werbung: **Nein**.
- Inhaltsbewertung (IARC): Kategorie „Dienstprogramm, Produktivität, Kommunikation oder Sonstiges“; alle Fragen „Nein“
  (keine Gewalt, Sexualität, Glücksspiel, Drogen; kein Austausch von Inhalten zwischen Nutzern; keine Standortfreigabe; keine Käufe).
- Zielgruppe: 18 und älter. Nicht für Kinder.
- Nachrichten-App: Nein. Gesundheit: Nein. Finanzfunktionen: keine. Behörden-App: Nein.
- Datensicherheit (Data safety):
  - Erfasst oder teilt die App Daten? **Ja**
  - Verschlüsselung bei der Übertragung: die App selbst überträgt nichts; den Transport des Erkennungsdienstes kontrolliert
    sie nicht. Antwort nach Googles Hilfe zu Systemdiensten wählen (Johannes, rechtsverbindlich).
  - Löschung anfragen: nicht zutreffend für gespeicherte Daten (es werden keine gespeichert); Löschung in der App: „Mehr“ → „Daten“
  - Datentyp **Audio → Sprach- oder Tonaufnahmen**: erfasst, **optional** (Tippen geht immer), Zweck **App-Funktionen**,
    nicht in der App gespeichert. „Geteilt“: Der Ton geht an den Erkennungsdienst des Systems (meist Google), nicht an einen
    Dienst, den AdStern beauftragt. Vorsichtige Wahl (Konsortium Lauf 2, DeepSeek): **geteilt = Ja, Zweck App-Funktionen**.
    Johannes entscheidet beim Ausfüllen; die Angabe ist rechtsverbindlich.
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
