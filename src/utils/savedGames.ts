import { SavedGame, GameSettings, ClockState } from '../types/chess';

const STORAGE_KEY = 'ai_chess_saved_games';
const MAX_SAVED_GAMES = 20;

// Get all saved games
export function getSavedGames(): SavedGame[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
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

  // Limit to MAX_SAVED_GAMES
  if (games.length > MAX_SAVED_GAMES) {
    games.splice(MAX_SAVED_GAMES);
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
  } catch (error) {
    console.error('Failed to save game to localStorage:', error);
    // If storage is full, try removing oldest games (at the end) and retry
    if (games.length > 1) {
      // Keep the newest half of games (they're at the beginning)
      const keepCount = Math.ceil(games.length / 2);
      games.length = keepCount;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
      } catch {
        console.error('Failed to save game even after cleanup');
      }
    }
  }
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

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
  } catch (error) {
    console.error('Failed to update saved game in localStorage:', error);
    return null;
  }
  return games[index];
}

// Delete a saved game
export function deleteSavedGame(id: string): boolean {
  const games = getSavedGames();
  const filteredGames = games.filter(g => g.id !== id);

  if (filteredGames.length === games.length) return false;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredGames));
    return true;
  } catch (error) {
    console.error('Failed to delete saved game from localStorage:', error);
    return false;
  }
}

// Get a specific saved game by ID
export function getSavedGameById(id: string): SavedGame | null {
  const games = getSavedGames();
  return games.find(g => g.id === id) || null;
}

// Clear all saved games
export function clearAllSavedGames(): void {
  localStorage.removeItem(STORAGE_KEY);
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

// Format timestamp for display
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - timestamp;
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffHours < 1) {
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    return diffMinutes <= 1 ? 'Just now' : `${diffMinutes} minutes ago`;
  } else if (diffHours < 24) {
    const hours = Math.floor(diffHours);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    const days = Math.floor(diffDays);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }
}
