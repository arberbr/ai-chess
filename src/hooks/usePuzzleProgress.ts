import { useState, useCallback, useEffect } from 'react';
import {
  PuzzleProgress,
  PuzzleProgressState,
  PuzzleAttempt,
  DEFAULT_PUZZLE_PROGRESS_STATE,
  PUZZLE_PROGRESS_STORAGE_KEY,
} from '@/types/puzzles';
import { PUZZLES } from '@/data/puzzles';

export function usePuzzleProgress() {
  const [progressState, setProgressState] = useState<PuzzleProgressState>(() => {
    const saved = localStorage.getItem(PUZZLE_PROGRESS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_PUZZLE_PROGRESS_STATE;
      }
    }
    return DEFAULT_PUZZLE_PROGRESS_STATE;
  });

  // Save to localStorage whenever progress changes
  useEffect(() => {
    localStorage.setItem(PUZZLE_PROGRESS_STORAGE_KEY, JSON.stringify(progressState));
  }, [progressState]);

  // Get progress for a specific puzzle
  const getPuzzleProgress = useCallback(
    (puzzleId: string): PuzzleProgress | null => {
      return progressState.puzzles[puzzleId] || null;
    },
    [progressState.puzzles]
  );

  // Record a puzzle attempt
  const recordAttempt = useCallback((attempt: PuzzleAttempt) => {
    setProgressState((prev) => {
      const existing = prev.puzzles[attempt.puzzleId];
      const wasSolved = existing?.solved || false;
      const newSolved = attempt.solved;

      // Calculate rating change (simple Elo-like system)
      const puzzle = PUZZLES.find(p => p.id === attempt.puzzleId);
      const puzzleRating = puzzle?.rating || 1200;
      const ratingDiff = puzzleRating - prev.userRating;
      let ratingChange = 0;

      if (newSolved && !wasSolved) {
        // First time solving - reward based on difficulty
        ratingChange = Math.round(16 + ratingDiff * 0.04);
        ratingChange = Math.max(4, Math.min(32, ratingChange));
        if (attempt.mistakes > 0) ratingChange = Math.round(ratingChange * 0.5);
        if (attempt.hintsUsed > 0) ratingChange = Math.round(ratingChange * 0.7);
      } else if (!newSolved) {
        // Failed - penalty based on difficulty
        ratingChange = Math.round(-8 - ratingDiff * 0.02);
        ratingChange = Math.max(-20, Math.min(-2, ratingChange));
      }

      const newUserRating = Math.max(100, prev.userRating + ratingChange);

      // Update streak
      let newStreak = prev.currentStreak;
      let newBestStreak = prev.bestStreak;

      if (newSolved && !wasSolved) {
        newStreak = prev.currentStreak + 1;
        newBestStreak = Math.max(newBestStreak, newStreak);
      } else if (!newSolved) {
        newStreak = 0;
      }

      const newProgress: PuzzleProgress = {
        puzzleId: attempt.puzzleId,
        solved: existing?.solved || newSolved,
        bestAttempt: (!existing?.bestAttempt ||
          (newSolved && !existing.bestAttempt.solved) ||
          (newSolved && attempt.timeSpentMs < existing.bestAttempt.timeSpentMs))
          ? attempt
          : existing.bestAttempt,
        attempts: (existing?.attempts || 0) + 1,
        lastAttemptAt: Date.now(),
      };

      return {
        ...prev,
        puzzles: {
          ...prev.puzzles,
          [attempt.puzzleId]: newProgress,
        },
        totalSolved: wasSolved ? prev.totalSolved : (newSolved ? prev.totalSolved + 1 : prev.totalSolved),
        totalAttempted: existing ? prev.totalAttempted : prev.totalAttempted + 1,
        currentStreak: newStreak,
        bestStreak: newBestStreak,
        userRating: newUserRating,
        lastPlayedPuzzleId: attempt.puzzleId,
      };
    });
  }, []);

  // Reset progress for a specific puzzle
  const resetPuzzleProgress = useCallback((puzzleId: string) => {
    setProgressState((prev) => {
      const existing = prev.puzzles[puzzleId];
      if (!existing) return prev;

      const { [puzzleId]: _, ...restPuzzles } = prev.puzzles;

      return {
        ...prev,
        puzzles: restPuzzles,
        totalSolved: existing.solved ? prev.totalSolved - 1 : prev.totalSolved,
        totalAttempted: prev.totalAttempted - 1,
      };
    });
  }, []);

  // Reset all progress
  const resetAllProgress = useCallback(() => {
    setProgressState(DEFAULT_PUZZLE_PROGRESS_STATE);
  }, []);

  // Get overall statistics
  const getStats = useCallback(() => {
    const totalPuzzles = PUZZLES.length;
    const solveRate = progressState.totalAttempted > 0
      ? Math.round((progressState.totalSolved / progressState.totalAttempted) * 100)
      : 0;

    return {
      totalPuzzles,
      totalSolved: progressState.totalSolved,
      totalAttempted: progressState.totalAttempted,
      solveRate,
      currentStreak: progressState.currentStreak,
      bestStreak: progressState.bestStreak,
      userRating: progressState.userRating,
    };
  }, [progressState]);

  // Get category statistics
  const getCategoryStats = useCallback((category: string) => {
    const categoryPuzzles = PUZZLES.filter(p => p.category === category);
    const solved = categoryPuzzles.filter(
      p => progressState.puzzles[p.id]?.solved
    ).length;
    return { solved, total: categoryPuzzles.length };
  }, [progressState.puzzles]);

  // Get difficulty statistics
  const getDifficultyStats = useCallback((difficulty: string) => {
    const difficultyPuzzles = PUZZLES.filter(p => p.difficulty === difficulty);
    const solved = difficultyPuzzles.filter(
      p => progressState.puzzles[p.id]?.solved
    ).length;
    return { solved, total: difficultyPuzzles.length };
  }, [progressState.puzzles]);

  // Get recommended next puzzle based on rating
  const getRecommendedPuzzle = useCallback((): string | null => {
    const userRating = progressState.userRating;
    const unsolvedPuzzles = PUZZLES.filter(p => !progressState.puzzles[p.id]?.solved);

    if (unsolvedPuzzles.length === 0) return null;

    // Find puzzles within a reasonable range of user's rating
    const targetRange = 200;
    const nearRating = unsolvedPuzzles.filter(
      p => Math.abs(p.rating - userRating) <= targetRange
    );

    if (nearRating.length > 0) {
      // Pick a random puzzle from the suitable range
      const randomIndex = Math.floor(Math.random() * nearRating.length);
      return nearRating[randomIndex].id;
    }

    // If no puzzles in range, pick the closest one
    unsolvedPuzzles.sort((a, b) =>
      Math.abs(a.rating - userRating) - Math.abs(b.rating - userRating)
    );
    return unsolvedPuzzles[0].id;
  }, [progressState]);

  return {
    progressState,
    getPuzzleProgress,
    recordAttempt,
    resetPuzzleProgress,
    resetAllProgress,
    getStats,
    getCategoryStats,
    getDifficultyStats,
    getRecommendedPuzzle,
  };
}
