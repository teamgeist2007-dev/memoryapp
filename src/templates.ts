import type { PlayerColor, ThemeName } from './types';
import type { Card, GameSettings, GameState, ThemeConfig } from './interfaces';
import { BOARD_SIZES, PLAYERS, THEMES, getTheme } from './themes';

// ========================================
// Icons als SVG
// ========================================

const PAWN_ICON = `
  <svg viewBox="0 0 24 30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <circle cx="12" cy="6" r="4" />
   <path d="M6 12.5h12" />
   <path d="M9.5 12.5 6 22.5h12l-3.5-10" />
   <path d="M4.5 22.5h15v3.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5z" />
  </svg>`;

const PALETTE_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z" />
   <circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" />
  </svg>`;

const CARDS_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
   <rect x="9" y="3" width="11" height="15" rx="1.5" transform="rotate(12 14.5 10.5)" />
   <rect x="4" y="6" width="11" height="15" rx="1.5" />
  </svg>`;

const CODE_ICON = `
  <svg viewBox="0 0 40 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <rect x="3" y="3" width="34" height="21" rx="2" />
   <path d="M16 10l-3.5 3.5L16 17M24 10l3.5 3.5L24 17M10 29h20" />
  </svg>`;

const PLAY_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
   <rect x="3" y="5" width="18" height="14" rx="1.5" />
   <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" />
  </svg>`;

const TAG_ICON = `
  <svg viewBox="0 0 20 16" fill="currentColor" aria-hidden="true">
   <path d="M2 0h11a2 2 0 0 1 1.5.7l4.8 6a2 2 0 0 1 0 2.6l-4.8 6A2 2 0 0 1 13 16H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2z" />
  </svg>`;

const EXIT_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <path d="M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8" />
   <path d="M10 12h11M17 8l4 4-4 4" />
  </svg>`;

// ========================================
// Startseite
// ========================================

/**
 * Baut das HTML der Startseite.
 */
export function getHomeTemplate(): string {
  return `
    <section class="home">
      <img class="home__controller" src="img/controller-bg.svg" alt="" aria-hidden="true" />

      <div class="home__content">
        <div class="home__text">
          <p class="home__subline">It's play time.</p>
          <h1 class="home__headline">Ready to play?</h1>
        </div>

        <button class="btn btn--primary" id="play-btn" type="button" aria-label="Play">
          <span class="btn__controller">
            <img class="btn__controller-normal" src="img/controller-1.svg" alt="" />
            <img class="btn__controller-animated" src="img/controller-2.svg" alt="" />
          </span>

          <img class="btn__play" src="img/play.svg" alt="" />
          <img class="btn__arrow" src="img/arrow-right.svg" alt="" />
        </button>
      </div>
    </section>`;
}

// ========================================
// Settings-Seite
// ========================================

/**
 * Baut eine Radio-Option einer Gruppe.
 */
function getOptionTemplate(group: string, value: string, label: string, checked: boolean): string {
  return `
    <label class="option">
      <input class="option__input" type="radio" name="${group}" value="${value}" ${checked ? 'checked' : ''} />
      <span class="option__label">${label}</span>
      <span class="option__arrow" aria-hidden="true"></span>
    </label>`;
}

/**
 * Baut eine Gruppe mit Überschrift und Optionen.
 */
function getGroupTemplate(icon: string, modifier: string, title: string, options: string): string {
  return `
    <fieldset class="settings-group">
      <legend class="settings-group__title">
        <span class="settings-group__icon settings-group__icon--${modifier}">${icon}</span>${title}
      </legend>
      <div class="settings-group__options">${options}</div>
    </fieldset>`;
}

/**
 * Baut alle drei Gruppen: Theme, Spieler, Spielfeld.
 */
function getGroupsTemplate(settings: GameSettings): string {
  const themes = THEMES.map((t) => getOptionTemplate('theme', t.name, t.label, settings.theme === t.name)).join('');
  const players = PLAYERS.map((p) => getOptionTemplate('player', p.value, p.label, settings.player === p.value)).join('');
  const sizes = BOARD_SIZES.map((s) => getOptionTemplate('boardSize', String(s), `${s} cards`, settings.boardSize === s)).join('');
  return getGroupTemplate(PALETTE_ICON, 'theme', 'Game themes', themes)
    + getGroupTemplate(PAWN_ICON, 'player', 'Choose player', players)
    + getGroupTemplate(CARDS_ICON, 'board', 'Board size', sizes);
}

