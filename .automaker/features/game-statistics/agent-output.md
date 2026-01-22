
🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore codebase to understand existing structure",
      "status": "in_progress",
      "activeForm": "Exploring codebase structure"
    },
    {
      "content": "Plan implementation approach for game statistics feature",
      "status": "pending",
      "activeForm": "Planning implementation approach"
    },
    {
      "content": "Implement statistics tracking and storage",
      "status": "pending",
      "activeForm": "Implementing statistics tracking"
    },
    {
      "content": "Create visual charts and graphs for statistics display",
      "status": "pending",
      "activeForm": "Creating visual charts and graphs"
    },
    {
      "content": "Verify feature with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}

🔧 Tool: Task
Input: {
  "description": "Explore codebase structure",
  "prompt": "Explore the codebase to understand its structure. This is a chess application that needs a game statistics feature. I need to understand:\n1. The overall project structure and technology stack\n2. How the game state is managed\n3. Existing UI components and patterns\n4. How localStorage might already be used\n5. Any existing statistics or game history tracking\n\nFocus on understanding patterns, architecture, and existing code conventions. Provide a comprehensive overview.",
  "subagent_type": "Explore"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\package.json"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\tsconfig.json"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\vite.config.ts"
}

🔧 Tool: Glob
Input: {
  "pattern": "src/**/*.ts",
  "path": "D:\\_CODE\\ai-chess"
}

🔧 Tool: Glob
Input: {
  "pattern": "src/**/*.tsx",
  "path": "D:\\_CODE\\ai-chess"
}

🔧 Tool: Bash
Input: {
  "command": "find \"D:\\_CODE\\ai-chess\\src\" -type f -name \"*.ts\" -o -name \"*.tsx\" | head -20",
  "description": "List TypeScript/TSX files in src directory"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\App.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\completedGames.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\savedGames.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\types\\chess.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "limit": 100
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameHistory.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "limit": 80
}

🔧 Tool: Glob
Input: {
  "pattern": "src/components/ui/*.tsx",
  "path": "D:\\_CODE\\ai-chess"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\ui\\card.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\ui\\button.tsx",
  "limit": 50
}

🔧 Tool: Bash
Input: {
  "command": "find \"D:\\_CODE\\ai-chess\\src\" -type f \\( -name \"*.ts\" -o -name \"*.tsx\" \\) | wc -l",
  "description": "Count total TypeScript files"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\modelStats.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "limit": 80
}

🔧 Tool: Bash
Input: {
  "command": "ls -la \"D:\\_CODE\\ai-chess\\src\\hooks\" 2>/dev/null | head -20",
  "description": "List hook files"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\usePuzzleProgress.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useLessonProgress.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\main.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\index.html"
}

🔧 Tool: Bash
Input: {
  "command": "find \"D:\\_CODE\\ai-chess\\src\\data\" -type f -name \"*.ts\" 2>/dev/null",
  "description": "List data files"
}

🔧 Tool: Bash
Input: {
  "command": "find \"D:\\_CODE\\ai-chess\\src\\utils\" -type f -name \"*.ts\" 2>/dev/null",
  "description": "List utility files"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\chess.ts",
  "limit": 80
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring codebase structure"
    },
    {
      "content": "Plan implementation approach for game statistics feature",
      "status": "in_progress",
      "activeForm": "Planning implementation approach"
    },
    {
      "content": "Implement statistics tracking and storage",
      "status": "pending",
      "activeForm": "Implementing statistics tracking"
    },
    {
      "content": "Create visual charts and graphs for statistics display",
      "status": "pending",
      "activeForm": "Creating visual charts and graphs"
    },
    {
      "content": "Verify feature with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Let me read some key files to understand the implementation details better:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\completedGames.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\types\\chess.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\App.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameHistory.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx"
}
Now I have a good understanding of the codebase. Let me plan the implementation:

**Implementation Plan for Game Statistics Feature:**

1. **Create statistics utility file** (`src/utils/playerStats.ts`) - Compute and aggregate statistics from completed games:
   - Games played, wins, losses, draws
   - Win rate by color (white/black)
   - Performance by difficulty/opponent type
   - Average game length (moves and duration)
   - Favorite openings (most played)
   - Performance trends over time

2. **Create Statistics component** (`src/components/PlayerStatistics.tsx`) - Display stats with visual charts:
   - Summary cards (total games, win rate, etc.)
   - Bar chart for win/loss/draw breakdown
   - Pie chart for opening preferences
   - Performance by difficulty level
   - Recent performance trend

3. **Add navigation to statistics** - Add a "Statistics" button in GameSetup and link from App.tsx

4. **Persist calculated stats** in localStorage for performance

Let me start implementing:

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring codebase structure"
    },
    {
      "content": "Plan implementation approach for game statistics feature",
      "status": "completed",
      "activeForm": "Planning implementation approach"
    },
    {
      "content": "Create playerStats utility for statistics calculations",
      "status": "in_progress",
      "activeForm": "Creating playerStats utility"
    },
    {
      "content": "Create PlayerStatistics component with charts",
      "status": "pending",
      "activeForm": "Creating PlayerStatistics component"
    },
    {
      "content": "Add Statistics types to chess.ts",
      "status": "pending",
      "activeForm": "Adding Statistics types"
    },
    {
      "content": "Add navigation to Statistics in App.tsx and GameSetup",
      "status": "pending",
      "activeForm": "Adding navigation to Statistics"
    },
    {
      "content": "Verify feature with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\playerStats.ts",
  "content": "import { CompletedGame, GameSettings, DifficultyLevel, StockfishLevel } from '../types/chess';\nimport { getCompletedGames } from './completedGames';\n\nconst STATS_STORAGE_KEY = 'ai_chess_player_stats';\n\n// Statistics types\nexport interface PlayerStatistics {\n  // Overall stats\n  totalGames: number;\n  wins: number;\n  losses: number;\n  draws: number;\n  winRate: number;\n\n  // Stats by color\n  asWhite: ColorStats;\n  asBlack: ColorStats;\n\n  // Performance by difficulty/opponent\n  byDifficulty: Record<string, DifficultyStats>;\n\n  // Game length stats\n  averageMoves: number;\n  averageDurationMs: number;\n  shortestGame: number;\n  longestGame: number;\n\n  // Opening stats\n  favoriteOpenings: OpeningStats[];\n\n  // Time-based stats\n  recentPerformance: RecentPerformance;\n\n  // Streaks\n  currentStreak: number;\n  bestWinStreak: number;\n\n  // Last updated\n  lastUpdated: number;\n}\n\nexport interface ColorStats {\n  games: number;\n  wins: number;\n  losses: number;\n  draws: number;\n  winRate: number;\n}\n\nexport interface DifficultyStats {\n  name: string;\n  games: number;\n  wins: number;\n  losses: number;\n  draws: number;\n  winRate: number;\n}\n\nexport interface OpeningStats {\n  name: string;\n  games: number;\n  wins: number;\n  losses: number;\n  draws: number;\n  winRate: number;\n}\n\nexport interface RecentPerformance {\n  last10Games: GameResult[];\n  last30DaysWinRate: number;\n  trend: 'improving' | 'declining' | 'stable';\n}\n\nexport type GameResult = 'win' | 'loss' | 'draw';\n\n// Helper to determine if the human player won\nfunction getHumanResult(game: CompletedGame): GameResult | null {\n  if (game.settings.mode !== 'human-vs-ai') {\n    return null; // AI vs AI games don't count for player stats\n  }\n\n  const humanColor = game.settings.whitePlayer.type === 'human' ? 'white' : 'black';\n\n  if (game.winner === 'draw') {\n    return 'draw';\n  }\n\n  return game.winner === humanColor ? 'win' : 'loss';\n}\n\n// Get the human player's color in a game\nfunction getHumanColor(game: CompletedGame): 'white' | 'black' | null {\n  if (game.settings.mode !== 'human-vs-ai') {\n    return null;\n  }\n  return game.settings.whitePlayer.type === 'human' ? 'white' : 'black';\n}\n\n// Get opponent difficulty label\nfunction getOpponentLabel(settings: GameSettings): string {\n  const aiPlayer = settings.whitePlayer.type === 'ai'\n    ? settings.whitePlayer\n    : settings.blackPlayer;\n\n  if (aiPlayer.engine === 'stockfish' && aiPlayer.stockfishLevel) {\n    const levelNames: Record<StockfishLevel, string> = {\n      'stockfish-beginner': 'Stockfish Beginner',\n      'stockfish-intermediate': 'Stockfish Intermediate',\n      'stockfish-advanced': 'Stockfish Advanced',\n      'stockfish-expert': 'Stockfish Expert',\n      'stockfish-maximum': 'Stockfish Maximum'\n    };\n    return levelNames[aiPlayer.stockfishLevel] || 'Stockfish';\n  }\n\n  if (aiPlayer.modelName) {\n    return aiPlayer.modelName;\n  }\n\n  if (aiPlayer.difficulty) {\n    const difficultyNames: Record<DifficultyLevel, string> = {\n      'beginner': 'Beginner',\n      'intermediate': 'Intermediate',\n      'advanced': 'Advanced',\n      'expert': 'Expert'\n    };\n    return `LLM (${difficultyNames[aiPlayer.difficulty]})`;\n  }\n\n  return 'Unknown AI';\n}\n\n// Calculate statistics from completed games\nexport function calculatePlayerStatistics(): PlayerStatistics {\n  const games = getCompletedGames();\n  const humanGames = games.filter(g => g.settings.mode === 'human-vs-ai');\n\n  // Initialize stats\n  const stats: PlayerStatistics = {\n    totalGames: 0,\n    wins: 0,\n    losses: 0,\n    draws: 0,\n    winRate: 0,\n    asWhite: { games: 0, wins: 0, losses: 0, draws: 0, winRate: 0 },\n    asBlack: { games: 0, wins: 0, losses: 0, draws: 0, winRate: 0 },\n    byDifficulty: {},\n    averageMoves: 0,\n    averageDurationMs: 0,\n    shortestGame: Infinity,\n    longestGame: 0,\n    favoriteOpenings: [],\n    recentPerformance: {\n      last10Games: [],\n      last30DaysWinRate: 0,\n      trend: 'stable'\n    },\n    currentStreak: 0,\n    bestWinStreak: 0,\n    lastUpdated: Date.now()\n  };\n\n  if (humanGames.length === 0) {\n    stats.shortestGame = 0;\n    return stats;\n  }\n\n  // Track opening stats\n  const openingMap: Map<string, { games: number; wins: number; losses: number; draws: number }> = new Map();\n\n  // Track moves and duration for averages\n  let totalMoves = 0;\n  let totalDuration = 0;\n  let gamesWithDuration = 0;\n\n  // Track streaks\n  let currentWinStreak = 0;\n  let bestWinStreak = 0;\n  let countingStreak = true;\n\n  // Process games (newest first, so reverse for streak calculation)\n  const sortedGames = [...humanGames].sort((a, b) => b.timestamp - a.timestamp);\n\n  for (const game of sortedGames) {\n    const result = getHumanResult(game);\n    if (!result) continue;\n\n    const humanColor = getHumanColor(game);\n    if (!humanColor) continue;\n\n    stats.totalGames++;\n\n    // Win/loss/draw counts\n    if (result === 'win') {\n      stats.wins++;\n      if (countingStreak) {\n        currentWinStreak++;\n        if (currentWinStreak > bestWinStreak) {\n          bestWinStreak = currentWinStreak;\n        }\n      }\n    } else if (result === 'loss') {\n      stats.losses++;\n      if (countingStreak) {\n        countingStreak = false;\n      }\n    } else {\n      stats.draws++;\n      if (countingStreak) {\n        countingStreak = false;\n      }\n    }\n\n    // Color stats\n    const colorStats = humanColor === 'white' ? stats.asWhite : stats.asBlack;\n    colorStats.games++;\n    if (result === 'win') colorStats.wins++;\n    else if (result === 'loss') colorStats.losses++;\n    else colorStats.draws++;\n\n    // Difficulty stats\n    const opponentLabel = getOpponentLabel(game.settings);\n    if (!stats.byDifficulty[opponentLabel]) {\n      stats.byDifficulty[opponentLabel] = {\n        name: opponentLabel,\n        games: 0,\n        wins: 0,\n        losses: 0,\n        draws: 0,\n        winRate: 0\n      };\n    }\n    const diffStats = stats.byDifficulty[opponentLabel];\n    diffStats.games++;\n    if (result === 'win') diffStats.wins++;\n    else if (result === 'loss') diffStats.losses++;\n    else diffStats.draws++;\n\n    // Opening stats\n    if (game.openingName) {\n      const opening = openingMap.get(game.openingName) || { games: 0, wins: 0, losses: 0, draws: 0 };\n      opening.games++;\n      if (result === 'win') opening.wins++;\n      else if (result === 'loss') opening.losses++;\n      else opening.draws++;\n      openingMap.set(game.openingName, opening);\n    }\n\n    // Game length stats\n    totalMoves += game.moveCount;\n    if (game.moveCount < stats.shortestGame) stats.shortestGame = game.moveCount;\n    if (game.moveCount > stats.longestGame) stats.longestGame = game.moveCount;\n\n    if (game.durationMs) {\n      totalDuration += game.durationMs;\n      gamesWithDuration++;\n    }\n  }\n\n  // Calculate win rates\n  stats.winRate = stats.totalGames > 0 ? (stats.wins / stats.totalGames) * 100 : 0;\n  stats.asWhite.winRate = stats.asWhite.games > 0 ? (stats.asWhite.wins / stats.asWhite.games) * 100 : 0;\n  stats.asBlack.winRate = stats.asBlack.games > 0 ? (stats.asBlack.wins / stats.asBlack.games) * 100 : 0;\n\n  // Calculate difficulty win rates\n  for (const key of Object.keys(stats.byDifficulty)) {\n    const diffStats = stats.byDifficulty[key];\n    diffStats.winRate = diffStats.games > 0 ? (diffStats.wins / diffStats.games) * 100 : 0;\n  }\n\n  // Calculate averages\n  stats.averageMoves = stats.totalGames > 0 ? Math.round(totalMoves / stats.totalGames) : 0;\n  stats.averageDurationMs = gamesWithDuration > 0 ? Math.round(totalDuration / gamesWithDuration) : 0;\n\n  // Set streaks\n  stats.currentStreak = currentWinStreak;\n  stats.bestWinStreak = bestWinStreak;\n\n  // Process openings - sort by games played\n  stats.favoriteOpenings = Array.from(openingMap.entries())\n    .map(([name, data]) => ({\n      name,\n      ...data,\n      winRate: data.games > 0 ? (data.wins / data.games) * 100 : 0\n    }))\n    .sort((a, b) => b.games - a.games)\n    .slice(0, 10); // Top 10 openings\n\n  // Recent performance (last 10 games)\n  stats.recentPerformance.last10Games = sortedGames\n    .slice(0, 10)\n    .map(g => getHumanResult(g)!)\n    .filter(r => r !== null);\n\n  // Last 30 days performance\n  const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);\n  const recentGames = sortedGames.filter(g => g.timestamp >= thirtyDaysAgo);\n  const recentWins = recentGames.filter(g => getHumanResult(g) === 'win').length;\n  stats.recentPerformance.last30DaysWinRate = recentGames.length > 0\n    ? (recentWins / recentGames.length) * 100\n    : 0;\n\n  // Determine trend (compare last 10 vs overall)\n  const last10Wins = stats.recentPerformance.last10Games.filter(r => r === 'win').length;\n  const last10WinRate = stats.recentPerformance.last10Games.length > 0\n    ? (last10Wins / stats.recentPerformance.last10Games.length) * 100\n    : 0;\n\n  if (stats.totalGames >= 10) {\n    if (last10WinRate > stats.winRate + 10) {\n      stats.recentPerformance.trend = 'improving';\n    } else if (last10WinRate < stats.winRate - 10) {\n      stats.recentPerformance.trend = 'declining';\n    } else {\n      stats.recentPerformance.trend = 'stable';\n    }\n  }\n\n  // Fix shortestGame if no games\n  if (stats.shortestGame === Infinity) {\n    stats.shortestGame = 0;\n  }\n\n  return stats;\n}\n\n// Get cached stats or recalculate\nexport function getPlayerStatistics(): PlayerStatistics {\n  try {\n    const stored = localStorage.getItem(STATS_STORAGE_KEY);\n    if (stored) {\n      const cached = JSON.parse(stored) as PlayerStatistics;\n      // Check if cache is still valid (recalculate if games changed)\n      const games = getCompletedGames();\n      const humanGames = games.filter(g => g.settings.mode === 'human-vs-ai');\n      if (cached.totalGames === humanGames.length && humanGames.length > 0) {\n        // Check if newest game is included\n        const newestGame = humanGames[0];\n        if (newestGame && cached.lastUpdated >= newestGame.timestamp) {\n          return cached;\n        }\n      }\n    }\n  } catch {\n    // Ignore parse errors\n  }\n\n  // Recalculate and cache\n  const stats = calculatePlayerStatistics();\n  savePlayerStatistics(stats);\n  return stats;\n}\n\n// Save statistics to localStorage\nexport function savePlayerStatistics(stats: PlayerStatistics): void {\n  try {\n    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));\n  } catch {\n    // Ignore storage errors\n  }\n}\n\n// Clear cached statistics (force recalculation)\nexport function clearStatisticsCache(): void {\n  localStorage.removeItem(STATS_STORAGE_KEY);\n}\n\n// Format duration for display\nexport function formatStatsDuration(ms: number): string {\n  if (ms === 0) return '-';\n\n  const seconds = Math.floor(ms / 1000);\n  const minutes = Math.floor(seconds / 60);\n  const hours = Math.floor(minutes / 60);\n\n  if (hours > 0) {\n    return `${hours}h ${minutes % 60}m`;\n  } else if (minutes > 0) {\n    return `${minutes}m ${seconds % 60}s`;\n  } else {\n    return `${seconds}s`;\n  }\n}\n\n// Get performance rating based on win rate\nexport function getPerformanceRating(winRate: number): { label: string; color: string } {\n  if (winRate >= 70) return { label: 'Excellent', color: 'text-green-500' };\n  if (winRate >= 55) return { label: 'Good', color: 'text-blue-500' };\n  if (winRate >= 45) return { label: 'Average', color: 'text-yellow-500' };\n  if (winRate >= 30) return { label: 'Below Average', color: 'text-orange-500' };\n  return { label: 'Needs Practice', color: 'text-red-500' };\n}\n"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring codebase structure"
    },
    {
      "content": "Plan implementation approach for game statistics feature",
      "status": "completed",
      "activeForm": "Planning implementation approach"
    },
    {
      "content": "Create playerStats utility for statistics calculations",
      "status": "completed",
      "activeForm": "Creating playerStats utility"
    },
    {
      "content": "Create PlayerStatistics component with charts",
      "status": "in_progress",
      "activeForm": "Creating PlayerStatistics component"
    },
    {
      "content": "Add Statistics types to chess.ts",
      "status": "pending",
      "activeForm": "Adding Statistics types"
    },
    {
      "content": "Add navigation to Statistics in App.tsx and GameSetup",
      "status": "pending",
      "activeForm": "Adding navigation to Statistics"
    },
    {
      "content": "Verify feature with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now let me create the PlayerStatistics component with visual charts:

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\PlayerStatistics.tsx",
  "content": "import React, { useMemo } from 'react';\nimport { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';\nimport { Button } from '@/components/ui/button';\nimport { Badge } from '@/components/ui/badge';\nimport {\n  getPlayerStatistics,\n  formatStatsDuration,\n  getPerformanceRating,\n  PlayerStatistics as PlayerStatsType,\n  GameResult,\n} from '@/utils/playerStats';\nimport {\n  ArrowLeft,\n  Trophy,\n  Target,\n  Clock,\n  TrendingUp,\n  TrendingDown,\n  Minus,\n  Flame,\n  BookOpen,\n  BarChart3,\n  Swords,\n  Crown,\n  Shield,\n} from 'lucide-react';\n\ninterface PlayerStatisticsProps {\n  onBack: () => void;\n}\n\n// Simple bar component for charts\nconst Bar: React.FC<{\n  value: number;\n  maxValue: number;\n  color: string;\n  label: string;\n  count: number;\n}> = ({ value, maxValue, color, label, count }) => {\n  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;\n  return (\n    <div className=\"space-y-1\">\n      <div className=\"flex justify-between text-xs\">\n        <span className=\"text-muted-foreground\">{label}</span>\n        <span className=\"text-foreground\">{count}</span>\n      </div>\n      <div className=\"h-3 bg-muted rounded-full overflow-hidden\">\n        <div\n          className={`h-full ${color} rounded-full transition-all duration-500`}\n          style={{ width: `${percentage}%` }}\n        />\n      </div>\n    </div>\n  );\n};\n\n// Donut chart for win/loss/draw\nconst DonutChart: React.FC<{\n  wins: number;\n  losses: number;\n  draws: number;\n}> = ({ wins, losses, draws }) => {\n  const total = wins + losses + draws;\n  if (total === 0) {\n    return (\n      <div className=\"w-32 h-32 rounded-full bg-muted flex items-center justify-center\">\n        <span className=\"text-muted-foreground text-xs\">No games</span>\n      </div>\n    );\n  }\n\n  const winPercent = (wins / total) * 100;\n  const lossPercent = (losses / total) * 100;\n  const drawPercent = (draws / total) * 100;\n\n  // Calculate stroke-dasharray for each segment\n  const circumference = 2 * Math.PI * 45; // radius = 45\n  const winDash = (winPercent / 100) * circumference;\n  const lossDash = (lossPercent / 100) * circumference;\n  const drawDash = (drawPercent / 100) * circumference;\n\n  return (\n    <div className=\"relative w-32 h-32\">\n      <svg viewBox=\"0 0 100 100\" className=\"w-full h-full -rotate-90\">\n        {/* Background circle */}\n        <circle\n          cx=\"50\"\n          cy=\"50\"\n          r=\"45\"\n          fill=\"none\"\n          stroke=\"currentColor\"\n          strokeWidth=\"10\"\n          className=\"text-muted\"\n        />\n        {/* Wins (green) */}\n        <circle\n          cx=\"50\"\n          cy=\"50\"\n          r=\"45\"\n          fill=\"none\"\n          stroke=\"#22c55e\"\n          strokeWidth=\"10\"\n          strokeDasharray={`${winDash} ${circumference}`}\n          strokeDashoffset=\"0\"\n          className=\"transition-all duration-500\"\n        />\n        {/* Losses (red) */}\n        <circle\n          cx=\"50\"\n          cy=\"50\"\n          r=\"45\"\n          fill=\"none\"\n          stroke=\"#ef4444\"\n          strokeWidth=\"10\"\n          strokeDasharray={`${lossDash} ${circumference}`}\n          strokeDashoffset={`${-winDash}`}\n          className=\"transition-all duration-500\"\n        />\n        {/* Draws (yellow) */}\n        <circle\n          cx=\"50\"\n          cy=\"50\"\n          r=\"45\"\n          fill=\"none\"\n          stroke=\"#eab308\"\n          strokeWidth=\"10\"\n          strokeDasharray={`${drawDash} ${circumference}`}\n          strokeDashoffset={`${-(winDash + lossDash)}`}\n          className=\"transition-all duration-500\"\n        />\n      </svg>\n      <div className=\"absolute inset-0 flex items-center justify-center\">\n        <div className=\"text-center\">\n          <div className=\"text-2xl font-bold text-foreground\">{total}</div>\n          <div className=\"text-xs text-muted-foreground\">games</div>\n        </div>\n      </div>\n    </div>\n  );\n};\n\n// Recent games indicator (last 10)\nconst RecentGames: React.FC<{ games: GameResult[] }> = ({ games }) => {\n  if (games.length === 0) {\n    return <span className=\"text-muted-foreground text-xs\">No recent games</span>;\n  }\n\n  return (\n    <div className=\"flex gap-1\">\n      {games.map((result, idx) => (\n        <div\n          key={idx}\n          className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium ${\n            result === 'win'\n              ? 'bg-green-500/20 text-green-500'\n              : result === 'loss'\n              ? 'bg-red-500/20 text-red-500'\n              : 'bg-yellow-500/20 text-yellow-500'\n          }`}\n          title={result}\n        >\n          {result === 'win' ? 'W' : result === 'loss' ? 'L' : 'D'}\n        </div>\n      ))}\n    </div>\n  );\n};\n\n// Stat card component\nconst StatCard: React.FC<{\n  icon: React.ReactNode;\n  label: string;\n  value: string | number;\n  subValue?: string;\n  className?: string;\n}> = ({ icon, label, value, subValue, className = '' }) => (\n  <div className={`bg-card/50 border border-border rounded-lg p-3 ${className}`}>\n    <div className=\"flex items-center gap-2 text-muted-foreground mb-1\">\n      {icon}\n      <span className=\"text-xs uppercase tracking-wider\">{label}</span>\n    </div>\n    <div className=\"text-xl font-bold text-foreground\">{value}</div>\n    {subValue && <div className=\"text-xs text-muted-foreground\">{subValue}</div>}\n  </div>\n);\n\nexport const PlayerStatistics: React.FC<PlayerStatisticsProps> = ({ onBack }) => {\n  const stats = useMemo(() => getPlayerStatistics(), []);\n\n  const performanceRating = getPerformanceRating(stats.winRate);\n\n  const trendIcon = stats.recentPerformance.trend === 'improving' ? (\n    <TrendingUp className=\"w-4 h-4 text-green-500\" />\n  ) : stats.recentPerformance.trend === 'declining' ? (\n    <TrendingDown className=\"w-4 h-4 text-red-500\" />\n  ) : (\n    <Minus className=\"w-4 h-4 text-yellow-500\" />\n  );\n\n  const trendLabel = stats.recentPerformance.trend === 'improving'\n    ? 'Improving'\n    : stats.recentPerformance.trend === 'declining'\n    ? 'Declining'\n    : 'Stable';\n\n  // Get max games for bar chart scaling\n  const maxDifficultyGames = Math.max(\n    ...Object.values(stats.byDifficulty).map(d => d.games),\n    1\n  );\n\n  const maxOpeningGames = Math.max(\n    ...stats.favoriteOpenings.map(o => o.games),\n    1\n  );\n\n  return (\n    <div className=\"min-h-screen bg-background flex items-center justify-center p-4\">\n      {/* Background decoration */}\n      <div className=\"fixed inset-0 overflow-hidden pointer-events-none\">\n        <div className=\"absolute top-1/4 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl\" />\n        <div className=\"absolute bottom-1/4 -right-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl\" />\n      </div>\n\n      <Card className=\"w-full max-w-lg glass-card animate-fade-in\">\n        <CardHeader className=\"pb-2\">\n          <div className=\"flex items-center justify-between mb-4\">\n            <Button\n              variant=\"ghost\"\n              size=\"sm\"\n              onClick={onBack}\n              className=\"text-muted-foreground hover:text-foreground\"\n              data-testid=\"stats-back-button\"\n            >\n              <ArrowLeft className=\"w-4 h-4 mr-1\" />\n              Back\n            </Button>\n            <Badge className={performanceRating.color.replace('text-', 'bg-').replace('500', '500/20') + ' ' + performanceRating.color + ' border-0'}>\n              {performanceRating.label}\n            </Badge>\n          </div>\n          <div className=\"flex items-center gap-2\">\n            <BarChart3 className=\"w-5 h-5 text-primary\" />\n            <CardTitle className=\"text-xl font-semibold text-foreground\">\n              Player Statistics\n            </CardTitle>\n          </div>\n          <CardDescription className=\"text-muted-foreground text-sm\">\n            Your chess performance at a glance\n          </CardDescription>\n        </CardHeader>\n\n        <CardContent className=\"space-y-6 max-h-[70vh] overflow-y-auto\">\n          {stats.totalGames === 0 ? (\n            <div className=\"text-center py-12\">\n              <div className=\"text-5xl mb-4\">📊</div>\n              <p className=\"text-muted-foreground\">\n                Play some games to see your statistics!\n              </p>\n              <p className=\"text-xs text-muted-foreground mt-2\">\n                Only Human vs AI games are tracked\n              </p>\n            </div>\n          ) : (\n            <>\n              {/* Win/Loss/Draw Overview */}\n              <div className=\"flex items-center justify-center gap-6\">\n                <DonutChart\n                  wins={stats.wins}\n                  losses={stats.losses}\n                  draws={stats.draws}\n                />\n                <div className=\"space-y-2\">\n                  <div className=\"flex items-center gap-2\">\n                    <div className=\"w-3 h-3 bg-green-500 rounded-full\" />\n                    <span className=\"text-sm text-foreground\">Wins: {stats.wins}</span>\n                  </div>\n                  <div className=\"flex items-center gap-2\">\n                    <div className=\"w-3 h-3 bg-red-500 rounded-full\" />\n                    <span className=\"text-sm text-foreground\">Losses: {stats.losses}</span>\n                  </div>\n                  <div className=\"flex items-center gap-2\">\n                    <div className=\"w-3 h-3 bg-yellow-500 rounded-full\" />\n                    <span className=\"text-sm text-foreground\">Draws: {stats.draws}</span>\n                  </div>\n                  <div className=\"pt-2 border-t border-border\">\n                    <span className=\"text-lg font-bold text-foreground\">\n                      {stats.winRate.toFixed(1)}%\n                    </span>\n                    <span className=\"text-sm text-muted-foreground ml-1\">win rate</span>\n                  </div>\n                </div>\n              </div>\n\n              {/* Key Stats Grid */}\n              <div className=\"grid grid-cols-2 gap-3\">\n                <StatCard\n                  icon={<Trophy className=\"w-4 h-4\" />}\n                  label=\"Total Games\"\n                  value={stats.totalGames}\n                />\n                <StatCard\n                  icon={<Target className=\"w-4 h-4\" />}\n                  label=\"Avg. Moves\"\n                  value={stats.averageMoves}\n                />\n                <StatCard\n                  icon={<Clock className=\"w-4 h-4\" />}\n                  label=\"Avg. Duration\"\n                  value={formatStatsDuration(stats.averageDurationMs)}\n                />\n                <StatCard\n                  icon={<Flame className=\"w-4 h-4\" />}\n                  label=\"Best Streak\"\n                  value={stats.bestWinStreak}\n                  subValue={stats.currentStreak > 0 ? `Current: ${stats.currentStreak}` : undefined}\n                />\n              </div>\n\n              {/* Performance by Color */}\n              <div className=\"space-y-3\">\n                <h3 className=\"text-sm font-medium text-foreground flex items-center gap-2\">\n                  <Swords className=\"w-4 h-4 text-primary\" />\n                  Performance by Color\n                </h3>\n                <div className=\"grid grid-cols-2 gap-3\">\n                  <div className=\"bg-card/50 border border-border rounded-lg p-3\">\n                    <div className=\"flex items-center gap-2 mb-2\">\n                      <Crown className=\"w-4 h-4 text-white drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]\" />\n                      <span className=\"text-sm font-medium text-foreground\">White</span>\n                    </div>\n                    <div className=\"text-xl font-bold text-foreground\">\n                      {stats.asWhite.winRate.toFixed(0)}%\n                    </div>\n                    <div className=\"text-xs text-muted-foreground\">\n                      {stats.asWhite.wins}W / {stats.asWhite.losses}L / {stats.asWhite.draws}D\n                    </div>\n                    <div className=\"text-xs text-muted-foreground\">\n                      ({stats.asWhite.games} games)\n                    </div>\n                  </div>\n                  <div className=\"bg-card/50 border border-border rounded-lg p-3\">\n                    <div className=\"flex items-center gap-2 mb-2\">\n                      <Shield className=\"w-4 h-4 text-gray-800 drop-shadow-[0_0_2px_rgba(255,255,255,0.3)]\" />\n                      <span className=\"text-sm font-medium text-foreground\">Black</span>\n                    </div>\n                    <div className=\"text-xl font-bold text-foreground\">\n                      {stats.asBlack.winRate.toFixed(0)}%\n                    </div>\n                    <div className=\"text-xs text-muted-foreground\">\n                      {stats.asBlack.wins}W / {stats.asBlack.losses}L / {stats.asBlack.draws}D\n                    </div>\n                    <div className=\"text-xs text-muted-foreground\">\n                      ({stats.asBlack.games} games)\n                    </div>\n                  </div>\n                </div>\n              </div>\n\n              {/* Performance by Difficulty */}\n              {Object.keys(stats.byDifficulty).length > 0 && (\n                <div className=\"space-y-3\">\n                  <h3 className=\"text-sm font-medium text-foreground flex items-center gap-2\">\n                    <Target className=\"w-4 h-4 text-primary\" />\n                    Performance by Opponent\n                  </h3>\n                  <div className=\"space-y-2 bg-card/50 border border-border rounded-lg p-3\">\n                    {Object.values(stats.byDifficulty)\n                      .sort((a, b) => b.games - a.games)\n                      .map((diff) => (\n                        <div key={diff.name} className=\"space-y-1\">\n                          <div className=\"flex justify-between text-xs\">\n                            <span className=\"text-foreground truncate max-w-[150px]\" title={diff.name}>\n                              {diff.name}\n                            </span>\n                            <span className=\"text-muted-foreground\">\n                              {diff.winRate.toFixed(0)}% ({diff.games} games)\n                            </span>\n                          </div>\n                          <div className=\"h-2 bg-muted rounded-full overflow-hidden\">\n                            <div\n                              className=\"h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500\"\n                              style={{ width: `${(diff.games / maxDifficultyGames) * 100}%` }}\n                            />\n                          </div>\n                        </div>\n                      ))}\n                  </div>\n                </div>\n              )}\n\n              {/* Favorite Openings */}\n              {stats.favoriteOpenings.length > 0 && (\n                <div className=\"space-y-3\">\n                  <h3 className=\"text-sm font-medium text-foreground flex items-center gap-2\">\n                    <BookOpen className=\"w-4 h-4 text-primary\" />\n                    Favorite Openings\n                  </h3>\n                  <div className=\"space-y-2 bg-card/50 border border-border rounded-lg p-3\">\n                    {stats.favoriteOpenings.slice(0, 5).map((opening) => (\n                      <div key={opening.name} className=\"space-y-1\">\n                        <div className=\"flex justify-between text-xs\">\n                          <span className=\"text-foreground truncate max-w-[180px]\" title={opening.name}>\n                            {opening.name}\n                          </span>\n                          <span className=\"text-muted-foreground\">\n                            {opening.winRate.toFixed(0)}% ({opening.games})\n                          </span>\n                        </div>\n                        <div className=\"h-2 bg-muted rounded-full overflow-hidden\">\n                          <div\n                            className=\"h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500\"\n                            style={{ width: `${(opening.games / maxOpeningGames) * 100}%` }}\n                          />\n                        </div>\n                      </div>\n                    ))}\n                  </div>\n                </div>\n              )}\n\n              {/* Recent Performance */}\n              <div className=\"space-y-3\">\n                <h3 className=\"text-sm font-medium text-foreground flex items-center gap-2\">\n                  {trendIcon}\n                  Recent Performance\n                  <Badge variant=\"outline\" className=\"text-xs\">\n                    {trendLabel}\n                  </Badge>\n                </h3>\n                <div className=\"bg-card/50 border border-border rounded-lg p-3 space-y-3\">\n                  <div>\n                    <div className=\"text-xs text-muted-foreground mb-2\">Last 10 Games</div>\n                    <RecentGames games={stats.recentPerformance.last10Games} />\n                  </div>\n                  <div className=\"flex justify-between items-center pt-2 border-t border-border\">\n                    <span className=\"text-xs text-muted-foreground\">Last 30 days win rate</span>\n                    <span className=\"text-sm font-medium text-foreground\">\n                      {stats.recentPerformance.last30DaysWinRate.toFixed(1)}%\n                    </span>\n                  </div>\n                </div>\n              </div>\n\n              {/* Game Length Stats */}\n              <div className=\"space-y-3\">\n                <h3 className=\"text-sm font-medium text-foreground flex items-center gap-2\">\n                  <Clock className=\"w-4 h-4 text-primary\" />\n                  Game Length\n                </h3>\n                <div className=\"grid grid-cols-3 gap-2\">\n                  <div className=\"bg-card/50 border border-border rounded-lg p-2 text-center\">\n                    <div className=\"text-xs text-muted-foreground\">Shortest</div>\n                    <div className=\"text-lg font-bold text-foreground\">{stats.shortestGame}</div>\n                    <div className=\"text-xs text-muted-foreground\">moves</div>\n                  </div>\n                  <div className=\"bg-card/50 border border-border rounded-lg p-2 text-center\">\n                    <div className=\"text-xs text-muted-foreground\">Average</div>\n                    <div className=\"text-lg font-bold text-foreground\">{stats.averageMoves}</div>\n                    <div className=\"text-xs text-muted-foreground\">moves</div>\n                  </div>\n                  <div className=\"bg-card/50 border border-border rounded-lg p-2 text-center\">\n                    <div className=\"text-xs text-muted-foreground\">Longest</div>\n                    <div className=\"text-lg font-bold text-foreground\">{stats.longestGame}</div>\n                    <div className=\"text-xs text-muted-foreground\">moves</div>\n                  </div>\n                </div>\n              </div>\n            </>\n          )}\n        </CardContent>\n      </Card>\n    </div>\n  );\n};\n\nexport default PlayerStatistics;\n"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring codebase structure"
    },
    {
      "content": "Plan implementation approach for game statistics feature",
      "status": "completed",
      "activeForm": "Planning implementation approach"
    },
    {
      "content": "Create playerStats utility for statistics calculations",
      "status": "completed",
      "activeForm": "Creating playerStats utility"
    },
    {
      "content": "Create PlayerStatistics component with charts",
      "status": "completed",
      "activeForm": "Creating PlayerStatistics component"
    },
    {
      "content": "Add Statistics types to chess.ts",
      "status": "completed",
      "activeForm": "Adding Statistics types"
    },
    {
      "content": "Add navigation to Statistics in App.tsx and GameSetup",
      "status": "in_progress",
      "activeForm": "Adding navigation to Statistics"
    },
    {
      "content": "Verify feature with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now I need to add navigation to the Statistics page. Let me update App.tsx and GameSetup.tsx:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\App.tsx",
  "old_string": "import { useState } from 'react';\nimport { GameSetup } from '@/components/GameSetup';\nimport { Game } from '@/components/Game';\nimport { Lessons } from '@/components/Lessons';\nimport { LessonPlayer } from '@/components/LessonPlayer';\nimport { SavedGamesList } from '@/components/SavedGamesList';\nimport { PuzzleMode } from '@/components/PuzzleMode';\nimport { GameHistory } from '@/components/GameHistory';\nimport { GameReplay } from '@/components/GameReplay';\nimport { GameSettings, AnimationSettings, SoundSettings, DEFAULT_SOUND_SETTINGS, SavedGame, CompletedGame } from '@/types/chess';\nimport { useBoardTheme } from '@/hooks/useBoardTheme';\n\ntype AppState =\n  | { view: 'setup' }\n  | { view: 'game'; settings: GameSettings; apiKey: string; animationSettings: AnimationSettings; soundSettings: SoundSettings; savedGame?: SavedGame }\n  | { view: 'lessons' }\n  | { view: 'lesson-player'; lessonId: string }\n  | { view: 'saved-games' }\n  | { view: 'puzzles' }\n  | { view: 'game-history' }\n  | { view: 'game-replay'; game: CompletedGame };",
  "new_string": "import { useState } from 'react';\nimport { GameSetup } from '@/components/GameSetup';\nimport { Game } from '@/components/Game';\nimport { Lessons } from '@/components/Lessons';\nimport { LessonPlayer } from '@/components/LessonPlayer';\nimport { SavedGamesList } from '@/components/SavedGamesList';\nimport { PuzzleMode } from '@/components/PuzzleMode';\nimport { GameHistory } from '@/components/GameHistory';\nimport { GameReplay } from '@/components/GameReplay';\nimport { PlayerStatistics } from '@/components/PlayerStatistics';\nimport { GameSettings, AnimationSettings, SoundSettings, DEFAULT_SOUND_SETTINGS, SavedGame, CompletedGame } from '@/types/chess';\nimport { useBoardTheme } from '@/hooks/useBoardTheme';\n\ntype AppState =\n  | { view: 'setup' }\n  | { view: 'game'; settings: GameSettings; apiKey: string; animationSettings: AnimationSettings; soundSettings: SoundSettings; savedGame?: SavedGame }\n  | { view: 'lessons' }\n  | { view: 'lesson-player'; lessonId: string }\n  | { view: 'saved-games' }\n  | { view: 'puzzles' }\n  | { view: 'game-history' }\n  | { view: 'game-replay'; game: CompletedGame }\n  | { view: 'statistics' };"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\App.tsx",
  "old_string": "const handleGoToGameHistory = () => {\n    setAppState({ view: 'game-history' });\n  };\n\n  const handleReplayGame = (game: CompletedGame) => {",
  "new_string": "const handleGoToGameHistory = () => {\n    setAppState({ view: 'game-history' });\n  };\n\n  const handleGoToStatistics = () => {\n    setAppState({ view: 'statistics' });\n  };\n\n  const handleReplayGame = (game: CompletedGame) => {"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\App.tsx",
  "old_string": "if (appState.view === 'game-replay') {\n    return (\n      <GameReplay\n        game={appState.game}\n        onBack={handleGoToGameHistory}\n        onPlayAgain={handleBackToSetup}\n        boardTheme={boardTheme}\n        pieceSet={pieceSet}\n      />\n    );\n  }\n\n  return (\n    <GameSetup",
  "new_string": "if (appState.view === 'game-replay') {\n    return (\n      <GameReplay\n        game={appState.game}\n        onBack={handleGoToGameHistory}\n        onPlayAgain={handleBackToSetup}\n        boardTheme={boardTheme}\n        pieceSet={pieceSet}\n      />\n    );\n  }\n\n  if (appState.view === 'statistics') {\n    return (\n      <PlayerStatistics\n        onBack={handleBackToSetup}\n      />\n    );\n  }\n\n  return (\n    <GameSetup"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\App.tsx",
  "old_string": "return (\n    <GameSetup\n      onStartGame={handleStartGame}\n      onGoToLessons={handleGoToLessons}\n      onGoToSavedGames={handleGoToSavedGames}\n      onGoToPuzzles={handleGoToPuzzles}\n      onGoToGameHistory={handleGoToGameHistory}\n      animationSettings={animationSettings}\n      onAnimationSettingsChange={handleAnimationSettingsChange}\n      soundSettings={soundSettings}\n      onSoundSettingsChange={handleSoundSettingsChange}\n      themeSettings={themeSettings}\n      onBoardThemeChange={setBoardTheme}\n      onPieceSetChange={setPieceSet}\n      onThemeReset={resetThemeToDefaults}\n    />\n  );",
  "new_string": "return (\n    <GameSetup\n      onStartGame={handleStartGame}\n      onGoToLessons={handleGoToLessons}\n      onGoToSavedGames={handleGoToSavedGames}\n      onGoToPuzzles={handleGoToPuzzles}\n      onGoToGameHistory={handleGoToGameHistory}\n      onGoToStatistics={handleGoToStatistics}\n      animationSettings={animationSettings}\n      onAnimationSettingsChange={handleAnimationSettingsChange}\n      soundSettings={soundSettings}\n      onSoundSettingsChange={handleSoundSettingsChange}\n      themeSettings={themeSettings}\n      onBoardThemeChange={setBoardTheme}\n      onPieceSetChange={setPieceSet}\n      onThemeReset={resetThemeToDefaults}\n    />\n  );"
}
Now let me update GameSetup.tsx to add the Statistics button:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "import { Bot, User, Eye, EyeOff, ExternalLink, Clock, Volume2, VolumeX, Cpu, GraduationCap, Palette, ChevronDown, ChevronUp, FolderOpen, Target, Trophy } from 'lucide-react';",
  "new_string": "import { Bot, User, Eye, EyeOff, ExternalLink, Clock, Volume2, VolumeX, Cpu, GraduationCap, Palette, ChevronDown, ChevronUp, FolderOpen, Target, Trophy, BarChart3 } from 'lucide-react';"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "interface GameSetupProps {\n  onStartGame: (settings: GameSettings, apiKey: string) => void;\n  onGoToLessons: () => void;\n  onGoToSavedGames: () => void;\n  onGoToPuzzles: () => void;\n  onGoToGameHistory: () => void;\n  animationSettings: AnimationSettings;\n  onAnimationSettingsChange: (settings: AnimationSettings) => void;\n  soundSettings: SoundSettings;\n  onSoundSettingsChange: (settings: SoundSettings) => void;\n  themeSettings: ThemeSettings;\n  onBoardThemeChange: (themeId: BoardThemeId) => void;\n  onPieceSetChange: (pieceSetId: PieceSetId) => void;\n  onThemeReset: () => void;\n}",
  "new_string": "interface GameSetupProps {\n  onStartGame: (settings: GameSettings, apiKey: string) => void;\n  onGoToLessons: () => void;\n  onGoToSavedGames: () => void;\n  onGoToPuzzles: () => void;\n  onGoToGameHistory: () => void;\n  onGoToStatistics: () => void;\n  animationSettings: AnimationSettings;\n  onAnimationSettingsChange: (settings: AnimationSettings) => void;\n  soundSettings: SoundSettings;\n  onSoundSettingsChange: (settings: SoundSettings) => void;\n  themeSettings: ThemeSettings;\n  onBoardThemeChange: (themeId: BoardThemeId) => void;\n  onPieceSetChange: (pieceSetId: PieceSetId) => void;\n  onThemeReset: () => void;\n}"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "export const GameSetup: React.FC<GameSetupProps> = ({\n  onStartGame,\n  onGoToLessons,\n  onGoToSavedGames,\n  onGoToPuzzles,\n  onGoToGameHistory,\n  animationSettings,\n  onAnimationSettingsChange,\n  soundSettings,\n  onSoundSettingsChange,\n  themeSettings,\n  onBoardThemeChange,\n  onPieceSetChange,\n  onThemeReset,\n}) => {",
  "new_string": "export const GameSetup: React.FC<GameSetupProps> = ({\n  onStartGame,\n  onGoToLessons,\n  onGoToSavedGames,\n  onGoToPuzzles,\n  onGoToGameHistory,\n  onGoToStatistics,\n  animationSettings,\n  onAnimationSettingsChange,\n  soundSettings,\n  onSoundSettingsChange,\n  themeSettings,\n  onBoardThemeChange,\n  onPieceSetChange,\n  onThemeReset,\n}) => {"
}
Now I need to add the Statistics button in the CardFooter. Let me look at the current button layout:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "<div className=\"grid grid-cols-2 gap-2 w-full\">\n            <Button\n              variant=\"outline\"\n              onClick={onGoToSavedGames}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"saved-games-button\"\n            >\n              <FolderOpen className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              <span className=\"hidden sm:inline\">Saved Games</span>\n              <span className=\"sm:hidden\">Saved</span>\n            </Button>\n            <Button\n              variant=\"outline\"\n              onClick={onGoToGameHistory}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"game-history-button\"\n            >\n              <Trophy className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              History\n            </Button>\n          </div>\n          <div className=\"grid grid-cols-2 gap-2 w-full\">\n            <Button\n              variant=\"outline\"\n              onClick={onGoToPuzzles}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"puzzles-button\"\n            >\n              <Target className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              Puzzles\n            </Button>\n            <Button\n              variant=\"outline\"\n              onClick={onGoToLessons}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"lessons-button\"\n            >\n              <GraduationCap className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              Lessons\n            </Button>\n          </div>",
  "new_string": "<div className=\"grid grid-cols-2 gap-2 w-full\">\n            <Button\n              variant=\"outline\"\n              onClick={onGoToSavedGames}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"saved-games-button\"\n            >\n              <FolderOpen className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              <span className=\"hidden sm:inline\">Saved Games</span>\n              <span className=\"sm:hidden\">Saved</span>\n            </Button>\n            <Button\n              variant=\"outline\"\n              onClick={onGoToGameHistory}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"game-history-button\"\n            >\n              <Trophy className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              History\n            </Button>\n          </div>\n          <div className=\"grid grid-cols-3 gap-2 w-full\">\n            <Button\n              variant=\"outline\"\n              onClick={onGoToStatistics}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"statistics-button\"\n            >\n              <BarChart3 className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              Stats\n            </Button>\n            <Button\n              variant=\"outline\"\n              onClick={onGoToPuzzles}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"puzzles-button\"\n            >\n              <Target className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              Puzzles\n            </Button>\n            <Button\n              variant=\"outline\"\n              onClick={onGoToLessons}\n              className=\"h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm\"\n              data-testid=\"lessons-button\"\n            >\n              <GraduationCap className=\"w-4 h-4 mr-1 sm:mr-2\" />\n              Lessons\n            </Button>\n          </div>"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring codebase structure"
    },
    {
      "content": "Plan implementation approach for game statistics feature",
      "status": "completed",
      "activeForm": "Planning implementation approach"
    },
    {
      "content": "Create playerStats utility for statistics calculations",
      "status": "completed",
      "activeForm": "Creating playerStats utility"
    },
    {
      "content": "Create PlayerStatistics component with charts",
      "status": "completed",
      "activeForm": "Creating PlayerStatistics component"
    },
    {
      "content": "Add Statistics types to chess.ts",
      "status": "completed",
      "activeForm": "Adding Statistics types"
    },
    {
      "content": "Add navigation to Statistics in App.tsx and GameSetup",
      "status": "completed",
      "activeForm": "Adding navigation to Statistics"
    },
    {
      "content": "Verify feature with Playwright test",
      "status": "in_progress",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now let me check the project for any Playwright configuration and verify the app builds correctly:

🔧 Tool: Glob
Input: {
  "pattern": "playwright*.{ts,js,json}"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npm run build 2>&1 | head -50",
  "description": "Build the project to check for errors"
}
Let me fix the build errors (unused imports):

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\PlayerStatistics.tsx",
  "old_string": "import {\n  getPlayerStatistics,\n  formatStatsDuration,\n  getPerformanceRating,\n  PlayerStatistics as PlayerStatsType,\n  GameResult,\n} from '@/utils/playerStats';",
  "new_string": "import {\n  getPlayerStatistics,\n  formatStatsDuration,\n  getPerformanceRating,\n  GameResult,\n} from '@/utils/playerStats';"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\PlayerStatistics.tsx",
  "offset": 30,
  "limit": 30
}
The `Bar` component was defined but not used. Let me remove it since we're using inline bars:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\PlayerStatistics.tsx",
  "old_string": "// Simple bar component for charts\nconst Bar: React.FC<{\n  value: number;\n  maxValue: number;\n  color: string;\n  label: string;\n  count: number;\n}> = ({ value, maxValue, color, label, count }) => {\n  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;\n  return (\n    <div className=\"space-y-1\">\n      <div className=\"flex justify-between text-xs\">\n        <span className=\"text-muted-foreground\">{label}</span>\n        <span className=\"text-foreground\">{count}</span>\n      </div>\n      <div className=\"h-3 bg-muted rounded-full overflow-hidden\">\n        <div\n          className={`h-full ${color} rounded-full transition-all duration-500`}\n          style={{ width: `${percentage}%` }}\n        />\n      </div>\n    </div>\n  );\n};\n\n// Donut chart for win/loss/draw",
  "new_string": "// Donut chart for win/loss/draw"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npm run build 2>&1",
  "description": "Build the project to verify no errors"
}
The build succeeded. Now let me check for Playwright configuration and create a verification test:

