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

## Kennung und Versionen
- Bundle ID / applicationId `at.adstern.servicebericht`; Version 1.0.0, Build 1.
- Capacitor 9, iOS über Swift Package Manager, Android Ziel-API 37.

## KI-Konsortium
- Lauf 1 (vor dem Upload), Stand 9b88e8f, 30.11.2026 22:59, Paket `~/Developer/Codex-Pruefpakete/servicebericht-20261130/` (MacBook Air):
  - Codex: 5 Blocker, 8 „sollte“, Monetarisierung → `CODEX-PRUEFUNG.md`
  - DeepSeek: 9 Blocker, 9 „sollte“ (erster Aufruf brach wegen Längengrenze leer ab, zweiter mit größerem Limit) → `DEEPSEEK-PRUEFUNG.md`
  - Gemini: **nicht verfügbar** (agy: Kontingent erschöpft, Rücksetzung ca. 4.12.2026)
  - Claude-Prüfer (Korrektheit): 8 Befunde
  - Konsolidierung und Erledigung: `store/KONSORTIUM.md`; umgesetzt in 6bae9c0.
- Lauf 2 (Stand cfe1a5e): Codex 9 Blocker, DeepSeek 5 Blocker, Gemini nicht verfügbar. Alle behoben oder begründet abgelehnt → `store/KONSORTIUM.md`.

## Was nach außen ging
- Noch nichts an Apple oder Google. Keine Einreichung, kein Upload.

## Worauf gewartet wird
- Johannes: Ja zum Merge von PR #5 und #6 nach main (dann sind Datenschutz- und Support-URL über GitHub Pages live).
- Johannes: App-Eintrag in der Play Console und in App Store Connect anlegen (Erklärungen sind rechtsverbindlich), falls das nicht über die bestehenden Werkzeuge geht.
- Apple-Regel „nur eine neue App in Prüfung“: Lipödem / Kaution prüfen, bevor bei Apple eingereicht wird (TestFlight-Upload ist davon nicht betroffen).

## Nächster Schritt
Konsortium Lauf 2, Release-Builds auf dem Air (AAB mit neuem Upload-Schlüssel unter `_schluessel/servicebericht/`, iOS-Archiv), Test im Simulator/Emulator, Screenshots, dann Upload interner Test (Play) und TestFlight.

## Belege und Dateien
- Store: `store/STORE-TEXTE.md`, `store/KONSOLEN-ANGABEN.md`, `store/FUNKTIONSVERGLEICH.md`, `store/APPLE-9-FRAGEN.md`, `store/KONSORTIUM.md`
- Rechtsseiten: `docs/rechtliches/` (DE/EN)
- Technik: `STORE.md`
