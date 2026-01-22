import { useState, useCallback, useRef, useEffect } from 'react';
import { PieceColor, TimeControlSettings, ClockState } from '../types/chess';

interface InitialClockState {
  whiteTimeMs: number;
  blackTimeMs: number;
}

interface UseChessClockOptions {
  timeControl: TimeControlSettings;
  initialClockState?: InitialClockState;
  onTimeOut?: (color: PieceColor) => void;
}

interface UseChessClockReturn {
  clockState: ClockState;
  startClock: (player: PieceColor) => void;
  stopClock: () => void;
  switchPlayer: (newActivePlayer: PieceColor) => void;
  resetClock: () => void;
  addIncrement: (player: PieceColor) => void;
  isTimeControlEnabled: boolean;
}

const TICK_INTERVAL_MS = 100; // Update every 100ms for smooth display

export function useChessClock({
  timeControl,
  initialClockState,
  onTimeOut,
}: UseChessClockOptions): UseChessClockReturn {
  const isTimeControlEnabled = timeControl.type !== 'none' && timeControl.initialTimeMs > 0;

  const [clockState, setClockState] = useState<ClockState>(() => ({
    whiteTimeMs: initialClockState?.whiteTimeMs ?? timeControl.initialTimeMs,
    blackTimeMs: initialClockState?.blackTimeMs ?? timeControl.initialTimeMs,
    activePlayer: null,
    isRunning: false,
  }));

  const intervalRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);
  const onTimeOutRef = useRef(onTimeOut);

  // Keep callback ref up to date
  useEffect(() => {
    onTimeOutRef.current = onTimeOut;
  }, [onTimeOut]);

  // Clear interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Main timer tick effect
  useEffect(() => {
    if (!isTimeControlEnabled || !clockState.isRunning || !clockState.activePlayer) {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    lastTickRef.current = Date.now();

    intervalRef.current = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTickRef.current;
      lastTickRef.current = now;

      setClockState((prev) => {
        if (!prev.isRunning || !prev.activePlayer) return prev;

        const timeKey = prev.activePlayer === 'w' ? 'whiteTimeMs' : 'blackTimeMs';
        const newTime = Math.max(0, prev[timeKey] - elapsed);

        // Check for timeout
        if (newTime === 0 && onTimeOutRef.current) {
          // Schedule the callback to run after state update
          setTimeout(() => onTimeOutRef.current?.(prev.activePlayer!), 0);
          return {
            ...prev,
            [timeKey]: 0,
            isRunning: false,
          };
        }

        return {
          ...prev,
          [timeKey]: newTime,
        };
      });
    }, TICK_INTERVAL_MS);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isTimeControlEnabled, clockState.isRunning, clockState.activePlayer]);

  const startClock = useCallback(
    (player: PieceColor) => {
      if (!isTimeControlEnabled) return;

      setClockState((prev) => ({
        ...prev,
        activePlayer: player,
        isRunning: true,
      }));
    },
    [isTimeControlEnabled]
  );

  const stopClock = useCallback(() => {
    setClockState((prev) => ({
      ...prev,
      isRunning: false,
    }));
  }, []);

  const switchPlayer = useCallback(
    (newActivePlayer: PieceColor) => {
      if (!isTimeControlEnabled) return;

      // Add increment to the player who just moved (the opposite of newActivePlayer)
      const justMoved = newActivePlayer === 'w' ? 'b' : 'w';

      setClockState((prev) => {
        const timeKey = justMoved === 'w' ? 'whiteTimeMs' : 'blackTimeMs';
        return {
          ...prev,
          [timeKey]: prev[timeKey] + timeControl.incrementMs,
          activePlayer: newActivePlayer,
          isRunning: true,
        };
      });
    },
    [isTimeControlEnabled, timeControl.incrementMs]
  );

  const addIncrement = useCallback(
    (player: PieceColor) => {
      if (!isTimeControlEnabled || timeControl.incrementMs === 0) return;

      setClockState((prev) => {
        const timeKey = player === 'w' ? 'whiteTimeMs' : 'blackTimeMs';
        return {
          ...prev,
          [timeKey]: prev[timeKey] + timeControl.incrementMs,
        };
      });
    },
    [isTimeControlEnabled, timeControl.incrementMs]
  );

  const resetClock = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setClockState({
      whiteTimeMs: timeControl.initialTimeMs,
      blackTimeMs: timeControl.initialTimeMs,
      activePlayer: null,
      isRunning: false,
    });
  }, [timeControl.initialTimeMs]);

  return {
    clockState,
    startClock,
    stopClock,
    switchPlayer,
    resetClock,
    addIncrement,
    isTimeControlEnabled,
  };
}