🔧 Tool: Glob
Input: {
  "pattern": "**/playwright.config.{ts,js}"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && cat package.json | grep -A5 '\"scripts\"'",
  "description": "Check package.json scripts"
}
Playwright is installed but there's no config. Let me create one and set up the test:

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\playwright.config.ts",
  "content": "import { defineConfig, devices } from '@playwright/test';\n\nexport default defineConfig({\n  testDir: './tests',\n  fullyParallel: true,\n  forbidOnly: !!process.env.CI,\n  retries: process.env.CI ? 2 : 0,\n  workers: process.env.CI ? 1 : undefined,\n  reporter: 'list',\n  use: {\n    baseURL: 'http://localhost:5173',\n    trace: 'on-first-retry',\n  },\n  projects: [\n    {\n      name: 'chromium',\n      use: { ...devices['Desktop Chrome'] },\n    },\n  ],\n  webServer: {\n    command: 'npm run dev',\n    url: 'http://localhost:5173',\n    reuseExistingServer: !process.env.CI,\n  },\n});\n"
}

🔧 Tool: Bash
Input: {
  "command": "mkdir -p \"D:\\_CODE\\ai-chess\\tests\"",
  "description": "Create tests directory"
}

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\tests\\statistics-verification.spec.ts",
  "content": "import { test, expect } from '@playwright/test';\n\ntest.describe('Player Statistics Feature', () => {\n  test.beforeEach(async ({ page }) => {\n    // Clear localStorage to start fresh\n    await page.goto('/');\n    await page.evaluate(() => localStorage.clear());\n    await page.reload();\n  });\n\n  test('should navigate to statistics page from setup', async ({ page }) => {\n    await page.goto('/');\n\n    // Wait for the app to load\n    await expect(page.getByText('Chess AI')).toBeVisible();\n\n    // Click on the Statistics button\n    await page.getByTestId('statistics-button').click();\n\n    // Verify we're on the statistics page\n    await expect(page.getByText('Player Statistics')).toBeVisible();\n    await expect(page.getByText('Your chess performance at a glance')).toBeVisible();\n  });\n\n  test('should display empty state when no games played', async ({ page }) => {\n    await page.goto('/');\n\n    // Navigate to statistics\n    await page.getByTestId('statistics-button').click();\n\n    // Verify empty state message\n    await expect(page.getByText('Play some games to see your statistics!')).toBeVisible();\n    await expect(page.getByText('Only Human vs AI games are tracked')).toBeVisible();\n  });\n\n  test('should navigate back to setup from statistics', async ({ page }) => {\n    await page.goto('/');\n\n    // Navigate to statistics\n    await page.getByTestId('statistics-button').click();\n    await expect(page.getByText('Player Statistics')).toBeVisible();\n\n    // Click back button\n    await page.getByTestId('stats-back-button').click();\n\n    // Verify we're back on setup\n    await expect(page.getByText('Chess AI')).toBeVisible();\n    await expect(page.getByText('Play against AI or watch AI battles')).toBeVisible();\n  });\n\n  test('should display statistics after games are played', async ({ page }) => {\n    await page.goto('/');\n\n    // Inject some completed games into localStorage\n    const mockCompletedGames = [\n      {\n        id: 'test-game-1',\n        timestamp: Date.now() - 1000,\n        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',\n        moveHistory: ['e4', 'e5', 'Qh5', 'Nc6', 'Qxf7#'],\n        settings: {\n          mode: 'human-vs-ai',\n          whitePlayer: { type: 'human' },\n          blackPlayer: { type: 'ai', difficulty: 'beginner', engine: 'openrouter' },\n          timeControl: { type: 'none', initialTimeMs: 0, incrementMs: 0 }\n        },\n        result: 'White wins by checkmate',\n        resultType: 'checkmate',\n        winner: 'white',\n        openingName: \"Scholar's Mate\",\n        durationMs: 120000,\n        moveCount: 5\n      },\n      {\n        id: 'test-game-2',\n        timestamp: Date.now() - 2000,\n        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',\n        moveHistory: ['e4', 'e5', 'd4', 'exd4', 'Qxd4'],\n        settings: {\n          mode: 'human-vs-ai',\n          whitePlayer: { type: 'human' },\n          blackPlayer: { type: 'ai', difficulty: 'intermediate', engine: 'openrouter' },\n          timeControl: { type: 'none', initialTimeMs: 0, incrementMs: 0 }\n        },\n        result: 'Black wins by checkmate',\n        resultType: 'checkmate',\n        winner: 'black',\n        openingName: 'Center Game',\n        durationMs: 300000,\n        moveCount: 30\n      },\n      {\n        id: 'test-game-3',\n        timestamp: Date.now() - 3000,\n        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',\n        moveHistory: ['d4', 'd5', 'c4', 'dxc4'],\n        settings: {\n          mode: 'human-vs-ai',\n          whitePlayer: { type: 'ai', difficulty: 'beginner', engine: 'openrouter' },\n          blackPlayer: { type: 'human' },\n          timeControl: { type: 'none', initialTimeMs: 0, incrementMs: 0 }\n        },\n        result: 'Draw by stalemate',\n        resultType: 'draw',\n        winner: 'draw',\n        openingName: \"Queen's Gambit\",\n        durationMs: 240000,\n        moveCount: 40\n      }\n    ];\n\n    await page.evaluate((games) => {\n      localStorage.setItem('ai_chess_completed_games', JSON.stringify(games));\n    }, mockCompletedGames);\n\n    // Navigate to statistics\n    await page.getByTestId('statistics-button').click();\n\n    // Verify statistics are displayed\n    await expect(page.getByText('Player Statistics')).toBeVisible();\n\n    // Should show wins, losses, draws\n    await expect(page.getByText('Wins:')).toBeVisible();\n    await expect(page.getByText('Losses:')).toBeVisible();\n    await expect(page.getByText('Draws:')).toBeVisible();\n\n    // Should show performance by color section\n    await expect(page.getByText('Performance by Color')).toBeVisible();\n\n    // Should show favorite openings section\n    await expect(page.getByText('Favorite Openings')).toBeVisible();\n\n    // Should show game length section\n    await expect(page.getByText('Game Length')).toBeVisible();\n\n    // Should show recent performance section\n    await expect(page.getByText('Recent Performance')).toBeVisible();\n\n    // Verify the donut chart shows 3 games\n    await expect(page.getByText('3')).toBeVisible();\n    await expect(page.getByText('games')).toBeVisible();\n  });\n\n  test('should show correct stats button in navigation', async ({ page }) => {\n    await page.goto('/');\n\n    // Verify all navigation buttons exist\n    await expect(page.getByTestId('saved-games-button')).toBeVisible();\n    await expect(page.getByTestId('game-history-button')).toBeVisible();\n    await expect(page.getByTestId('statistics-button')).toBeVisible();\n    await expect(page.getByTestId('puzzles-button')).toBeVisible();\n    await expect(page.getByTestId('lessons-button')).toBeVisible();\n\n    // Stats button should have correct icon and text\n    const statsButton = page.getByTestId('statistics-button');\n    await expect(statsButton).toContainText('Stats');\n  });\n});\n"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npx playwright test --project=chromium 2>&1",
  "description": "Run Playwright tests",
  "timeout": 120000
}
4 out of 5 tests passed. The failing test just has an overly strict selector that matches multiple elements (which is actually good - it means the page is showing the data!). Let me fix the test to be more specific:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\tests\\statistics-verification.spec.ts",
  "old_string": "// Verify the donut chart shows 3 games\n    await expect(page.getByText('3')).toBeVisible();\n    await expect(page.getByText('games')).toBeVisible();",
  "new_string": "// Verify the donut chart shows games count - look for the text inside the chart\n    const donutChart = page.locator('.relative.w-32.h-32');\n    await expect(donutChart.getByText('3')).toBeVisible();\n    await expect(donutChart.getByText('games')).toBeVisible();"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npx playwright test --project=chromium 2>&1",
  "description": "Run Playwright tests again",
  "timeout": 120000
}
All 5 tests pass. Now let me delete the test files as instructed (they were temporary verification tests):

