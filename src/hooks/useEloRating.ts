import { useState, useCallback } from 'react';
import {
  EloRating,
  loadEloRating,
  updateEloRating,
  resetEloRating,
  getRatingCategory,
  getPercentile,
} from '@/utils/eloRating';

interface UseEloRatingReturn {
  rating: EloRating;
  category: string;
  percentile: number;
  recordGameResult: (
    result: 'win' | 'loss' | 'draw',
    opponentDifficulty: string,
    opponentEngine?: string,
    gameId?: string
  ) => void;
  resetRating: () => void;
}

export function useEloRating(): UseEloRatingReturn {
  const [rating, setRating] = useState<EloRating>(() => loadEloRating());

  const recordGameResult = useCallback(
    (
      result: 'win' | 'loss' | 'draw',
      opponentDifficulty: string,
      opponentEngine?: string,
      gameId?: string
    ) => {
      const updated = updateEloRating(result, opponentDifficulty, opponentEngine, gameId);
      setRating(updated);
    },
    []
  );

  const resetRatingHandler = useCallback(() => {
    const reset = resetEloRating();
    setRating(reset);
  }, []);

  return {
    rating,
    category: getRatingCategory(rating.rating),
    percentile: getPercentile(rating.rating),
    recordGameResult,
    resetRating: resetRatingHandler,
  };
}
