import { useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import { HintState, HintMove, Square, DEFAULT_MAX_HINTS } from '../types/chess';
import { getLegalMoves } from '../utils/chess';
import { getAIMove } from '../utils/openrouter';

interface UseHintsOptions {
  apiKey: string;
  maxHints?: number;
}

interface UseHintsReturn {
  hintState: HintState;
  requestHint: (chess: Chess) => Promise<void>;
  clearHint: () => void;
  resetHints: () => void;
  canRequestHint: boolean;
}

export function useHints({
  apiKey,
  maxHints = DEFAULT_MAX_HINTS,
}: UseHintsOptions): UseHintsReturn {
  const [hintState, setHintState] = useState<HintState>({
    hintsUsed: 0,
    maxHints,
    currentHint: null,
    isRequestingHint: false,
  });

  const canRequestHint = hintState.hintsUsed < hintState.maxHints && !hintState.isRequestingHint;

  const requestHint = useCallback(async (chess: Chess) => {
    if (!canRequestHint) return;

    setHintState(prev => ({
      ...prev,
      isRequestingHint: true,
      currentHint: null,
    }));

    try {
      const fen = chess.fen();
      const legalMoves = getLegalMoves(chess);

      if (legalMoves.length === 0) {
        setHintState(prev => ({
          ...prev,
          isRequestingHint: false,
        }));
        return;
      }

      // Use 'expert' difficulty for hints to get the best move suggestion
      const response = await getAIMove(apiKey, fen, legalMoves, 'expert');

      // Parse the UCI move to get from/to squares
      const uciMove = response.move;
      const from = uciMove.slice(0, 2) as Square;
      const to = uciMove.slice(2, 4) as Square;

      const hintMove: HintMove = { from, to };

      setHintState(prev => ({
        ...prev,
        hintsUsed: prev.hintsUsed + 1,
        currentHint: hintMove,
        isRequestingHint: false,
      }));
    } catch (error) {
      console.error('Error getting hint:', error);
      setHintState(prev => ({
        ...prev,
        isRequestingHint: false,
      }));
    }
  }, [apiKey, canRequestHint]);

  const clearHint = useCallback(() => {
    setHintState(prev => ({
      ...prev,
      currentHint: null,
    }));
  }, []);

  const resetHints = useCallback(() => {
    setHintState({
      hintsUsed: 0,
      maxHints,
      currentHint: null,
      isRequestingHint: false,
    });
  }, [maxHints]);

  return {
    hintState,
    requestHint,
    clearHint,
    resetHints,
    canRequestHint,
  };
}