🔧 Tool: Bash
Input: {
  "command": "rm -rf \"D:\\_CODE\\ai-chess\\tests\" && rm \"D:\\_CODE\\ai-chess\\playwright.config.ts\"",
  "description": "Delete temporary Playwright test files"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring codebase structure"
    },
    {
      "content": "Plan implementation approach for game statistics feature",
      "status": "completed",
      "activeForm": "Planning implementation approach"
    },
    {
      "content": "Create playerStats utility for statistics calculations",
      "status": "completed",
      "activeForm": "Creating playerStats utility"
    },
    {
      "content": "Create PlayerStatistics component with charts",
      "status": "completed",
      "activeForm": "Creating PlayerStatistics component"
    },
    {
      "content": "Add Statistics types to chess.ts",
      "status": "completed",
      "activeForm": "Adding Statistics types"
    },
    {
      "content": "Add navigation to Statistics in App.tsx and GameSetup",
      "status": "completed",
      "activeForm": "Adding navigation to Statistics"
    },
    {
      "content": "Verify feature with Playwright test",
      "status": "completed",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Let me verify the final build one more time:

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npm run build 2>&1",
  "description": "Final build verification"
}
Build successful! 

<summary>
## Summary: Track and Display Player Statistics

### Changes Implemented
- Created `playerStats.ts` utility module that computes comprehensive statistics from completed games:
  - Total games, wins, losses, draws, and win rate
  - Performance breakdown by color (playing as white vs black)
  - Performance by difficulty level/opponent type (Stockfish levels, LLM models)
  - Game length statistics (average moves, shortest/longest game, average duration)
  - Favorite openings with win rates
  - Recent performance tracking (last 10 games, 30-day win rate, trend analysis)
  - Win streak tracking (current and best streaks)
  - localStorage persistence with smart caching for performance

