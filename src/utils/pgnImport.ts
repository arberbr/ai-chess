import { Chess } from 'chess.js';

/**
 * PGN (Portable Game Notation) Import Utility
 *
 * Parses PGN formatted strings and extracts game data including
 * headers, moves, and final position.
 */

// Security limits to prevent DoS attacks
const MAX_PGN_SIZE = 5 * 1024 * 1024; // 5MB max input size
const MAX_GAMES_PER_IMPORT = 100; // Max games to parse
const MAX_MOVES_PER_GAME = 500; // Max moves per game
const MAX_NESTING_DEPTH = 20; // Max parentheses nesting for variations

export interface PgnHeader {
  event?: string;
  site?: string;
  date?: string;
  round?: string;
  white?: string;
  black?: string;
  result?: string;
  opening?: string;
  eco?: string;
  timeControl?: string;
  termination?: string;
  [key: string]: string | undefined;
}

export interface ParsedPgnGame {
  headers: PgnHeader;
  moves: string[]; // SAN notation moves
  finalFen: string;
  result: string;
  isValid: boolean;
  error?: string;
}

export interface PgnParseResult {
  games: ParsedPgnGame[];
  totalGames: number;
  validGames: number;
  errors: string[];
}

// Parse a single header line
function parseHeaderLine(line: string): { key: string; value: string } | null {
  const match = line.match(/^\[(\w+)\s+"(.*)"\]$/);
  if (match) {
    return {
      key: match[1].toLowerCase(),
      value: match[2],
    };
  }
  return null;
}

// Clean move text by removing comments, variations, and annotations
function cleanMoveText(moveText: string): string {
  // Remove comments in braces { ... } - use safer approach than regex
  // to avoid ReDoS with malformed input
  let cleaned = '';
  let inBraces = false;
  for (let i = 0; i < moveText.length; i++) {
    const char = moveText[i];
    if (char === '{') {
      inBraces = true;
    } else if (char === '}') {
      inBraces = false;
    } else if (!inBraces) {
      cleaned += char;
    }
  }

  // Remove comments in parentheses (variations) ( ... )
  // Handle nested parentheses with depth limit
  let depth = 0;
  let result = '';
  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (char === '(') {
      depth++;
      // Security: limit nesting depth to prevent DoS
      if (depth > MAX_NESTING_DEPTH) {
        // Truncate at excessive nesting
        break;
      }
    } else if (char === ')') {
      depth = Math.max(0, depth - 1); // Prevent negative depth
    } else if (depth === 0) {
      result += char;
    }
  }
  cleaned = result;

  // Remove annotations like !, ?, !!, ??, !?, ?!
  cleaned = cleaned.replace(/[!?]+/g, '');

  // Remove NAG (Numeric Annotation Glyphs) like $1, $14
  cleaned = cleaned.replace(/\$\d+/g, '');

  // Remove extra whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  return cleaned;
}

// Extract individual moves from cleaned move text
function extractMoves(moveText: string): string[] {
  const moves: string[] = [];

  // Remove result at the end if present
  const withoutResult = moveText
    .replace(/\s*(1-0|0-1|1\/2-1\/2|\*)\s*$/, '')
    .trim();

  if (!withoutResult) return moves;

  // Split by move numbers and extract moves
  // Match patterns like "1. e4 e5 2. Nf3 Nc6" or "1.e4 e5 2.Nf3"
  const tokens = withoutResult.split(/\s+/);

  for (const token of tokens) {
    // Skip move numbers (e.g., "1.", "1...", "12.")
    if (/^\d+\.+$/.test(token)) continue;

    // Handle combined move number and move (e.g., "1.e4")
    const combined = token.match(/^\d+\.+(.+)$/);
    if (combined) {
      moves.push(combined[1]);
      continue;
    }

    // Skip ellipsis notation for black moves
    if (token === '...') continue;

    // Skip results
    if (['1-0', '0-1', '1/2-1/2', '*'].includes(token)) continue;

    // Valid move token
    if (token.length > 0) {
      moves.push(token);
    }
  }

  return moves;
}

