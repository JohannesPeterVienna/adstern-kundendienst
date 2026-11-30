# App Store und Google Play: technische Schritte

Die Web-App in `docs/` ist zugleich der Inhalt der Store-App (Capacitor 9). Name, Icon und Texte für die Stores:
siehe Pack `brand` und `design/store-auftritt.html` im Projekt.

| | Android | iOS |
|---|---|---|
| Ordner | `android/` | `ios/` |
| App-Name | `values/strings.xml` (Deutsch „Servicebericht“), `values-en/` („Flowret“) | `Info.plist`, `de.lproj/` und `en.lproj/InfoPlist.strings` |
| Kennung | `applicationId` in `android/app/build.gradle` | Bundle Identifier in Xcode |
| Rechte | Kamera, Mikrofon (AndroidManifest) | Kamera, Mikrofon, Spracherkennung, Fotos (Info.plist) |

**Kennung (Bundle ID / applicationId):** steht vorläufig auf `at.adstern.servicebericht`. Sie lässt sich nach dem ersten
Hochladen nie mehr ändern. Vor dem ersten Upload an drei Stellen gleich setzen: `capacitor.config.json`,
`android/app/build.gradle`, Xcode-Projekt.

## Ablauf nach einer Änderung in `docs/`
    npm test
    npx cap sync          # kopiert docs/ in beide Apps (Node 24 nötig)

## Android
- Testversion: GitHub Actions „Android-Testversion“ baut bei jedem Push eine APK (Lauf → Artifacts → app-debug).
- Für Google Play: in Android Studio `Build → Generate Signed App Bundle` mit dem eigenen Upload-Schlüssel (.jks).
  Den Schlüssel und sein Passwort sicher aufbewahren und nie ins Repo legen. Play App Signing einschalten.
- Erste Veröffentlichung als „Interner Test“, bei neuen privaten Entwicklerkonten zuerst „Geschlossener Test“
  mit mindestens 12 Testern über 14 Tage (Regel von Google für neue Konten).

## iOS (braucht einen Mac mit Xcode)
    npm ci && npx cap sync ios && npx cap open ios
- In Xcode: Team wählen (Apple Developer Program), Bundle Identifier setzen, `de.lproj/InfoPlist.strings` und
  `en.lproj/InfoPlist.strings` einmal per „Add Files…“ zum Ziel „App“ hinzufügen.
- `Product → Archive → Distribute App → App Store Connect`, dann TestFlight.

## In beiden Stores anzugeben
- Datenschutzerklärung (URL), Angaben zum Datenschutz (Apple „App Privacy“, Google „Data safety“):
  die App speichert alles nur am Gerät; Fotos, Ton und Text verlassen es nur, wenn der Monteur teilt.
- Spracherkennung: auf dem Handy über die Spracherkennung von Apple bzw. Google; das gehört in die Datenschutzerklärung.
- Altersfreigabe, Kategorie (Business / Produktivität), Support-Adresse, Screenshots (Texte: Store-Auftritt).
