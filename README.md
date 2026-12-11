# Memory – TypeScript-Projekt

Memory-Spiel für zwei Spieler, gebaut mit Vite, TypeScript und SCSS.

## Starten

```bash
npm install
npm run dev
```

Build für die Abgabe:

```bash
npm run build
```

## Ablauf

1. Startseite mit animiertem Controller-Icon und Play-Button
2. Settings: Theme, Spieler (Blau / Orange), Spielfeld (16 / 24 / 36 Karten). Start geht erst, wenn alles gewählt ist.
3. Spielfeld: Punktestand, aktueller Spieler, Exit-Button mit Bestätigungs-Popup
4. Game over mit Endstand, danach Gewinner- oder Unentschieden-Screen

Regeln: Wer ein Paar findet, bekommt einen Punkt und ist nochmal dran. Sonst wechselt der Spieler.
Der gewählte Spieler beginnt.

## Ordner

- `src/script.ts` – Ablauf der Seiten (Start, Settings, Spiel, Ergebnis)
- `src/types.ts` – Union Types (Theme, Spieler, Spielfeldgröße)
- `src/interfaces.ts` – Interfaces (Einstellungen, Theme, Karte, Spielstand)
- `src/themes.ts` – Daten der 4 Themes
- `src/templates.ts` – HTML-Templates und Icons
- `src/game.ts` – Spiellogik und Klick-Steuerung
- `scss/abstract/` – Variablen, Maps, Mixins, Funktionen
- `scss/base/` – Reset, Hilfsklassen, Theme-Variablen (per `@each` aus der Map)
- `scss/components/` – eine Datei pro Bereich, Klassen nach BEM
- `public/img/` – Bilder, `public/img/cards/<theme>/` mit 01.png bis 18.png

## Extras

- 4 Themes statt 2 (Code vibes, Gaming, DA Projects, Foods), jedes mit eigener Schrift, Farbe und Motiven
- Live-Vorschau des Themes in den Settings
- Animierte Auswahl in den Settings
- Unentschieden-Screen
- Widescreen-Layout ab 1440px (Inhalt zentriert, Hintergrund volle Breite)
- Responsive bis Handy-Größe
