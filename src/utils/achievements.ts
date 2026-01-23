import { CompletedGame } from '../types/chess';
import {
  Achievement,
  AchievementProgress,
  AchievementState,
  AchievementUnlock,
} from '../types/achievements';
import { ACHIEVEMENTS } from '../data/achievements';
import { getCompletedGames } from './completedGames';
import { PuzzleProgressState } from '../types/puzzles';
import { LessonProgressState } from '../types/lessons';

// Context for achievement checking
export interface AchievementContext {
  completedGames: CompletedGame[];
  puzzleProgress?: PuzzleProgressState;
  lessonProgress?: LessonProgressState;
  currentGame?: CompletedGame; // The game that just finished
}

// Get human game stats from completed games
function getHumanGameStats(games: CompletedGame[]) {
  const humanGames = games.filter(g => g.settings.mode === 'human-vs-ai');

  let wins = 0;
  let checkmateWins = 0;
  let bestWinStreak = 0;
  let currentWinStreak = 0;
  const winsByDifficulty: Record<string, number> = {};
  const winsByStockfishLevel: Record<string, number> = {};
  const winsByColor = { white: false, black: false };
  const openingsWithWins = new Set<string>();
  let quickestWin = Infinity;

  // Process games from newest to oldest
  const sortedGames = [...humanGames].sort((a, b) => b.timestamp - a.timestamp);

  for (const game of sortedGames) {
    const humanColor = game.settings.whitePlayer.type === 'human' ? 'white' : 'black';
    const isWin = game.winner === humanColor;

    if (isWin) {
      wins++;

      // Track win streak
      currentWinStreak++;
      if (currentWinStreak > bestWinStreak) {
        bestWinStreak = currentWinStreak;
      }

      // Track checkmate wins
      if (game.resultType === 'checkmate') {
        checkmateWins++;
      }

      // Track wins by color
      winsByColor[humanColor] = true;

      // Track quickest win
      if (game.moveCount < quickestWin) {
        quickestWin = game.moveCount;
      }

      // Track opening wins
      if (game.openingName) {
        openingsWithWins.add(game.openingName);
      }

      // Track wins by difficulty
      const aiPlayer = humanColor === 'white'
        ? game.settings.blackPlayer
        : game.settings.whitePlayer;

      if (aiPlayer.difficulty) {
        winsByDifficulty[aiPlayer.difficulty] = (winsByDifficulty[aiPlayer.difficulty] || 0) + 1;
      }

      if (aiPlayer.stockfishLevel) {
        winsByStockfishLevel[aiPlayer.stockfishLevel] = (winsByStockfishLevel[aiPlayer.stockfishLevel] || 0) + 1;
      }
    } else {
      // Reset current streak on loss or draw
      currentWinStreak = 0;
    }
  }

  return {
    totalGames: humanGames.length,
    wins,
    checkmateWins,
    bestWinStreak,
    currentWinStreak,
    winsByDifficulty,
    winsByStockfishLevel,
    winsByColor,
    openingsWithWins: openingsWithWins.size,
    quickestWin: quickestWin === Infinity ? 0 : quickestWin,
  };
}

// Check if a single achievement condition is met
function checkAchievementCondition(
  achievement: Achievement,
  context: AchievementContext
): { met: boolean; currentValue: number; targetValue: number } {
  const { condition } = achievement;
  const stats = getHumanGameStats(context.completedGames);

  switch (condition.type) {
    case 'first_checkmate':
      return {
        met: stats.checkmateWins >= 1,
        currentValue: Math.min(stats.checkmateWins, 1),
        targetValue: 1,
      };

    case 'checkmate_count':
      return {
        met: stats.checkmateWins >= (condition.value || 0),
        currentValue: stats.checkmateWins,
        targetValue: condition.value || 0,
      };

    case 'games_played':
      return {
        met: stats.totalGames >= (condition.value || 0),
        currentValue: stats.totalGames,
        targetValue: condition.value || 0,
      };

    case 'wins_count':
      return {
        met: stats.wins >= (condition.value || 0),
        currentValue: stats.wins,
        targetValue: condition.value || 0,
      };

    case 'win_streak':
      return {
        met: stats.bestWinStreak >= (condition.value || 0),
        currentValue: stats.bestWinStreak,
        targetValue: condition.value || 0,
      };

    case 'beat_difficulty': {
      const difficulty = condition.difficulty || '';
      const hasWon = (stats.winsByDifficulty[difficulty] || 0) > 0;
      return {
        met: hasWon,
        currentValue: hasWon ? 1 : 0,
        targetValue: 1,
      };
    }

    case 'beat_stockfish_level': {
      const level = condition.stockfishLevel || '';
      const hasWon = (stats.winsByStockfishLevel[level] || 0) > 0;
      return {
        met: hasWon,
        currentValue: hasWon ? 1 : 0,
        targetValue: 1,
      };
    }

    case 'quick_win':
      return {
        met: stats.quickestWin > 0 && stats.quickestWin <= (condition.value || 0),
        currentValue: stats.quickestWin > 0 ? stats.quickestWin : 0,
        targetValue: condition.value || 0,
      };

    case 'play_all_colors':
      return {
        met: stats.winsByColor.white && stats.winsByColor.black,
        currentValue: (stats.winsByColor.white ? 1 : 0) + (stats.winsByColor.black ? 1 : 0),
        targetValue: 2,
      };

    case 'opening_variety':
      return {
        met: stats.openingsWithWins >= (condition.value || 0),
        currentValue: stats.openingsWithWins,
        targetValue: condition.value || 0,
      };

    case 'puzzles_solved': {
      const solved = context.puzzleProgress?.totalSolved || 0;
      return {
        met: solved >= (condition.value || 0),
        currentValue: solved,
        targetValue: condition.value || 0,
      };
    }

    case 'puzzle_streak': {
      const streak = context.puzzleProgress?.bestStreak || 0;
      return {
        met: streak >= (condition.value || 0),
        currentValue: streak,
        targetValue: condition.value || 0,
      };
    }

    case 'lessons_completed': {
      const completed = context.lessonProgress?.totalCompleted || 0;
      return {
        met: completed >= (condition.value || 0),
        currentValue: completed,
        targetValue: condition.value || 0,
      };
    }

    default:
      return { met: false, currentValue: 0, targetValue: 1 };
  }
}

