import { useRef, useEffect, useCallback } from 'react';

/**
 * Hook for managing timeouts with automatic cleanup on unmount.
 * Prevents memory leaks and state updates after component unmount.
 */
export function useCleanupTimeouts() {
  const isMountedRef = useRef(true);
  const timeoutRefs = useRef<Map<string, number>>(new Map());

  // Track mount state
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // Clear all tracked timeouts on unmount
      timeoutRefs.current.forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
      timeoutRefs.current.clear();
    };
  }, []);

  /**
   * Check if component is still mounted
   */
  const isMounted = useCallback(() => isMountedRef.current, []);

  /**
   * Set a timeout that will be automatically cleared on unmount.
   * If a timeout with the same key exists, it will be cleared first.
   */
  const setTrackedTimeout = useCallback(
    (key: string, callback: () => void, delay: number): number => {
      // Clear existing timeout with same key
      const existingId = timeoutRefs.current.get(key);
      if (existingId !== undefined) {
        clearTimeout(existingId);
      }

      const timeoutId = window.setTimeout(() => {
        timeoutRefs.current.delete(key);
        if (isMountedRef.current) {
          callback();
        }
      }, delay);

      timeoutRefs.current.set(key, timeoutId);
      return timeoutId;
    },
    []
  );

  /**
   * Clear a specific tracked timeout by key
   */
  const clearTrackedTimeout = useCallback((key: string): void => {
    const timeoutId = timeoutRefs.current.get(key);
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
      timeoutRefs.current.delete(key);
    }
  }, []);

  /**
   * Clear all tracked timeouts
   */
  const clearAllTimeouts = useCallback((): void => {
    timeoutRefs.current.forEach((timeoutId) => {
      clearTimeout(timeoutId);
    });
    timeoutRefs.current.clear();
  }, []);

  /**
   * Execute callback only if component is still mounted
   */
  const safeExecute = useCallback(<T>(callback: () => T): T | undefined => {
    if (isMountedRef.current) {
      return callback();
    }
    return undefined;
  }, []);

  return {
    isMounted,
    setTrackedTimeout,
    clearTrackedTimeout,
    clearAllTimeouts,
    safeExecute,
  };
}

/**
 * Simple hook for tracking mount state only.
 * Use when you don't need timeout management.
 */
export function useMountedRef() {
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return isMountedRef;
}
