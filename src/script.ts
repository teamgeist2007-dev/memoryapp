import '../scss/main.scss';
import type { BoardSize, PlayerColor, ThemeName } from './types';
import type { GameSettings, GameState } from './interfaces';
import { getDrawTemplate, getGameOverTemplate, getHomeTemplate, getPreviewTemplate, getSettingsTemplate, getSummaryTemplate, getWinnerTemplate } from './templates';
import { getWinner, startGame } from './game';

// ========================================
// Grundwerte
// ========================================

const GAME_OVER_DURATION = 1500;

const APP = document.getElementById('app') as HTMLElement;

const SETTINGS: GameSettings = {
  theme: null,
  player: null,
  boardSize: null
};

// ========================================
// Startseite
// ========================================

/**
 * Zeigt die Startseite und verbindet den Play-Button.
 */
function renderHome(): void {
  APP.innerHTML = getHomeTemplate();
  const playButton = document.getElementById('play-btn') as HTMLButtonElement;
  playButton.addEventListener('click', renderSettings);
}

// ========================================
// Settings-Seite
// ========================================

/**
 * Zeigt die Settings-Seite und verbindet das Formular.
 */
function renderSettings(): void {
  APP.innerHTML = getSettingsTemplate(SETTINGS);
  const form = document.getElementById('settings-form') as HTMLFormElement;
  form.addEventListener('change', handleSettingsChange);
  connectStartButton();
}

/**
 * Speichert die geänderte Option und aktualisiert Vorschau und Leiste.
 */
function handleSettingsChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  saveSetting(input.name, input.value);
  if (input.name === 'theme') updatePreview();
  updateSummary();
}

/**
 * Schreibt einen Wert in das Settings-Objekt.
 */
function saveSetting(name: string, value: string): void {
  if (name === 'theme') SETTINGS.theme = value as ThemeName;
  if (name === 'player') SETTINGS.player = value as PlayerColor;
  if (name === 'boardSize') SETTINGS.boardSize = Number(value) as BoardSize;
}

/**
 * Zeichnet die Theme-Vorschau neu.
 */
function updatePreview(): void {
  const wrapper = document.getElementById('preview-wrapper') as HTMLElement;
  wrapper.innerHTML = getPreviewTemplate(SETTINGS);
}

/**
 * Zeichnet die Leiste neu und verbindet den Start-Button wieder.
 */
function updateSummary(): void {
  const summary = document.getElementById('summary') as HTMLElement;
  summary.innerHTML = getSummaryTemplate(SETTINGS);
  connectStartButton();
}

/**
 * Verbindet den Start-Button mit dem Spielstart.
 */
function connectStartButton(): void {
  const startButton = document.getElementById('start-btn') as HTMLButtonElement;
  startButton.addEventListener('click', renderGame);
}

// ========================================
// Spiel und Ergebnis
// ========================================

/**
 * Startet ein neues Spiel mit den gewählten Einstellungen.
 */
function renderGame(): void {
  startGame(APP, SETTINGS, renderHome, renderGameOver);
}

/**
 * Zeigt den Endstand und danach das Ergebnis.
 */
function renderGameOver(state: GameState): void {
  APP.innerHTML = getGameOverTemplate(state);
  setTimeout(() => renderResult(state), GAME_OVER_DURATION);
}

/**
 * Zeigt die Gewinner- oder Unentschieden-Seite.
 */
function renderResult(state: GameState): void {
  const winner = getWinner(state.scores);
  APP.innerHTML = winner ? getWinnerTemplate(state.theme, winner) : getDrawTemplate(state.theme);
  const homeButton = document.getElementById('home-btn') as HTMLButtonElement;
  homeButton.addEventListener('click', renderHome);
}

renderHome();