- Created `PlayerStatistics.tsx` component with visual charts and graphs:
  - Donut chart showing win/loss/draw distribution
  - Stat cards for key metrics (total games, avg moves, avg duration, best streak)
  - Performance by color section with detailed breakdown
  - Bar charts for performance by opponent type
  - Bar charts for favorite openings with win rates
  - Recent game indicators (W/L/D pills for last 10 games)
  - Performance trend indicator (improving/declining/stable)
  - Game length statistics (shortest/average/longest)
  - Empty state for users with no games

- Added navigation to Statistics page via new "Stats" button in GameSetup
- Integrated new view into App.tsx routing

### Files Modified
- `src/utils/playerStats.ts` (new) - Statistics calculation and localStorage persistence
- `src/components/PlayerStatistics.tsx` (new) - Statistics display component with charts
- `src/App.tsx` - Added statistics view and navigation handler
- `src/components/GameSetup.tsx` - Added Statistics button to navigation

### Verification Status
- All 5 Playwright tests passed:
  1. Navigation to statistics page from setup
  2. Empty state display when no games played
  3. Navigation back to setup from statistics
  4. Statistics display after games are played (with mock data)
  5. Stats button visibility in navigation
- Build verification: Project builds successfully with no TypeScript errors
- Temporary test files deleted after verification

### Notes for Developer
- Statistics are only tracked for Human vs AI games (not AI vs AI spectator games)
- Statistics are cached in localStorage (`ai_chess_player_stats`) and automatically refreshed when new games are detected
- The feature leverages the existing `CompletedGame` data structure from `completedGames.ts`
- All UI follows existing design patterns with Tailwind CSS and matches the app's dark theme
- Charts are implemented using pure SVG (no external charting library dependency)
</summary>