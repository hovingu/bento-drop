# BentoDrop

Ein Couch-Multiplayer-Puzzlespiel im Stil von *Tumblestone* mit asiatischem Streetfood-Thema für **1–4 Spieler** im 16:9-Querformat – spielbar direkt im Browser (**HTML5 Canvas**, **Web Audio API**, **Multi-Gamepad-Support**).

## Features
- **1–4 Spieler im Browser:** `navigator.getGamepads()` für bis zu 4 Bluetooth-Controller, plus Tastatur und Klick/Touch (optimiert u. a. für den Fire-TV Silk-Browser).
- **5 stilisierte asiatische Gerichte:** Ramen, Lachs-Maki, Gyoza, Matcha Bubble Tea, Onigiri.
- **Exakte Tumblestone-Mechanik:** 3er-Match-Kette (1/3, 2/3, 3/3), temporäre Entfernung, sofortige Wiederherstellung + Screen-Shake + dezente Betäubungs-Vibration bei Fehler.
- **Reverse-Generation:** Lösbare Boards mit durch 3 teilbarer Anzahl pro Gericht.
- **3 Spielmodi:** **Rennen** (gleicher Seed, Ziel: 5 / 7 / 9 Siege), **Kampf** (Endlos-Battle mit Straf-Reihen & Gefahrenlinie, Ziel: 5 / 7 / 9 Siege), **Solo-Puzzle** (aufsteigende Level & Sackgassen-Erkennung).
- **Sackgasse & individueller Neustart:** In **Rennen** und **Solo-Puzzle** kann jeder Spieler sein eigenes Board jederzeit mit `Y` / `SELECT` / `R` (bei erkannter Sackgasse auch mit `A`) von vorne starten.
- **9 spielbare Charaktere** mit eigenen Porträts im Ligne-Claire-Stil unter `web/assets/`.
- **KI-Bots:** Freie Slots in der Lobby per `X` mit KI (Einfach / Mittel) füllen.

## Steuerung
| Aktion | Controller / Fire TV Remote | Tastatur |
|---|---|---|
| Spalte wechseln (im Spiel) | D-Pad / Analogstick | `← / →` oder `A / D` |
| Charakter wechseln (Lobby, beigetreten) | `◀ / ▶` oder `L1 / R1` | `← / →` oder `A / D` |
| Beitreten / Schießen / Greifen | `A` / `OK` / `ENTER` | `Leertaste` / `Enter` |
| Verlassen / Zurück | `B` | `Esc` / `Backspace` |
| KI-Bot in freiem Slot umschalten | `X` (Lobby) | `X` |
| Modus wechseln (`Rennen` / `Kampf` / `Solo`) | `Y` (Lobby) | `Y` |
| Eigenes Board neu starten (`Rennen` & `Solo`) | `Y` / `SELECT` (im Spiel) | `Y` / `R` |
| Pause / Fortsetzen | `START` / `BACK` | `P` / `Esc` |
| Ziel-Siege (`5 / 7 / 9`) oder Solo-Level | `D-Pad Up / Down` (Lobby) | `↑ / ↓` |

## Spielen & Deployment
- **Live (GitHub Pages):** Das Workflow-File [pages.yml](.github/workflows/pages.yml) veröffentlicht den Ordner `web/` automatisch auf GitHub Pages (`https://hovingu.github.io/bento-drop/`).
- **Lokal starten:** Einfach einen beliebigen statischen HTTP-Server im Ordner `web/` starten, z. B.:
  ```bash
  python3 -m http.server 8000 --directory web
  ```
  und im Browser `http://localhost:8000` öffnen.
