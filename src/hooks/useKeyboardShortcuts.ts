import { useEffect, useCallback, useRef } from 'react';

export interface KeyboardShortcuts {
  // Game controls
  onUndo?: () => void;
  onReset?: () => void;
  onFlipBoard?: () => void;
  onResign?: () => void;
  onOfferDraw?: () => void;
  onHint?: () => void;
  onBack?: () => void;

  // Navigation
  onFirstMove?: () => void;
  onPreviousMove?: () => void;
  onNextMove?: () => void;
  onLastMove?: () => void;

  // Annotation
  onClearAnnotations?: () => void;

  // UI toggles
  onToggleEvaluation?: () => void;
  onToggleMoveHistory?: () => void;
}

interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcuts;
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
}: UseKeyboardShortcutsOptions) {
  // Use ref to avoid recreating handler when shortcuts object changes
  // This prevents event listener re-registration on every render
  const shortcutsRef = useRef(shortcuts);

  // Keep shortcuts ref up to date
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  }, [shortcuts]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;

      const s = shortcutsRef.current;

      // Don't trigger shortcuts when typing in input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      // Ctrl/Cmd + Z = Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        s.onUndo?.();
        return;
      }

      // Ctrl/Cmd + Shift + Z = Redo (if implemented)
      // Not implemented for now

      // Escape = Back / Cancel
      if (e.key === 'Escape') {
        e.preventDefault();
        s.onBack?.();
        return;
      }

      // F = Flip board
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        s.onFlipBoard?.();
        return;
      }

      // H = Hint
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        s.onHint?.();
        return;
      }

      // Arrow keys for move navigation (in analysis/replay mode)
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) {
          s.onFirstMove?.();
        } else {
          s.onPreviousMove?.();
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) {
          s.onLastMove?.();
        } else {
          s.onNextMove?.();
        }
        return;
      }

      // Home = First move
      if (e.key === 'Home') {
        e.preventDefault();
        s.onFirstMove?.();
        return;
      }

      // End = Last move
      if (e.key === 'End') {
        e.preventDefault();
        s.onLastMove?.();
        return;
      }

      // C = Clear annotations
      if (e.key === 'c' || e.key === 'C') {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          s.onClearAnnotations?.();
          return;
        }
      }

      // E = Toggle evaluation
      if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        s.onToggleEvaluation?.();
        return;
      }

      // M = Toggle move history
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        s.onToggleMoveHistory?.();
        return;
      }

      // R = Reset/New game (with confirmation)
      if (e.key === 'r' || e.key === 'R') {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          s.onReset?.();
          return;
        }
      }
    },
    [enabled] // Removed shortcuts from deps - using ref instead
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}

// Keyboard shortcut labels for display
export const KEYBOARD_SHORTCUT_LABELS = {
  undo: 'Ctrl+Z',
  flipBoard: 'F',
  hint: 'H',
  back: 'Esc',
  previousMove: '←',
  nextMove: '→',
  firstMove: 'Ctrl+←',
  lastMove: 'Ctrl+→',
  clearAnnotations: 'C',
  toggleEvaluation: 'E',
  toggleMoveHistory: 'M',
  reset: 'R',
};
