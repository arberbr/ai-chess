import { Chess, Move as ChessMove } from 'chess.js';
import { Piece, PieceType, Square, GameState, DrawReason, DrawClaimable, IllegalMoveInfo, ILLEGAL_MOVE_MESSAGES } from '../types/chess';

// Unicode chess pieces
export const PIECE_SYMBOLS: Record<string, string> = {
  wk: '\u2654', // White King
  wq: '\u2655', // White Queen
  wr: '\u2656', // White Rook
  wb: '\u2657', // White Bishop
  wn: '\u2658', // White Knight
  wp: '\u2659', // White Pawn
  bk: '\u265A', // Black King
  bq: '\u265B', // Black Queen
  br: '\u265C', // Black Rook
  bb: '\u265D', // Black Bishop
  bn: '\u265E', // Black Knight
  bp: '\u265F', // Black Pawn
};

export function getPieceSymbol(piece: Piece | null): string {
  if (!piece) return '';
  return PIECE_SYMBOLS[`${piece.color}${piece.type}`] || '';
}

export function createChessInstance(fen?: string): Chess {
  return fen ? new Chess(fen) : new Chess();
}

/**
 * Get the position key from a FEN string for repetition tracking.
 * This includes: piece placement, active color, castling rights, and en passant.
 * It excludes halfmove clock and fullmove number as they don't affect position repetition.
 */
export function getPositionKey(fen: string): string {
  // FEN format: position activeColor castling enPassant halfmove fullmove
  const parts = fen.split(' ');
  // Return position + activeColor + castling + enPassant
  return parts.slice(0, 4).join(' ');
}

/**
 * Count how many times the current position has occurred.
 * Used for threefold repetition detection.
 */
export function countPositionRepetitions(positionHistory: string[], currentPosition: string): number {
  return positionHistory.filter(pos => pos === currentPosition).length;
}

/**
 * Get the halfmove clock from a FEN string.
 * The halfmove clock is the number of half-moves since the last pawn move or capture.
 * When this reaches 100 (50 full moves), a player can claim a draw.
 */
export function getHalfmoveClock(fen: string): number {
  const parts = fen.split(' ');
  return parseInt(parts[4], 10) || 0;
}

/**
 * Determine the draw reason based on the chess.js state.
 */
export function getDrawReason(chess: Chess): DrawReason | undefined {
  if (!chess.isDraw()) return undefined;

  if (chess.isStalemate()) return 'stalemate';
  if (chess.isInsufficientMaterial()) return 'insufficient_material';
  if (chess.isThreefoldRepetition()) return 'threefold_repetition';
  // chess.js uses isDraw() which includes 50-move rule when halfmove clock >= 100
  const halfmove = getHalfmoveClock(chess.fen());
  if (halfmove >= 100) return 'fifty_move_rule';

  return 'unknown';
}

/**
 * Check if a draw can be claimed (threefold repetition or fifty-move rule).
 * Returns information about claimable draw conditions.
 */
export function getDrawClaimable(chess: Chess, positionHistory: string[]): DrawClaimable {
  const currentPosition = getPositionKey(chess.fen());
  const repetitionCount = countPositionRepetitions(positionHistory, currentPosition);
  const halfmoveClock = getHalfmoveClock(chess.fen());

  return {
    canClaimThreefold: repetitionCount >= 3,
    canClaimFiftyMove: halfmoveClock >= 100,
    repetitionCount,
    halfmoveClock,
  };
}

export function getGameState(chess: Chess, positionHistory: string[] = []): GameState {
  const drawClaimable = getDrawClaimable(chess, positionHistory);
  const drawReason = getDrawReason(chess);

  return {
    fen: chess.fen(),
    isGameOver: chess.isGameOver(),
    isCheck: chess.isCheck(),
    isCheckmate: chess.isCheckmate(),
    isDraw: chess.isDraw(),
    drawReason,
    drawClaimable,
    turn: chess.turn(),
    moveHistory: chess.history(),
  };
}

export function getLegalMoves(chess: Chess): string[] {
  return chess.moves({ verbose: true }).map((move: ChessMove) => {
    let uci = move.from + move.to;
    if (move.promotion) {
      uci += move.promotion;
    }
    return uci;
  });
}

export function getLegalMovesForSquare(chess: Chess, square: Square): Square[] {
  const moves = chess.moves({ square, verbose: true });
  return moves.map((move: ChessMove) => move.to as Square);
}

