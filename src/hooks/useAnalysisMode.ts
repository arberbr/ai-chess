import { useState, useCallback, useMemo } from 'react';
import { Chess } from 'chess.js';
import { Square } from '../types/chess';

interface AnalysisState {
  currentMoveIndex: number;  // -1 means initial position (before any moves)
  moves: string[];           // Original move history
  variationMoves: string[];  // Alternative moves made during analysis
  isInVariation: boolean;    // Whether we've deviated from the main line
  variationStartIndex: number; // Move index where variation started
}

interface UseAnalysisModeOptions {
  moveHistory: string[];
  initialFen?: string;
}

interface UseAnalysisModeReturn {
  // Chess instance for current analysis position
  analysisChess: Chess;
  // Current move index (-1 for initial position)
  currentMoveIndex: number;
  // Total number of moves
  totalMoves: number;
  // Navigation functions
  goToStart: () => void;
  goToEnd: () => void;
  goToPreviousMove: () => void;
  goToNextMove: () => void;
  goToMove: (moveIndex: number) => void;
  // Variation exploration
  isInVariation: boolean;
  makeVariationMove: (from: Square, to: Square) => boolean;
  exitVariation: () => void;
  // Last move highlight
  lastMoveHighlight: { from: Square; to: Square } | null;
  // Legal moves for current position
  legalMoves: Square[];
  selectedSquare: Square | null;
  selectSquare: (square: Square) => void;
}

export function useAnalysisMode({
  moveHistory,
  initialFen,
}: UseAnalysisModeOptions): UseAnalysisModeReturn {
  // Analysis state
  const [state, setState] = useState<AnalysisState>(() => ({
    currentMoveIndex: moveHistory.length - 1,
    moves: moveHistory,
    variationMoves: [],
    isInVariation: false,
    variationStartIndex: -1,
  }));

  // Selection state for variation exploration
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Square[]>([]);

  // Create chess instance for the current analysis position
  const analysisChess = useMemo(() => {
    const chess = new Chess(initialFen);

    // Replay moves up to current index
    const movesToApply = state.isInVariation
      ? [...state.moves.slice(0, state.variationStartIndex + 1), ...state.variationMoves]
      : state.moves.slice(0, state.currentMoveIndex + 1);

    for (const move of movesToApply) {
      try {
        chess.move(move);
      } catch {
        console.error('Invalid move in analysis:', move);
        break;
      }
    }

    return chess;
  }, [state.currentMoveIndex, state.moves, state.variationMoves, state.isInVariation, state.variationStartIndex, initialFen]);

  // Calculate last move highlight
  const lastMoveHighlight = useMemo(() => {
    const history = analysisChess.history({ verbose: true });
    if (history.length === 0) return null;

    const lastMove = history[history.length - 1];
    return { from: lastMove.from as Square, to: lastMove.to as Square };
  }, [analysisChess]);

  // Navigation functions
  const goToStart = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentMoveIndex: -1,
      isInVariation: false,
      variationMoves: [],
      variationStartIndex: -1,
    }));
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const goToEnd = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentMoveIndex: prev.moves.length - 1,
      isInVariation: false,
      variationMoves: [],
      variationStartIndex: -1,
    }));
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const goToPreviousMove = useCallback(() => {
    setState(prev => {
      if (prev.isInVariation) {
        if (prev.variationMoves.length > 0) {
          // Remove last variation move
          return {
            ...prev,
            variationMoves: prev.variationMoves.slice(0, -1),
            isInVariation: prev.variationMoves.length > 1,
          };
        } else {
          // Exit variation mode
          return {
            ...prev,
            isInVariation: false,
            variationStartIndex: -1,
          };
        }
      }

      if (prev.currentMoveIndex >= 0) {
        return {
          ...prev,
          currentMoveIndex: prev.currentMoveIndex - 1,
        };
      }
      return prev;
    });
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const goToNextMove = useCallback(() => {
    setState(prev => {
      if (prev.isInVariation) {
        // Can't go forward in variation mode (no predefined moves)
        return prev;
      }

      if (prev.currentMoveIndex < prev.moves.length - 1) {
        return {
          ...prev,
          currentMoveIndex: prev.currentMoveIndex + 1,
        };
      }
      return prev;
    });
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const goToMove = useCallback((moveIndex: number) => {
    setState(prev => {
      const clampedIndex = Math.max(-1, Math.min(moveIndex, prev.moves.length - 1));
      return {
        ...prev,
        currentMoveIndex: clampedIndex,
        isInVariation: false,
        variationMoves: [],
        variationStartIndex: -1,
      };
    });
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  // Variation exploration
  const makeVariationMove = useCallback((from: Square, to: Square): boolean => {
    // Try to make the move on a temporary chess instance
    const tempChess = new Chess(analysisChess.fen());
    try {
      const move = tempChess.move({ from, to, promotion: 'q' }); // Auto-promote to queen for simplicity
      if (move) {
        setState(prev => {
          if (!prev.isInVariation) {
            // Starting a new variation
            return {
              ...prev,
              isInVariation: true,
              variationStartIndex: prev.currentMoveIndex,
              variationMoves: [move.san],
            };
          } else {
            // Adding to existing variation
            return {
              ...prev,
              variationMoves: [...prev.variationMoves, move.san],
            };
          }
        });
        setSelectedSquare(null);
        setLegalMoves([]);
        return true;
      }
    } catch {
      // Invalid move
    }
    return false;
  }, [analysisChess]);

  const exitVariation = useCallback(() => {
    setState(prev => ({
      ...prev,
      isInVariation: false,
      variationMoves: [],
      variationStartIndex: -1,
    }));
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  // Square selection for variation exploration
  const selectSquare = useCallback((square: Square) => {
    const piece = analysisChess.get(square);

    if (selectedSquare) {
      // Try to make a move
      if (legalMoves.includes(square)) {
        makeVariationMove(selectedSquare, square);
        return;
      }

      // Select new piece if clicking on own piece
      if (piece && piece.color === analysisChess.turn()) {
        const moves = analysisChess.moves({ square, verbose: true });
        setSelectedSquare(square);
        setLegalMoves(moves.map(m => m.to as Square));
        return;
      }

      // Deselect
      setSelectedSquare(null);
      setLegalMoves([]);
      return;
    }

    // Select a piece
    if (piece && piece.color === analysisChess.turn()) {
      const moves = analysisChess.moves({ square, verbose: true });
      setSelectedSquare(square);
      setLegalMoves(moves.map(m => m.to as Square));
    }
  }, [selectedSquare, legalMoves, analysisChess, makeVariationMove]);

  return {
    analysisChess,
    currentMoveIndex: state.isInVariation
      ? state.variationStartIndex + state.variationMoves.length
      : state.currentMoveIndex,
    totalMoves: state.moves.length,
    goToStart,
    goToEnd,
    goToPreviousMove,
    goToNextMove,
    goToMove,
    isInVariation: state.isInVariation,
    makeVariationMove,
    exitVariation,
    lastMoveHighlight,
    legalMoves,
    selectedSquare,
    selectSquare,
  };
}
