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

Für die lokale Kontrolle des Builds: `npm run preview`. Für FileZilla den Inhalt von `dist/` hochladen.

## Ablauf

1. Startseite mit Controller-Hover und Play-Button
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
- `src/templates.ts` – Exports für die HTML-Templates in `src/templates/`
- `src/game.ts` – Spielablauf; Karten, DOM und Spiellogik in `src/game/`
- `scss/abstract/` – Variablen, Maps, Mixins, Funktionen
- `scss/base/` – Reset, Hilfsklassen, Theme-Variablen (per `@each` aus der Map)
- `scss/components/` – eine Datei pro Bereich, Klassen nach BEM
- `public/img/` – Bilder, `public/img/cards/<theme>/` mit 01.svg bis 18.svg

## Extras

- 4 Themes statt 2 (Code vibes, Gaming, DA Projects, Foods), jedes mit eigener Schrift, Farbe und Motiven
- Live-Vorschau des Themes in den Settings
- Animierte Auswahl in den Settings
- Unentschieden-Screen
- Widescreen-Layout ab 1440px (Inhalt zentriert, Hintergrund volle Breite)
- Responsive bis Handy-Größe
