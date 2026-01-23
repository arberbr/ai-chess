export type PieceColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export type Square =
  | 'a1' | 'a2' | 'a3' | 'a4' | 'a5' | 'a6' | 'a7' | 'a8'
  | 'b1' | 'b2' | 'b3' | 'b4' | 'b5' | 'b6' | 'b7' | 'b8'
  | 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6' | 'c7' | 'c8'
  | 'd1' | 'd2' | 'd3' | 'd4' | 'd5' | 'd6' | 'd7' | 'd8'
  | 'e1' | 'e2' | 'e3' | 'e4' | 'e5' | 'e6' | 'e7' | 'e8'
  | 'f1' | 'f2' | 'f3' | 'f4' | 'f5' | 'f6' | 'f7' | 'f8'
  | 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6' | 'g7' | 'g8'
  | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'h7' | 'h8';

export type GameMode = 'human-vs-ai' | 'ai-vs-ai';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

// Stockfish difficulty levels (depth-based)
export type StockfishLevel = 'stockfish-beginner' | 'stockfish-intermediate' | 'stockfish-advanced' | 'stockfish-expert' | 'stockfish-maximum';

// AI engine type
export type AIEngineType = 'openrouter' | 'stockfish';

// AI personality modes - affect playing style beyond pure evaluation
export type PersonalityMode = 'balanced' | 'aggressive' | 'defensive' | 'positional' | 'tactical';

// Personality mode descriptions for UI
export interface PersonalityModeConfig {
  id: PersonalityMode;
  name: string;
  description: string;
  icon: string; // Emoji icon for visual identification
}

export const PERSONALITY_MODES: PersonalityModeConfig[] = [
  { id: 'balanced', name: 'Balanced', description: 'Well-rounded play adapting to the position', icon: '⚖️' },
  { id: 'aggressive', name: 'Aggressive', description: 'Favors attacking moves and piece activity', icon: '⚔️' },
  { id: 'defensive', name: 'Defensive', description: 'Prioritizes safety and solid positions', icon: '🛡️' },
  { id: 'positional', name: 'Positional', description: 'Focus on long-term advantages and pawn structure', icon: '♟️' },
  { id: 'tactical', name: 'Tactical', description: 'Seeks complications and tactical opportunities', icon: '💥' },
];

// Available AI models for selection
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description: string;
}

// List of available models for AI vs AI comparison
export const AVAILABLE_MODELS: AIModel[] = [
  { id: 'meta-llama/llama-3.2-3b-instruct:free', name: 'Llama 3.2 3B', provider: 'Meta', description: 'Fast, lightweight model' },
  { id: 'meta-llama/llama-3.1-8b-instruct:free', name: 'Llama 3.1 8B', provider: 'Meta', description: 'Balanced performance' },
  { id: 'google/gemini-2.0-flash-exp:free', name: 'Gemini 2.0 Flash', provider: 'Google', description: 'Strong tactical play' },
  { id: 'deepseek/deepseek-chat:free', name: 'DeepSeek Chat', provider: 'DeepSeek', description: 'Advanced reasoning' },
  { id: 'qwen/qwen-2.5-7b-instruct:free', name: 'Qwen 2.5 7B', provider: 'Alibaba', description: 'Multilingual strength' },
  { id: 'microsoft/phi-3-mini-128k-instruct:free', name: 'Phi-3 Mini', provider: 'Microsoft', description: 'Efficient reasoning' },
];

// Stockfish difficulty presets
export interface StockfishPreset {
  level: StockfishLevel;
  name: string;
  description: string;
  depth: number;
  elo?: number; // Approximate ELO rating
}

export const STOCKFISH_PRESETS: StockfishPreset[] = [
  { level: 'stockfish-beginner', name: 'Stockfish Beginner', description: 'Depth 1 (~800 ELO)', depth: 1, elo: 800 },
  { level: 'stockfish-intermediate', name: 'Stockfish Intermediate', description: 'Depth 5 (~1500 ELO)', depth: 5, elo: 1500 },
  { level: 'stockfish-advanced', name: 'Stockfish Advanced', description: 'Depth 10 (~2200 ELO)', depth: 10, elo: 2200 },
  { level: 'stockfish-expert', name: 'Stockfish Expert', description: 'Depth 15 (~2800 ELO)', depth: 15, elo: 2800 },
  { level: 'stockfish-maximum', name: 'Stockfish Maximum', description: 'Depth 20 (3000+ ELO)', depth: 20, elo: 3200 },
];

export interface GameSettings {
  mode: GameMode;
  whitePlayer: PlayerConfig;
  blackPlayer: PlayerConfig;
  timeControl: TimeControlSettings;
}

