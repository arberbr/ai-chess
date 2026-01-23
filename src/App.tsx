import { useState } from 'react';
import { GameSetup } from '@/components/GameSetup';
import { Game } from '@/components/Game';
import { Lessons } from '@/components/Lessons';
import { LessonPlayer } from '@/components/LessonPlayer';
import { SavedGamesList } from '@/components/SavedGamesList';
import { PuzzleMode } from '@/components/PuzzleMode';
import { GameHistory } from '@/components/GameHistory';
import { GameReplay } from '@/components/GameReplay';
import { PlayerStatistics } from '@/components/PlayerStatistics';
import { AchievementBadges } from '@/components/AchievementBadges';
import { GameSettings, AnimationSettings, SoundSettings, DEFAULT_SOUND_SETTINGS, SavedGame, CompletedGame } from '@/types/chess';
import { useBoardTheme } from '@/hooks/useBoardTheme';

// Safe localStorage getter with error handling
function safeGetFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved) as T;
    }
  } catch (error) {
    console.warn(`Failed to read ${key} from localStorage:`, error);
  }
  return defaultValue;
}

// Safe localStorage setter with error handling
function safeSetToStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Failed to save ${key} to localStorage:`, error);
    return false;
  }
}

type AppState =
  | { view: 'setup' }
  | { view: 'game'; settings: GameSettings; apiKey: string; animationSettings: AnimationSettings; soundSettings: SoundSettings; savedGame?: SavedGame; initialFen?: string }
  | { view: 'lessons' }
  | { view: 'lesson-player'; lessonId: string }
  | { view: 'saved-games' }
  | { view: 'puzzles' }
  | { view: 'game-history' }
  | { view: 'game-replay'; game: CompletedGame }
  | { view: 'statistics' }
  | { view: 'achievements' };

const DEFAULT_ANIMATION_SETTINGS: AnimationSettings = {
  enabled: true,
  speed: 'normal',
};

function App() {
  const [appState, setAppState] = useState<AppState>({ view: 'setup' });
  const [animationSettings, setAnimationSettings] = useState<AnimationSettings>(() => {
    return safeGetFromStorage('animation_settings', DEFAULT_ANIMATION_SETTINGS);
  });
  const [soundSettings, setSoundSettings] = useState<SoundSettings>(() => {
    return safeGetFromStorage('sound_settings', DEFAULT_SOUND_SETTINGS);
  });

  // Board theme management
  const {
    themeSettings,
    boardTheme,
    pieceSet,
    setBoardTheme,
    setPieceSet,
    setCoordinateDisplay,
    resetToDefaults: resetThemeToDefaults,
  } = useBoardTheme();

  const handleStartGame = (settings: GameSettings, apiKey: string) => {
    setAppState({ view: 'game', settings, apiKey, animationSettings, soundSettings });
  };

  const handleStartGameFromFen = (settings: GameSettings, apiKey: string, fen: string) => {
    setAppState({ view: 'game', settings, apiKey, animationSettings, soundSettings, initialFen: fen });
  };

  const handleBackToSetup = () => {
    setAppState({ view: 'setup' });
  };

  const handleGoToLessons = () => {
    setAppState({ view: 'lessons' });
  };

  const handleGoToSavedGames = () => {
    setAppState({ view: 'saved-games' });
  };

  const handleGoToPuzzles = () => {
    setAppState({ view: 'puzzles' });
  };

  const handleGoToGameHistory = () => {
    setAppState({ view: 'game-history' });
  };

  const handleGoToStatistics = () => {
    setAppState({ view: 'statistics' });
  };

  const handleGoToAchievements = () => {
    setAppState({ view: 'achievements' });
  };

  const handleReplayGame = (game: CompletedGame) => {
    setAppState({ view: 'game-replay', game });
  };

  const handleImportPgn = (moves: string[]) => {
    // Create a pseudo-CompletedGame for replay
    const importedGame: CompletedGame = {
      id: `imported-${Date.now()}`,
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      moveHistory: moves,
      settings: {
        mode: 'human-vs-ai',
        whitePlayer: { type: 'human' },
        blackPlayer: { type: 'human' },
        timeControl: { type: 'none', initialTimeMs: 0, incrementMs: 0 },
      },
      result: 'Imported game',
      winner: 'draw' as const,
      resultType: 'unknown',
      timestamp: Date.now(),
      durationMs: 0,
      openingName: undefined,
      moveCount: moves.length,
    };
    setAppState({ view: 'game-replay', game: importedGame });
  };

  const handleLoadSavedGame = (savedGame: SavedGame) => {
    // API key is stored as plain string, not JSON
    let apiKey = '';
    try {
      apiKey = localStorage.getItem('openrouter_api_key') || '';
    } catch (error) {
      console.warn('Failed to read API key from localStorage:', error);
    }
    setAppState({
      view: 'game',
      settings: savedGame.settings,
      apiKey,
      animationSettings,
      soundSettings,
      savedGame,
    });
  };

  const handleStartLesson = (lessonId: string) => {
    setAppState({ view: 'lesson-player', lessonId });
  };

  const handleLessonComplete = () => {
    setAppState({ view: 'lessons' });
  };

  const handleAnimationSettingsChange = (newSettings: AnimationSettings) => {
    setAnimationSettings(newSettings);
    safeSetToStorage('animation_settings', newSettings);
  };

  const handleSoundSettingsChange = (newSettings: SoundSettings) => {
    setSoundSettings(newSettings);
    safeSetToStorage('sound_settings', newSettings);
  };

  if (appState.view === 'game') {
    return (
      <Game
        settings={appState.settings}
        animationSettings={appState.animationSettings}
        soundSettings={appState.soundSettings}
        apiKey={appState.apiKey}
        onBackToSetup={handleBackToSetup}
        boardTheme={boardTheme}
        pieceSet={pieceSet}
        coordinateDisplay={themeSettings.coordinateDisplay}
        savedGame={appState.savedGame}
        initialFen={appState.initialFen}
      />
    );
  }

  if (appState.view === 'saved-games') {
    return (
      <SavedGamesList
        onBack={handleBackToSetup}
        onLoadGame={handleLoadSavedGame}
      />
    );
  }

  if (appState.view === 'lessons') {
    return (
      <Lessons
        onBack={handleBackToSetup}
        onStartLesson={handleStartLesson}
      />
    );
  }

  if (appState.view === 'lesson-player') {
    return (
      <LessonPlayer
        lessonId={appState.lessonId}
        onBack={handleGoToLessons}
        onComplete={handleLessonComplete}
        boardTheme={boardTheme}
        pieceSet={pieceSet}
      />
    );
  }

  if (appState.view === 'puzzles') {
    return (
      <PuzzleMode
        onBack={handleBackToSetup}
        boardTheme={boardTheme}
        pieceSet={pieceSet}
      />
    );
  }

  if (appState.view === 'game-history') {
    return (
      <GameHistory
        onBack={handleBackToSetup}
        onReplayGame={handleReplayGame}
      />
    );
  }

  if (appState.view === 'game-replay') {
    return (
      <GameReplay
        game={appState.game}
        onBack={handleGoToGameHistory}
        onPlayAgain={handleBackToSetup}
        boardTheme={boardTheme}
        pieceSet={pieceSet}
      />
    );
  }

  if (appState.view === 'statistics') {
    return (
      <PlayerStatistics
        onBack={handleBackToSetup}
      />
    );
  }

  if (appState.view === 'achievements') {
    return (
      <AchievementBadges
        onBack={handleBackToSetup}
      />
    );
  }

  return (
    <GameSetup
      onStartGame={handleStartGame}
      onStartGameFromFen={handleStartGameFromFen}
      onImportPgn={handleImportPgn}
      onGoToLessons={handleGoToLessons}
      onGoToSavedGames={handleGoToSavedGames}
      onGoToPuzzles={handleGoToPuzzles}
      onGoToGameHistory={handleGoToGameHistory}
      onGoToStatistics={handleGoToStatistics}
      onGoToAchievements={handleGoToAchievements}
      animationSettings={animationSettings}
      onAnimationSettingsChange={handleAnimationSettingsChange}
      soundSettings={soundSettings}
      onSoundSettingsChange={handleSoundSettingsChange}
      themeSettings={themeSettings}
      onBoardThemeChange={setBoardTheme}
      onPieceSetChange={setPieceSet}
      onCoordinateDisplayChange={setCoordinateDisplay}
      onThemeReset={resetThemeToDefaults}
    />
  );
}

export default App;
