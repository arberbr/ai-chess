import { useState, useEffect, useCallback, useMemo } from 'react';
import type { ThemeSettings, BoardThemeId, PieceSetId, BoardTheme, PieceSetConfig, CoordinateDisplay } from '../types/chess';
import { DEFAULT_THEME_SETTINGS } from '../types/chess';
import { getBoardTheme, getPieceSet } from '../data/themes';

const THEME_STORAGE_KEY = 'chess_theme_settings';

interface UseBoardThemeReturn {
  themeSettings: ThemeSettings;
  boardTheme: BoardTheme;
  pieceSet: PieceSetConfig;
  setBoardTheme: (themeId: BoardThemeId) => void;
  setPieceSet: (pieceSetId: PieceSetId) => void;
  setCoordinateDisplay: (display: CoordinateDisplay) => void;
  resetToDefaults: () => void;
}

function loadThemeSettings(): ThemeSettings {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Validate the parsed settings
      if (
        typeof parsed.boardTheme === 'string' &&
        typeof parsed.pieceSet === 'string'
      ) {
        // Handle migration: add coordinateDisplay if missing
        return {
          ...DEFAULT_THEME_SETTINGS,
          ...parsed,
        };
      }
    }
  } catch {
    // Invalid stored settings, use defaults
  }
  return DEFAULT_THEME_SETTINGS;
}

function saveThemeSettings(settings: ThemeSettings): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage might be full or disabled
  }
}

export function useBoardTheme(): UseBoardThemeReturn {
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(loadThemeSettings);

  // Persist settings whenever they change
  useEffect(() => {
    saveThemeSettings(themeSettings);
  }, [themeSettings]);

  const setBoardTheme = useCallback((themeId: BoardThemeId) => {
    setThemeSettings(prev => ({
      ...prev,
      boardTheme: themeId,
    }));
  }, []);

  const setPieceSet = useCallback((pieceSetId: PieceSetId) => {
    setThemeSettings(prev => ({
      ...prev,
      pieceSet: pieceSetId,
    }));
  }, []);

  const setCoordinateDisplay = useCallback((display: CoordinateDisplay) => {
    setThemeSettings(prev => ({
      ...prev,
      coordinateDisplay: display,
    }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setThemeSettings(DEFAULT_THEME_SETTINGS);
  }, []);

  // Get current theme and piece set configs
  const boardTheme = useMemo(() => getBoardTheme(themeSettings.boardTheme), [themeSettings.boardTheme]);
  const pieceSet = useMemo(() => getPieceSet(themeSettings.pieceSet), [themeSettings.pieceSet]);

  return {
    themeSettings,
    boardTheme,
    pieceSet,
    setBoardTheme,
    setPieceSet,
    setCoordinateDisplay,
    resetToDefaults,
  };
}

// Utility hook for just reading theme (no state management)
export function useThemeColors(themeId: BoardThemeId): BoardTheme {
  return useMemo(() => getBoardTheme(themeId), [themeId]);
}

// Utility hook for just reading piece set (no state management)
export function usePieceSetConfig(pieceSetId: PieceSetId): PieceSetConfig {
  return useMemo(() => getPieceSet(pieceSetId), [pieceSetId]);
}