export function makeMove(chess: Chess, from: Square, to: Square, promotion?: PieceType): boolean {
  try {
    const move = chess.move({ from, to, promotion });
    return move !== null;
  } catch {
    return false;
  }
}

export function makeMoveUCI(chess: Chess, uci: string): boolean {
  try {
    const from = uci.slice(0, 2) as Square;
    const to = uci.slice(2, 4) as Square;
    const promotion = uci.length > 4 ? uci[4] as PieceType : undefined;
    const move = chess.move({ from, to, promotion });
    return move !== null;
  } catch {
    return false;
  }
}

export function getPieceAt(chess: Chess, square: Square): Piece | null {
  return chess.get(square) || null;
}

export function isPromotion(chess: Chess, from: Square, to: Square): boolean {
  const piece = chess.get(from);
  if (!piece || piece.type !== 'p') return false;

  const toRank = to[1];
  if (piece.color === 'w' && toRank === '8') return true;
  if (piece.color === 'b' && toRank === '1') return true;

  return false;
}

export function getSquareColor(file: number, rank: number): 'light' | 'dark' {
  return (file + rank) % 2 === 0 ? 'dark' : 'light';
}

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

/**
 * Determine why a move is illegal and provide a helpful message for beginners.
 * This analyzes the chess position to give specific feedback about why a move failed.
 */
export function getIllegalMoveReason(
  chess: Chess,
  from: Square,
  to: Square,
  currentTurn: 'w' | 'b'
): IllegalMoveInfo {
  const piece = chess.get(from);
  const targetPiece = chess.get(to);

  // No piece at source
  if (!piece) {
    return {
      reason: 'no_piece',
      message: ILLEGAL_MOVE_MESSAGES.no_piece,
      from,
      to,
    };
  }

  // Wrong color piece (not your turn)
  if (piece.color !== currentTurn) {
    return {
      reason: 'wrong_turn',
      message: ILLEGAL_MOVE_MESSAGES.wrong_turn,
      from,
      to,
    };
  }

  // Trying to capture own piece
  if (targetPiece && targetPiece.color === piece.color) {
    return {
      reason: 'same_color_target',
      message: ILLEGAL_MOVE_MESSAGES.same_color_target,
      from,
      to,
    };
  }

  // Check if the king is currently in check
  const isInCheck = chess.isCheck();

  // Try to make the move to see what happens
  try {
    const testChess = new Chess(chess.fen());
    const moveResult = testChess.move({ from, to, promotion: 'q' });

    if (moveResult === null) {
      // Move failed - determine why

      // Check if this would be a castling attempt
      if (piece.type === 'k') {
        const fileDiff = Math.abs(from.charCodeAt(0) - to.charCodeAt(0));
        if (fileDiff === 2) {
          // This was a castling attempt that failed
          return {
            reason: 'invalid_castle',
            message: getCastlingFailureMessage(chess, from, to),
            from,
            to,
          };
        }
      }

      // If we're in check, we need to address it
      if (isInCheck) {
        return {
          reason: 'king_in_check',
          message: ILLEGAL_MOVE_MESSAGES.king_in_check,
          from,
          to,
        };
      }

      // Check if this move would expose the king to check
      // We need to test this differently since the move failed
      if (wouldExposeKing(chess, from, to)) {
        return {
          reason: 'would_expose_king',
          message: ILLEGAL_MOVE_MESSAGES.would_expose_king,
          from,
          to,
        };
      }

      // Check if the path is blocked (for sliding pieces)
      if (['b', 'r', 'q'].includes(piece.type)) {
        if (isPathBlocked(chess, from, to)) {
          return {
            reason: 'blocked_path',
            message: ILLEGAL_MOVE_MESSAGES.blocked_path,
            from,
            to,
          };
        }
      }

      // Generic invalid piece movement
      return {
        reason: 'invalid_piece_move',
        message: getPieceSpecificMessage(piece.type, from, to),
        from,
        to,
      };
    }
  } catch {
    // Move threw an exception - generic failure
  }

  // Fallback to unknown
  return {
    reason: 'unknown',
    message: ILLEGAL_MOVE_MESSAGES.unknown,
    from,
    to,
  };
}

/**
 * Check if moving a piece would expose the king to check (pin situation)
 */
