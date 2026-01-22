import React, { useState, useCallback } from 'react';
import { Puzzle } from '@/types/puzzles';
import { BoardTheme, PieceSetConfig } from '@/types/chess';
import { PuzzleSelector } from '@/components/PuzzleSelector';
import { PuzzleSolver } from '@/components/PuzzleSolver';
import { getRandomPuzzle, getPuzzleById } from '@/data/puzzles';
import { usePuzzleProgress } from '@/hooks/usePuzzleProgress';
import { getBoardTheme, getPieceSet } from '@/data/themes';

// Default theme and piece set
const defaultBoardTheme = getBoardTheme('classic');
const defaultPieceSet = getPieceSet('classical');

interface PuzzleModeProps {
  onBack: () => void;
  boardTheme?: BoardTheme;
  pieceSet?: PieceSetConfig;
}

type PuzzleModeView =
  | { view: 'selector' }
  | { view: 'solver'; puzzle: Puzzle };

export const PuzzleMode: React.FC<PuzzleModeProps> = ({
  onBack,
  boardTheme = defaultBoardTheme,
  pieceSet = defaultPieceSet,
}) => {
  const [state, setState] = useState<PuzzleModeView>({ view: 'selector' });
  const { getRecommendedPuzzle } = usePuzzleProgress();

  // Handle puzzle selection
  const handleSelectPuzzle = useCallback((puzzle: Puzzle) => {
    setState({ view: 'solver', puzzle });
  }, []);

  // Handle back from solver to selector
  const handleBackToSelector = useCallback(() => {
    setState({ view: 'selector' });
  }, []);

  // Handle puzzle completion - go back to selector
  const handlePuzzleComplete = useCallback(() => {
    setState({ view: 'selector' });
  }, []);

  // Handle next puzzle - get a recommended or random puzzle
  const handleNextPuzzle = useCallback(() => {
    // Try to get a recommended puzzle
    const recommendedId = getRecommendedPuzzle();
    if (recommendedId) {
      const puzzle = getPuzzleById(recommendedId);
      if (puzzle) {
        setState({ view: 'solver', puzzle });
        return;
      }
    }

    // Fall back to random puzzle
    const currentPuzzleId = state.view === 'solver' ? state.puzzle.id : undefined;
    const randomPuzzle = getRandomPuzzle({
      excludeIds: currentPuzzleId ? [currentPuzzleId] : undefined,
    });

    if (randomPuzzle) {
      setState({ view: 'solver', puzzle: randomPuzzle });
    } else {
      // No more puzzles available, go back to selector
      setState({ view: 'selector' });
    }
  }, [state, getRecommendedPuzzle]);

  if (state.view === 'solver') {
    return (
      <PuzzleSolver
        puzzle={state.puzzle}
        onBack={handleBackToSelector}
        onComplete={handlePuzzleComplete}
        onNextPuzzle={handleNextPuzzle}
        boardTheme={boardTheme}
        pieceSet={pieceSet}
      />
    );
  }

  return (
    <PuzzleSelector
      onSelectPuzzle={handleSelectPuzzle}
      onBack={onBack}
    />
  );
};

export default PuzzleMode;
