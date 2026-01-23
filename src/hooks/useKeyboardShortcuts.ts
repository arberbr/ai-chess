import { useEffect, useCallback } from 'react';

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
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;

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
        shortcuts.onUndo?.();
        return;
      }

      // Ctrl/Cmd + Shift + Z = Redo (if implemented)
      // Not implemented for now

      // Escape = Back / Cancel
      if (e.key === 'Escape') {
        e.preventDefault();
        shortcuts.onBack?.();
        return;
      }

      // F = Flip board
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        shortcuts.onFlipBoard?.();
        return;
      }

      // H = Hint
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        shortcuts.onHint?.();
        return;
      }

      // Arrow keys for move navigation (in analysis/replay mode)
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) {
          shortcuts.onFirstMove?.();
        } else {
          shortcuts.onPreviousMove?.();
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) {
          shortcuts.onLastMove?.();
        } else {
          shortcuts.onNextMove?.();
        }
        return;
      }

      // Home = First move
      if (e.key === 'Home') {
        e.preventDefault();
        shortcuts.onFirstMove?.();
        return;
      }

      // End = Last move
      if (e.key === 'End') {
        e.preventDefault();
        shortcuts.onLastMove?.();
        return;
      }

      // C = Clear annotations
      if (e.key === 'c' || e.key === 'C') {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          shortcuts.onClearAnnotations?.();
          return;
        }
      }

      // E = Toggle evaluation
      if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        shortcuts.onToggleEvaluation?.();
        return;
      }

      // M = Toggle move history
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        shortcuts.onToggleMoveHistory?.();
        return;
      }

      // R = Reset/New game (with confirmation)
      if (e.key === 'r' || e.key === 'R') {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          shortcuts.onReset?.();
          return;
        }
      }
    },
    [enabled, shortcuts]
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
