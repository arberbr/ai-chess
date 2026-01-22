import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  Home,
} from 'lucide-react';
import { Chess } from 'chess.js';
import { Square, PieceType, BoardTheme, PieceSetConfig } from '@/types/chess';
import { LessonStep } from '@/types/lessons';
import { getLessonById } from '@/data/lessons';
import { useLessonProgress } from '@/hooks/useLessonProgress';
import { LessonBoard } from '@/components/LessonBoard';
import { PromotionModal } from '@/components/PromotionModal';
import { getBoardTheme, getPieceSet } from '@/data/themes';

// Default theme and piece set
const defaultBoardTheme = getBoardTheme('classic');
const defaultPieceSet = getPieceSet('classical');

interface LessonPlayerProps {
  lessonId: string;
  onBack: () => void;
  onComplete: () => void;
  boardTheme?: BoardTheme;
  pieceSet?: PieceSetConfig;
}

type FeedbackType = 'success' | 'error' | null;

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lessonId,
  onBack,
  onComplete,
  boardTheme = defaultBoardTheme,
  pieceSet = defaultPieceSet,
}) => {
  const lesson = getLessonById(lessonId);
  const {
    getLessonProgress,
    initializeLessonProgress,
    updateCurrentStep,
    incrementAttempts,
    incrementHintsUsed,
    markLessonCompleted,
  } = useLessonProgress();

  // Core state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [chess, setChess] = useState<Chess>(() => new Chess());
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Square[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [feedback, setFeedback] = useState<FeedbackType>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [hintsShown, setHintsShown] = useState<number>(0);
  const [stepCompleted, setStepCompleted] = useState(false);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
  } | null>(null);

  // Get current step
  const currentStep: LessonStep | undefined = lesson?.steps[currentStepIndex];

  // Initialize lesson and load progress
  useEffect(() => {
    if (lesson) {
      initializeLessonProgress(lessonId);
      const progress = getLessonProgress(lessonId);
      if (progress && progress.currentStepIndex > 0 && !progress.completed) {
        setCurrentStepIndex(progress.currentStepIndex);
      }
    }
  }, [lessonId, lesson, initializeLessonProgress, getLessonProgress]);

  // Set up board for current step
  useEffect(() => {
    if (currentStep) {
      const newChess = new Chess(currentStep.fen);
      setChess(newChess);
      setSelectedSquare(null);
      setLegalMoves([]);
      setLastMove(null);
      setFeedback(null);
      setFeedbackMessage('');
      setHintsShown(0);
      setStepCompleted(currentStep.type === 'instruction' || currentStep.type === 'highlight');
      setPendingPromotion(null);
    }
  }, [currentStep]);

  // Save progress when step changes
  useEffect(() => {
    if (lesson) {
      updateCurrentStep(lessonId, currentStepIndex);
    }
  }, [currentStepIndex, lessonId, lesson, updateCurrentStep]);

  // Handle square click
  const handleSquareClick = useCallback(
    (square: Square) => {
      if (!currentStep || stepCompleted) return;
      if (currentStep.type !== 'practice' && currentStep.type !== 'challenge' && currentStep.type !== 'free-practice') {
        return;
      }

      const piece = chess.get(square);
      const turn = chess.turn();

      // If clicking on own piece, select it
      if (piece && piece.color === turn) {
        setSelectedSquare(square);
        const moves = chess.moves({ square, verbose: true });
        setLegalMoves(moves.map((m) => m.to as Square));
        setFeedback(null);
        return;
      }

      // If a piece is selected, try to move
      if (selectedSquare) {
        const isValidMove = legalMoves.includes(square);

        if (isValidMove) {
          // Check for promotion
          const selectedPiece = chess.get(selectedSquare);
          if (selectedPiece?.type === 'p') {
            const toRank = square[1];
            if ((selectedPiece.color === 'w' && toRank === '8') || (selectedPiece.color === 'b' && toRank === '1')) {
              setPendingPromotion({ from: selectedSquare, to: square });
              return;
            }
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
    [chess, currentStep, selectedSquare, legalMoves, stepCompleted]
  );

  // Execute move and check if correct
  const executeMove = useCallback(
    (from: Square, to: Square, promotion?: PieceType) => {
      if (!currentStep) return;

      const newChess = new Chess(chess.fen());

      try {
        newChess.move({ from, to, promotion });
        setChess(newChess);
        setLastMove({ from, to });
        setSelectedSquare(null);
        setLegalMoves([]);
        incrementAttempts(lessonId);

        // Check if this was the expected move
        const expectedMove = currentStep.expectedMove;
        const acceptableMoves = currentStep.acceptableMoves || [];

        const isCorrect =
          (expectedMove &&
            expectedMove.from === from &&
            expectedMove.to === to &&
            (expectedMove.promotion === promotion || (!expectedMove.promotion && !promotion))) ||
          acceptableMoves.some(
            (m) =>
              m.from === from &&
              m.to === to &&
              (m.promotion === promotion || (!m.promotion && !promotion))
          );

        if (currentStep.type === 'free-practice') {
          // In free practice, any legal move is fine
          setFeedback('success');
          setFeedbackMessage('Good move! Feel free to explore more or continue.');
          setStepCompleted(true);
        } else if (isCorrect) {
          setFeedback('success');
          setFeedbackMessage(currentStep.successMessage || 'Correct!');
          setStepCompleted(true);
        } else {
          setFeedback('error');
          setFeedbackMessage(currentStep.failureMessage || 'Not quite. Try again!');
          // Reset to try again
          setTimeout(() => {
            const resetChess = new Chess(currentStep.fen);
            setChess(resetChess);
            setLastMove(null);
            setFeedback(null);
          }, 1500);
        }
      } catch {
        // Move failed
        setSelectedSquare(null);
        setLegalMoves([]);
      }
    },
    [chess, currentStep, lessonId, incrementAttempts]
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

  // Show hint
  const showHint = useCallback(() => {
    if (!currentStep?.hints || hintsShown >= currentStep.hints.length) return;
    setHintsShown((prev) => prev + 1);
    incrementHintsUsed(lessonId);
  }, [currentStep, hintsShown, lessonId, incrementHintsUsed]);

  // Go to next step
  const goToNextStep = useCallback(() => {
    if (!lesson) return;

    if (currentStepIndex < lesson.steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      // Lesson complete
      markLessonCompleted(lessonId);
      onComplete();
    }
  }, [currentStepIndex, lesson, lessonId, markLessonCompleted, onComplete]);

  // Go to previous step
  const goToPrevStep = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  }, [currentStepIndex]);

  // Reset current step
  const resetStep = useCallback(() => {
    if (currentStep) {
      const newChess = new Chess(currentStep.fen);
      setChess(newChess);
      setSelectedSquare(null);
      setLegalMoves([]);
      setLastMove(null);
      setFeedback(null);
      setFeedbackMessage('');
      setStepCompleted(currentStep.type === 'instruction' || currentStep.type === 'highlight');
    }
  }, [currentStep]);

  if (!lesson || !currentStep) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-6 text-center">
          <p className="text-muted-foreground">Lesson not found</p>
          <Button className="mt-4" onClick={onBack}>
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  const progress = ((currentStepIndex + 1) / lesson.steps.length) * 100;
  const isLastStep = currentStepIndex === lesson.steps.length - 1;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 gap-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="w-full max-w-lg flex items-center gap-3 animate-fade-in">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <Home className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">{lesson.icon}</span>
            <h1 className="font-semibold text-foreground">{lesson.title}</h1>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {currentStepIndex + 1}/{lesson.steps.length}
            </span>
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="animate-fade-in">
        <LessonBoard
          chess={chess}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          highlightSquares={currentStep.highlightSquares}
          arrowFrom={currentStep.arrowFrom}
          arrowTo={currentStep.arrowTo}
          lastMove={lastMove}
          onSquareClick={handleSquareClick}
          disabled={
            stepCompleted &&
            currentStep.type !== 'free-practice'
          }
          showLegalMoves={currentStep.showLegalMoves !== false}
          boardTheme={boardTheme}
          pieceSet={pieceSet}
        />
      </div>

      {/* Instructions Card */}
      <Card className="w-full max-w-lg glass-card animate-fade-in">
        <CardContent className="p-4 space-y-3">
          {/* Step Title & Type Badge */}
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-semibold text-foreground">{currentStep.title}</h2>
            <Badge
              variant="outline"
              className={
                currentStep.type === 'instruction'
                  ? 'border-blue-500/50 text-blue-400'
                  : currentStep.type === 'practice' || currentStep.type === 'challenge'
                  ? 'border-green-500/50 text-green-400'
                  : 'border-purple-500/50 text-purple-400'
              }
            >
              {currentStep.type === 'instruction' && 'Learn'}
              {currentStep.type === 'highlight' && 'Observe'}
              {currentStep.type === 'practice' && 'Practice'}
              {currentStep.type === 'challenge' && 'Challenge'}
              {currentStep.type === 'free-practice' && 'Explore'}
            </Badge>
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground">{currentStep.description}</p>

          {/* Feedback Message */}
          {feedback && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg ${
                feedback === 'success'
                  ? 'bg-green-500/10 border border-green-500/30'
                  : 'bg-red-500/10 border border-red-500/30'
              }`}
            >
              {feedback === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-red-400 shrink-0" />
              )}
              <span
                className={`text-sm ${
                  feedback === 'success' ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {feedbackMessage}
              </span>
            </div>
          )}

          {/* Hints */}
          {currentStep.hints && currentStep.hints.length > 0 && !stepCompleted && (
            <div className="space-y-2">
              {currentStep.hints.slice(0, hintsShown).map((hint, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30"
                >
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-amber-300">{hint}</span>
                </div>
              ))}
              {hintsShown < currentStep.hints.length && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={showHint}
                  className="text-amber-400 border-amber-500/50 hover:bg-amber-500/10"
                >
                  <Lightbulb className="w-4 h-4 mr-1" />
                  Show Hint ({currentStep.hints.length - hintsShown} left)
                </Button>
              )}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPrevStep}
              disabled={currentStepIndex === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>

            {(currentStep.type === 'practice' ||
              currentStep.type === 'challenge' ||
              currentStep.type === 'free-practice') &&
              !stepCompleted && (
                <Button variant="outline" size="sm" onClick={resetStep}>
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Reset
                </Button>
              )}

            <div className="flex-1" />

            <Button
              onClick={goToNextStep}
              disabled={!stepCompleted}
              className={stepCompleted ? 'btn-glow' : ''}
            >
              {isLastStep ? 'Complete' : 'Next'}
              {!isLastStep && <ArrowRight className="w-4 h-4 ml-1" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Promotion Modal */}
      {pendingPromotion && (
        <PromotionModal
          isOpen={true}
          pieceColor={chess.turn()}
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

export default LessonPlayer;
