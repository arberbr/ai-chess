import { CompletedGame, GameSettings, GameHistoryFilter } from '../types/chess';
import {
  getArrayFromStorage,
  setArrayToStorageWithCleanup,
  setToStorage,
  removeFromStorage,
  formatRelativeTimestamp,
} from './storageUtils';

const STORAGE_KEY = 'ai_chess_completed_games';
const MAX_COMPLETED_GAMES = 100;

// Get all completed games
export function getCompletedGames(): CompletedGame[] {
  return getArrayFromStorage<CompletedGame>(STORAGE_KEY);
}

// Determine result type from result string
function getResultType(result: string): CompletedGame['resultType'] {
  const lower = result.toLowerCase();
  if (lower.includes('checkmate')) return 'checkmate';
  if (lower.includes('resignation') || lower.includes('resign')) return 'resignation';
  if (lower.includes('time')) return 'timeout';
  if (lower.includes('draw') || lower.includes('stalemate') ||
      lower.includes('repetition') || lower.includes('insufficient') ||
      lower.includes('fifty')) return 'draw';
  return 'unknown';
}

// Determine winner from result string
function getWinner(result: string): CompletedGame['winner'] {
  const lower = result.toLowerCase();
  if (lower.includes('draw') || lower.includes('stalemate') ||
      lower.includes('repetition') || lower.includes('insufficient') ||
      lower.includes('fifty')) return 'draw';
  if (lower.includes('white wins') || lower.includes('white win')) return 'white';
  if (lower.includes('black wins') || lower.includes('black win')) return 'black';
  return 'draw';
}

// Save a completed game
export function saveCompletedGame(
  fen: string,
  moveHistory: string[],
  settings: GameSettings,
  result: string,
  openingName?: string,
  startTimestamp?: number
): CompletedGame {
  const games = getCompletedGames();
  const now = Date.now();

  const newGame: CompletedGame = {
    id: crypto.randomUUID(),
    timestamp: now,
    fen,
    moveHistory,
    settings,
    result,
    resultType: getResultType(result),
    winner: getWinner(result),
    openingName,
    durationMs: startTimestamp ? now - startTimestamp : undefined,
    moveCount: moveHistory.length,
  };

  // Add new game at the beginning
  games.unshift(newGame);

  // Save with automatic cleanup on quota exceeded
  setArrayToStorageWithCleanup(STORAGE_KEY, games, MAX_COMPLETED_GAMES);

  return newGame;
}

// Delete a completed game
export function deleteCompletedGame(id: string): boolean {
  const games = getCompletedGames();
  const filteredGames = games.filter(g => g.id !== id);

  if (filteredGames.length === games.length) return false;

  return setToStorage(STORAGE_KEY, filteredGames);
}

// Get a specific completed game by ID
export function getCompletedGameById(id: string): CompletedGame | null {
  const games = getCompletedGames();
  return games.find(g => g.id === id) || null;
}

// Clear all completed games
export function clearAllCompletedGames(): void {
  removeFromStorage(STORAGE_KEY);
}

// Filter completed games
export function filterCompletedGames(
  games: CompletedGame[],
  filter: GameHistoryFilter,
  humanPlayerColor?: 'white' | 'black' | 'both'
): CompletedGame[] {
  return games.filter(game => {
    // Filter by opponent type
    if (filter.opponentType && filter.opponentType !== 'all') {
      const isHumanVsAi = game.settings.mode === 'human-vs-ai';
      const isAiVsAi = game.settings.mode === 'ai-vs-ai';

      if (filter.opponentType === 'human' && isAiVsAi) return false;
      if (filter.opponentType === 'ai' && !isAiVsAi && !isHumanVsAi) return false;
    }

    // Filter by result (win/loss/draw from human's perspective)
    if (filter.result && filter.result !== 'all') {
      if (filter.result === 'draw') {
        if (game.winner !== 'draw') return false;
      } else if (filter.result === 'win' || filter.result === 'loss') {
        // Determine human's color
        let playerColor: 'white' | 'black' | null = null;
        if (game.settings.mode === 'human-vs-ai') {
          playerColor = game.settings.whitePlayer.type === 'human' ? 'white' : 'black';
        } else if (humanPlayerColor && humanPlayerColor !== 'both') {
          playerColor = humanPlayerColor;
        }

        if (playerColor) {
          const playerWon = game.winner === playerColor;
          if (filter.result === 'win' && !playerWon) return false;
          if (filter.result === 'loss' && (playerWon || game.winner === 'draw')) return false;
        }
      }
    }

    // Filter by date range
    if (filter.dateFrom && game.timestamp < filter.dateFrom) return false;
    if (filter.dateTo && game.timestamp > filter.dateTo) return false;

    // Filter by opening name
    if (filter.opening && filter.opening !== 'all') {
      if (!game.openingName) return false;
      if (!game.openingName.toLowerCase().includes(filter.opening.toLowerCase())) return false;
    }

    // Filter by search query
    if (filter.searchQuery) {
      const query = filter.searchQuery.toLowerCase();
      const matchesOpening = game.openingName?.toLowerCase().includes(query);
      const matchesResult = game.result.toLowerCase().includes(query);
      const matchesWhitePlayer = getPlayerDisplayName(game.settings, 'white').toLowerCase().includes(query);
      const matchesBlackPlayer = getPlayerDisplayName(game.settings, 'black').toLowerCase().includes(query);

      if (!matchesOpening && !matchesResult && !matchesWhitePlayer && !matchesBlackPlayer) {
        return false;
      }
    }

    return true;
  });
}

// Get player display name from settings
export function getPlayerDisplayName(settings: GameSettings, color: 'white' | 'black'): string {
  const player = color === 'white' ? settings.whitePlayer : settings.blackPlayer;
  if (player.type === 'human') return 'You';
  if (player.modelName) return player.modelName;
  if (player.difficulty) return `AI (${player.difficulty})`;
  return 'AI';
}

// Get unique opening names from completed games for filter options
export function getUniqueOpenings(games: CompletedGame[]): string[] {
  const openings = new Set<string>();
  games.forEach(game => {
    if (game.openingName) {
      openings.add(game.openingName);
    }
  });
  return Array.from(openings).sort();
}

// Format duration for display
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

// Format date for display (re-exported for backward compatibility)
export const formatGameDate = formatRelativeTimestamp;
