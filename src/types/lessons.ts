import { Square, PieceType } from './chess';

// Lesson categories
export type LessonCategory =
  | 'piece-movement'
  | 'special-rules'
  | 'check-checkmate'
  | 'basic-tactics';

// Lesson difficulty
export type LessonDifficulty = 'beginner' | 'intermediate' | 'advanced';

// Step types within a lesson
export type LessonStepType =
  | 'instruction'    // Text explanation with board position
  | 'highlight'      // Highlight specific squares
  | 'practice'       // User makes a specific move
  | 'free-practice'  // User explores legal moves
  | 'challenge';     // Solve a puzzle

// A single step in a lesson
export interface LessonStep {
  id: string;
  type: LessonStepType;
  title: string;
  description: string;
  fen: string;  // Board position for this step
  highlightSquares?: Square[];  // Squares to highlight
  arrowFrom?: Square;  // Arrow start (for showing moves)
  arrowTo?: Square;    // Arrow end
  expectedMove?: { from: Square; to: Square; promotion?: PieceType };  // Expected move for practice/challenge
  acceptableMoves?: { from: Square; to: Square; promotion?: PieceType }[];  // Alternative acceptable moves
  hints?: string[];  // Progressive hints
  successMessage?: string;  // Message on correct move
  failureMessage?: string;  // Message on wrong move
  showLegalMoves?: boolean;  // Whether to show legal move indicators
  autoAdvance?: boolean;  // Auto-advance after showing (for instruction steps)
  autoAdvanceDelay?: number;  // Delay before auto-advance in ms
}

// A complete lesson
export interface Lesson {
  id: string;
  category: LessonCategory;
  title: string;
  description: string;
  difficulty: LessonDifficulty;
  estimatedTime: string;  // e.g., "5 min"
  icon: string;  // Emoji or icon identifier
  steps: LessonStep[];
  prerequisites?: string[];  // IDs of lessons that should be completed first
}

// Progress for a single lesson
export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  currentStepIndex: number;
  completedAt?: number;  // Timestamp
  attempts: number;
  hintsUsed: number;
}

// Overall lesson progress state
export interface LessonProgressState {
  lessons: Record<string, LessonProgress>;
  totalCompleted: number;
  lastPlayedLessonId?: string;
}

// Lesson display info for the hub
export interface LessonDisplayInfo {
  lesson: Lesson;
  progress: LessonProgress | null;
  isLocked: boolean;  // Based on prerequisites
}

// Category display info
export interface LessonCategoryInfo {
  id: LessonCategory;
  title: string;
  description: string;
  icon: string;
  color: string;
}

// Lesson categories metadata
export const LESSON_CATEGORIES: Record<LessonCategory, LessonCategoryInfo> = {
  'piece-movement': {
    id: 'piece-movement',
    title: 'Piece Movement',
    description: 'Learn how each chess piece moves',
    icon: '♞',
    color: 'text-blue-400',
  },
  'special-rules': {
    id: 'special-rules',
    title: 'Special Rules',
    description: 'Castling, en passant, and pawn promotion',
    icon: '♖',
    color: 'text-purple-400',
  },
  'check-checkmate': {
    id: 'check-checkmate',
    title: 'Check & Checkmate',
    description: 'Understanding check, checkmate, and stalemate',
    icon: '♔',
    color: 'text-red-400',
  },
  'basic-tactics': {
    id: 'basic-tactics',
    title: 'Basic Tactics',
    description: 'Forks, pins, and skewers',
    icon: '⚔',
    color: 'text-amber-400',
  },
};

// Default progress for a new lesson
export const DEFAULT_LESSON_PROGRESS: Omit<LessonProgress, 'lessonId'> = {
  completed: false,
  currentStepIndex: 0,
  attempts: 0,
  hintsUsed: 0,
};

// Local storage key for lesson progress
export const LESSON_PROGRESS_STORAGE_KEY = 'chess_lesson_progress';
