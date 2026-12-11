import type { BoardSize, PlayerColor, ThemeName } from './types';

// ========================================
// Einstellungen aus der Settings-Seite
// ========================================

export interface GameSettings {
  theme: ThemeName | null,
  player: PlayerColor | null,
  boardSize: BoardSize | null
}

// ========================================
// Ein Theme mit Namen, Motiven und Button-Texten
// ========================================

export interface ThemeConfig {
  name: ThemeName,
  label: string,
  motifs: string[],
  previewIndex: number,
  homeButtonLabel: string,
  backButtonLabel: string,
  quitButtonLabel: string
}

// ========================================
// Eine einzelne Memory-Karte
// ========================================

export interface Card {
  id: number,
  pairId: number,
  motif: string,
  isFlipped: boolean,
  isMatched: boolean
}

// ========================================
// Der aktuelle Spielstand
// ========================================

export interface GameState {
  theme: ThemeConfig,
  cards: Card[],
  scores: Record<PlayerColor, number>,
  currentPlayer: PlayerColor,
  openCards: Card[],
  isLocked: boolean
}
