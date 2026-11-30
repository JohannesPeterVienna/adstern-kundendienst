# Angaben in App Store Connect und Play Console – Servicebericht für SHK / Flowret 1.0.0

Stand 30.11.2026. Grundlage ist das tatsächliche Verhalten des Builds (Code-Stand siehe STAND.md) und die
Datenschutzerklärung `docs/rechtliches/datenschutz.html`. Ändert sich das Verhalten, zuerst hier und in der
Datenschutzerklärung anpassen.

## Was die App mit Daten tut (Faktenbasis)

| Datenfluss | Wohin | Wann |
|---|---|---|
| Einsätze, Kundendaten, Einträge, Fotos, Unterschrift, Einstellungen | nur im Speicher der App am Gerät (IndexedDB der WebView) | immer |
| Ton beim Diktieren | Spracherkennung des Systems: iPhone `SFSpeechRecognizer` (auf dem Gerät, wenn für die Sprache verfügbar, sonst Apple-Server); Android `SpeechRecognizer` des Geräts (meist Google, je nach Gerät auch auf dem Gerät) | nur wenn der Nutzer die Sprechtaste drückt; die App speichert keinen Ton |
| Berichte, Nachrichten, Sicherung, CSV | Teilen-Menü des Systems an eine App, die der Nutzer wählt | nur auf Tipp |
| Adresse eines Einsatzes | Google Maps (Browser/App) | nur auf Tipp „Route“ |
| Analyse, Werbung, Absturzberichte, Konto, Käufe | keine | – |

Berechtigungen: iOS Kamera, Mikrofon, Spracherkennung, Fotos (Zwecktexte DE/EN in `Info.plist` und `de.lproj`).
Android `RECORD_AUDIO`, `INTERNET` (WebView, Spracherkennung). Kein `CAMERA` (Fotos über die Kamera-App des Systems),
kein Standort, keine Kontakte.

## Apple App Store Connect

**App-Datenschutz („App Privacy“)**
- Werden Daten erfasst? **Ja** – nur eine Kategorie:
  - **Audiodaten** (Audio Data): Zweck **App-Funktionalität**; **nicht** mit der Identität verknüpft; **kein** Tracking.
  - Begründung: Beim Diktieren kann der Ton an Apples Spracherkennung gehen, wenn die Erkennung auf dem Gerät für die
    Sprache nicht verfügbar ist. Deckt sich mit `PrivacyInfo.xcprivacy` (NSPrivacyCollectedDataTypeAudioData,
    Linked false, Tracking false, Zweck AppFunctionality).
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
No login is needed. The app opens with example jobs so every feature can be tried right away.

Review path:
1. On "Today", tap the first example job, then "Arrived" (top of the job).
2. Tap "Record", hold the big microphone button and say for example "System pressure 1.5 bar, replaced 2 seals, fault F28". Tap "Next": the app picks out readings, parts and the fault code and shows them for checking; tap "OK" to save the entry. Typing works the same way if the microphone is not allowed.
3. Optional: "Photo" or "From gallery" adds a photo; tap it to mark it up.
4. Tap "Sign-off", let the customer sign with a finger (or tap "Customer not present" and enter a reason), then "Send report". The job sheet is created as a PDF and waits in "Outbox", where "Share / email" opens the system share sheet.
5. "More" contains display modes, backup/restore, the CSV parts list and "Help and legal" (privacy policy, terms, support).

The app is a native iOS app built with Capacitor around our own web code (no remote content: all code, fonts and the PDF library are bundled; it works offline). Native features used: Apple speech recognition (on-device when available for the language), camera/photos through the file picker, the share sheet and the file system for PDF export.
Data stays on the device; there is no account and no server of ours. Audio is used only while the user holds the speech button and is processed by Apple's speech recognition.
Languages: German and English (switch under "More").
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
  - Verschlüsselung bei der Übertragung: **Ja** (Spracherkennung des Systems)
  - Löschung anfragen: nicht zutreffend für gespeicherte Daten (es werden keine gespeichert); Löschung in der App: „Mehr“ → „Daten“
  - Datentyp **Audio → Sprach- oder Tonaufnahmen**: erfasst, **nicht geteilt**, **nur vorübergehend verarbeitet**,
    **optional** (Tippen geht immer), Zweck **App-Funktionen**.
  - Alle anderen Datentypen: nicht erfasst (Fotos, Kontakte/Kundendaten, Dateien bleiben am Gerät; Teilen ist eine
    Aktion des Nutzers und gilt nicht als Weitergabe).
  - Hinweis: Für Apps nur im internen Test verlangt Google den Abschnitt noch nicht; vor geschlossenem Test ausfüllen.
- Berechtigungserklärungen: keine sensiblen Berechtigungen (kein Standort, keine Fotos/Videos-Berechtigung, keine exakten Alarme, kein Vordergrunddienst).
- Ziel-API 37 (variables.gradle), Mindest-API 26; 16-KB-Seitengröße: Capacitor 9 ohne eigene native Bibliotheken.

**Store-Eintrag**: Texte aus `STORE-TEXTE.md`; Symbol 512×512 aus `resources/icon.png`; Vorstellungsgrafik 1024×500
und mindestens 4 Screenshots: `store/grafiken/` (werden aus dem echten Build erzeugt).

**Tracks**: zuerst **Interner Test**. Ob das Konto die Regel „geschlossener Test mit 12 Testern über 14 Tage“ erfüllen
muss, hängt vom Kontotyp ab (bei den anderen AdStern-Apps nachsehen, bevor Produktion beantragt wird).
