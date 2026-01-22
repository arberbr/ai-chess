import { useState, useCallback, useRef, useEffect } from 'react';
import { SpectatorState, SpectatorSpeed, SPECTATOR_SPEED_DELAYS } from '../types/chess';

interface UseSpectatorControlsOptions {
  enabled: boolean; // Only active for AI vs AI mode
  onStep?: () => void; // Called when a step is requested in step mode
}

interface UseSpectatorControlsReturn {
  spectatorState: SpectatorState;
  pause: () => void;
  resume: () => void;
  togglePause: () => void;
  setSpeed: (speed: SpectatorSpeed) => void;
  cycleSpeed: () => void;
  enterStepMode: () => void;
  exitStepMode: () => void;
  toggleStepMode: () => void;
  requestStep: () => void;
  consumeStep: () => boolean; // Returns true if a step was pending and consumed
  getDelay: () => number; // Get current delay based on speed
  shouldProceed: () => boolean; // Check if AI should proceed with next move
}

const DEFAULT_SPECTATOR_STATE: SpectatorState = {
  isPaused: false,
  speed: 'normal',
  isStepMode: false,
  pendingStep: false,
};

export function useSpectatorControls({
  enabled,
  onStep,
}: UseSpectatorControlsOptions): UseSpectatorControlsReturn {
  const [spectatorState, setSpectatorState] = useState<SpectatorState>(DEFAULT_SPECTATOR_STATE);
  const stepCallbackRef = useRef(onStep);

  // Keep the callback ref updated
  useEffect(() => {
    stepCallbackRef.current = onStep;
  }, [onStep]);

  const pause = useCallback(() => {
    if (!enabled) return;
    setSpectatorState(prev => ({ ...prev, isPaused: true }));
  }, [enabled]);

  const resume = useCallback(() => {
    if (!enabled) return;
    setSpectatorState(prev => ({ ...prev, isPaused: false }));
  }, [enabled]);

  const togglePause = useCallback(() => {
    if (!enabled) return;
    setSpectatorState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  }, [enabled]);

  const setSpeed = useCallback((speed: SpectatorSpeed) => {
    if (!enabled) return;
    setSpectatorState(prev => ({ ...prev, speed }));
  }, [enabled]);

  const cycleSpeed = useCallback(() => {
    if (!enabled) return;
    const speeds: SpectatorSpeed[] = ['slow', 'normal', 'fast'];
    setSpectatorState(prev => {
      const currentIndex = speeds.indexOf(prev.speed);
      const nextIndex = (currentIndex + 1) % speeds.length;
      return { ...prev, speed: speeds[nextIndex] };
    });
  }, [enabled]);

  const enterStepMode = useCallback(() => {
    if (!enabled) return;
    setSpectatorState(prev => ({
      ...prev,
      isStepMode: true,
      isPaused: true, // Pause when entering step mode
      pendingStep: false,
    }));
  }, [enabled]);

  const exitStepMode = useCallback(() => {
    if (!enabled) return;
    setSpectatorState(prev => ({
      ...prev,
      isStepMode: false,
      pendingStep: false,
    }));
  }, [enabled]);

  const toggleStepMode = useCallback(() => {
    if (!enabled) return;
    setSpectatorState(prev => {
      if (prev.isStepMode) {
        // Exiting step mode
        return {
          ...prev,
          isStepMode: false,
          pendingStep: false,
        };
      } else {
        // Entering step mode
        return {
          ...prev,
          isStepMode: true,
          isPaused: true,
          pendingStep: false,
        };
      }
    });
  }, [enabled]);

  const requestStep = useCallback(() => {
    if (!enabled || !spectatorState.isStepMode) return;
    setSpectatorState(prev => ({ ...prev, pendingStep: true }));
    if (stepCallbackRef.current) {
      stepCallbackRef.current();
    }
  }, [enabled, spectatorState.isStepMode]);

  const consumeStep = useCallback((): boolean => {
    if (!enabled || !spectatorState.pendingStep) return false;
    setSpectatorState(prev => ({ ...prev, pendingStep: false }));
    return true;
  }, [enabled, spectatorState.pendingStep]);

  const getDelay = useCallback((): number => {
    return SPECTATOR_SPEED_DELAYS[spectatorState.speed];
  }, [spectatorState.speed]);

  const shouldProceed = useCallback((): boolean => {
    if (!enabled) return true; // If not enabled, always proceed

    // In step mode, only proceed if there's a pending step
    if (spectatorState.isStepMode) {
      return spectatorState.pendingStep;
    }

    // In normal mode, proceed only if not paused
    return !spectatorState.isPaused;
  }, [enabled, spectatorState.isPaused, spectatorState.isStepMode, spectatorState.pendingStep]);

  return {
    spectatorState,
    pause,
    resume,
    togglePause,
    setSpeed,
    cycleSpeed,
    enterStepMode,
    exitStepMode,
    toggleStepMode,
    requestStep,
    consumeStep,
    getDelay,
    shouldProceed,
  };
}
