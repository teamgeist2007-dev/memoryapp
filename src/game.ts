import type { Card, GameSettings, GameState } from './interfaces';
import { getGameTemplate } from './templates';
import { createGameState, getColumns, isGameOver } from './game/cards';
import { connectButton, connectPopupEvent, openPopup, closePopup, updateHeader } from './game/dom';
import { flipCard, markMatched, resetOpenCards, handleNoPair } from './game/logic';

export { getWinner } from './game/cards';

const FLIP_BACK_DELAY = 1000;
const GAME_OVER_DELAY = 800;
const CARDS_PER_TURN = 2;

let state: GameState;
let onExit: () => void;
let onFinish: (state: GameState) => void;
let flipBackTimer: ReturnType<typeof setTimeout> | undefined;
let gameOverTimer: ReturnType<typeof setTimeout> | undefined;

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
 * Findet die geklickte Karte und dreht sie um.
 */
function handleBoardClick(event: Event): void {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest('.card');

  if (!(button instanceof HTMLButtonElement)) return;

  const card = state.cards[Number(button.dataset.id)];

  if (!card || state.isLocked || card.isFlipped || card.isMatched) return;

  flipCard(state, card, button);

  if (state.openCards.length === CARDS_PER_TURN) checkOpenCards();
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
    flipBackTimer = setTimeout(() => handleNoPair(state), FLIP_BACK_DELAY);
  }
}

/**
 * Markiert ein gefundenes Paar und vergibt einen Punkt.
 */
function handlePair(first: Card, second: Card): void {
  [first, second].forEach(markMatched);
  state.scores[state.currentPlayer]++;
  resetOpenCards(state);
  updateHeader(state);

  if (isGameOver(state.cards)) {
    state.isLocked = true;
    gameOverTimer = setTimeout(finishGame, GAME_OVER_DELAY);
  }
}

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