// Parse a single PGN game
function parseSingleGame(pgnText: string): ParsedPgnGame {
  const lines = pgnText.split('\n');
  const headers: PgnHeader = {};
  let moveSection = '';

  // Parse headers and collect move text
  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      continue;
    }

    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      const header = parseHeaderLine(trimmed);
      if (header) {
        headers[header.key] = header.value;
      }
    } else {
      // Move text
      moveSection += ' ' + trimmed;
    }
  }

  // Clean and extract moves
  const cleanedMoveText = cleanMoveText(moveSection);
  const moves = extractMoves(cleanedMoveText);

  // Validate moves by replaying them
  const chess = new Chess();
  const validatedMoves: string[] = [];
  let error: string | undefined;
  let isValid = true;

  // Security: limit number of moves to prevent DoS
  const movesToProcess = Math.min(moves.length, MAX_MOVES_PER_GAME);
  if (moves.length > MAX_MOVES_PER_GAME) {
    error = `Game exceeds maximum move limit (${MAX_MOVES_PER_GAME})`;
  }

  for (let i = 0; i < movesToProcess; i++) {
    try {
      const result = chess.move(moves[i]);
      if (result) {
        validatedMoves.push(result.san);
      } else {
        error = `Invalid move at position ${i + 1}: ${moves[i]}`;
        isValid = false;
        break;
      }
    } catch (e) {
      error = `Invalid move at position ${i + 1}: ${moves[i]}`;
      isValid = false;
      break;
    }
  }

  // Determine result
  let result = headers.result || '*';
  if (!['1-0', '0-1', '1/2-1/2', '*'].includes(result)) {
    result = '*';
  }

  return {
    headers,
    moves: validatedMoves,
    finalFen: chess.fen(),
    result,
    isValid,
    error,
  };
}

// Split PGN text into individual games
function splitIntoGames(pgnText: string): string[] {
  const games: string[] = [];
  let currentGame = '';
  let hasContent = false;

  const lines = pgnText.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();

    // New game starts with a header after content
    if (trimmed.startsWith('[Event') && hasContent) {
      if (currentGame.trim()) {
        games.push(currentGame.trim());
      }
      currentGame = line + '\n';
      hasContent = true;
    } else {
      currentGame += line + '\n';
      if (trimmed.length > 0) {
        hasContent = true;
      }
    }
  }

  // Add last game
  if (currentGame.trim()) {
    games.push(currentGame.trim());
  }

  return games;
}

/**
 * Parse PGN text containing one or more games
 */
export function parsePgn(pgnText: string): PgnParseResult {
  // Security: Check input size to prevent DoS
  if (pgnText.length > MAX_PGN_SIZE) {
    return {
      games: [],
      totalGames: 0,
      validGames: 0,
      errors: [`PGN text exceeds maximum size limit (${MAX_PGN_SIZE / 1024 / 1024}MB)`],
    };
  }

  const trimmed = pgnText.trim();

  if (!trimmed) {
    return {
      games: [],
      totalGames: 0,
      validGames: 0,
      errors: ['Empty PGN text'],
    };
  }

  const gameTexts = splitIntoGames(trimmed);
  const games: ParsedPgnGame[] = [];
  const errors: string[] = [];

  // Security: Limit number of games to parse
  const gamesToProcess = Math.min(gameTexts.length, MAX_GAMES_PER_IMPORT);
  if (gameTexts.length > MAX_GAMES_PER_IMPORT) {
    errors.push(`PGN contains ${gameTexts.length} games, only processing first ${MAX_GAMES_PER_IMPORT}`);
  }

  for (let i = 0; i < gamesToProcess; i++) {
    const parsed = parseSingleGame(gameTexts[i]);
    games.push(parsed);

    if (!parsed.isValid && parsed.error) {
      errors.push(`Game ${i + 1}: ${parsed.error}`);
    }
  }

  return {
    games,
    totalGames: games.length,
    validGames: games.filter(g => g.isValid).length,
    errors,
  };
}

/**
 * Quick validation of PGN text
 */
export function validatePgn(pgnText: string): {
  isValid: boolean;
  gameCount: number;
  error?: string;
} {
  const result = parsePgn(pgnText);

  if (result.totalGames === 0) {
    return {
      isValid: false,
      gameCount: 0,
      error: 'No valid games found in PGN',
    };
  }

  if (result.validGames === 0) {
    return {
      isValid: false,
      gameCount: result.totalGames,
      error: result.errors[0] || 'All games have invalid moves',
    };
  }

  return {
    isValid: true,
    gameCount: result.validGames,
    error: result.errors.length > 0 ? `${result.errors.length} game(s) have errors` : undefined,
  };
}

/**
 * Get a readable summary of a parsed game
 */
export function getGameSummary(game: ParsedPgnGame): string {
  const white = game.headers.white || 'Unknown';
  const black = game.headers.black || 'Unknown';
  const result = game.result;
  const moveCount = Math.ceil(game.moves.length / 2);
  const opening = game.headers.opening || game.headers.eco || '';

  let summary = `${white} vs ${black}`;
  if (result !== '*') {
    summary += ` (${result})`;
  }
  summary += ` - ${moveCount} moves`;
  if (opening) {
    summary += ` - ${opening}`;
  }

  return summary;
}