/**
 * Baut den kleinen Header der Vorschau, wie im echten Spiel.
 */
function getPreviewHeaderTemplate(theme: ThemeName): string {
  const isCodeVibes = theme === 'code-vibes';
  const icon = getPlayerIcon(theme);
  return `
    <div class="preview__header" aria-hidden="true">
      <span class="preview__score ${isCodeVibes ? 'preview__score--reverse' : ''}">
        <span class="preview__score-orange">${icon}${isCodeVibes ? 'Orange 6' : '6'}</span>
        <span class="preview__score-blue">${icon}${isCodeVibes ? 'Blue 0' : '2'}</span>
      </span>
      <span>Current player: <span class="preview__current-icon">${icon}</span></span>
      <span class="preview__exit">${EXIT_ICON}Exit game</span>
    </div>`;
}

/**
 * Baut die Theme-Vorschau mit Mini-Header und zwei Karten.
 */
export function getPreviewTemplate(settings: GameSettings): string {
  const theme = getTheme(settings.theme ?? 'code-vibes');
  return `
    <div class="preview theme-${theme.name}">
      ${getPreviewHeaderTemplate(theme.name)}
      <div class="preview__card preview__card--back">${CODE_ICON}</div>
      <div class="preview__card preview__card--front"><img src="${theme.motifs[theme.previewIndex]}" alt="Card motif of the ${theme.label}" /></div>
    </div>`;
}

/**
 * Baut die Leiste mit der Auswahl und dem Start-Button.
 */
export function getSummaryTemplate(settings: GameSettings): string {
  const theme = settings.theme ? getTheme(settings.theme).label.replace(' theme', '') : 'Game theme';
  const player = settings.player ? `${PLAYERS.find((p) => p.value === settings.player)?.label} Player` : 'Player';
  const board = settings.boardSize ? `Board-${settings.boardSize} Cards` : 'Board size';
  const isReady = settings.theme && settings.player && settings.boardSize;
  return `
    <span class="summary__item ${settings.theme ? 'summary__item--set' : ''}">${theme}</span>
    <span class="summary__item ${settings.player ? 'summary__item--set' : ''}">${player}</span>
    <span class="summary__item ${settings.boardSize ? 'summary__item--set' : ''}">${board}</span>
    <button class="btn btn--start" id="start-btn" type="button" ${isReady ? '' : 'disabled'}>
      ${PLAY_ICON} Start
    </button>`;
}

/**
 * Baut das HTML der Settings-Seite.
 */
export function getSettingsTemplate(settings: GameSettings): string {
  return `
    <section class="settings">
      <h1 class="settings__headline">Settings</h1>
      <div class="settings__content">
        <form class="settings__form" id="settings-form">${getGroupsTemplate(settings)}</form>
        <div class="settings__side">
          <div class="settings__preview" id="preview-wrapper">${getPreviewTemplate(settings)}</div>
          <div class="summary" id="summary">${getSummaryTemplate(settings)}</div>
        </div>
      </div>
    </section>`;
}

// ========================================
// Spielseite
// ========================================

/**
 * Gibt das Spieler-Icon des Themes zurück.
 */
function getPlayerIcon(theme: ThemeName): string {
  return theme === 'code-vibes' ? TAG_ICON : PAWN_ICON;
}

/**
 * Baut einen Eintrag im Punktestand.
 */
function getScoreEntryTemplate(theme: ThemeName, player: PlayerColor, points: number): string {
  const name = theme === 'code-vibes' ? `${player === 'blue' ? 'Blue' : 'Orange'} ` : '';
  return `
    <span class="score__entry score__entry--${player}">
      <span class="score__icon">${getPlayerIcon(theme)}</span>${name}${points}
    </span>`;
}

/**
 * Baut den Punktestand beider Spieler.
 */
export function getScoreTemplate(state: GameState): string {
  const theme = state.theme.name;
  const order: PlayerColor[] = theme === 'code-vibes' ? ['blue', 'orange'] : ['orange', 'blue'];
  const entries = order.map((player) => getScoreEntryTemplate(theme, player, state.scores[player])).join('');
  return `<div class="score" aria-label="Score">${entries}</div>`;
}

/**
 * Baut die Anzeige des aktuellen Spielers.
 */
export function getCurrentPlayerTemplate(state: GameState): string {
  return `
    <p class="current-player">
      Current player:
      <span class="current-player__icon current-player__icon--${state.currentPlayer}" aria-label="${state.currentPlayer}">
        ${getPlayerIcon(state.theme.name)}
      </span>
    </p>`;
}

