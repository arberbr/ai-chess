import { CompletedGame, GameSettings, DifficultyLevel, StockfishLevel } from '../types/chess';
import { getCompletedGames } from './completedGames';

const STATS_STORAGE_KEY = 'ai_chess_player_stats';

// Statistics types
export interface PlayerStatistics {
  // Overall stats
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;

  // Stats by color
  asWhite: ColorStats;
  asBlack: ColorStats;

  // Performance by difficulty/opponent
  byDifficulty: Record<string, DifficultyStats>;

  // Game length stats
  averageMoves: number;
  averageDurationMs: number;
  shortestGame: number;
  longestGame: number;

  // Opening stats
  favoriteOpenings: OpeningStats[];

  // Time-based stats
  recentPerformance: RecentPerformance;

  // Streaks
  currentStreak: number;
  bestWinStreak: number;

  // Last updated
  lastUpdated: number;
}

export interface ColorStats {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}

export interface DifficultyStats {
  name: string;
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}

export interface OpeningStats {
  name: string;
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}

export interface RecentPerformance {
  last10Games: GameResult[];
  last30DaysWinRate: number;
  trend: 'improving' | 'declining' | 'stable';
}

export type GameResult = 'win' | 'loss' | 'draw';

// Helper to determine if the human player won
function getHumanResult(game: CompletedGame): GameResult | null {
  if (game.settings.mode !== 'human-vs-ai') {
    return null; // AI vs AI games don't count for player stats
  }

  const humanColor = game.settings.whitePlayer.type === 'human' ? 'white' : 'black';

  if (game.winner === 'draw') {
    return 'draw';
  }

  return game.winner === humanColor ? 'win' : 'loss';
}

// Get the human player's color in a game
function getHumanColor(game: CompletedGame): 'white' | 'black' | null {
  if (game.settings.mode !== 'human-vs-ai') {
    return null;
  }
  return game.settings.whitePlayer.type === 'human' ? 'white' : 'black';
}

// Get opponent difficulty label
function getOpponentLabel(settings: GameSettings): string {
  const aiPlayer = settings.whitePlayer.type === 'ai'
    ? settings.whitePlayer
    : settings.blackPlayer;

  if (aiPlayer.engine === 'stockfish' && aiPlayer.stockfishLevel) {
    const levelNames: Record<StockfishLevel, string> = {
      'stockfish-beginner': 'Stockfish Beginner',
      'stockfish-intermediate': 'Stockfish Intermediate',
      'stockfish-advanced': 'Stockfish Advanced',
      'stockfish-expert': 'Stockfish Expert',
      'stockfish-maximum': 'Stockfish Maximum'
    };
    return levelNames[aiPlayer.stockfishLevel] || 'Stockfish';
  }

  if (aiPlayer.modelName) {
    return aiPlayer.modelName;
  }

  if (aiPlayer.difficulty) {
    const difficultyNames: Record<DifficultyLevel, string> = {
      'beginner': 'Beginner',
      'intermediate': 'Intermediate',
      'advanced': 'Advanced',
      'expert': 'Expert'
    };
    return `LLM (${difficultyNames[aiPlayer.difficulty]})`;
  }

  return 'Unknown AI';
}

