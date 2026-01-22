import { useState, useCallback, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { getStockfishEngine, StockfishEvaluation } from '../utils/stockfish';

// Piece values for material calculation (in centipawns)
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

// Positional bonus for piece activity (center control, development)
const CENTER_SQUARES = ['d4', 'd5', 'e4', 'e5'];
const EXTENDED_CENTER = ['c3', 'c4', 'c5', 'c6', 'd3', 'd6', 'e3', 'e6', 'f3', 'f4', 'f5', 'f6'];

export interface PositionMetrics {
  material: number; // Material difference in centipawns (positive = white advantage)
  activity: number; // Piece activity score (mobility + center control)
  kingSafety: number; // King safety score
  total: number; // Combined evaluation
}

export interface UsePositionEvaluationOptions {
  enabled?: boolean;
  useStockfish?: boolean; // Whether to use Stockfish for deeper analysis
  stockfishDepth?: number;
}

export interface UsePositionEvaluationReturn {
  metrics: PositionMetrics | null;
  stockfishEval: StockfishEvaluation | null;
  isAnalyzing: boolean;
  analyze: (fen: string) => void;
}

// Calculate material balance from FEN
function calculateMaterial(chess: Chess): number {
  let whiteMaterial = 0;
  let blackMaterial = 0;

  const board = chess.board();
  for (const row of board) {
    for (const square of row) {
      if (square) {
        const value = PIECE_VALUES[square.type] || 0;
        if (square.color === 'w') {
          whiteMaterial += value;
        } else {
          blackMaterial += value;
        }
      }
    }
  }

  return whiteMaterial - blackMaterial;
}

// Calculate piece activity (mobility and center control)
function calculateActivity(chess: Chess): number {
  let whiteActivity = 0;
  let blackActivity = 0;

  const board = chess.board();
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['1', '2', '3', '4', '5', '6', '7', '8'];

  // Get mobility for each side by counting legal moves
  // We need to temporarily flip turns to count both sides' moves
  const currentFen = chess.fen();

  // Count current player's moves
  const currentMoves = chess.moves().length;
  const currentTurn = chess.turn();

  // Create a new chess instance with flipped turn to count opponent moves
  // We do this by modifying the FEN string
  const fenParts = currentFen.split(' ');
  fenParts[1] = currentTurn === 'w' ? 'b' : 'w';
  const flippedFen = fenParts.join(' ');

  let opponentMoves = 0;
  try {
    const tempChess = new Chess(flippedFen);
    opponentMoves = tempChess.moves().length;
  } catch {
    // If FEN is invalid for the other side (e.g., in check), use 0
    opponentMoves = 0;
  }

  if (currentTurn === 'w') {
    whiteActivity += currentMoves * 5; // 5 centipawns per legal move
    blackActivity += opponentMoves * 5;
  } else {
    blackActivity += currentMoves * 5;
    whiteActivity += opponentMoves * 5;
  }

  // Bonus for center control
  for (let rankIdx = 0; rankIdx < 8; rankIdx++) {
    for (let fileIdx = 0; fileIdx < 8; fileIdx++) {
      const piece = board[rankIdx][fileIdx];
      if (piece && piece.type !== 'k') {
        const square = `${files[fileIdx]}${ranks[7 - rankIdx]}`;

        let bonus = 0;
        if (CENTER_SQUARES.includes(square)) {
          bonus = 30; // Strong center bonus
        } else if (EXTENDED_CENTER.includes(square)) {
          bonus = 15; // Extended center bonus
        }

        if (piece.color === 'w') {
          whiteActivity += bonus;
        } else {
          blackActivity += bonus;
        }
      }
    }
  }

  // Penalty for undeveloped pieces (knights and bishops on starting squares)
  const whiteBackRank = board[7]; // Rank 1
  const blackBackRank = board[0]; // Rank 8

  // Check if minor pieces are still on their starting squares
  if (whiteBackRank[1]?.type === 'n') whiteActivity -= 20; // b1 knight
  if (whiteBackRank[6]?.type === 'n') whiteActivity -= 20; // g1 knight
  if (whiteBackRank[2]?.type === 'b') whiteActivity -= 20; // c1 bishop
  if (whiteBackRank[5]?.type === 'b') whiteActivity -= 20; // f1 bishop

  if (blackBackRank[1]?.type === 'n') blackActivity -= 20; // b8 knight
  if (blackBackRank[6]?.type === 'n') blackActivity -= 20; // g8 knight
  if (blackBackRank[2]?.type === 'b') blackActivity -= 20; // c8 bishop
  if (blackBackRank[5]?.type === 'b') blackActivity -= 20; // f8 bishop

  return whiteActivity - blackActivity;
}

// Calculate king safety
function calculateKingSafety(chess: Chess): number {
  let whiteKingSafety = 0;
  let blackKingSafety = 0;

  const board = chess.board();
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  // Find kings
  let whiteKingSquare: { rank: number; file: number } | null = null;
  let blackKingSquare: { rank: number; file: number } | null = null;

  for (let rankIdx = 0; rankIdx < 8; rankIdx++) {
    for (let fileIdx = 0; fileIdx < 8; fileIdx++) {
      const piece = board[rankIdx][fileIdx];
      if (piece?.type === 'k') {
        if (piece.color === 'w') {
          whiteKingSquare = { rank: rankIdx, file: fileIdx };
        } else {
          blackKingSquare = { rank: rankIdx, file: fileIdx };
        }
      }
    }
  }

  // Evaluate pawn shield for each king
  const evaluatePawnShield = (
    kingSquare: { rank: number; file: number },
    color: 'w' | 'b'
  ): number => {
    let safety = 0;
    const direction = color === 'w' ? -1 : 1; // Direction pawns should be in front of king
    const kingFile = kingSquare.file;
    const kingRank = kingSquare.rank;

    // Check pawns in front of king (3 files: king file and adjacent)
    for (let f = Math.max(0, kingFile - 1); f <= Math.min(7, kingFile + 1); f++) {
      const pawnRank = kingRank + direction;
      if (pawnRank >= 0 && pawnRank < 8) {
        const piece = board[pawnRank][f];
        if (piece?.type === 'p' && piece.color === color) {
          safety += 30; // Pawn shield bonus
        }
      }

      // Check for pawns two ranks ahead too
      const pawnRank2 = kingRank + direction * 2;
      if (pawnRank2 >= 0 && pawnRank2 < 8) {
        const piece = board[pawnRank2][f];
        if (piece?.type === 'p' && piece.color === color) {
          safety += 15; // Lesser bonus for pawns further away
        }
      }
    }

    // Bonus for castled king (king on g/c file with rook nearby)
    const kingFileChar = files[kingFile];
    if (color === 'w' && kingSquare.rank === 7) {
      if (kingFileChar === 'g' || kingFileChar === 'h') {
        safety += 50; // Kingside castled bonus
      } else if (kingFileChar === 'c' || kingFileChar === 'b') {
        safety += 50; // Queenside castled bonus
      }
    } else if (color === 'b' && kingSquare.rank === 0) {
      if (kingFileChar === 'g' || kingFileChar === 'h') {
        safety += 50;
      } else if (kingFileChar === 'c' || kingFileChar === 'b') {
        safety += 50;
      }
    }

    // Penalty for king in center (not castled)
    if (kingFileChar === 'd' || kingFileChar === 'e') {
      const expectedRank = color === 'w' ? 7 : 0;
      if (kingSquare.rank === expectedRank) {
        safety -= 40; // King hasn't moved but might be unsafe
      }
    }

    // Penalty if king is in check
    if (chess.isCheck()) {
      const currentTurn = chess.turn();
      if (currentTurn === color) {
        safety -= 100;
      }
    }

    return safety;
  };

  if (whiteKingSquare) {
    whiteKingSafety = evaluatePawnShield(whiteKingSquare, 'w');
  }
  if (blackKingSquare) {
    blackKingSafety = evaluatePawnShield(blackKingSquare, 'b');
  }

  return whiteKingSafety - blackKingSafety;
}

// Calculate all position metrics
function calculatePositionMetrics(fen: string): PositionMetrics {
  const chess = new Chess(fen);

  const material = calculateMaterial(chess);
  const activity = calculateActivity(chess);
  const kingSafety = calculateKingSafety(chess);

  // Weight the components
  const total = material + activity * 0.5 + kingSafety * 0.3;

  return {
    material,
    activity,
    kingSafety,
    total,
  };
}

export function usePositionEvaluation({
  enabled = true,
  useStockfish = false,
  stockfishDepth = 12,
}: UsePositionEvaluationOptions = {}): UsePositionEvaluationReturn {
  const [metrics, setMetrics] = useState<PositionMetrics | null>(null);
  const [stockfishEval, setStockfishEval] = useState<StockfishEvaluation | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const currentFenRef = useRef<string | null>(null);
  const analysisTimeoutRef = useRef<number | null>(null);

  const analyze = useCallback(
    (fen: string) => {
      if (!enabled) return;

      currentFenRef.current = fen;

      // Clear any pending analysis
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }

      // Debounce analysis
      analysisTimeoutRef.current = window.setTimeout(async () => {
        setIsAnalyzing(true);

        try {
          // Calculate heuristic metrics immediately
          const heuristicMetrics = calculatePositionMetrics(fen);

          // Only update if still analyzing the same position
          if (currentFenRef.current === fen) {
            if (useStockfish) {
              // Use Stockfish for more accurate evaluation
              const engine = getStockfishEngine();
              const evaluation = await engine.analyze(fen, { depth: stockfishDepth });

              if (currentFenRef.current === fen) {
                setStockfishEval(evaluation);
                // Override total with Stockfish score
                setMetrics({
                  ...heuristicMetrics,
                  total: evaluation.score,
                });
              }
            } else {
              setMetrics(heuristicMetrics);
              setStockfishEval(null);
            }
          }
        } catch (error) {
          console.error('Position evaluation error:', error);
        } finally {
          setIsAnalyzing(false);
        }
      }, 150); // 150ms debounce for responsive feel
    },
    [enabled, useStockfish, stockfishDepth]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }
    };
  }, []);

  return {
    metrics,
    stockfishEval,
    isAnalyzing,
    analyze,
  };
}

export default usePositionEvaluation;