export interface PlayerConfig {
  type: 'human' | 'ai';
  difficulty?: DifficultyLevel;
  strengthLevel?: number; // Fine-grained strength slider (1-100)
  model?: string; // Model ID for AI players in AI vs AI mode
  modelName?: string; // Display name for the model
  engine?: AIEngineType; // Which AI engine to use
  stockfishLevel?: StockfishLevel; // Stockfish difficulty level
  personality?: PersonalityMode; // AI playing style personality
}

// Model statistics tracking
export interface ModelStats {
  modelId: string;
  modelName: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface GameRecord {
  id: string;
  timestamp: number;
  whiteModel: string;
  whiteModelName: string;
  blackModel: string;
  blackModelName: string;
  result: 'white' | 'black' | 'draw';
  moves: number;
}

export interface Move {
  from: Square;
  to: Square;
  promotion?: PieceType;
}

// Draw reasons for display purposes
export type DrawReason =
  | 'stalemate'
  | 'insufficient_material'
  | 'threefold_repetition'
  | 'fifty_move_rule'
  | 'agreement'
  | 'unknown';

// Draw claim status - when a draw condition is available but not yet claimed
export interface DrawClaimable {
  canClaimThreefold: boolean;
  canClaimFiftyMove: boolean;
  repetitionCount: number;
  halfmoveClock: number;
}

export interface GameState {
  fen: string;
  isGameOver: boolean;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  drawReason?: DrawReason;
  drawClaimable: DrawClaimable;
  turn: PieceColor;
  moveHistory: string[];
}

export interface AIResponse {
  move: string;
  thinking?: string;
}

// Stockfish evaluation for display
export interface StockfishEval {
  score: number; // Centipawns from white's perspective
  mate: number | null; // Moves to mate (null if not mate)
  bestMove: string; // UCI format
  depth: number; // Search depth
  pv: string[]; // Principal variation
}

export type AnimationSpeed = 'slow' | 'normal' | 'fast';

export interface AnimationSettings {
  enabled: boolean;
  speed: AnimationSpeed;
}

export interface AnimatingMove {
  from: Square;
  to: Square;
  piece: Piece;
}

// Animation duration in milliseconds for each speed
export const ANIMATION_DURATIONS: Record<AnimationSpeed, number> = {
  slow: 400,
  normal: 250,
  fast: 150,
};

// Hint system types
export interface HintMove {
  from: Square;
  to: Square;
}

export interface HintState {
  hintsUsed: number;
  maxHints: number;
  currentHint: HintMove | null;
  isRequestingHint: boolean;
}

// Default hint limit per game
export const DEFAULT_MAX_HINTS = 3;

// Time control types
export type TimeControlType = 'none' | 'blitz' | 'rapid' | 'classical';

export interface TimeControlPreset {
  type: TimeControlType;
  label: string;
  description: string;
  initialTimeMs: number; // Initial time in milliseconds
  incrementMs: number; // Increment per move in milliseconds
}

export const TIME_CONTROL_PRESETS: Record<TimeControlType, TimeControlPreset> = {
  none: {
    type: 'none',
    label: 'No Time Limit',
    description: 'Play without time pressure',
    initialTimeMs: 0,
    incrementMs: 0,
  },
  blitz: {
    type: 'blitz',
    label: 'Blitz',
    description: '5 min + 0 sec',
    initialTimeMs: 5 * 60 * 1000, // 5 minutes
    incrementMs: 0,
  },
  rapid: {
    type: 'rapid',
    label: 'Rapid',
    description: '10 min + 5 sec',
    initialTimeMs: 10 * 60 * 1000, // 10 minutes
    incrementMs: 5 * 1000, // 5 seconds
  },
  classical: {
    type: 'classical',
    label: 'Classical',
    description: '30 min + 10 sec',
    initialTimeMs: 30 * 60 * 1000, // 30 minutes
    incrementMs: 10 * 1000, // 10 seconds
  },
};

export interface TimeControlSettings {
  type: TimeControlType;
  initialTimeMs: number;
  incrementMs: number;
}

export interface ClockState {
  whiteTimeMs: number;
  blackTimeMs: number;
  activePlayer: PieceColor | null;
  isRunning: boolean;
}

// Low time warning threshold (30 seconds)
export const LOW_TIME_WARNING_MS = 30 * 1000;
// Critical time warning threshold (10 seconds)
export const CRITICAL_TIME_WARNING_MS = 10 * 1000;

// Sound effect types
export type SoundEffectType = 'move' | 'capture' | 'check' | 'checkmate' | 'illegal' | 'gameStart' | 'gameEnd' | 'draw';

export interface SoundSettings {
  enabled: boolean;
  volume: number; // 0-1 master volume
}

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  enabled: true,
  volume: 0.7,
};

