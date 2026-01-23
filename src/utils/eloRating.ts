// ELO Rating System Utilities

export interface EloRating {
  rating: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  history: RatingHistoryEntry[];
}

export interface RatingHistoryEntry {
  timestamp: number;
  rating: number;
  change: number;
  opponentRating: number;
  result: 'win' | 'loss' | 'draw';
  gameId?: string;
}

// AI difficulty ELO ratings (approximate)
export const AI_RATINGS: Record<string, number> = {
  // OpenRouter models
  'beginner': 800,
  'intermediate': 1200,
  'advanced': 1600,
  'expert': 2000,
  // Stockfish levels
  'stockfish-beginner': 800,
  'stockfish-intermediate': 1500,
  'stockfish-advanced': 2200,
  'stockfish-expert': 2800,
  'stockfish-maximum': 3200,
};

// Default starting ELO
export const DEFAULT_ELO = 1200;

// K-factor determines how much a single game affects rating
// Higher for beginners, lower for established players
function getKFactor(gamesPlayed: number): number {
  if (gamesPlayed < 10) return 40;
  if (gamesPlayed < 30) return 32;
  return 24;
}

// Calculate expected score (probability of winning)
function expectedScore(playerRating: number, opponentRating: number): number {
  return 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
}

// Calculate new rating after a game
export function calculateNewRating(
  currentRating: number,
  opponentRating: number,
  result: 'win' | 'loss' | 'draw',
  gamesPlayed: number
): { newRating: number; change: number } {
  const expected = expectedScore(currentRating, opponentRating);
  const actual = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
  const K = getKFactor(gamesPlayed);

  const change = Math.round(K * (actual - expected));
  const newRating = Math.max(100, currentRating + change); // Minimum rating of 100

  return { newRating, change };
}

// Get AI rating based on difficulty and engine type
export function getAIRating(difficulty: string, engine?: string): number {
  if (engine === 'stockfish') {
    return AI_RATINGS[difficulty] || 1500;
  }
  return AI_RATINGS[difficulty] || 1200;
}

// Get rating category name
export function getRatingCategory(rating: number): string {
  if (rating < 800) return 'Beginner';
  if (rating < 1000) return 'Novice';
  if (rating < 1200) return 'Intermediate';
  if (rating < 1400) return 'Club Player';
  if (rating < 1600) return 'Advanced';
  if (rating < 1800) return 'Expert';
  if (rating < 2000) return 'Master';
  if (rating < 2200) return 'National Master';
  if (rating < 2400) return 'International Master';
  return 'Grandmaster';
}

// Get percentile rank based on rating
// Based on approximate chess.com rating distribution
export function getPercentile(rating: number): number {
  if (rating < 400) return 1;
  if (rating < 600) return 5;
  if (rating < 800) return 15;
  if (rating < 1000) return 30;
  if (rating < 1200) return 50;
  if (rating < 1400) return 70;
  if (rating < 1600) return 85;
  if (rating < 1800) return 93;
  if (rating < 2000) return 97;
  if (rating < 2200) return 99;
  return 99.5;
}

// Storage key
const ELO_STORAGE_KEY = 'chess_elo_rating';

// Load ELO rating from localStorage
export function loadEloRating(): EloRating {
  try {
    const stored = localStorage.getItem(ELO_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        rating: parsed.rating ?? DEFAULT_ELO,
        gamesPlayed: parsed.gamesPlayed ?? 0,
        wins: parsed.wins ?? 0,
        losses: parsed.losses ?? 0,
        draws: parsed.draws ?? 0,
        history: parsed.history ?? [],
      };
    }
  } catch {
    // Corrupted data, return default
  }
  return {
    rating: DEFAULT_ELO,
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    history: [],
  };
}

// Save ELO rating to localStorage
export function saveEloRating(rating: EloRating): void {
  try {
    // Keep only last 100 history entries to save space
    const trimmedHistory = rating.history.slice(-100);
    localStorage.setItem(
      ELO_STORAGE_KEY,
      JSON.stringify({ ...rating, history: trimmedHistory })
    );
  } catch {
    // Storage might be full
  }
}

// Update ELO rating after a game
export function updateEloRating(
  result: 'win' | 'loss' | 'draw',
  opponentDifficulty: string,
  opponentEngine?: string,
  gameId?: string
): EloRating {
  const current = loadEloRating();
  const opponentRating = getAIRating(opponentDifficulty, opponentEngine);

  const { newRating, change } = calculateNewRating(
    current.rating,
    opponentRating,
    result,
    current.gamesPlayed
  );

  const updated: EloRating = {
    rating: newRating,
    gamesPlayed: current.gamesPlayed + 1,
    wins: current.wins + (result === 'win' ? 1 : 0),
    losses: current.losses + (result === 'loss' ? 1 : 0),
    draws: current.draws + (result === 'draw' ? 1 : 0),
    history: [
      ...current.history,
      {
        timestamp: Date.now(),
        rating: newRating,
        change,
        opponentRating,
        result,
        gameId,
      },
    ],
  };

  saveEloRating(updated);
  return updated;
}

// Reset ELO rating to default
export function resetEloRating(): EloRating {
  const defaultRating: EloRating = {
    rating: DEFAULT_ELO,
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    history: [],
  };
  saveEloRating(defaultRating);
  return defaultRating;
}
