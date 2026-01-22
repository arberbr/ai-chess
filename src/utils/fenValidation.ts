import { Chess } from 'chess.js';

export interface FenValidationResult {
  isValid: boolean;
  error?: string;
  normalizedFen?: string;
}

/**
 * Validates a FEN string and returns detailed validation results.
 * Uses chess.js for validation but provides more user-friendly error messages.
 */
export function validateFen(fen: string): FenValidationResult {
  const trimmedFen = fen.trim();

  if (!trimmedFen) {
    return { isValid: false, error: 'FEN string is empty' };
  }

  const parts = trimmedFen.split(/\s+/);

  // FEN should have 6 parts
  if (parts.length < 6) {
    // Try to complete partial FEN with defaults
    const completedFen = completeFen(trimmedFen);
    return validateCompleteFen(completedFen);
  }

  return validateCompleteFen(trimmedFen);
}

/**
 * Attempts to complete a partial FEN string with default values.
 * Useful when users paste just the position part.
 */
function completeFen(partialFen: string): string {
  const parts = partialFen.split(/\s+/);

  // Default values for missing parts
  const defaults = ['w', 'KQkq', '-', '0', '1'];

  // Complete the FEN with defaults
  while (parts.length < 6) {
    parts.push(defaults[parts.length - 1]);
  }

  return parts.join(' ');
}

/**
 * Validates a complete FEN string (6 parts).
 */
function validateCompleteFen(fen: string): FenValidationResult {
  const parts = fen.split(/\s+/);

  // Validate piece placement
  const pieceError = validatePiecePlacement(parts[0]);
  if (pieceError) {
    return { isValid: false, error: pieceError };
  }

  // Validate active color
  if (parts[1] !== 'w' && parts[1] !== 'b') {
    return { isValid: false, error: 'Active color must be "w" (white) or "b" (black)' };
  }

  // Validate castling rights
  const castlingError = validateCastlingRights(parts[2]);
  if (castlingError) {
    return { isValid: false, error: castlingError };
  }

  // Validate en passant square
  const enPassantError = validateEnPassant(parts[3], parts[1] as 'w' | 'b');
  if (enPassantError) {
    return { isValid: false, error: enPassantError };
  }

  // Validate halfmove clock
  const halfmove = parseInt(parts[4], 10);
  if (isNaN(halfmove) || halfmove < 0) {
    return { isValid: false, error: 'Halfmove clock must be a non-negative integer' };
  }

  // Validate fullmove number
  const fullmove = parseInt(parts[5], 10);
  if (isNaN(fullmove) || fullmove < 1) {
    return { isValid: false, error: 'Fullmove number must be a positive integer' };
  }

  // Try to create a Chess instance to verify the position is legal
  try {
    const chess = new Chess(fen);
    return { isValid: true, normalizedFen: chess.fen() };
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Invalid FEN position';
    return { isValid: false, error: message };
  }
}

/**
 * Validates the piece placement part of a FEN string.
 */
function validatePiecePlacement(placement: string): string | null {
  const ranks = placement.split('/');

  if (ranks.length !== 8) {
    return `Position must have 8 ranks, found ${ranks.length}`;
  }

  let whiteKings = 0;
  let blackKings = 0;

  for (let i = 0; i < ranks.length; i++) {
    const rank = ranks[i];
    let squareCount = 0;

    for (const char of rank) {
      if (char >= '1' && char <= '8') {
        squareCount += parseInt(char, 10);
      } else if ('pnbrqkPNBRQK'.includes(char)) {
        squareCount += 1;
        if (char === 'K') whiteKings++;
        if (char === 'k') blackKings++;
      } else {
        return `Invalid character "${char}" in rank ${8 - i}`;
      }
    }

    if (squareCount !== 8) {
      return `Rank ${8 - i} has ${squareCount} squares instead of 8`;
    }
  }

  if (whiteKings !== 1) {
    return `Position must have exactly one white king, found ${whiteKings}`;
  }

  if (blackKings !== 1) {
    return `Position must have exactly one black king, found ${blackKings}`;
  }

  return null;
}

/**
 * Validates the castling rights part of a FEN string.
 */
function validateCastlingRights(castling: string): string | null {
  if (castling === '-') return null;

  const validChars = 'KQkq';
  const seen = new Set<string>();

  for (const char of castling) {
    if (!validChars.includes(char)) {
      return `Invalid castling character "${char}". Must be K, Q, k, q, or -`;
    }
    if (seen.has(char)) {
      return `Duplicate castling right "${char}"`;
    }
    seen.add(char);
  }

  return null;
}

/**
 * Validates the en passant square part of a FEN string.
 */
function validateEnPassant(enPassant: string, activeColor: 'w' | 'b'): string | null {
  if (enPassant === '-') return null;

  if (!/^[a-h][36]$/.test(enPassant)) {
    return 'En passant square must be a valid square (e.g., e3 or e6) or "-"';
  }

  // En passant square rank depends on whose turn it is
  const expectedRank = activeColor === 'w' ? '6' : '3';
  if (enPassant[1] !== expectedRank) {
    return `En passant square must be on rank ${expectedRank} when it's ${activeColor === 'w' ? 'white' : 'black'}'s turn`;
  }

  return null;
}

/**
 * Parses FEN string and returns information about the position.
 */
export function parseFenInfo(fen: string): {
  turn: 'w' | 'b';
  canCastleWhiteKingside: boolean;
  canCastleWhiteQueenside: boolean;
  canCastleBlackKingside: boolean;
  canCastleBlackQueenside: boolean;
  enPassant: string | null;
  halfmoveClock: number;
  fullmoveNumber: number;
  pieceCount: { white: number; black: number };
} | null {
  try {
    const chess = new Chess(fen);
    const parts = chess.fen().split(' ');
    const castling = parts[2];

    // Count pieces
    const board = chess.board();
    let whitePieces = 0;
    let blackPieces = 0;

    for (const row of board) {
      for (const square of row) {
        if (square) {
          if (square.color === 'w') whitePieces++;
          else blackPieces++;
        }
      }
    }

    return {
      turn: parts[1] as 'w' | 'b',
      canCastleWhiteKingside: castling.includes('K'),
      canCastleWhiteQueenside: castling.includes('Q'),
      canCastleBlackKingside: castling.includes('k'),
      canCastleBlackQueenside: castling.includes('q'),
      enPassant: parts[3] === '-' ? null : parts[3],
      halfmoveClock: parseInt(parts[4], 10),
      fullmoveNumber: parseInt(parts[5], 10),
      pieceCount: { white: whitePieces, black: blackPieces },
    };
  } catch {
    return null;
  }
}

/**
 * Gets the starting position FEN.
 */
export const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/**
 * Checks if a FEN represents the standard starting position.
 */
export function isStartingPosition(fen: string): boolean {
  try {
    const chess = new Chess(fen);
    const startingChess = new Chess();
    return chess.fen() === startingChess.fen();
  } catch {
    return false;
  }
}