// Check all achievements and return updated state
export function checkAchievements(
  currentState: AchievementState,
  context: AchievementContext
): { newState: AchievementState; newUnlocks: AchievementUnlock[] } {
  const newUnlocks: AchievementUnlock[] = [];
  const newAchievements = { ...currentState.achievements };
  let totalPoints = currentState.totalPoints;

  for (const achievement of ACHIEVEMENTS) {
    const existingProgress = currentState.achievements[achievement.id];
    const wasUnlocked = !!existingProgress?.unlockedAt;

    const { met, currentValue, targetValue } = checkAchievementCondition(achievement, context);

    // Create or update progress
    const newProgress: AchievementProgress = {
      achievementId: achievement.id,
      currentValue,
      targetValue,
      unlockedAt: wasUnlocked ? existingProgress.unlockedAt : (met ? Date.now() : undefined),
      isNew: !wasUnlocked && met,
    };

    newAchievements[achievement.id] = newProgress;

    // Track new unlocks
    if (!wasUnlocked && met) {
      totalPoints += achievement.points;
      newUnlocks.push({
        achievement,
        progress: newProgress,
        timestamp: newProgress.unlockedAt!,
      });
    }
  }

  const newState: AchievementState = {
    achievements: newAchievements,
    totalPoints,
    lastChecked: Date.now(),
    recentlyUnlocked: newUnlocks.map(u => u.achievement.id),
  };

  return { newState, newUnlocks };
}

// Get achievement progress summary
export function getAchievementSummary(state: AchievementState) {
  const total = ACHIEVEMENTS.length;
  const unlocked = Object.values(state.achievements).filter(p => p.unlockedAt).length;
  const totalPossiblePoints = ACHIEVEMENTS.reduce((sum, a) => sum + a.points, 0);

  // Group by category
  const byCategory: Record<string, { total: number; unlocked: number }> = {};
  for (const achievement of ACHIEVEMENTS) {
    if (!byCategory[achievement.category]) {
      byCategory[achievement.category] = { total: 0, unlocked: 0 };
    }
    byCategory[achievement.category].total++;
    if (state.achievements[achievement.id]?.unlockedAt) {
      byCategory[achievement.category].unlocked++;
    }
  }

  // Group by tier
  const byTier: Record<string, { total: number; unlocked: number }> = {};
  for (const achievement of ACHIEVEMENTS) {
    if (!byTier[achievement.tier]) {
      byTier[achievement.tier] = { total: 0, unlocked: 0 };
    }
    byTier[achievement.tier].total++;
    if (state.achievements[achievement.id]?.unlockedAt) {
      byTier[achievement.tier].unlocked++;
    }
  }

  return {
    total,
    unlocked,
    percentage: total > 0 ? Math.round((unlocked / total) * 100) : 0,
    points: state.totalPoints,
    totalPossiblePoints,
    byCategory,
    byTier,
  };
}

// Get recently unlocked achievements (and mark as seen)
export function getRecentlyUnlocked(state: AchievementState): Achievement[] {
  return state.recentlyUnlocked
    .map(id => ACHIEVEMENTS.find(a => a.id === id))
    .filter((a): a is Achievement => a !== undefined);
}

// Clear the "new" flag from achievements
export function clearNewFlags(state: AchievementState): AchievementState {
  const newAchievements = { ...state.achievements };

  for (const id of Object.keys(newAchievements)) {
    if (newAchievements[id].isNew) {
      newAchievements[id] = { ...newAchievements[id], isNew: false };
    }
  }

  return {
    ...state,
    achievements: newAchievements,
    recentlyUnlocked: [],
  };
}

// Initialize achievement checking context from localStorage
export function createAchievementContext(
  currentGame?: CompletedGame
): AchievementContext {
  const completedGames = getCompletedGames();

  // Try to load puzzle progress
  let puzzleProgress: PuzzleProgressState | undefined;
  try {
    const puzzleSaved = localStorage.getItem('chess_puzzle_progress');
    if (puzzleSaved) {
      puzzleProgress = JSON.parse(puzzleSaved);
    }
  } catch {
    // Ignore parse errors
  }

  // Try to load lesson progress
  let lessonProgress: LessonProgressState | undefined;
  try {
    const lessonSaved = localStorage.getItem('chess_lesson_progress');
    if (lessonSaved) {
      lessonProgress = JSON.parse(lessonSaved);
    }
  } catch {
    // Ignore parse errors
  }

  return {
    completedGames,
    puzzleProgress,
    lessonProgress,
    currentGame,
  };
}
