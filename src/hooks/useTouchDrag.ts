import { useState, useCallback, useRef, useEffect } from 'react';
import { Square } from '@/types/chess';

interface DragState {
  isDragging: boolean;
  piece: string | null;
  sourceSquare: Square | null;
  currentPosition: { x: number; y: number } | null;
  startPosition: { x: number; y: number } | null;
}

interface UseTouchDragOptions {
  onDragStart?: (square: Square) => void;
  onDragEnd?: (sourceSquare: Square, targetSquare: Square | null) => void;
  onTap?: (square: Square) => void;
  disabled?: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  flipped?: boolean;
}

interface UseTouchDragReturn {
  dragState: DragState;
  handleTouchStart: (e: React.TouchEvent, square: Square, piece: string | null) => void;
  handleTouchMove: (e: React.TouchEvent) => void;
  handleTouchEnd: (e: React.TouchEvent) => void;
  isTouchDevice: boolean;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export function useTouchDrag({
  onDragStart,
  onDragEnd,
  onTap,
  disabled = false,
  boardRef,
  flipped = false,
}: UseTouchDragOptions): UseTouchDragReturn {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    piece: null,
    sourceSquare: null,
    currentPosition: null,
    startPosition: null,
  });

  const touchStartTime = useRef<number>(0);
  const touchMoved = useRef<boolean>(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check if device supports touch
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  const getSquareFromPosition = useCallback(
    (x: number, y: number): Square | null => {
      if (!boardRef.current) return null;

      const board = boardRef.current;
      const rect = board.getBoundingClientRect();

      // Check if position is within board bounds
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
        return null;
      }

      const squareSize = rect.width / 8;
      let col = Math.floor((x - rect.left) / squareSize);
      let row = Math.floor((y - rect.top) / squareSize);

      // Clamp values
      col = Math.max(0, Math.min(7, col));
      row = Math.max(0, Math.min(7, row));

      // Account for flipped board
      if (flipped) {
        col = 7 - col;
        row = 7 - row;
      }

      const file = FILES[col];
      const rank = 8 - row;

      return `${file}${rank}` as Square;
    },
    [boardRef, flipped]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent, square: Square, piece: string | null) => {
      if (disabled) return;

      const touch = e.touches[0];
      touchStartTime.current = Date.now();
      touchMoved.current = false;

      const position = { x: touch.clientX, y: touch.clientY };

      // Only start drag if there's a piece
      if (piece) {
        // Clear any existing long press timer
        if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
        }

        setDragState({
          isDragging: true,
          piece,
          sourceSquare: square,
          currentPosition: position,
          startPosition: position,
        });

        onDragStart?.(square);
      } else {
        setDragState({
          isDragging: false,
          piece: null,
          sourceSquare: square,
          currentPosition: position,
          startPosition: position,
        });
      }
    },
    [disabled, onDragStart]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) return;

      const touch = e.touches[0];
      const position = { x: touch.clientX, y: touch.clientY };

      // Check if user has moved significantly
      if (dragState.startPosition) {
        const dx = position.x - dragState.startPosition.x;
        const dy = position.y - dragState.startPosition.y;
        if (Math.sqrt(dx * dx + dy * dy) > 10) {
          touchMoved.current = true;
        }
      }

      if (dragState.isDragging) {
        e.preventDefault(); // Prevent scrolling while dragging
        setDragState((prev) => ({
          ...prev,
          currentPosition: position,
        }));
      }
    },
    [disabled, dragState.isDragging, dragState.startPosition]
  );

  const handleTouchEnd = useCallback(
    (_e: React.TouchEvent) => {
      if (disabled) return;

      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }

      const touchDuration = Date.now() - touchStartTime.current;
      const wasTap = touchDuration < 200 && !touchMoved.current;

      if (dragState.isDragging && dragState.sourceSquare) {
        // Get the target square from the last touch position
        let targetSquare: Square | null = null;

        if (dragState.currentPosition) {
          targetSquare = getSquareFromPosition(
            dragState.currentPosition.x,
            dragState.currentPosition.y
          );
        }

        // If it was a quick tap without movement, treat as tap
        if (wasTap) {
          onTap?.(dragState.sourceSquare);
        } else {
          // It was a drag
          onDragEnd?.(dragState.sourceSquare, targetSquare);
        }
      } else if (wasTap && dragState.sourceSquare) {
        // Tap on empty square
        onTap?.(dragState.sourceSquare);
      }

      // Reset drag state
      setDragState({
        isDragging: false,
        piece: null,
        sourceSquare: null,
        currentPosition: null,
        startPosition: null,
      });
    },
    [disabled, dragState, getSquareFromPosition, onDragEnd, onTap]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
      }
    };
  }, []);

  return {
    dragState,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    isTouchDevice,
  };
}
