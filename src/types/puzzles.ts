import { Square, PieceType } from './chess';

// Puzzle difficulty levels
export type PuzzleDifficulty = 'easy' | 'medium' | 'hard' | 'master';

// Puzzle categories/themes
export type PuzzleCategory =
  | 'checkmate'
  | 'fork'
  | 'pin'
  | 'skewer'
  | 'discovery'
  | 'endgame'
  | 'sacrifice'
  | 'deflection'
  | 'decoy'
  | 'trapped-piece';

// A single move in a puzzle solution
export interface PuzzleMove {
  from: Square;
  to: Square;
  promotion?: PieceType;
}

// A step in the puzzle (player move + opponent response)
export interface PuzzleStep {
  playerMove: PuzzleMove;
  opponentResponse?: PuzzleMove; // The opponent's forced/best response
  acceptableMoves?: PuzzleMove[]; // Alternative correct moves for this step
  hints?: string[]; // Progressive hints for this step
}

// A complete puzzle
export interface Puzzle {
  id: string;
  title: string;
  description: string;
  category: PuzzleCategory;
  difficulty: PuzzleDifficulty;
  rating: number; // Difficulty rating (e.g., 1200-2800)
  initialFen: string; // Starting position
  playerColor: 'w' | 'b'; // Which side the player is playing
  steps: PuzzleStep[]; // The solution sequence
  source?: string; // Where the puzzle came from (e.g., "Lichess", "Famous Game")
  tags?: string[]; // Additional tags for filtering
}

// User's attempt at solving a puzzle
export interface PuzzleAttempt {
  puzzleId: string;
  timestamp: number;
  solved: boolean;
  moves: string[]; // Moves the player made (SAN notation)
  hintsUsed: number;
  timeSpentMs: number;
  mistakes: number; // Number of wrong moves made
}

// Progress for a single puzzle
export interface PuzzleProgress {
  puzzleId: string;
  solved: boolean;
  bestAttempt?: PuzzleAttempt;
  attempts: number;
  lastAttemptAt?: number;
}

// Overall puzzle progress state
export interface PuzzleProgressState {
  puzzles: Record<string, PuzzleProgress>;
  totalSolved: number;
  totalAttempted: number;
  currentStreak: number;
  bestStreak: number;
  userRating: number; // Elo-like rating based on puzzle performance
  lastPlayedPuzzleId?: string;
}

// Puzzle session state (while solving a puzzle)
export interface PuzzleSolverState {
  puzzle: Puzzle;
  currentStepIndex: number;
  currentFen: string;
  moveHistory: string[]; // Moves made in this attempt
  hintsUsed: number;
  hintsRevealed: number; // How many hints for current step have been shown
  mistakes: number;
  startTime: number;
  status: 'in_progress' | 'solved' | 'failed';
  showingSolution: boolean;
  feedbackMessage?: string;
  feedbackType?: 'success' | 'error' | 'hint';
}

// Hint state for puzzles
export interface PuzzleHintState {
  available: boolean;
  currentHint?: string;
  hintLevel: number; // 0 = no hint, 1 = vague, 2 = specific, 3 = show move
  maxHintLevel: number;
}

// Category display info
export interface PuzzleCategoryInfo {
  id: PuzzleCategory;
  title: string;
  description: string;
  icon: string;
  color: string;
}

// Puzzle categories metadata
export const PUZZLE_CATEGORIES: Record<PuzzleCategory, PuzzleCategoryInfo> = {
  'checkmate': {
    id: 'checkmate',
    title: 'Checkmate',
    description: 'Find the checkmate sequence',
    icon: '♔',
    color: 'text-red-400',
  },
  'fork': {
    id: 'fork',
    title: 'Fork',
    description: 'Attack two pieces at once',
    icon: '♞',
    color: 'text-blue-400',
  },
  'pin': {
    id: 'pin',
    title: 'Pin',
    description: 'Pin a piece to the king or queen',
    icon: '📌',
    color: 'text-purple-400',
  },
  'skewer': {
    id: 'skewer',
    title: 'Skewer',
    description: 'Attack a valuable piece through another',
    icon: '🗡',
    color: 'text-orange-400',
  },
  'discovery': {
    id: 'discovery',
    title: 'Discovered Attack',
    description: 'Reveal an attack by moving another piece',
    icon: '👁',
    color: 'text-cyan-400',
  },
  'endgame': {
    id: 'endgame',
    title: 'Endgame',
    description: 'Convert an advantage in the endgame',
    icon: '👑',
    color: 'text-yellow-400',
  },
  'sacrifice': {
    id: 'sacrifice',
    title: 'Sacrifice',
    description: 'Give up material for a winning advantage',
    icon: '💎',
    color: 'text-pink-400',
  },
  'deflection': {
    id: 'deflection',
    title: 'Deflection',
    description: 'Force a piece away from a key square',
    icon: '↪',
    color: 'text-green-400',
  },
  'decoy': {
    id: 'decoy',
    title: 'Decoy',
    description: 'Lure a piece to a bad square',
    icon: '🎯',
    color: 'text-indigo-400',
  },
  'trapped-piece': {
    id: 'trapped-piece',
    title: 'Trapped Piece',
    description: 'Win material by trapping a piece',
    icon: '🪤',
    color: 'text-amber-400',
  },
};

// Difficulty display info
export interface PuzzleDifficultyInfo {
  id: PuzzleDifficulty;
  title: string;
  description: string;
  ratingRange: [number, number];
  color: string;
}

export const PUZZLE_DIFFICULTIES: Record<PuzzleDifficulty, PuzzleDifficultyInfo> = {
  'easy': {
    id: 'easy',
    title: 'Easy',
    description: 'Good for beginners',
    ratingRange: [1000, 1400],
    color: 'text-green-400',
  },
  'medium': {
    id: 'medium',
    title: 'Medium',
    description: 'Intermediate tactics',
    ratingRange: [1400, 1800],
    color: 'text-yellow-400',
  },
  'hard': {
    id: 'hard',
    title: 'Hard',
    description: 'Advanced combinations',
    ratingRange: [1800, 2200],
    color: 'text-orange-400',
  },
  'master': {
    id: 'master',
    title: 'Master',
    description: 'Expert-level puzzles',
    ratingRange: [2200, 3000],
    color: 'text-red-400',
  },
};

// Default progress state
export const DEFAULT_PUZZLE_PROGRESS_STATE: PuzzleProgressState = {
  puzzles: {},
  totalSolved: 0,
  totalAttempted: 0,
  currentStreak: 0,
  bestStreak: 0,
  userRating: 1200, // Starting rating
  lastPlayedPuzzleId: undefined,
};

// Local storage key for puzzle progress
export const PUZZLE_PROGRESS_STORAGE_KEY = 'chess_puzzle_progress';

// Maximum hints per puzzle step
export const MAX_HINTS_PER_STEP = 3;
