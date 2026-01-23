// Achievement system types

// Achievement categories
export type AchievementCategory =
  | 'victory'       // Winning achievements
  | 'games'         // Games played milestones
  | 'skill'         // Skill-based achievements (accuracy, etc.)
  | 'challenge'     // Challenge achievements (beat expert, etc.)
  | 'streak'        // Streak achievements
  | 'special';      // Special achievements

// Achievement tiers
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';

// Unlock condition types
export type UnlockConditionType =
  | 'first_checkmate'           // Win by checkmate for the first time
  | 'checkmate_count'           // Win by checkmate N times
  | 'games_played'              // Play N games
  | 'wins_count'                // Win N games
  | 'win_streak'                // Achieve N win streak
  | 'beat_difficulty'           // Beat a specific difficulty level
  | 'beat_stockfish_level'      // Beat a specific Stockfish level
  | 'perfect_game'              // Win without losing any pieces (or other criteria)
  | 'quick_win'                 // Win in N moves or less
  | 'comeback_win'              // Win after being down material
  | 'puzzle_streak'             // Solve N puzzles in a row
  | 'puzzles_solved'            // Solve N puzzles total
  | 'lessons_completed'         // Complete N lessons
  | 'play_all_colors'           // Win as both white and black
  | 'opening_variety'           // Use N different openings
  | 'endgame_win';              // Win an endgame position

// Unlock condition interface
export interface UnlockCondition {
  type: UnlockConditionType;
  value?: number;               // Required value (e.g., 100 for 100 games)
  difficulty?: string;          // For difficulty-specific achievements
  stockfishLevel?: string;      // For Stockfish-specific achievements
}

// Achievement definition
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;                 // Emoji or icon identifier
  category: AchievementCategory;
  tier: AchievementTier;
  condition: UnlockCondition;
  points: number;               // Points awarded for unlocking
  hidden?: boolean;             // Hidden achievements (revealed when unlocked)
}

// User's progress on a specific achievement
export interface AchievementProgress {
  achievementId: string;
  currentValue: number;         // Current progress (e.g., 45/100 games)
  targetValue: number;          // Target value for completion
  unlockedAt?: number;          // Timestamp when unlocked (undefined = locked)
  isNew?: boolean;              // Flag for newly unlocked (for notification)
}

// Achievement state stored in localStorage
export interface AchievementState {
  achievements: Record<string, AchievementProgress>;
  totalPoints: number;
  lastChecked: number;          // Last time achievements were checked
  recentlyUnlocked: string[];   // IDs of recently unlocked achievements (for notifications)
}

// Achievement unlock event (for notifications)
export interface AchievementUnlock {
  achievement: Achievement;
  progress: AchievementProgress;
  timestamp: number;
}

// Display info for categories
export interface AchievementCategoryInfo {
  id: AchievementCategory;
  title: string;
  description: string;
  icon: string;
  color: string;
}

// Category metadata
export const ACHIEVEMENT_CATEGORIES: Record<AchievementCategory, AchievementCategoryInfo> = {
  victory: {
    id: 'victory',
    title: 'Victory',
    description: 'Achievements for winning games',
    icon: '🏆',
    color: 'text-yellow-400',
  },
  games: {
    id: 'games',
    title: 'Games Played',
    description: 'Milestones for number of games played',
    icon: '♟️',
    color: 'text-blue-400',
  },
  skill: {
    id: 'skill',
    title: 'Skill',
    description: 'Achievements for demonstrating skill',
    icon: '⭐',
    color: 'text-purple-400',
  },
  challenge: {
    id: 'challenge',
    title: 'Challenge',
    description: 'Achievements for beating tough opponents',
    icon: '🎯',
    color: 'text-red-400',
  },
  streak: {
    id: 'streak',
    title: 'Streaks',
    description: 'Achievements for consecutive wins',
    icon: '🔥',
    color: 'text-orange-400',
  },
  special: {
    id: 'special',
    title: 'Special',
    description: 'Unique and rare achievements',
    icon: '💎',
    color: 'text-cyan-400',
  },
};

// Tier display info
export interface AchievementTierInfo {
  id: AchievementTier;
  title: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const ACHIEVEMENT_TIERS: Record<AchievementTier, AchievementTierInfo> = {
  bronze: {
    id: 'bronze',
    title: 'Bronze',
    color: 'text-amber-600',
    bgColor: 'bg-amber-600/20',
    borderColor: 'border-amber-600/50',
  },
  silver: {
    id: 'silver',
    title: 'Silver',
    color: 'text-gray-300',
    bgColor: 'bg-gray-300/20',
    borderColor: 'border-gray-300/50',
  },
  gold: {
    id: 'gold',
    title: 'Gold',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/20',
    borderColor: 'border-yellow-400/50',
  },
  platinum: {
    id: 'platinum',
    title: 'Platinum',
    color: 'text-cyan-300',
    bgColor: 'bg-cyan-300/20',
    borderColor: 'border-cyan-300/50',
  },
};

// Default achievement state
export const DEFAULT_ACHIEVEMENT_STATE: AchievementState = {
  achievements: {},
  totalPoints: 0,
  lastChecked: 0,
  recentlyUnlocked: [],
};

// Local storage key
export const ACHIEVEMENT_STORAGE_KEY = 'ai_chess_achievements';