/**
 * Baut den Header über dem Spielfeld.
 */
function getHeaderTemplate(state: GameState): string {
  return `
    <header class="game-header">
      <div id="score-wrapper">${getScoreTemplate(state)}</div>
      <div id="current-wrapper">${getCurrentPlayerTemplate(state)}</div>
      <button class="btn btn--exit" id="exit-btn" type="button">${EXIT_ICON} Exit game</button>
    </header>`;
}

/**
 * Baut eine Karte mit Rückseite und Vorderseite.
 */
function getCardTemplate(card: Card): string {
  return `
    <button class="card" type="button" data-id="${card.id}" aria-label="Memory card">
      <span class="card__inner">
        <span class="card__face card__back">${CODE_ICON}</span>
        <span class="card__face card__front"><img src="${card.motif}" alt="Memory card motif" /></span>
      </span>
    </button>`;
}

/**
 * Baut das Popup zum Verlassen des Spiels.
 */
function getPopupTemplate(theme: ThemeConfig): string {
  return `
    <dialog class="popup" id="popup" aria-labelledby="popup-title">
      <div class="popup__box">
        <h2 class="popup__title" id="popup-title">Are you sure you want to quit the game?</h2>
        <div class="popup__buttons">
          <button class="popup__btn popup__btn--back" id="popup-back-btn" type="button">${theme.backButtonLabel}</button>
          <button class="popup__btn popup__btn--quit" id="popup-quit-btn" type="button">${theme.quitButtonLabel}</button>
        </div>
      </div>
    </dialog>`;
}

/**
 * Baut die ganze Spielseite.
 */
export function getGameTemplate(state: GameState, columns: number): string {
  const rows = state.cards.length / columns;
  return `
    <section class="game game--${state.cards.length} screen theme-${state.theme.name}">
      <div class="game__content">
        ${getHeaderTemplate(state)}
        <div class="board board--${state.cards.length}" id="board" style="--cols: ${columns}; --rows: ${rows}">
          ${state.cards.map(getCardTemplate).join('')}
        </div>
      </div>
      ${getPopupTemplate(state.theme)}
    </section>`;
}

// ========================================
// Ergebnis-Seiten
// ========================================

/**
 * Baut die Game-over-Seite mit dem Endstand.
 */
export function getGameOverTemplate(state: GameState): string {
  return `
    <section class="result result--game-over screen theme-${state.theme.name}">
      <h1 class="result__headline">Game over</h1>
      <div class="result__final-score">
        <p class="result__final-title">Final score</p>
        ${getScoreTemplate(state)}
      </div>
    </section>`;
}

/**
 * Baut das Bild des Gewinners (Pokal oder Figur).
 */
function getWinnerVisualTemplate(theme: ThemeConfig, winner: PlayerColor): string {
  if (theme.name === 'gaming') {
    return `<img class="result__trophy" src="img/trophy.png" alt="Trophy" />`;
  }
  return `
    <span class="result__visual">
      <span class="result__pawn result__pawn--${winner}" role="img" aria-label="${winner} pawn"></span>
    </span>`;
}

/**
 * Baut die Gewinner-Seite.
 */
export function getWinnerTemplate(theme: ThemeConfig, winner: PlayerColor): string {
  const name = winner === 'blue' ? 'Blue Player' : 'Orange Player';
  const confetti = theme.name === 'code-vibes' ? '<div class="result__confetti" aria-hidden="true"></div>' : '';
  return `
    <section class="result result--winner screen theme-${theme.name}">
      ${confetti}
      <div class="result__text">
        <p class="result__subline">The winner is</p>
        <h1 class="result__name result__name--${winner}">${name}</h1>
      </div>
      ${getWinnerVisualTemplate(theme, winner)}
      <button class="btn btn--result" id="home-btn" type="button">${theme.homeButtonLabel}</button>
    </section>`;
}

/**
 * Baut die Unentschieden-Seite.
 */
export function getDrawTemplate(theme: ThemeConfig): string {
  return `
    <section class="result result--draw screen theme-${theme.name}">
      <div class="result__text">
        <p class="result__subline">It's a</p>
        <h1 class="result__headline">Draw</h1>
      </div>
      <span class="result__visual"><span class="result__scale" role="img" aria-label="Scale"></span></span>
      <button class="btn btn--result" id="home-btn" type="button">${theme.homeButtonLabel}</button>
    </section>`;
}
