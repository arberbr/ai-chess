import { useRef, useCallback, useState } from 'react';

interface SwipeState {
  isSwiping: boolean;
  direction: 'left' | 'right' | 'up' | 'down' | null;
  distance: number;
}

interface UseSwipeGestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
  disabled?: boolean;
}

interface UseSwipeGestureReturn {
  swipeState: SwipeState;
  handlers: {
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: (e: React.TouchEvent) => void;
  };
}

export function useSwipeGesture({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  threshold = 50,
  disabled = false,
}: UseSwipeGestureOptions): UseSwipeGestureReturn {
  const [swipeState, setSwipeState] = useState<SwipeState>({
    isSwiping: false,
    direction: null,
    distance: 0,
  });

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const touchCurrent = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) return;

      const touch = e.touches[0];
      touchStart.current = { x: touch.clientX, y: touch.clientY };
      touchCurrent.current = { x: touch.clientX, y: touch.clientY };

      setSwipeState({
        isSwiping: true,
        direction: null,
        distance: 0,
      });
    },
    [disabled]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || !touchStart.current) return;

      const touch = e.touches[0];
      touchCurrent.current = { x: touch.clientX, y: touch.clientY };

      const deltaX = touch.clientX - touchStart.current.x;
      const deltaY = touch.clientY - touchStart.current.y;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      let direction: 'left' | 'right' | 'up' | 'down' | null = null;
      let distance = 0;

      if (absX > absY) {
        direction = deltaX > 0 ? 'right' : 'left';
        distance = absX;
      } else {
        direction = deltaY > 0 ? 'down' : 'up';
        distance = absY;
      }

      setSwipeState({
        isSwiping: true,
        direction,
        distance,
      });
    },
    [disabled]
  );

  const handleTouchEnd = useCallback(
    (_e: React.TouchEvent) => {
      if (disabled || !touchStart.current || !touchCurrent.current) {
        setSwipeState({ isSwiping: false, direction: null, distance: 0 });
        return;
      }

      const deltaX = touchCurrent.current.x - touchStart.current.x;
      const deltaY = touchCurrent.current.y - touchStart.current.y;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      // Determine if it was a horizontal or vertical swipe
      if (absX > absY && absX > threshold) {
        if (deltaX > 0) {
          onSwipeRight?.();
        } else {
          onSwipeLeft?.();
        }
      } else if (absY > absX && absY > threshold) {
        if (deltaY > 0) {
          onSwipeDown?.();
        } else {
          onSwipeUp?.();
        }
      }

      // Reset state
      touchStart.current = null;
      touchCurrent.current = null;
      setSwipeState({ isSwiping: false, direction: null, distance: 0 });
    },
    [disabled, threshold, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown]
  );

  return {
    swipeState,
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}