// Illegal move reason types for feedback
export type IllegalMoveReason =
  | 'wrong_turn'           // Trying to move opponent's piece
  | 'invalid_piece_move'   // Piece can't move that way (e.g., bishop diagonally blocked)
  | 'blocked_path'         // Path is blocked by another piece
  | 'would_expose_king'    // Move would leave/put king in check
  | 'king_in_check'        // Must address check first
  | 'no_piece'             // No piece at source square
  | 'same_color_target'    // Can't capture own piece
  | 'invalid_castle'       // Castling not allowed
  | 'unknown';             // Generic fallback

export interface IllegalMoveInfo {
  reason: IllegalMoveReason;
  message: string;
  from: Square;
  to: Square;
}

// User-friendly messages for illegal move reasons
export const ILLEGAL_MOVE_MESSAGES: Record<IllegalMoveReason, string> = {
  wrong_turn: "It's not your turn to move",
  invalid_piece_move: "This piece can't move there",
  blocked_path: "The path is blocked by another piece",
  would_expose_king: "This move would leave your king in check",
  king_in_check: "Your king is in check! You must block or move the king",
  no_piece: "There's no piece to move",
  same_color_target: "You can't capture your own piece",
  invalid_castle: "Castling is not allowed in this position",
  unknown: "This move is not allowed",
};

// Board Theme Types
export type BoardThemeId = 'classic' | 'tournament' | 'ocean' | 'wood' | 'midnight' | 'coral';
export type PieceSetId = 'classical' | 'modern' | 'minimalist';

export interface BoardThemeColors {
  lightSquare: string;
  darkSquare: string;
  border: string;
  coordinates: string;
  coordinatesBg: string;
}

export interface BoardThemeHighlights {
  selected: string;
  selectedRing: string;
  legalMove: string;
  legalCapture: string;
  lastMove: string;
  hint: string;
  dragSource: string;
  dragTarget: string;
  hoverPreview: string;
  invalidMove: string;
}

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  description: string;
  colors: BoardThemeColors;
  highlights: BoardThemeHighlights;
}

export interface PieceSetConfig {
  id: PieceSetId;
  name: string;
  description: string;
  // For Unicode-based piece sets
  whiteColor: string;
  whiteShadow: string;
  blackColor: string;
  blackShadow: string;
  // Font styling
  fontWeight?: string;
  textStroke?: string;
}

// Board coordinate display options
export type CoordinateDisplay = 'outside' | 'inside' | 'hidden';

// Board annotation types for arrows and highlights
export type AnnotationColor = 'green' | 'red' | 'blue' | 'yellow';

export interface BoardArrow {
  from: Square;
  to: Square;
  color: AnnotationColor;
}

export interface BoardHighlight {
  square: Square;
  color: AnnotationColor;
}

export interface BoardAnnotations {
  arrows: BoardArrow[];
  highlights: BoardHighlight[];
}

export interface ThemeSettings {
  boardTheme: BoardThemeId;
  pieceSet: PieceSetId;
  coordinateDisplay: CoordinateDisplay;
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  boardTheme: 'classic',
  pieceSet: 'classical',
  coordinateDisplay: 'outside',
};

// Saved game types for game persistence
export interface SavedGame {
  id: string;
  name: string;
  timestamp: number;
  fen: string;
  moveHistory: string[];
  positionHistory: string[]; // For threefold repetition detection
  settings: GameSettings;
  clockState?: {
    whiteTimeMs: number;
    blackTimeMs: number;
  };
  status: 'in_progress' | 'completed';
  result?: string; // Game result if completed
  openingName?: string; // Name of the opening played
}

// Completed game types for game history
export interface CompletedGame {
  id: string;
  timestamp: number;
  fen: string; // Final position
  moveHistory: string[];
  settings: GameSettings;
  result: string; // e.g., "White wins by checkmate"
  resultType: 'checkmate' | 'resignation' | 'timeout' | 'draw' | 'unknown';
  winner: 'white' | 'black' | 'draw';
  openingName?: string;
  durationMs?: number; // Game duration in milliseconds
  moveCount: number;
}

// Filter options for game history
export interface GameHistoryFilter {
  opponentType?: 'human' | 'ai' | 'all';
  result?: 'win' | 'loss' | 'draw' | 'all';
  dateFrom?: number;
  dateTo?: number;
  opening?: string;
  searchQuery?: string;
}

// Spectator controls for AI vs AI games
export type SpectatorSpeed = 'slow' | 'normal' | 'fast';

export interface SpectatorState {
  isPaused: boolean;
  speed: SpectatorSpeed;
  isStepMode: boolean;
  pendingStep: boolean; // When in step mode, indicates a step has been requested
}

// Delay in milliseconds between AI moves for each speed
export const SPECTATOR_SPEED_DELAYS: Record<SpectatorSpeed, number> = {
  slow: 2000,
  normal: 1000,
  fast: 300,
};

export const SPECTATOR_SPEED_LABELS: Record<SpectatorSpeed, string> = {
  slow: '0.5x',
  normal: '1x',
  fast: '2x',
};
