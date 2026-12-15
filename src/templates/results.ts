import type { PlayerColor } from '../types';
import type { GameState, ThemeConfig } from '../interfaces';
import { getScoreTemplate } from './board';

/**
 * Builds the game-over screen with the final score.
 *
 * @param state - The current game state.
 * @returns The generated HTML markup.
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
 * Builds the winner image (trophy or pawn).
 *
 * @param theme - The winning theme configuration.
 * @param winner - The color of the winning player.
 * @returns The generated HTML markup.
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
 * Builds the winner screen.
 *
 * @param theme - The theme configuration for the result screen.
 * @param winner - The color of the winning player.
 * @returns The generated HTML markup.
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
 * Builds the draw screen.
 *
 * @param theme - The theme configuration for the draw screen.
 * @returns The generated HTML markup.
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
