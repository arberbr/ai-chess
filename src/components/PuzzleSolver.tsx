import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  Eye,
  SkipForward,
  Trophy,
} from 'lucide-react';
import { Chess } from 'chess.js';
import { Square, PieceType, BoardTheme, PieceSetConfig } from '@/types/chess';
import { Puzzle, PUZZLE_DIFFICULTIES, PUZZLE_CATEGORIES } from '@/types/puzzles';
import { ChessBoard } from '@/components/ChessBoard';
import { PromotionModal } from '@/components/PromotionModal';
import { usePuzzleMode } from '@/hooks/usePuzzleMode';
import { usePuzzleProgress } from '@/hooks/usePuzzleProgress';
import { getBoardTheme, getPieceSet } from '@/data/themes';

// Default theme and piece set
const defaultBoardTheme = getBoardTheme('classic');
const defaultPieceSet = getPieceSet('classical');

interface PuzzleSolverProps {
  puzzle: Puzzle;
  onBack: () => void;
  onComplete: () => void;
  onNextPuzzle: () => void;
  boardTheme?: BoardTheme;
  pieceSet?: PieceSetConfig;
}

export const PuzzleSolver: React.FC<PuzzleSolverProps> = ({
  puzzle,
  onBack,
  onComplete: _onComplete,
  onNextPuzzle,
  boardTheme = defaultBoardTheme,
  pieceSet = defaultPieceSet,
}) => {
  // Note: _onComplete is available but not currently used - puzzles flow via onNextPuzzle or onBack
  void _onComplete;
  const {
    solverState,
    startPuzzle,
    makePlayerMove,
    requestHint,
    showSolution,
    resetPuzzle,
    exitPuzzle,
    getLegalMoves,
    getPiece,
    needsPromotion,
  } = usePuzzleMode();

  const { recordAttempt } = usePuzzleProgress();

  // Local state for board interaction
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Square[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
  } | null>(null);

  // Chess instance for board rendering
  const [chess, setChess] = useState<Chess>(() => new Chess(puzzle.initialFen));

  // Start puzzle on mount
  useEffect(() => {
    startPuzzle(puzzle);
    setChess(new Chess(puzzle.initialFen));
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
  }, [puzzle, startPuzzle]);

  // Update chess instance when solver state changes
  useEffect(() => {
    if (solverState) {
      setChess(new Chess(solverState.currentFen));
      // Update last move based on move history
      if (solverState.moveHistory.length > 0) {
        // We'll track last move in makeMove
      }
    }
  }, [solverState?.currentFen]);

  // Handle square click
  const handleSquareClick = useCallback(
    (square: Square) => {
      if (!solverState || solverState.status !== 'in_progress') return;

      const piece = getPiece(square);
      const turn = puzzle.playerColor;

      // Check if it's the player's turn
      const currentFen = solverState.currentFen;
      const fenTurn = currentFen.split(' ')[1];
      if (fenTurn !== turn) return; // Wait for opponent's response

      // If clicking on own piece, select it
      if (piece && piece.color === turn) {
        setSelectedSquare(square);
        const moves = getLegalMoves(square);
        setLegalMoves(moves);
        return;
      }

      // If a piece is selected, try to move
      if (selectedSquare) {
        const isValidMove = legalMoves.includes(square);

        if (isValidMove) {
          // Check for promotion
          if (needsPromotion(selectedSquare, square)) {
            setPendingPromotion({ from: selectedSquare, to: square });
            return;
          }

          // Make the move
          executeMove(selectedSquare, square);
        } else {
          // Invalid move
          setSelectedSquare(null);
          setLegalMoves([]);
        }
      }
    },
    [solverState, selectedSquare, legalMoves, puzzle.playerColor, getPiece, getLegalMoves, needsPromotion]
  );

  // Execute move
  const executeMove = useCallback(
    (from: Square, to: Square, promotion?: PieceType) => {
      const success = makePlayerMove(from, to, promotion);
      setSelectedSquare(null);
      setLegalMoves([]);
      if (success) {
        setLastMove({ from, to });
      }
    },
    [makePlayerMove]
  );

  // Handle promotion selection
  const handlePromotion = useCallback(
    (pieceType: PieceType) => {
      if (pendingPromotion) {
        executeMove(pendingPromotion.from, pendingPromotion.to, pieceType);
        setPendingPromotion(null);
      }
    },
    [pendingPromotion, executeMove]
  );

  // Handle hint
  const handleHint = useCallback(() => {
    requestHint();
  }, [requestHint]);

  // Handle show solution
  const handleShowSolution = useCallback(() => {
    showSolution();
  }, [showSolution]);

  // Handle reset
  const handleReset = useCallback(() => {
    resetPuzzle();
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
  }, [resetPuzzle]);

  // Handle back - record attempt and go back
  const handleBack = useCallback(() => {
    const attempt = exitPuzzle();
    if (attempt) {
      recordAttempt(attempt);
    }
    onBack();
  }, [exitPuzzle, recordAttempt, onBack]);

  // Handle next puzzle
  const handleNextPuzzle = useCallback(() => {
    const attempt = exitPuzzle();
    if (attempt) {
      recordAttempt(attempt);
    }
    onNextPuzzle();
  }, [exitPuzzle, recordAttempt, onNextPuzzle]);

  if (!solverState) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-6 text-center">
          <p className="text-muted-foreground">Loading puzzle...</p>
        </Card>
      </div>
    );
  }

  const diffInfo = PUZZLE_DIFFICULTIES[puzzle.difficulty];
  const catInfo = PUZZLE_CATEGORIES[puzzle.category];
  const isSolved = solverState.status === 'solved';
  const isFailed = solverState.status === 'failed';

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 gap-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="w-full max-w-lg flex items-center gap-3 animate-fade-in">
        <Button variant="ghost" size="sm" onClick={handleBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-lg">{catInfo.icon}</span>
            <h1 className="font-semibold text-foreground">{puzzle.title}</h1>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Badge
              variant="outline"
              className={`text-xs ${diffInfo.color} border-current/30`}
            >
              {diffInfo.title}
            </Badge>
            <Badge variant="outline" className="text-xs">
              Rating: {puzzle.rating}
            </Badge>
            <Badge
              variant="outline"
              className="text-xs"
            >
              {puzzle.playerColor === 'w' ? '♔ White' : '♚ Black'} to move
            </Badge>
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="animate-fade-in">
        <ChessBoard
          chess={chess}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          lastMove={lastMove}
          onSquareClick={handleSquareClick}
          disabled={solverState.status !== 'in_progress'}
          flipped={puzzle.playerColor === 'b'}
          boardTheme={boardTheme}
          pieceSet={pieceSet}
        />
      </div>

      {/* Info Card */}
      <Card className="w-full max-w-lg glass-card animate-fade-in">
        <CardContent className="p-4 space-y-3">
          {/* Status Badge */}
          {isSolved && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30">
              <Trophy className="w-5 h-5 text-green-400" />
              <div>
                <span className="text-sm font-medium text-green-400">Puzzle Solved!</span>
                <p className="text-xs text-green-300/80">
                  {solverState.mistakes === 0 && solverState.hintsUsed === 0
                    ? 'Perfect solve!'
                    : `Solved with ${solverState.mistakes} mistake(s) and ${solverState.hintsUsed} hint(s)`}
                </p>
              </div>
            </div>
          )}

          {isFailed && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
              <XCircle className="w-5 h-5 text-red-400" />
              <span className="text-sm font-medium text-red-400">Showing solution</span>
            </div>
          )}

          {/* Feedback Message */}
          {solverState.feedbackMessage && !isSolved && !isFailed && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg ${
                solverState.feedbackType === 'success'
                  ? 'bg-green-500/10 border border-green-500/30'
                  : solverState.feedbackType === 'error'
                  ? 'bg-red-500/10 border border-red-500/30'
                  : 'bg-amber-500/10 border border-amber-500/30'
              }`}
            >
              {solverState.feedbackType === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
              ) : solverState.feedbackType === 'error' ? (
                <XCircle className="w-5 h-5 text-red-400 shrink-0" />
              ) : (
                <Lightbulb className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <span
                className={`text-sm ${
                  solverState.feedbackType === 'success'
                    ? 'text-green-400'
                    : solverState.feedbackType === 'error'
                    ? 'text-red-400'
                    : 'text-amber-400'
                }`}
              >
                {solverState.feedbackMessage}
              </span>
            </div>
          )}

          {/* Progress Indicator */}
          {!isSolved && !isFailed && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Progress:</span>
              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{
                    width: `${((solverState.currentStepIndex + 1) / puzzle.steps.length) * 100}%`,
                  }}
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {solverState.currentStepIndex + 1}/{puzzle.steps.length}
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {solverState.status === 'in_progress' && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleHint}
                  className="text-amber-400 border-amber-500/50 hover:bg-amber-500/10"
                  data-testid="hint-button"
                >
                  <Lightbulb className="w-4 h-4 mr-1" />
                  Hint ({3 - solverState.hintsRevealed} left)
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShowSolution}
                  data-testid="show-solution-button"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  Show Solution
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  data-testid="reset-button"
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Reset
                </Button>
              </>
            )}

            {(isSolved || isFailed) && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Try Again
                </Button>

                <Button
                  onClick={handleNextPuzzle}
                  className="btn-glow"
                  data-testid="next-puzzle-button"
                >
                  Next Puzzle
                  <SkipForward className="w-4 h-4 ml-1" />
                </Button>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 pt-2 border-t border-border/50 text-xs text-muted-foreground">
            <span>Mistakes: {solverState.mistakes}</span>
            <span>Hints used: {solverState.hintsUsed}</span>
            <span>
              Time: {Math.floor((Date.now() - solverState.startTime) / 1000)}s
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Promotion Modal */}
      {pendingPromotion && (
        <PromotionModal
          isOpen={true}
          pieceColor={puzzle.playerColor}
          onSelect={handlePromotion}
          onCancel={() => {
            setPendingPromotion(null);
            setSelectedSquare(null);
            setLegalMoves([]);
          }}
        />
      )}
    </div>
  );
};

export default PuzzleSolver;
