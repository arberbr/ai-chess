import { useState, useCallback } from 'react';
import { generateMoveCommentary, MoveCommentary } from '@/utils/openrouter';

interface UseMoveCommentaryReturn {
  commentaries: Map<number, MoveCommentary>;
  isEnabled: boolean;
  setEnabled: (enabled: boolean) => void;
  generateCommentary: (
    apiKey: string,
    fen: string,
    move: string,
    moveSan: string,
    moveIndex: number,
    isWhiteMove: boolean
  ) => Promise<void>;
  getCommentary: (moveIndex: number) => MoveCommentary | undefined;
  clearCommentaries: () => void;
}

export function useMoveCommentary(): UseMoveCommentaryReturn {
  const [commentaries, setCommentaries] = useState<Map<number, MoveCommentary>>(
    new Map()
  );
  const [isEnabled, setIsEnabled] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('chess_move_commentary_enabled');
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });

  const setEnabled = useCallback((enabled: boolean) => {
    setIsEnabled(enabled);
    try {
      localStorage.setItem('chess_move_commentary_enabled', JSON.stringify(enabled));
    } catch {
      // Storage error, ignore
    }
  }, []);

  const generateCommentary = useCallback(
    async (
      apiKey: string,
      fen: string,
      move: string,
      moveSan: string,
      moveIndex: number,
      isWhiteMove: boolean
    ) => {
      // Skip if already generated or loading
      const existing = commentaries.get(moveIndex);
      if (existing && !existing.error) {
        return;
      }

      // Calculate move number (1-based, each full move has white and black)
      const moveNumber = Math.floor(moveIndex / 2) + 1;

      // Set loading state
      setCommentaries((prev) => {
        const next = new Map(prev);
        next.set(moveIndex, {
          move: moveSan,
          commentary: '',
          isLoading: true,
        });
        return next;
      });

      try {
        const commentary = await generateMoveCommentary(
          apiKey,
          fen,
          move,
          moveSan,
          moveNumber,
          isWhiteMove
        );

        setCommentaries((prev) => {
          const next = new Map(prev);
          next.set(moveIndex, {
            move: moveSan,
            commentary,
            isLoading: false,
          });
          return next;
        });
      } catch (error) {
        setCommentaries((prev) => {
          const next = new Map(prev);
          next.set(moveIndex, {
            move: moveSan,
            commentary: '',
            isLoading: false,
            error: error instanceof Error ? error.message : 'Failed to generate commentary',
          });
          return next;
        });
      }
    },
    [commentaries]
  );

  const getCommentary = useCallback(
    (moveIndex: number): MoveCommentary | undefined => {
      return commentaries.get(moveIndex);
    },
    [commentaries]
  );

  const clearCommentaries = useCallback(() => {
    setCommentaries(new Map());
  }, []);

  return {
    commentaries,
    isEnabled,
    setEnabled,
    generateCommentary,
    getCommentary,
    clearCommentaries,
  };
}
