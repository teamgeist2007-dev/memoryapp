import type { BoardSize, PlayerColor } from './types';
import type { Card, GameSettings, GameState } from './interfaces';
import { getTheme } from './themes';
import {
  getCurrentPlayerTemplate,
  getGameTemplate,
  getScoreTemplate
} from './templates';

// ========================================
// Zeiten
// ========================================

const FLIP_BACK_DELAY = 1000;
const GAME_OVER_DELAY = 800;

// ========================================
// Spielfeld-Werte
// ========================================

const CARDS_PER_PAIR = 2;
const CARDS_PER_TURN = 2;
const DEFAULT_BOARD_SIZE: BoardSize = 16;
const SMALL_BOARD_SIZE = 16;
const SMALL_BOARD_COLUMNS = 4;
const LARGE_BOARD_COLUMNS = 6;

// ========================================
// Zustand des laufenden Spiels
// ========================================

let state: GameState;
let onExit: () => void;
let onFinish: (state: GameState) => void;

let flipBackTimer: ReturnType<typeof setTimeout> | undefined;
let gameOverTimer: ReturnType<typeof setTimeout> | undefined;

// ========================================
// Spiellogik
// ========================================

/**
 * Mischt ein Array und gibt ein neues Array zurück.
 */
function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/**
 * Erstellt ein gemischtes Deck mit zwei Karten pro Motiv.
 */
function createCards(motifs: string[], size: BoardSize): Card[] {
  const chosenMotifs = shuffle(motifs).slice(0, size / CARDS_PER_PAIR);
  const pairs = chosenMotifs.flatMap((motif, pairId) => [
    { motif, pairId },
    { motif, pairId }
  ]);

  return shuffle(pairs).map((pair, id) => ({
    ...pair,
    id,
    isFlipped: false,
    isMatched: false
  }));
}

/**
 * Erstellt den Startzustand aus den Einstellungen.
 */
function createGameState(settings: GameSettings): GameState {
  const theme = getTheme(settings.theme ?? 'code-vibes');

  return {
    theme,
    cards: createCards(theme.motifs, settings.boardSize ?? DEFAULT_BOARD_SIZE),
    scores: { blue: 0, orange: 0 },
    currentPlayer: settings.player ?? 'blue',
    openCards: [],
    isLocked: false
  };
}

/**
 * Gibt den anderen Spieler zurück.
 */
function getOtherPlayer(player: PlayerColor): PlayerColor {
  return player === 'blue' ? 'orange' : 'blue';
}

/**
 * Prüft, ob alle Karten gefunden sind.
 */
function isGameOver(cards: Card[]): boolean {
  return cards.every((card) => card.isMatched);
}

/**
 * Gibt den Gewinner oder bei Gleichstand null zurück.
 */
export function getWinner(
  scores: Record<PlayerColor, number>
): PlayerColor | null {
  if (scores.blue === scores.orange) return null;

  return scores.blue > scores.orange ? 'blue' : 'orange';
}

/**
 * Gibt die Anzahl der Spalten zurück.
 */
function getColumns(size: number): number {
  return size === SMALL_BOARD_SIZE
    ? SMALL_BOARD_COLUMNS
    : LARGE_BOARD_COLUMNS;
}

// ========================================
// Spiel starten
// ========================================

/**
 * Startet ein neues Spiel und zeigt das Spielfeld.
 */
export function startGame(
  app: HTMLElement,
  settings: GameSettings,
  exitHandler: () => void,
  finishHandler: (state: GameState) => void
): void {
  clearGameTimers();
  state = createGameState(settings);
  onExit = exitHandler;
  onFinish = finishHandler;

  app.innerHTML = getGameTemplate(
    state,
    getColumns(state.cards.length)
  );

  connectGameEvents();
}

// ========================================
// DOM und EventListener
// ========================================

/**
 * Verbindet die Elemente des Spiels mit ihren Events.
 */
function connectGameEvents(): void {
  const board = document.getElementById('board');

  if (board) {
    board.addEventListener('click', handleBoardClick);
  }

  connectButton('exit-btn', openPopup);
  connectButton('popup-back-btn', closePopup);
  connectButton('popup-quit-btn', exitGame);
  connectPopupEvent();
}

/**
 * Verbindet einen vorhandenen Button mit einer Funktion.
 */
function connectButton(id: string, handler: () => void): void {
  const button = document.getElementById(id);

  if (button instanceof HTMLButtonElement) {
    button.addEventListener('click', handler);
  }
}

/**
 * Verbindet das Popup mit dem Klick-Event.
 */
function connectPopupEvent(): void {
  const popup = document.getElementById('popup');

  if (popup instanceof HTMLDialogElement) {
    popup.addEventListener('click', handleOverlayClick);
  }
}

