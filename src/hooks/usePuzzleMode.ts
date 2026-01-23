import { useState, useCallback, useRef, useEffect } from 'react';
import { Chess } from 'chess.js';
import {
  Puzzle,
  PuzzleMove,
  PuzzleSolverState,
  PuzzleAttempt,
  MAX_HINTS_PER_STEP,
} from '@/types/puzzles';
import { Square, PieceType } from '@/types/chess';
import { makeMove, isPromotion, getPieceAt, getLegalMovesForSquare } from '@/utils/chess';

export interface UsePuzzleModeReturn {
  solverState: PuzzleSolverState | null;
  startPuzzle: (puzzle: Puzzle) => void;
  makePlayerMove: (from: Square, to: Square, promotion?: PieceType) => boolean;
  requestHint: () => string | null;
  showSolution: () => void;
  resetPuzzle: () => void;
  exitPuzzle: () => PuzzleAttempt | null;
  isCorrectMove: (from: Square, to: Square, promotion?: PieceType) => boolean;
  getLegalMoves: (square: Square) => Square[];
  getPiece: (square: Square) => ReturnType<typeof getPieceAt>;
  needsPromotion: (from: Square, to: Square) => boolean;
}

export function usePuzzleMode(): UsePuzzleModeReturn {
  const [solverState, setSolverState] = useState<PuzzleSolverState | null>(null);
  const chessRef = useRef<Chess | null>(null);
  const opponentMoveTimeoutRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (opponentMoveTimeoutRef.current !== null) {
        clearTimeout(opponentMoveTimeoutRef.current);
        opponentMoveTimeoutRef.current = null;
      }
    };
  }, []);

  // Start a new puzzle
  const startPuzzle = useCallback((puzzle: Puzzle) => {
    const chess = new Chess(puzzle.initialFen);
    chessRef.current = chess;

    setSolverState({
      puzzle,
      currentStepIndex: 0,
      currentFen: puzzle.initialFen,
      moveHistory: [],
      hintsUsed: 0,
      hintsRevealed: 0,
      mistakes: 0,
      startTime: Date.now(),
      status: 'in_progress',
      showingSolution: false,
      feedbackMessage: puzzle.description,
      feedbackType: 'hint',
    });
  }, []);

  // Check if a move matches the expected move
  const movesMatch = useCallback((playerMove: PuzzleMove, expectedMove: PuzzleMove): boolean => {
    return (
      playerMove.from === expectedMove.from &&
      playerMove.to === expectedMove.to &&
      (playerMove.promotion === expectedMove.promotion ||
        (!playerMove.promotion && !expectedMove.promotion))
    );
  }, []);

  // Check if move is correct (matches expected or acceptable moves)
  const isMoveCorrect = useCallback((
    from: Square,
    to: Square,
    promotion: PieceType | undefined,
    step: { playerMove: PuzzleMove; acceptableMoves?: PuzzleMove[] }
  ): boolean => {
    const playerMove: PuzzleMove = { from, to, promotion };

    if (movesMatch(playerMove, step.playerMove)) {
      return true;
    }

    if (step.acceptableMoves) {
      return step.acceptableMoves.some(m => movesMatch(playerMove, m));
    }

    return false;
  }, [movesMatch]);

  // Public check for correct move
  const isCorrectMove = useCallback((from: Square, to: Square, promotion?: PieceType): boolean => {
    if (!solverState || solverState.status !== 'in_progress') return false;

    const step = solverState.puzzle.steps[solverState.currentStepIndex];
    if (!step) return false;

    return isMoveCorrect(from, to, promotion, step);
  }, [solverState, isMoveCorrect]);

  // Make a player move
  const makePlayerMove = useCallback((from: Square, to: Square, promotion?: PieceType): boolean => {
    if (!solverState || !chessRef.current || solverState.status !== 'in_progress') {
      return false;
    }

    const chess = chessRef.current;
    const step = solverState.puzzle.steps[solverState.currentStepIndex];

    if (!step) return false;

    // Try to make the move on the board
    const moveSuccess = makeMove(chess, from, to, promotion);
    if (!moveSuccess) {
      setSolverState(prev => prev ? {
        ...prev,
        feedbackMessage: 'Illegal move',
        feedbackType: 'error',
      } : null);
      return false;
    }

    const moveNotation = chess.history().slice(-1)[0];

    // Check if the move is correct
    if (isMoveCorrect(from, to, promotion, step)) {
      // Correct move!
      const isLastStep = solverState.currentStepIndex >= solverState.puzzle.steps.length - 1;

      if (isLastStep) {
        // Puzzle solved!
        setSolverState(prev => prev ? {
          ...prev,
          currentFen: chess.fen(),
          moveHistory: [...prev.moveHistory, moveNotation],
          status: 'solved',
          feedbackMessage: 'Correct! Puzzle solved!',
          feedbackType: 'success',
        } : null);
      } else {
        // Move to next step, but first make opponent's response if any
        const opponentResponse = step.opponentResponse;

        if (opponentResponse) {
          // Make opponent's move after delay
          // Clear any existing timeout first
          if (opponentMoveTimeoutRef.current !== null) {
            clearTimeout(opponentMoveTimeoutRef.current);
          }

          opponentMoveTimeoutRef.current = window.setTimeout(() => {
            // Check if still mounted before updating state
            if (!isMountedRef.current || !chessRef.current) return;

            makeMove(chessRef.current, opponentResponse.from, opponentResponse.to, opponentResponse.promotion);
            const opponentNotation = chessRef.current.history().slice(-1)[0];

            setSolverState(prev => {
              if (!prev || !chessRef.current) return null;
              const nextStepIndex = prev.currentStepIndex + 1;
              const nextStep = prev.puzzle.steps[nextStepIndex];
              return {
                ...prev,
                currentStepIndex: nextStepIndex,
                currentFen: chessRef.current.fen(),
                moveHistory: [...prev.moveHistory, moveNotation, opponentNotation],
                hintsRevealed: 0,
                feedbackMessage: nextStep ? 'Correct! Find the next move.' : 'Correct!',
                feedbackType: 'success',
              };
            });

            opponentMoveTimeoutRef.current = null;
          }, 500);

          setSolverState(prev => prev ? {
            ...prev,
            currentFen: chess.fen(),
            moveHistory: [...prev.moveHistory, moveNotation],
            feedbackMessage: 'Correct!',
            feedbackType: 'success',
          } : null);
        } else {
          // No opponent response, just move to next step
          setSolverState(prev => prev ? {
            ...prev,
            currentStepIndex: prev.currentStepIndex + 1,
            currentFen: chess.fen(),
            moveHistory: [...prev.moveHistory, moveNotation],
            hintsRevealed: 0,
            feedbackMessage: 'Correct! Find the next move.',
            feedbackType: 'success',
          } : null);
        }
      }
      return true;
    } else {
      // Wrong move - undo it
      chess.undo();
      setSolverState(prev => prev ? {
        ...prev,
        mistakes: prev.mistakes + 1,
        feedbackMessage: 'Not quite. Try again!',
        feedbackType: 'error',
      } : null);
      return false;
    }
  }, [solverState, isMoveCorrect]);

  // Request a hint
  const requestHint = useCallback((): string | null => {
    if (!solverState || solverState.status !== 'in_progress') return null;

    const step = solverState.puzzle.steps[solverState.currentStepIndex];
    if (!step || !step.hints || step.hints.length === 0) {
      return 'No hints available for this step.';
    }

    const hintIndex = Math.min(solverState.hintsRevealed, step.hints.length - 1);
    const hint = step.hints[hintIndex];

    const isNewHint = solverState.hintsRevealed < step.hints.length;

    setSolverState(prev => prev ? {
      ...prev,
      hintsUsed: isNewHint ? prev.hintsUsed + 1 : prev.hintsUsed,
      hintsRevealed: Math.min(prev.hintsRevealed + 1, MAX_HINTS_PER_STEP),
      feedbackMessage: hint,
      feedbackType: 'hint',
    } : null);

    return hint;
  }, [solverState]);

  // Show the solution (marks puzzle as failed)
  const showSolution = useCallback(() => {
    if (!solverState || solverState.status !== 'in_progress') return;

    const step = solverState.puzzle.steps[solverState.currentStepIndex];
    if (!step) return;

    const solutionMove = step.playerMove;
    const hint = `Solution: ${solutionMove.from} to ${solutionMove.to}${solutionMove.promotion ? `=${solutionMove.promotion.toUpperCase()}` : ''}`;

    setSolverState(prev => prev ? {
      ...prev,
      status: 'failed',
      showingSolution: true,
      feedbackMessage: hint,
      feedbackType: 'hint',
    } : null);
  }, [solverState]);

  // Reset the puzzle to try again
  const resetPuzzle = useCallback(() => {
    if (!solverState) return;

    // Clear any pending opponent move timeout
    if (opponentMoveTimeoutRef.current !== null) {
      clearTimeout(opponentMoveTimeoutRef.current);
      opponentMoveTimeoutRef.current = null;
    }

    const chess = new Chess(solverState.puzzle.initialFen);
    chessRef.current = chess;

    setSolverState({
      ...solverState,
      currentStepIndex: 0,
      currentFen: solverState.puzzle.initialFen,
      moveHistory: [],
      hintsUsed: 0,
      hintsRevealed: 0,
      mistakes: 0,
      startTime: Date.now(),
      status: 'in_progress',
      showingSolution: false,
      feedbackMessage: solverState.puzzle.description,
      feedbackType: 'hint',
    });
  }, [solverState]);

  // Exit the puzzle and return the attempt data
  const exitPuzzle = useCallback((): PuzzleAttempt | null => {
    if (!solverState) return null;

    // Clear any pending opponent move timeout
    if (opponentMoveTimeoutRef.current !== null) {
      clearTimeout(opponentMoveTimeoutRef.current);
      opponentMoveTimeoutRef.current = null;
    }

    const attempt: PuzzleAttempt = {
      puzzleId: solverState.puzzle.id,
      timestamp: Date.now(),
      solved: solverState.status === 'solved',
      moves: solverState.moveHistory,
      hintsUsed: solverState.hintsUsed,
      timeSpentMs: Date.now() - solverState.startTime,
      mistakes: solverState.mistakes,
    };

    setSolverState(null);
    chessRef.current = null;

    return attempt;
  }, [solverState]);

  // Get legal moves for a square
  const getLegalMoves = useCallback((square: Square): Square[] => {
    if (!chessRef.current) return [];
    return getLegalMovesForSquare(chessRef.current, square);
  }, []);

  // Get piece at square
  const getPiece = useCallback((square: Square) => {
    if (!chessRef.current) return null;
    return getPieceAt(chessRef.current, square);
  }, []);

  // Check if move needs promotion
  const needsPromotion = useCallback((from: Square, to: Square): boolean => {
    if (!chessRef.current) return false;
    return isPromotion(chessRef.current, from, to);
  }, []);

  return {
    solverState,
    startPuzzle,
    makePlayerMove,
    requestHint,
    showSolution,
    resetPuzzle,
    exitPuzzle,
    isCorrectMove,
    getLegalMoves,
    getPiece,
    needsPromotion,
  };
}