function wouldExposeKing(chess: Chess, from: Square, to: Square): boolean {
  const piece = chess.get(from);
  if (!piece) return false;

  // Create a test position where we remove the piece and see if king is attacked
  const testChess = new Chess(chess.fen());

  // Temporarily remove the piece
  testChess.remove(from);

  // Place it at destination (if not capturing, simulate the move)
  const targetPiece = testChess.get(to);
  if (!targetPiece || targetPiece.color !== piece.color) {
    testChess.put(piece, to);
  }

  // Check if king is now in check from opponent's perspective
  // Switch turns to check if the opponent can attack our king
  const fen = testChess.fen();
  const parts = fen.split(' ');
  parts[1] = piece.color === 'w' ? 'b' : 'w'; // Switch turn

  try {
    const checkTestChess = new Chess(parts.join(' '));
    // If the opponent can now capture our king, we were pinned
    const kingSquare = findKingSquare(testChess, piece.color);
    if (kingSquare) {
      const opponentMoves = checkTestChess.moves({ verbose: true });
      return opponentMoves.some(m => m.to === kingSquare);
    }
  } catch {
    // Invalid position, can't determine
  }

  return false;
}

/**
 * Find the square where the king of given color is located
 */
function findKingSquare(chess: Chess, color: 'w' | 'b'): Square | null {
  const board = chess.board();
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece && piece.type === 'k' && piece.color === color) {
        return `${FILES[file]}${8 - rank}` as Square;
      }
    }
  }
  return null;
}

/**
 * Check if the path between two squares is blocked (for bishops, rooks, queens)
 */
function isPathBlocked(chess: Chess, from: Square, to: Square): boolean {
  const fromFile = FILES.indexOf(from[0]);
  const fromRank = parseInt(from[1]);
  const toFile = FILES.indexOf(to[0]);
  const toRank = parseInt(to[1]);

  const fileDir = Math.sign(toFile - fromFile);
  const rankDir = Math.sign(toRank - fromRank);

  let currentFile = fromFile + fileDir;
  let currentRank = fromRank + rankDir;

  while (currentFile !== toFile || currentRank !== toRank) {
    const square = `${FILES[currentFile]}${currentRank}` as Square;
    if (chess.get(square)) {
      return true;
    }
    currentFile += fileDir;
    currentRank += rankDir;
  }

  return false;
}

/**
 * Get a piece-specific message explaining why the move is invalid
 */
function getPieceSpecificMessage(pieceType: PieceType, from: Square, to: Square): string {
  const pieceNames: Record<PieceType, string> = {
    p: 'Pawn',
    n: 'Knight',
    b: 'Bishop',
    r: 'Rook',
    q: 'Queen',
    k: 'King',
  };

  const pieceName = pieceNames[pieceType];

  switch (pieceType) {
    case 'p': {
      const fromFile = from[0];
      const toFile = to[0];
      if (fromFile !== toFile) {
        return `Pawns can only capture diagonally, and there's no piece to capture on ${to}`;
      }
      return `Pawns can only move forward one square (or two from the starting position)`;
    }
    case 'n':
      return `Knights move in an L-shape: two squares in one direction, then one square perpendicular`;
    case 'b':
      return `Bishops can only move diagonally`;
    case 'r':
      return `Rooks can only move horizontally or vertically`;
    case 'q':
      return `Queens can move horizontally, vertically, or diagonally`;
    case 'k':
      return `Kings can only move one square in any direction`;
    default:
      return `${pieceName} cannot move to ${to}`;
  }
}

/**
 * Get a specific message for why castling failed
 */
function getCastlingFailureMessage(chess: Chess, from: Square, to: Square): string {
  const isKingside = to[0] > from[0];
  const side = isKingside ? 'kingside' : 'queenside';

  // Check various castling conditions
  if (chess.isCheck()) {
    return `Cannot castle while in check`;
  }

  // Check if king or rook has moved
  const piece = chess.get(from);
  if (!piece) return ILLEGAL_MOVE_MESSAGES.invalid_castle;

  const rookFile = isKingside ? 'h' : 'a';
  const rookSquare = `${rookFile}${from[1]}` as Square;
  const rook = chess.get(rookSquare);

  if (!rook) {
    return `Cannot castle ${side}: the rook is not in position`;
  }

  // Check if squares between king and rook are clear
  const startFile = isKingside ? 'f' : 'b';
  const endFile = isKingside ? 'g' : 'd';

  for (let f = FILES.indexOf(startFile); f <= FILES.indexOf(endFile); f++) {
    const square = `${FILES[f]}${from[1]}` as Square;
    if (chess.get(square)) {
      return `Cannot castle ${side}: pieces are blocking the path`;
    }
  }

  // If path is clear but castling still failed, king would pass through check
  return `Cannot castle ${side}: the king would pass through check`;
}
