import { SavedGame, GameSettings, ClockState } from '../types/chess';
import {
  getArrayFromStorage,
  setArrayToStorageWithCleanup,
  setToStorage,
  removeFromStorage,
  formatRelativeTimestamp,
} from './storageUtils';

const STORAGE_KEY = 'ai_chess_saved_games';
const MAX_SAVED_GAMES = 20;

// Get all saved games
export function getSavedGames(): SavedGame[] {
  return getArrayFromStorage<SavedGame>(STORAGE_KEY);
}

// Save a game
export function saveGame(
  name: string,
  fen: string,
  moveHistory: string[],
  positionHistory: string[],
  settings: GameSettings,
  clockState?: ClockState,
  status: 'in_progress' | 'completed' = 'in_progress',
  result?: string
): SavedGame {
  const games = getSavedGames();

  const newGame: SavedGame = {
    id: crypto.randomUUID(),
    name: name || generateDefaultName(settings),
    timestamp: Date.now(),
    fen,
    moveHistory,
    positionHistory,
    settings,
    clockState: clockState ? {
      whiteTimeMs: clockState.whiteTimeMs,
      blackTimeMs: clockState.blackTimeMs,
    } : undefined,
    status,
    result,
  };

  // Add new game at the beginning
  games.unshift(newGame);

  // Save with automatic cleanup on quota exceeded
  setArrayToStorageWithCleanup(STORAGE_KEY, games, MAX_SAVED_GAMES);

  return newGame;
}

// Update an existing saved game
export function updateSavedGame(
  id: string,
  fen: string,
  moveHistory: string[],
  positionHistory: string[],
  clockState?: ClockState,
  status?: 'in_progress' | 'completed',
  result?: string
): SavedGame | null {
  const games = getSavedGames();
  const index = games.findIndex(g => g.id === id);

  if (index === -1) return null;

  games[index] = {
    ...games[index],
    fen,
    moveHistory,
    positionHistory,
    timestamp: Date.now(),
    clockState: clockState ? {
      whiteTimeMs: clockState.whiteTimeMs,
      blackTimeMs: clockState.blackTimeMs,
    } : games[index].clockState,
    status: status || games[index].status,
    result: result || games[index].result,
  };

  const success = setToStorage(STORAGE_KEY, games);
  return success ? games[index] : null;
}

// Delete a saved game
export function deleteSavedGame(id: string): boolean {
  const games = getSavedGames();
  const filteredGames = games.filter(g => g.id !== id);

  if (filteredGames.length === games.length) return false;

  return setToStorage(STORAGE_KEY, filteredGames);
}

// Get a specific saved game by ID
export function getSavedGameById(id: string): SavedGame | null {
  const games = getSavedGames();
  return games.find(g => g.id === id) || null;
}

// Clear all saved games
export function clearAllSavedGames(): void {
  removeFromStorage(STORAGE_KEY);
}

// Generate a default name for the saved game
function generateDefaultName(settings: GameSettings): string {
  const date = new Date();
  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const whiteLabel = settings.whitePlayer.type === 'human'
    ? 'You'
    : (settings.whitePlayer.modelName || 'AI');
  const blackLabel = settings.blackPlayer.type === 'human'
    ? 'You'
    : (settings.blackPlayer.modelName || 'AI');

  return `${whiteLabel} vs ${blackLabel} - ${dateStr}`;
}

// Format timestamp for display (re-exported for backward compatibility)
export const formatTimestamp = formatRelativeTimestamp;
