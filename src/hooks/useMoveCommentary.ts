import { useState, useCallback, useRef, useEffect } from 'react';
import { generateMoveCommentary, MoveCommentary } from '@/utils/openrouter';
import { useMountedRef } from './useCleanupTimeouts';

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

  // Track mounted state to prevent state updates after unmount
  const isMountedRef = useMountedRef();
  // Use ref to access commentaries without adding to dependency array
  const commentariesRef = useRef(commentaries);

  useEffect(() => {
    commentariesRef.current = commentaries;
  }, [commentaries]);

  const setEnabled = useCallback((enabled: boolean) => {
    setIsEnabled(enabled);
    try {
      localStorage.setItem('chess_move_commentary_enabled', JSON.stringify(enabled));
    } catch (error) {
      // Storage error - log for debugging but don't disrupt user experience
      console.warn('Failed to save commentary preference to localStorage:', error);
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
      // Skip if already generated or loading (use ref to avoid stale closure)
      const existing = commentariesRef.current.get(moveIndex);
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

        // Only update state if still mounted
        if (!isMountedRef.current) return;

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
        // Only update state if still mounted
        if (!isMountedRef.current) return;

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
    [] // Removed commentaries dependency - using ref instead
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
