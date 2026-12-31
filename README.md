# BentoDrop TV

Ein natives Android-/Fire-TV-Couch-Multiplayer-Puzzlespiel (Kotlin, Gradle, Min SDK 24, Target SDK 34) im Stil von *Tumblestone* mit asiatischem Streetfood-Thema für **1–4 Spieler** im 16:9-Querformat.

**Zero external assets:** Alle 5 Gerichte, der Izakaya-Nachtmarkt-Hintergrund, Effekte und das TV-Banner werden prozedural über Android `Canvas` / Vektor-Drawables gezeichnet. Sämtliche Soundeffekte werden prozedural über `android.media.AudioTrack` erzeugt.

## Features
- **Fire TV & Android TV ready:** Querformat, `LEANBACK_LAUNCHER`, Vektor-Banner (`tv_banner.xml`), `FLAG_KEEP_SCREEN_ON`, Immersive Fullscreen, 10-Foot-UI.
- **4-Spieler Bluetooth-Controller-Handling:** Zentrales Abfangen über `dispatchKeyEvent` und `dispatchGenericMotionEvent`, eindeutige Zuordnung per `event.deviceId`, D-Pad + `AXIS_HAT_X` + Analogstick (`AXIS_X` mit Deadzone `0.5` und Auto-Repeat).
- **5 stilisierte asiatische Gerichte (ohne Emojis):** Ramen (`#D32F2F`), Lachs-Maki (`#1976D2`), Gyoza (`#FBC02D`), Matcha Bubble Tea (`#388E3C`), Onigiri (`#7B1FA2`).
- **Exakte Tumblestone-Mechanik:** 3er-Match-Kette (1/3, 2/3, 3/3), temporäre Entfernung, sofortige Wiederherstellung + Screen-Shake + `0,8 s` Stun bei Fehler.
- **Reverse-Generation:** Garantiert 100 % lösbare Boards mit durch 3 teilbarer Anzahl pro Gericht.
- **3 Spielmodi:** **Rennen** (gleicher Seed, **mind. 5 Rundensiege** – Ziel: 5 / 7 / 9 Siege), **Kampf** (Endlos-Battle mit Straf-Reihen & roter Gefahrenlinie, Ziel: 5 / 7 / 9 Siege), **Solo-Puzzle** (aufsteigende Level & Sackgassen-Erkennung).
- **Sackgasse & individueller Neustart:** In **Rennen** und **Solo-Puzzle** kann jeder Spieler sein eigenes Board jederzeit mit `Y` / `SELECT` / `R` (bei erkannter Sackgasse auch mit `A`) von vorne starten. Im Rennen laufen die anderen Spieler dabei normal weiter.
- **9 spielbare Charaktere (eigene Porträts im Ligne-Claire-Stil):**
  **Bento-Packesel**, **Snack-Schmugglerin**, **Onigiri-Flitzerin**, **Lauch-Druidin**, **Kellen-Kapitän**, **Soßen-Meister**, **Tee-Botin**, **Bento-Tischler**, **Maki-Angler**
- **KI-Bots:** Freie Slots in der Lobby per `X` mit KI (Einfach / Mittel) füllen.

## Steuerung
| Aktion | Controller / Fire TV Remote |
|---|---|
| Spalte wechseln (im Spiel) | D-Pad / `AXIS_HAT_X` / Linker Analogstick |
| Charakter wechseln (Lobby, beigetreten) | `◀ / ▶` oder `L1 / R1` |
| Beitreten / Schießen / Greifen | `A` (`KEYCODE_BUTTON_A`) / `OK` / `ENTER` |
| Verlassen / Zurück | `B` |
| KI-Bot in freiem Slot umschalten | `X` (in der Lobby) |
| Modus wechseln (`Rennen` / `Kampf` / `Solo`) | `Y` (in der Lobby) |
| Eigenes Board neu starten (Rennen & Solo) | `Y` / `SELECT` / `R` (im Spiel) |
| Pause / Fortsetzen | `START` / `BACK` |
| Ziel-Siege (`5 / 7 / 9`) oder Solo-Level | `D-Pad Up` / `Down` (in der Lobby) |

## Build-Anleitung
```bash
cd BentoDropTV
./gradlew assembleDebug
```
Die fertige Debug-APK liegt anschließend unter:
`app/build/outputs/apk/debug/app-debug.apk`

### Auf Amazon Fire TV installieren (Sideloading)
1. Auf dem Fire TV: **Einstellungen → Mein Fire TV → Entwickleroptionen → ADB-Debugging aktivieren**.
2. Per ADB verbinden und installieren:
   ```bash
   adb connect <FIRE_TV_IP>:5555
   adb install -r app/build/outputs/apk/debug/app-debug.apk
   ```
3. **BentoDrop TV** erscheint direkt mit Banner-Kachel im Fire-TV-Startbildschirm.

## Web-App (ohne APK im Fire-TV Silk-Browser spielen)
Im Ordner `web/` liegt eine vollständige Browser-Version mit **HTML5 Canvas**, **Web Audio API** und **Multi-Gamepad-Support** (`navigator.getGamepads()` für bis zu 4 Bluetooth-Controller, plus Tastatur & Klick/Touch).

- **GitHub Pages aktivieren:** Im Repo unter **Settings → Pages → Source: GitHub Actions** auswählen.
- Danach läuft das Spiel automatisch unter: `https://hovingu.github.io/bento-drop/`
- Einfach im **Amazon Silk Browser** auf dem Fire TV öffnen, als Lesezeichen speichern und bei Bedarf oben links auf **Vollbild** klicken.
- **Tastatur lokal:** `←/→` oder `A/D` (Spalte/Figur), `Leertaste/Enter` (Greifen/Start), `X` (KI-Bot), `Y/R` (Board-Reset / Modus in Lobby), `P/Esc` (Pause).