// Calculate statistics from completed games
export function calculatePlayerStatistics(): PlayerStatistics {
  const games = getCompletedGames();
  const humanGames = games.filter(g => g.settings.mode === 'human-vs-ai');

  // Initialize stats
  const stats: PlayerStatistics = {
    totalGames: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    winRate: 0,
    asWhite: { games: 0, wins: 0, losses: 0, draws: 0, winRate: 0 },
    asBlack: { games: 0, wins: 0, losses: 0, draws: 0, winRate: 0 },
    byDifficulty: {},
    averageMoves: 0,
    averageDurationMs: 0,
    shortestGame: Infinity,
    longestGame: 0,
    favoriteOpenings: [],
    recentPerformance: {
      last10Games: [],
      last30DaysWinRate: 0,
      trend: 'stable'
    },
    currentStreak: 0,
    bestWinStreak: 0,
    lastUpdated: Date.now()
  };

  if (humanGames.length === 0) {
    stats.shortestGame = 0;
    return stats;
  }

  // Track opening stats
  const openingMap: Map<string, { games: number; wins: number; losses: number; draws: number }> = new Map();

  // Track moves and duration for averages
  let totalMoves = 0;
  let totalDuration = 0;
  let gamesWithDuration = 0;

  // Track streaks
  let currentWinStreak = 0;
  let bestWinStreak = 0;
  let countingStreak = true;

  // Process games (newest first, so reverse for streak calculation)
  const sortedGames = [...humanGames].sort((a, b) => b.timestamp - a.timestamp);

  for (const game of sortedGames) {
    const result = getHumanResult(game);
    if (!result) continue;

    const humanColor = getHumanColor(game);
    if (!humanColor) continue;

    stats.totalGames++;

    // Win/loss/draw counts
    if (result === 'win') {
      stats.wins++;
      if (countingStreak) {
        currentWinStreak++;
        if (currentWinStreak > bestWinStreak) {
          bestWinStreak = currentWinStreak;
        }
      }
    } else if (result === 'loss') {
      stats.losses++;
      if (countingStreak) {
        countingStreak = false;
      }
    } else {
      stats.draws++;
      if (countingStreak) {
        countingStreak = false;
      }
    }

    // Color stats
    const colorStats = humanColor === 'white' ? stats.asWhite : stats.asBlack;
    colorStats.games++;
    if (result === 'win') colorStats.wins++;
    else if (result === 'loss') colorStats.losses++;
    else colorStats.draws++;

    // Difficulty stats
    const opponentLabel = getOpponentLabel(game.settings);
    if (!stats.byDifficulty[opponentLabel]) {
      stats.byDifficulty[opponentLabel] = {
        name: opponentLabel,
        games: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        winRate: 0
      };
    }
    const diffStats = stats.byDifficulty[opponentLabel];
    diffStats.games++;
    if (result === 'win') diffStats.wins++;
    else if (result === 'loss') diffStats.losses++;
    else diffStats.draws++;

    // Opening stats
    if (game.openingName) {
      const opening = openingMap.get(game.openingName) || { games: 0, wins: 0, losses: 0, draws: 0 };
      opening.games++;
      if (result === 'win') opening.wins++;
      else if (result === 'loss') opening.losses++;
      else opening.draws++;
      openingMap.set(game.openingName, opening);
    }

    // Game length stats
    totalMoves += game.moveCount;
    if (game.moveCount < stats.shortestGame) stats.shortestGame = game.moveCount;
    if (game.moveCount > stats.longestGame) stats.longestGame = game.moveCount;

    if (game.durationMs) {
      totalDuration += game.durationMs;
      gamesWithDuration++;
    }
  }

  // Calculate win rates
  stats.winRate = stats.totalGames > 0 ? (stats.wins / stats.totalGames) * 100 : 0;
  stats.asWhite.winRate = stats.asWhite.games > 0 ? (stats.asWhite.wins / stats.asWhite.games) * 100 : 0;
  stats.asBlack.winRate = stats.asBlack.games > 0 ? (stats.asBlack.wins / stats.asBlack.games) * 100 : 0;

  // Calculate difficulty win rates
  for (const key of Object.keys(stats.byDifficulty)) {
    const diffStats = stats.byDifficulty[key];
    diffStats.winRate = diffStats.games > 0 ? (diffStats.wins / diffStats.games) * 100 : 0;
  }

  // Calculate averages
  stats.averageMoves = stats.totalGames > 0 ? Math.round(totalMoves / stats.totalGames) : 0;
  stats.averageDurationMs = gamesWithDuration > 0 ? Math.round(totalDuration / gamesWithDuration) : 0;

  // Set streaks
  stats.currentStreak = currentWinStreak;
  stats.bestWinStreak = bestWinStreak;

  // Process openings - sort by games played
  stats.favoriteOpenings = Array.from(openingMap.entries())
    .map(([name, data]) => ({
      name,
      ...data,
      winRate: data.games > 0 ? (data.wins / data.games) * 100 : 0
    }))
    .sort((a, b) => b.games - a.games)
    .slice(0, 10); // Top 10 openings

  // Recent performance (last 10 games)
  stats.recentPerformance.last10Games = sortedGames
    .slice(0, 10)
    .map(g => getHumanResult(g)!)
    .filter(r => r !== null);

  // Last 30 days performance
  const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
  const recentGames = sortedGames.filter(g => g.timestamp >= thirtyDaysAgo);
  const recentWins = recentGames.filter(g => getHumanResult(g) === 'win').length;
  stats.recentPerformance.last30DaysWinRate = recentGames.length > 0
    ? (recentWins / recentGames.length) * 100
    : 0;

  // Determine trend (compare last 10 vs overall)
  const last10Wins = stats.recentPerformance.last10Games.filter(r => r === 'win').length;
  const last10WinRate = stats.recentPerformance.last10Games.length > 0
    ? (last10Wins / stats.recentPerformance.last10Games.length) * 100
    : 0;

  if (stats.totalGames >= 10) {
    if (last10WinRate > stats.winRate + 10) {
      stats.recentPerformance.trend = 'improving';
    } else if (last10WinRate < stats.winRate - 10) {
      stats.recentPerformance.trend = 'declining';
    } else {
      stats.recentPerformance.trend = 'stable';
    }
  }

  // Fix shortestGame if no games
  if (stats.shortestGame === Infinity) {
    stats.shortestGame = 0;
  }

  return stats;
}

// Get cached stats or recalculate
export function getPlayerStatistics(): PlayerStatistics {
  try {
    const stored = localStorage.getItem(STATS_STORAGE_KEY);
    if (stored) {
      const cached = JSON.parse(stored) as PlayerStatistics;
      // Check if cache is still valid (recalculate if games changed)
      const games = getCompletedGames();
      const humanGames = games.filter(g => g.settings.mode === 'human-vs-ai');
      if (cached.totalGames === humanGames.length && humanGames.length > 0) {
        // Check if newest game is included
        const newestGame = humanGames[0];
        if (newestGame && cached.lastUpdated >= newestGame.timestamp) {
          return cached;
        }
      }
    }
  } catch {
    // Ignore parse errors
  }

  // Recalculate and cache
  const stats = calculatePlayerStatistics();
  savePlayerStatistics(stats);
  return stats;
}

// Save statistics to localStorage
export function savePlayerStatistics(stats: PlayerStatistics): void {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

// Clear cached statistics (force recalculation)
export function clearStatisticsCache(): void {
  localStorage.removeItem(STATS_STORAGE_KEY);
}

// Format duration for display
export function formatStatsDuration(ms: number): string {
  if (ms === 0) return '-';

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

// Get performance rating based on win rate
export function getPerformanceRating(winRate: number): { label: string; color: string } {
  if (winRate >= 70) return { label: 'Excellent', color: 'text-green-500' };
  if (winRate >= 55) return { label: 'Good', color: 'text-blue-500' };
  if (winRate >= 45) return { label: 'Average', color: 'text-yellow-500' };
  if (winRate >= 30) return { label: 'Below Average', color: 'text-orange-500' };
  return { label: 'Needs Practice', color: 'text-red-500' };
}