// ========================================
// Karten umdrehen
// ========================================

/**
 * Findet die geklickte Karte und dreht sie um.
 */
function handleBoardClick(event: Event): void {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest('.card');

  if (!(button instanceof HTMLButtonElement)) return;

  const card = state.cards[Number(button.dataset.id)];

  if (!card || state.isLocked || card.isFlipped || card.isMatched) return;

  flipCard(card, button);

  if (state.openCards.length === CARDS_PER_TURN) checkOpenCards();
}

/**
 * Dreht eine Karte mit dem Bild nach oben.
 */
function flipCard(card: Card, button: HTMLButtonElement): void {
  card.isFlipped = true;
  button.classList.add('card--flipped');
  state.openCards.push(card);
}

/**
 * Vergleicht die beiden offenen Karten.
 */
function checkOpenCards(): void {
  const [first, second] = state.openCards;

  if (!first || !second) return;

  state.isLocked = true;

  if (first.pairId === second.pairId) {
    handlePair(first, second);
  } else {
    flipBackTimer = setTimeout(handleNoPair, FLIP_BACK_DELAY);
  }
}

// ========================================
// Kartenpaare
// ========================================

/**
 * Markiert ein gefundenes Paar und vergibt einen Punkt.
 */
function handlePair(first: Card, second: Card): void {
  [first, second].forEach(markMatched);
  state.scores[state.currentPlayer]++;
  resetOpenCards();
  updateHeader();

  if (isGameOver(state.cards)) {
    state.isLocked = true;
    gameOverTimer = setTimeout(finishGame, GAME_OVER_DELAY);
  }
}

/**
 * Markiert eine Karte als gefunden.
 */
function markMatched(card: Card): void {
  card.isMatched = true;

  const button = getCardButton(card);

  if (button) {
    button.classList.add('card--matched');
  }
}

/**
 * Dreht falsche Karten zurück und wechselt den Spieler.
 */
function handleNoPair(): void {
  state.openCards.forEach(flipCardBack);
  resetOpenCards();
  state.currentPlayer = getOtherPlayer(state.currentPlayer);
  updateHeader();
}

/**
 * Dreht eine einzelne Karte zurück.
 */
function flipCardBack(card: Card): void {
  card.isFlipped = false;

  const button = getCardButton(card);

  if (button) {
    button.classList.remove('card--flipped');
  }
}

/**
 * Holt den Button einer Karte.
 */
function getCardButton(card: Card): HTMLButtonElement | null {
  const button = document.querySelector(
    `.card[data-id="${card.id}"]`
  );

  return button instanceof HTMLButtonElement ? button : null;
}

/**
 * Leert die offenen Karten und entsperrt das Spielfeld.
 */
function resetOpenCards(): void {
  state.openCards = [];
  state.isLocked = false;
}

// ========================================
// Punktestand und Spieler
// ========================================

/**
 * Aktualisiert den Punktestand und den aktuellen Spieler.
 */
function updateHeader(): void {
  const scoreWrapper = document.getElementById('score-wrapper');
  const currentWrapper = document.getElementById('current-wrapper');

  if (scoreWrapper) {
    scoreWrapper.innerHTML = getScoreTemplate(state);
  }

  if (currentWrapper) {
    currentWrapper.innerHTML = getCurrentPlayerTemplate(state);
  }
}

// ========================================
// Exit-Popup
// ========================================

/**
 * Öffnet das Popup.
 */
function openPopup(): void {
  const popup = document.getElementById('popup');
  const backButton = document.getElementById('popup-back-btn');

  if (popup instanceof HTMLDialogElement) {
    popup.showModal();
    backButton?.focus();
  }
}

/**
 * Schließt das Popup.
 */
function closePopup(): void {
  const popup = document.getElementById('popup');

  if (popup instanceof HTMLDialogElement) {
    popup.close();
  }
}

/**
 * Schließt das Popup bei Klick auf den Hintergrund.
 */
function handleOverlayClick(event: Event): void {
  if (event.target === event.currentTarget) {
    closePopup();
  }
}

// ========================================
// Spiel beenden
// ========================================

/**
 * Beendet alle laufenden Spiel-Timer.
 */
function clearGameTimers(): void {
  clearTimeout(flipBackTimer);
  clearTimeout(gameOverTimer);

  flipBackTimer = undefined;
  gameOverTimer = undefined;
}

/**
 * Verlässt das laufende Spiel.
 */
function exitGame(): void {
  clearGameTimers();
  onExit();
}

/**
 * Beendet das Spiel und zeigt das Ergebnis.
 */
function finishGame(): void {
  clearGameTimers();
  onFinish(state);
}