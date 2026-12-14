# App Store und Google Play: technische Schritte

Capacitor 9 übernimmt die Store-Dateien aus `build/native-web/`. Beim Laden der Konfiguration erzeugt `scripts/build-native.js` sie aus `docs/` und entfernt die mit WEB-ANFANG und WEB-ENDE markierten Browser-Teile. Name, Icon und Texte für die Stores:
siehe Pack `brand` und `design/store-auftritt.html` im Projekt.

| | Android | iOS |
|---|---|---|
| Ordner | `android/` | `ios/` |
| App-Name | `values/strings.xml` (Deutsch „Servicebericht“), `values-en/` („Flowret“) | `Info.plist`, `de.lproj/` und `en.lproj/InfoPlist.strings` |
| Kennung | `applicationId` in `android/app/build.gradle` | Bundle Identifier in Xcode |
| Rechte | Mikrofon (AndroidManifest); Fotos über die Kamera-App des Systems, keine eigene Kameraberechtigung | Kamera, Mikrofon, Spracherkennung, Fotos (Info.plist) |

**Kennung (Bundle ID / applicationId):** `at.adstern.servicebericht` (Schema der AdStern-Apps), gleich in
`capacitor.config.js`, `android/app/build.gradle` und im Xcode-Projekt. Sie lässt sich nach dem ersten Hochladen nie mehr ändern.

## Ablauf nach einer Änderung in `docs/`
    npm test
    npx cap sync          # erzeugt build/native-web aus docs/ und kopiert die Store-Dateien in beide Apps (Node 24 nötig)

## Android
- Testversion: GitHub Actions „Android-Testversion“ baut bei jedem Push eine APK (Lauf → Artifacts → app-debug).
- Für Google Play: in Android Studio `Build → Generate Signed App Bundle` mit dem eigenen Upload-Schlüssel (.jks).
  Den Schlüssel und sein Passwort sicher aufbewahren und nie ins Repo legen. Play App Signing einschalten.
- Erste Veröffentlichung als „Interner Test“, bei neuen privaten Entwicklerkonten zuerst „Geschlossener Test“
  mit mindestens 12 Testern über 14 Tage (Regel von Google für neue Konten).

## iOS (braucht einen Mac mit Xcode)
    npm ci && npx cap sync ios && npx cap open ios
- In Xcode: Team wählen (Apple Developer Program). Bundle Identifier, Sprachdateien und PrivacyInfo sind schon im Projekt.
- `Product → Archive → Distribute App → App Store Connect`, dann TestFlight.

## In beiden Stores anzugeben
Alle Texte, URLs und Formular-Antworten: `store/STORE-TEXTE.md` und `store/KONSOLEN-ANGABEN.md`.
