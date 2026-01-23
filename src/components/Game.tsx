import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { Chess } from 'chess.js';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { ChessBoard } from '@/components/ChessBoard';
import { GameStatus } from '@/components/GameStatus';
import { MoveHistory } from '@/components/MoveHistory';
import { CapturedPieces } from '@/components/CapturedPieces';
import { PositionEvaluation } from '@/components/PositionEvaluation';
import { AnalysisMode } from '@/components/AnalysisMode';
import { ChessClock } from '@/components/ChessClock';
import { IllegalMoveFeedback } from '@/components/IllegalMoveFeedback';
import { PromotionModal } from '@/components/PromotionModal';
import { useChessGame } from '@/hooks/useChessGame';
import { useHints } from '@/hooks/useHints';
import { useChessClock } from '@/hooks/useChessClock';
import { usePositionEvaluation } from '@/hooks/usePositionEvaluation';
import { useSpectatorControls } from '@/hooks/useSpectatorControls';
import { SpectatorControls } from '@/components/SpectatorControls';
import { GameSettings, PieceColor, PieceType, AnimationSettings, SoundSettings, DEFAULT_SOUND_SETTINGS, Square, IllegalMoveInfo, BoardTheme, PieceSetConfig, SavedGame, CoordinateDisplay } from '@/types/chess';
import { useSound } from '@/hooks/useSound';
import { MoveResult } from '@/hooks/useChessGame';
import { ArrowLeft, RotateCcw, Undo2, Bot, User, Search, Lightbulb, Flag, Handshake, RefreshCw, Clock, ChevronDown, ChevronUp, Menu, BarChart3, Activity, Save, Download } from 'lucide-react';
import { ModelStats } from '@/components/ModelStats';
import { saveGameRecord } from '@/utils/modelStats';
import { saveGame, updateSavedGame } from '@/utils/savedGames';
import { saveCompletedGame, getCompletedGames } from '@/utils/completedGames';
import { downloadPGN } from '@/utils/pgnExport';
import { getBoardTheme, getPieceSet } from '@/data/themes';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementNotification } from '@/components/AchievementNotification';
import { useBoardAnnotations } from '@/hooks/useBoardAnnotations';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useEloRating } from '@/hooks/useEloRating';
import { useMoveCommentary } from '@/hooks/useMoveCommentary';
import { MoveCommentaryDisplay } from '@/components/MoveCommentaryDisplay';

// Default theme and piece set
const defaultBoardTheme = getBoardTheme('classic');
const defaultPieceSet = getPieceSet('classical');

interface GameProps {
  settings: GameSettings;
  animationSettings: AnimationSettings;
  soundSettings?: SoundSettings;
  apiKey: string;
  onBackToSetup: () => void;
  boardTheme?: BoardTheme;
  pieceSet?: PieceSetConfig;
  coordinateDisplay?: CoordinateDisplay;
  savedGame?: SavedGame;
  initialFen?: string;
}

// Initial piece counts for a standard chess game
const INITIAL_PIECES: Record<PieceType, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

export const Game: React.FC<GameProps> = ({
  settings,
  animationSettings,
  soundSettings = DEFAULT_SOUND_SETTINGS,
  apiKey,
  onBackToSetup,
  boardTheme = defaultBoardTheme,
  pieceSet = defaultPieceSet,
  coordinateDisplay = 'outside',
  savedGame,
  initialFen,
}) => {
  const [gameResult, setGameResult] = useState<string | null>(savedGame?.result || null);
  const [isAnalysisMode, setIsAnalysisMode] = useState(false);
  const [savedMoveHistory, setSavedMoveHistory] = useState<string[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showMoveHistory, setShowMoveHistory] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [statsRefreshTrigger, setStatsRefreshTrigger] = useState(0);
  const [showEvaluation, setShowEvaluation] = useState(true);
  const [currentSavedGameId, setCurrentSavedGameId] = useState<string | null>(savedGame?.id || null);
  const [saveGameName, setSaveGameName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const chessRef = useRef<Chess>(new Chess());
  const gameStartTimeRef = useRef<number>(Date.now());

  // Timeout refs for cleanup to prevent memory leaks
  const dragMoveTimeoutRef = useRef<number | null>(null);
  const saveMessageTimeoutRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  // Cleanup timeouts on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (dragMoveTimeoutRef.current !== null) {
        clearTimeout(dragMoveTimeoutRef.current);
      }
      if (saveMessageTimeoutRef.current !== null) {
        clearTimeout(saveMessageTimeoutRef.current);
      }
    };
  }, []);

  // Sound effects
  const { playSound, playMoveSound } = useSound({ settings: soundSettings });

  // Achievement system
  const {
    recentUnlocks,
    checkForNewAchievements,
    dismissUnlockNotification,
    clearNewAchievementFlags,
  } = useAchievements();

  // Board annotations (arrows and highlights)
  const {
    annotations,
    addArrow,
    addHighlight,
    clearAnnotations,
  } = useBoardAnnotations();

  // ELO rating system
  const { recordGameResult: recordEloResult } = useEloRating();

  // Move commentary system
  const {
    isEnabled: commentaryEnabled,
    setEnabled: setCommentaryEnabled,
    generateCommentary,
    getCommentary,
    clearCommentaries,
  } = useMoveCommentary();

  // Track the current opening name ref for timeout saves
  const lastOpeningNameRef = useRef<string | undefined>(undefined);

  // Handle time forfeit
  const handleTimeOut = useCallback((color: PieceColor) => {
    const winner = color === 'w' ? 'Black' : 'White';
    const result = `${winner} wins on time!`;
    setGameResult(result);

    try {
      playSound('gameEnd');
    } catch (error) {
      console.warn('Failed to play game end sound:', error);
    }

    // Auto-save completed game to history
    try {
      saveCompletedGame(
        chessRef.current.fen(),
        chessRef.current.history(),
        settings,
        result,
        lastOpeningNameRef.current,
        gameStartTimeRef.current
      );
    } catch (error) {
      console.error('Failed to save completed game on timeout:', error);
    }
  }, [playSound, settings]);

  // Handle move completion for sound effects
  const handleMoveComplete = useCallback((result: MoveResult) => {
    if (result.isDraw) {
      playSound('draw');
    } else {
      playMoveSound(result.isCapture, result.isCheck, result.isCheckmate);
    }
  }, [playSound, playMoveSound]);

  // Handle illegal move attempts
  const handleIllegalMove = useCallback((_info: IllegalMoveInfo) => {
    playSound('illegal');
  }, [playSound]);

  // Initialize chess clock with saved state if available
  const {
    clockState,
    startClock,
    stopClock,
    switchPlayer,
    resetClock,
    isTimeControlEnabled,
  } = useChessClock({
    timeControl: settings.timeControl,
    initialClockState: savedGame?.clockState,
    onTimeOut: handleTimeOut,
  });

  const handleGameEnd = useCallback((result: string, openingName?: string) => {
    stopClock();
    setGameResult(result);

    // Play appropriate game end sound (checkmate/draw sounds are played via onMoveComplete)
    if (result.includes('resignation') || result.includes('time')) {
      try {
        playSound('gameEnd');
      } catch (error) {
        console.warn('Failed to play game end sound:', error);
      }
    }

    // Save game record for AI vs AI games with model selection
    if (settings.mode === 'ai-vs-ai' && settings.whitePlayer.model && settings.blackPlayer.model) {
      let gameResult: 'white' | 'black' | 'draw' = 'draw';
      if (result.toLowerCase().includes('white wins')) {
        gameResult = 'white';
      } else if (result.toLowerCase().includes('black wins')) {
        gameResult = 'black';
      }

      try {
        saveGameRecord({
          whiteModel: settings.whitePlayer.model,
          whiteModelName: settings.whitePlayer.modelName || 'Unknown',
          blackModel: settings.blackPlayer.model,
          blackModelName: settings.blackPlayer.modelName || 'Unknown',
          result: gameResult,
          moves: chessRef.current.history().length,
        });
        setStatsRefreshTrigger(prev => prev + 1);
      } catch (error) {
        console.error('Failed to save game record:', error);
      }
    }

    // Auto-save completed game to history
    let completedGame;
    try {
      completedGame = saveCompletedGame(
        chessRef.current.fen(),
        chessRef.current.history(),
        settings,
        result,
        openingName,
        gameStartTimeRef.current
      );
    } catch (error) {
      console.error('Failed to save completed game:', error);
      return; // Can't continue without completed game for achievements/ELO
    }

    // Check for new achievements after game completion
    if (settings.mode === 'human-vs-ai') {
      // Small delay to ensure localStorage is updated
      setTimeout(() => {
        try {
          checkForNewAchievements(completedGame);
        } catch (error) {
          console.error('Failed to check achievements:', error);
        }
      }, 100);

      // Record ELO rating change for human vs AI games
      const humanColor = settings.whitePlayer.type === 'human' ? 'white' : 'black';
      const aiPlayer = humanColor === 'white' ? settings.blackPlayer : settings.whitePlayer;
      const aiDifficulty = aiPlayer.stockfishLevel || aiPlayer.difficulty || 'intermediate';
      const aiEngine = aiPlayer.engine;

      let eloResult: 'win' | 'loss' | 'draw' = 'draw';
      if (result.toLowerCase().includes(`${humanColor} wins`)) {
        eloResult = 'win';
      } else if (result.toLowerCase().includes('wins') && !result.toLowerCase().includes(`${humanColor} wins`)) {
        eloResult = 'loss';
      }

      try {
        recordEloResult(eloResult, aiDifficulty, aiEngine, completedGame.id);
      } catch (error) {
        console.error('Failed to record ELO result:', error);
      }
    }
  }, [stopClock, playSound, settings, checkForNewAchievements, recordEloResult]);

  // Spectator controls for AI vs AI mode - must be before useChessGame
  const isAIvsAI = settings.mode === 'ai-vs-ai';
  const {
    spectatorState,
    togglePause,
    setSpeed,
    toggleStepMode,
    requestStep,
    consumeStep,
  } = useSpectatorControls({
    enabled: isAIvsAI,
  });

  // Callback when a step is consumed in step mode
  const handleSpectatorStepConsumed = useCallback(() => {
    consumeStep();
  }, [consumeStep]);

  const {
    gameState,
    selectedSquare,
    legalMoves,
    isThinking,
    thinkingPlayer,
    error,
    animatingMove,
    lastMove,
    drawOfferStatus,
    illegalMoveInfo,
    pendingPromotion,
    currentOpeningName,
    positionHistory,
    selectSquare,
    resetGame,
    undoMove,
    resignGame,
    offerDraw,
    claimDraw,
    clearIllegalMoveInfo,
    completePromotion,
    cancelPromotion,
  } = useChessGame({
    apiKey,
    settings,
    animationSettings,
    initialState: savedGame ? {
      fen: savedGame.fen,
      moveHistory: savedGame.moveHistory,
      positionHistory: savedGame.positionHistory,
    } : initialFen ? {
      fen: initialFen,
      moveHistory: [],
      positionHistory: [],
    } : undefined,
    spectatorState: isAIvsAI ? spectatorState : undefined,
    onGameEnd: handleGameEnd,
    onMoveComplete: handleMoveComplete,
    onIllegalMove: handleIllegalMove,
    onSpectatorStepConsumed: isAIvsAI ? handleSpectatorStepConsumed : undefined,
  });

  // Keep the lastOpeningNameRef updated for timeout saves
  React.useEffect(() => {
    if (currentOpeningName) {
      lastOpeningNameRef.current = currentOpeningName;
    }
  }, [currentOpeningName]);

  // Hint system - only available in human-vs-ai mode
  const {
    hintState,
    requestHint,
    clearHint,
    resetHints,
    canRequestHint,
  } = useHints({ apiKey });

  // Position evaluation for real-time analysis
  const {
    metrics: positionMetrics,
    stockfishEval: positionStockfishEval,
    isAnalyzing: isEvaluating,
    analyze: analyzePosition,
  } = usePositionEvaluation({
    enabled: showEvaluation && !gameState.isGameOver && !gameResult,
    useStockfish: false, // Use heuristics by default for performance
  });

  // Update chess ref for board rendering
  React.useEffect(() => {
    chessRef.current.load(gameState.fen);
  }, [gameState.fen]);

  // Analyze position when FEN changes
  React.useEffect(() => {
    if (showEvaluation && !gameState.isGameOver && !gameResult) {
      analyzePosition(gameState.fen);
    }
  }, [gameState.fen, showEvaluation, gameState.isGameOver, gameResult, analyzePosition]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    shortcuts: {
      onUndo: undoMove,
      onReset: resetGame,
      onFlipBoard: () => {}, // Board flip is based on player color, not manual
      onHint: canRequestHint ? () => requestHint(chessRef.current) : undefined,
      onBack: onBackToSetup,
      onClearAnnotations: clearAnnotations,
      onToggleEvaluation: () => setShowEvaluation(prev => !prev),
      onToggleMoveHistory: () => setShowMoveHistory(prev => !prev),
    },
    enabled: !isAnalysisMode, // Disable during analysis mode
  });

  // Play game start sound on mount
  React.useEffect(() => {
    playSound('gameStart');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track the previous move count to detect when moves are made
  const prevMoveCountRef = useRef(gameState.moveHistory.length);

  // Handle clock switching when moves are made
  React.useEffect(() => {
    if (!isTimeControlEnabled) return;

    const currentMoveCount = gameState.moveHistory.length;
    const prevMoveCount = prevMoveCountRef.current;

    // A move was made
    if (currentMoveCount > prevMoveCount) {
      if (currentMoveCount === 1) {
        // First move was made - start the clock for black (white just moved)
        startClock('b');
      } else {
        // Switch the clock to the current player
        switchPlayer(gameState.turn);
      }
    }

    // Game ended - stop the clock
    if (gameState.isGameOver || gameResult) {
      stopClock();
    }

    prevMoveCountRef.current = currentMoveCount;
  }, [gameState.moveHistory.length, gameState.turn, gameState.isGameOver, gameResult, isTimeControlEnabled, startClock, switchPlayer, stopClock]);

  // Generate move commentary when moves are made
  React.useEffect(() => {
    if (!commentaryEnabled || gameState.moveHistory.length === 0) return;

    const lastMoveIndex = gameState.moveHistory.length - 1;
    const lastMoveSan = gameState.moveHistory[lastMoveIndex];
    const isWhiteMove = lastMoveIndex % 2 === 0;

    // Get FEN from before the last move was made (we need position history)
    const fenBeforeMove = positionHistory[lastMoveIndex] || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

    // Generate commentary for the last move
    if (lastMove && apiKey) {
      const uciMove = lastMove.from + lastMove.to;
      generateCommentary(apiKey, fenBeforeMove, uciMove, lastMoveSan, lastMoveIndex, isWhiteMove);
    }
  }, [gameState.moveHistory.length, commentaryEnabled, apiKey, lastMove, positionHistory, generateCommentary]);

  // Clear commentaries on game reset
  React.useEffect(() => {
    if (gameState.moveHistory.length === 0) {
      clearCommentaries();
    }
  }, [gameState.moveHistory.length, clearCommentaries]);

  // Keyboard shortcuts for spectator controls (AI vs AI mode only)
  React.useEffect(() => {
    if (!isAIvsAI || gameResult) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ': // Space - toggle pause
          e.preventDefault();
          togglePause();
          break;
        case 's': // S - toggle step mode
          toggleStepMode();
          break;
        case 'n': // N - next move (in step mode)
          if (spectatorState.isStepMode) {
            requestStep();
          }
          break;
        case '1': // 1 - slow speed
          setSpeed('slow');
          break;
        case '2': // 2 - normal speed
          setSpeed('normal');
          break;
        case '3': // 3 - fast speed
          setSpeed('fast');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAIvsAI, gameResult, togglePause, toggleStepMode, requestStep, setSpeed, spectatorState.isStepMode]);

  // Calculate captured pieces from current board position
  const capturedPieces = useMemo(() => {
    const chess = new Chess();
    chess.load(gameState.fen);

    const currentWhitePieces: Record<PieceType, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
    const currentBlackPieces: Record<PieceType, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };

    // Count pieces on the board
    const board = chess.board();
    for (const row of board) {
      for (const square of row) {
        if (square) {
          if (square.color === 'w') {
            currentWhitePieces[square.type as PieceType]++;
          } else {
            currentBlackPieces[square.type as PieceType]++;
          }
        }
      }
    }

    // Calculate captured pieces (excluding kings)
    const capturedByWhite: { type: PieceType; color: PieceColor }[] = [];
    const capturedByBlack: { type: PieceType; color: PieceColor }[] = [];

    (Object.keys(INITIAL_PIECES) as PieceType[]).forEach((pieceType) => {
      if (pieceType === 'k') return; // Kings can't be captured

      const whiteCaptured = INITIAL_PIECES[pieceType] - currentBlackPieces[pieceType];
      const blackCaptured = INITIAL_PIECES[pieceType] - currentWhitePieces[pieceType];

      for (let i = 0; i < whiteCaptured; i++) {
        capturedByWhite.push({ type: pieceType, color: 'b' });
      }
      for (let i = 0; i < blackCaptured; i++) {
        capturedByBlack.push({ type: pieceType, color: 'w' });
      }
    });

    return { capturedByWhite, capturedByBlack };
  }, [gameState.fen]);

  const handleReset = () => {
    setGameResult(null);
    setIsAnalysisMode(false);
    setSavedMoveHistory([]);
    resetGame();
    resetHints();
    resetClock();
    prevMoveCountRef.current = 0;
  };

  // Request a hint from AI
  const handleRequestHint = useCallback(() => {
    if (canRequestHint && !isThinking && !gameState.isGameOver) {
      requestHint(chessRef.current);
    }
  }, [canRequestHint, isThinking, gameState.isGameOver, requestHint]);

  // Clear hint when user selects a square (starts making a move)
  const handleSquareClick = useCallback((square: Parameters<typeof selectSquare>[0]) => {
    if (hintState.currentHint) {
      clearHint();
    }
    selectSquare(square);
  }, [selectSquare, hintState.currentHint, clearHint]);

  // Handle drag move - for touch devices
  const handleDragMove = useCallback((from: Square, to: Square) => {
    if (hintState.currentHint) {
      clearHint();
    }
    // First select the source square to set up the move
    selectSquare(from);
    // Then execute the move by selecting the destination
    // Clear any pending timeout first
    if (dragMoveTimeoutRef.current !== null) {
      clearTimeout(dragMoveTimeoutRef.current);
    }
    dragMoveTimeoutRef.current = window.setTimeout(() => {
      if (isMountedRef.current) {
        selectSquare(to);
      }
      dragMoveTimeoutRef.current = null;
    }, 10);
  }, [selectSquare, hintState.currentHint, clearHint]);

  const handleEnterAnalysis = () => {
    // Save the move history before entering analysis mode
    setSavedMoveHistory([...gameState.moveHistory]);
    setIsAnalysisMode(true);
  };

  const handleExitAnalysis = () => {
    setIsAnalysisMode(false);
    setSavedMoveHistory([]);
    setGameResult(null);
    resetGame();
  };

  // Handle saving the game
  const handleSaveGame = useCallback(() => {
    const status = gameResult ? 'completed' : 'in_progress';

    if (currentSavedGameId) {
      // Update existing saved game
      updateSavedGame(
        currentSavedGameId,
        gameState.fen,
        gameState.moveHistory,
        positionHistory,
        isTimeControlEnabled ? clockState : undefined,
        status,
        gameResult || undefined
      );
      setSaveMessage('Game updated!');
    } else {
      // Save new game
      const saved = saveGame(
        saveGameName || '',
        gameState.fen,
        gameState.moveHistory,
        positionHistory,
        settings,
        isTimeControlEnabled ? clockState : undefined,
        status,
        gameResult || undefined
      );
      setCurrentSavedGameId(saved.id);
      setSaveMessage('Game saved!');
    }

    setShowSaveDialog(false);
    setSaveGameName('');

    // Clear the message after 2 seconds
    // Clear any pending timeout first
    if (saveMessageTimeoutRef.current !== null) {
      clearTimeout(saveMessageTimeoutRef.current);
    }
    saveMessageTimeoutRef.current = window.setTimeout(() => {
      if (isMountedRef.current) {
        setSaveMessage(null);
      }
      saveMessageTimeoutRef.current = null;
    }, 2000);
  }, [
    currentSavedGameId,
    gameState.fen,
    gameState.moveHistory,
    positionHistory,
    settings,
    clockState,
    isTimeControlEnabled,
    gameResult,
    saveGameName,
  ]);

  // Determine if board should be flipped (human plays black)
  const shouldFlipBoard =
    settings.mode === 'human-vs-ai' && settings.blackPlayer.type === 'human';

  // Render analysis mode if active
  if (isAnalysisMode && gameResult) {
    return (
      <AnalysisMode
        moveHistory={savedMoveHistory}
        gameResult={gameResult}
        settings={settings}
        onPlayAgain={handleExitAnalysis}
        onBackToSetup={onBackToSetup}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background p-2 sm:p-4 md:p-6">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/3 rounded-full blur-3xl" />
      </div>

      <div className="max-w-6xl mx-auto relative">
        {/* Header - Mobile optimized */}
        <header className="flex items-center justify-between mb-3 sm:mb-6 animate-fade-in">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBackToSetup}
            className="text-muted-foreground hover:text-foreground transition-colors min-h-[44px] min-w-[44px] p-2 sm:p-3"
          >
            <ArrowLeft className="w-5 h-5 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">Back</span>
          </Button>

          {/* Desktop buttons - hidden on mobile */}
          <div className="hidden md:flex gap-2">
            {/* Hint button - only show in human-vs-ai mode */}
            {settings.mode === 'human-vs-ai' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRequestHint}
                disabled={
                  !canRequestHint ||
                  isThinking ||
                  gameState.isGameOver ||
                  hintState.isRequestingHint ||
                  // Disable when it's AI's turn
                  (gameState.turn === 'w' ? settings.whitePlayer.type === 'ai' : settings.blackPlayer.type === 'ai')
                }
                className="border-amber-500/50 text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
                data-testid="hint-button"
              >
                <Lightbulb className={`w-4 h-4 mr-1 ${hintState.isRequestingHint ? 'animate-pulse' : ''}`} />
                {hintState.isRequestingHint ? 'Thinking...' : `Hint (${hintState.maxHints - hintState.hintsUsed})`}
              </Button>
            )}

            {/* Draw claim buttons - show when threefold repetition or fifty-move rule can be claimed */}
            {settings.mode === 'human-vs-ai' && !gameState.isGameOver && !gameResult && gameState.drawClaimable.canClaimThreefold && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isThinking}
                    className="border-purple-500/50 text-purple-500 hover:text-purple-400 hover:bg-purple-500/10 transition-colors animate-pulse"
                    data-testid="claim-threefold-button"
                  >
                    <RefreshCw className="w-4 h-4 mr-1" />
                    Claim Threefold
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Claim Draw by Threefold Repetition?</AlertDialogTitle>
                    <AlertDialogDescription>
                      The same position has occurred {gameState.drawClaimable.repetitionCount} times.
                      You can claim a draw by threefold repetition, or continue playing if you prefer.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Continue Playing</AlertDialogCancel>
                    <AlertDialogAction onClick={() => claimDraw('threefold_repetition')}>
                      Claim Draw
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {settings.mode === 'human-vs-ai' && !gameState.isGameOver && !gameResult && gameState.drawClaimable.canClaimFiftyMove && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isThinking}
                    className="border-orange-500/50 text-orange-500 hover:text-orange-400 hover:bg-orange-500/10 transition-colors animate-pulse"
                    data-testid="claim-fifty-move-button"
                  >
                    <Clock className="w-4 h-4 mr-1" />
                    Claim 50-Move
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Claim Draw by Fifty-Move Rule?</AlertDialogTitle>
                    <AlertDialogDescription>
                      {Math.floor(gameState.drawClaimable.halfmoveClock / 2)} moves have been made without
                      a pawn move or capture. You can claim a draw by the fifty-move rule, or continue playing.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Continue Playing</AlertDialogCancel>
                    <AlertDialogAction onClick={() => claimDraw('fifty_move_rule')}>
                      Claim Draw
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {/* Draw offer button - only show in human-vs-ai mode when game is not over */}
            {settings.mode === 'human-vs-ai' && !gameState.isGameOver && !gameResult && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isThinking || drawOfferStatus === 'pending'}
                    className="border-blue-500/50 text-blue-500 hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                    data-testid="draw-offer-button"
                  >
                    <Handshake className={`w-4 h-4 mr-1 ${drawOfferStatus === 'pending' ? 'animate-pulse' : ''}`} />
                    {drawOfferStatus === 'pending' ? 'Waiting...' : 'Offer Draw'}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Offer a Draw?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You are offering a draw to your opponent. The AI will consider the position
                      and decide whether to accept or decline. Are you sure you want to offer a draw?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={offerDraw}>Offer Draw</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {/* Resign button - only show in human-vs-ai mode when game is not over */}
            {settings.mode === 'human-vs-ai' && !gameState.isGameOver && !gameResult && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isThinking}
                    className="border-red-500/50 text-red-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    data-testid="resign-button"
                  >
                    <Flag className="w-4 h-4 mr-1" />
                    Resign
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Resign the Game?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to resign? This will end the game and count as a loss for you.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        // Determine which color the human is playing
                        const humanColor = settings.whitePlayer.type === 'human' ? 'w' : 'b';
                        resignGame(humanColor);
                      }}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Resign
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {/* Save Game button */}
            <AlertDialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isThinking || gameState.moveHistory.length === 0}
                  className="border-green-500/50 text-green-500 hover:text-green-400 hover:bg-green-500/10 transition-colors"
                  data-testid="save-game-button"
                >
                  <Save className="w-4 h-4 mr-1" />
                  {currentSavedGameId ? 'Update' : 'Save'}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {currentSavedGameId ? 'Update Saved Game' : 'Save Game'}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {currentSavedGameId
                      ? 'Update this saved game with the current position.'
                      : 'Save your current game to continue later.'}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                {!currentSavedGameId && (
                  <div className="py-4">
                    <Input
                      placeholder="Game name (optional)"
                      value={saveGameName}
                      onChange={(e) => setSaveGameName(e.target.value)}
                      className="bg-input border-border"
                      data-testid="save-game-name-input"
                    />
                  </div>
                )}
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleSaveGame}
                    className="bg-green-600 text-white hover:bg-green-700"
                  >
                    {currentSavedGameId ? 'Update' : 'Save'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button
              variant="outline"
              size="sm"
              onClick={undoMove}
              disabled={isThinking || gameState.moveHistory.length === 0}
              className="border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Undo2 className="w-4 h-4 mr-1" />
              Undo
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={isThinking}
              className="border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden gap-2">
            {/* Quick action buttons on mobile */}
            <Button
              variant="outline"
              size="sm"
              onClick={undoMove}
              disabled={isThinking || gameState.moveHistory.length === 0}
              className="border-border text-muted-foreground hover:text-foreground hover:bg-muted min-h-[44px] min-w-[44px] p-2"
            >
              <Undo2 className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="border-border text-muted-foreground hover:text-foreground hover:bg-muted min-h-[44px] min-w-[44px] p-2"
              data-testid="mobile-menu-button"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </header>

        {/* Mobile menu dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden mb-4 p-3 bg-card rounded-lg border border-border animate-fade-in">
            <div className="grid grid-cols-2 gap-2">
              {/* Hint button */}
              {settings.mode === 'human-vs-ai' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleRequestHint();
                    setIsMobileMenuOpen(false);
                  }}
                  disabled={
                    !canRequestHint ||
                    isThinking ||
                    gameState.isGameOver ||
                    hintState.isRequestingHint ||
                    (gameState.turn === 'w' ? settings.whitePlayer.type === 'ai' : settings.blackPlayer.type === 'ai')
                  }
                  className="border-amber-500/50 text-amber-500 min-h-[44px] text-xs"
                >
                  <Lightbulb className={`w-4 h-4 mr-1 ${hintState.isRequestingHint ? 'animate-pulse' : ''}`} />
                  Hint ({hintState.maxHints - hintState.hintsUsed})
                </Button>
              )}

              {/* Reset button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  handleReset();
                  setIsMobileMenuOpen(false);
                }}
                disabled={isThinking}
                className="border-border text-muted-foreground min-h-[44px] text-xs"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Reset
              </Button>

              {/* Save button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowSaveDialog(true);
                  setIsMobileMenuOpen(false);
                }}
                disabled={isThinking || gameState.moveHistory.length === 0}
                className="border-green-500/50 text-green-500 min-h-[44px] text-xs"
                data-testid="mobile-save-button"
              >
                <Save className="w-4 h-4 mr-1" />
                {currentSavedGameId ? 'Update' : 'Save'}
              </Button>

              {/* Draw offer button */}
              {settings.mode === 'human-vs-ai' && !gameState.isGameOver && !gameResult && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isThinking || drawOfferStatus === 'pending'}
                      className="border-blue-500/50 text-blue-500 min-h-[44px] text-xs"
                    >
                      <Handshake className="w-4 h-4 mr-1" />
                      Draw
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Offer a Draw?</AlertDialogTitle>
                      <AlertDialogDescription>
                        You are offering a draw to your opponent. The AI will consider the position
                        and decide whether to accept or decline.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => {
                        offerDraw();
                        setIsMobileMenuOpen(false);
                      }}>Offer Draw</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}

              {/* Resign button */}
              {settings.mode === 'human-vs-ai' && !gameState.isGameOver && !gameResult && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isThinking}
                      className="border-red-500/50 text-red-500 min-h-[44px] text-xs"
                    >
                      <Flag className="w-4 h-4 mr-1" />
                      Resign
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Resign the Game?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to resign? This will end the game and count as a loss for you.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          const humanColor = settings.whitePlayer.type === 'human' ? 'w' : 'b';
                          resignGame(humanColor);
                          setIsMobileMenuOpen(false);
                        }}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Resign
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </div>
        )}

        {/* Main Content - Responsive layout: stacked on mobile, side-by-side on desktop */}
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-4 lg:gap-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {/* Left Column - Chess Board */}
          <div className="space-y-3 sm:space-y-4">
            {/* Game Status - Compact on mobile */}
            <GameStatus
              gameState={gameState}
              settings={settings}
              isThinking={isThinking}
              thinkingPlayer={thinkingPlayer}
            />

            {/* Current Opening Name Display */}
            {currentOpeningName && !gameState.isGameOver && (
              <Card className="glass-card border-emerald-500/30 bg-emerald-500/5">
                <CardContent className="py-2 sm:py-3">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-emerald-500 text-xs sm:text-sm">📖</span>
                    <span className="text-emerald-400 text-xs sm:text-sm font-medium" data-testid="opening-name">
                      {currentOpeningName}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Chess Clock - Only show when time control is enabled */}
            {isTimeControlEnabled && (
              <ChessClock
                clockState={clockState}
                currentTurn={gameState.turn}
                isGameOver={gameState.isGameOver || !!gameResult}
              />
            )}

            {/* Chess Board - Centered and responsive */}
            <div className="flex justify-center">
              <ChessBoard
                chess={chessRef.current}
                selectedSquare={selectedSquare}
                legalMoves={legalMoves}
                lastMove={lastMove}
                animatingMove={animatingMove}
                animationSpeed={animationSettings.speed}
                hintMove={hintState.currentHint}
                invalidMoveSquare={illegalMoveInfo?.to}
                onSquareClick={handleSquareClick}
                onDragMove={handleDragMove}
                flipped={shouldFlipBoard}
                disabled={
                  isThinking ||
                  gameState.isGameOver ||
                  (settings.mode === 'ai-vs-ai')
                }
                boardTheme={boardTheme}
                pieceSet={pieceSet}
                coordinateDisplay={coordinateDisplay}
                annotations={annotations}
                onAddArrow={addArrow}
                onAddHighlight={addHighlight}
                onClearAnnotations={clearAnnotations}
              />
            </div>

            {/* Spectator Controls - Only show for AI vs AI mode when game is ongoing */}
            {isAIvsAI && !gameResult && (
              <SpectatorControls
                spectatorState={spectatorState}
                onTogglePause={togglePause}
                onSetSpeed={setSpeed}
                onToggleStepMode={toggleStepMode}
                onRequestStep={requestStep}
                disabled={gameState.isGameOver}
              />
            )}

            {/* Mobile: Compact captured pieces row */}
            <div className="lg:hidden">
              <CapturedPieces
                capturedByWhite={capturedPieces.capturedByWhite}
                capturedByBlack={capturedPieces.capturedByBlack}
              />
            </div>

            {/* Illegal Move Feedback */}
            <IllegalMoveFeedback
              illegalMoveInfo={illegalMoveInfo}
              onDismiss={clearIllegalMoveInfo}
            />

            {/* Error Display */}
            {error && (
              <Card className="bg-destructive/10 border-destructive/30">
                <CardContent className="py-2 sm:py-3">
                  <p className="text-destructive text-xs sm:text-sm">{error}</p>
                </CardContent>
              </Card>
            )}

            {/* Save Message */}
            {saveMessage && (
              <Card className="bg-green-500/10 border-green-500/30 animate-fade-in">
                <CardContent className="py-2 sm:py-3">
                  <p className="text-green-500 text-xs sm:text-sm flex items-center gap-1">
                    <Save className="w-3 h-3" />
                    {saveMessage}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Draw Offer Status */}
            {drawOfferStatus === 'declined' && (
              <Card className="bg-amber-500/10 border-amber-500/30">
                <CardContent className="py-2 sm:py-3">
                  <p className="text-amber-500 text-xs sm:text-sm">Draw offer declined. The game continues.</p>
                </CardContent>
              </Card>
            )}

            {/* Game Result */}
            {gameResult && (
              <Card className="glass-card border-primary/30">
                <CardContent className="py-4 sm:py-5 text-center">
                  <p className="text-foreground text-lg sm:text-xl font-semibold">{gameResult}</p>
                  <div className="mt-3 sm:mt-4 flex gap-2 sm:gap-3 justify-center flex-wrap">
                    <Button
                      onClick={handleEnterAnalysis}
                      variant="outline"
                      size="sm"
                      className="border-amber-500/50 text-amber-500 hover:bg-amber-500/10 min-h-[44px]"
                      data-testid="analyze-button"
                    >
                      <Search className="w-4 h-4 mr-2" />
                      Analyze
                    </Button>
                    <Button
                      onClick={() => {
                        // Get the most recently completed game and export it
                        const games = getCompletedGames();
                        if (games.length > 0) {
                          downloadPGN(games[0]);
                        }
                      }}
                      variant="outline"
                      size="sm"
                      className="border-border text-muted-foreground hover:text-foreground hover:bg-muted min-h-[44px]"
                      data-testid="export-pgn-button"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export PGN
                    </Button>
                    <Button
                      onClick={handleReset}
                      size="sm"
                      className="bg-primary hover:bg-primary/90 text-primary-foreground min-h-[44px]"
                    >
                      Play Again
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Info Panel (collapsible on mobile) */}
          <div className="space-y-3 sm:space-y-4">
            {/* Player Info - Horizontal on mobile */}
            <Card className="glass-card">
              <CardContent className="py-3 sm:py-4">
                {/* Mobile: horizontal layout */}
                <div className="flex sm:hidden items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-lg">♔</span>
                    <Badge
                      variant={settings.whitePlayer.type === 'ai' ? 'secondary' : 'default'}
                      className={`text-[10px] ${settings.whitePlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}`}
                      data-testid="white-player-badge"
                    >
                      {settings.whitePlayer.type === 'ai' ? (
                        <>
                          <Bot className="w-2.5 h-2.5 mr-0.5" />
                          {settings.whitePlayer.modelName || settings.whitePlayer.difficulty}
                        </>
                      ) : (
                        <>
                          <User className="w-2.5 h-2.5 mr-0.5" />
                          You
                        </>
                      )}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">vs</span>
                  <div className="flex items-center gap-1">
                    <span className="text-lg">♚</span>
                    <Badge
                      variant={settings.blackPlayer.type === 'ai' ? 'secondary' : 'default'}
                      className={`text-[10px] ${settings.blackPlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}`}
                      data-testid="black-player-badge"
                    >
                      {settings.blackPlayer.type === 'ai' ? (
                        <>
                          <Bot className="w-2.5 h-2.5 mr-0.5" />
                          {settings.blackPlayer.modelName || settings.blackPlayer.difficulty}
                        </>
                      ) : (
                        <>
                          <User className="w-2.5 h-2.5 mr-0.5" />
                          You
                        </>
                      )}
                    </Badge>
                  </div>
                </div>

                {/* Desktop: vertical layout */}
                <div className="hidden sm:block space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">♔</span>
                      <span className="text-foreground font-medium">White</span>
                    </div>
                    <Badge
                      variant={settings.whitePlayer.type === 'ai' ? 'secondary' : 'default'}
                      className={settings.whitePlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}
                      data-testid="white-player-badge-desktop"
                    >
                      {settings.whitePlayer.type === 'ai' ? (
                        <>
                          <Bot className="w-3 h-3 mr-1" />
                          {settings.whitePlayer.modelName || settings.whitePlayer.difficulty}
                        </>
                      ) : (
                        <>
                          <User className="w-3 h-3 mr-1" />
                          You
                        </>
                      )}
                    </Badge>
                  </div>

                  <div className="border-t border-border/50" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">♚</span>
                      <span className="text-muted-foreground font-medium">Black</span>
                    </div>
                    <Badge
                      variant={settings.blackPlayer.type === 'ai' ? 'secondary' : 'default'}
                      className={settings.blackPlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}
                      data-testid="black-player-badge-desktop"
                    >
                      {settings.blackPlayer.type === 'ai' ? (
                        <>
                          <Bot className="w-3 h-3 mr-1" />
                          {settings.blackPlayer.modelName || settings.blackPlayer.difficulty}
                        </>
                      ) : (
                        <>
                          <User className="w-3 h-3 mr-1" />
                          You
                        </>
                      )}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Position Evaluation - Collapsible toggle for showing/hiding */}
            {!gameResult && (
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEvaluation(!showEvaluation)}
                  className="w-full flex items-center justify-between p-3 h-auto bg-card border border-border rounded-lg"
                  data-testid="toggle-evaluation-button"
                >
                  <span className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Activity className="w-3 h-3" />
                    Position Evaluation
                  </span>
                  {showEvaluation ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </Button>
                {showEvaluation && (
                  <div className="animate-fade-in">
                    <PositionEvaluation
                      metrics={positionMetrics}
                      stockfishEval={positionStockfishEval}
                      isAnalyzing={isEvaluating}
                      flipped={shouldFlipBoard}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Desktop: Captured Pieces */}
            <div className="hidden lg:block">
              <CapturedPieces
                capturedByWhite={capturedPieces.capturedByWhite}
                capturedByBlack={capturedPieces.capturedByBlack}
              />
            </div>

            {/* Move History - Collapsible on mobile */}
            <div className="lg:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMoveHistory(!showMoveHistory)}
                className="w-full flex items-center justify-between p-3 h-auto bg-card border border-border rounded-lg"
              >
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  Move History ({gameState.moveHistory.length})
                </span>
                {showMoveHistory ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </Button>
              {showMoveHistory && (
                <div className="mt-2 animate-fade-in">
                  <MoveHistory moves={gameState.moveHistory} />
                </div>
              )}
            </div>

            {/* Desktop: Always show Move History */}
            <div className="hidden lg:block">
              <MoveHistory moves={gameState.moveHistory} />
            </div>

            {/* Move Commentary - Only when API key is available */}
            {apiKey && settings.mode === 'human-vs-ai' && (
              <MoveCommentaryDisplay
                commentary={gameState.moveHistory.length > 0 ? getCommentary(gameState.moveHistory.length - 1) : undefined}
                isEnabled={commentaryEnabled}
                onToggleEnabled={setCommentaryEnabled}
                compact
              />
            )}

            {/* Instructions - Hide on very small screens */}
            {settings.mode === 'human-vs-ai' && !gameState.isGameOver && (
              <Card className="glass-card hidden sm:block">
                <CardContent className="py-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Tap a piece to select, then tap destination. Or drag pieces directly to move.
                    Use Hint for suggestions ({hintState.maxHints - hintState.hintsUsed} remaining).
                  </p>
                </CardContent>
              </Card>
            )}

            {settings.mode === 'ai-vs-ai' && !gameState.isGameOver && (
              <Card className="glass-card hidden sm:block">
                <CardContent className="py-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Watch the AI models play against each other automatically.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Model Statistics - Only for AI vs AI mode with model selection */}
            {settings.mode === 'ai-vs-ai' && settings.whitePlayer.model && (
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowStats(!showStats)}
                  className="w-full flex items-center justify-between p-3 h-auto bg-card border border-border rounded-lg"
                  data-testid="toggle-stats-button"
                >
                  <span className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <BarChart3 className="w-3 h-3" />
                    Model Statistics
                  </span>
                  {showStats ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </Button>
                {showStats && (
                  <div className="animate-fade-in">
                    <ModelStats refreshTrigger={statsRefreshTrigger} />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pawn Promotion Modal */}
      <PromotionModal
        isOpen={!!pendingPromotion}
        pieceColor={pendingPromotion?.color || 'w'}
        onSelect={completePromotion}
        onCancel={cancelPromotion}
      />

      {/* Achievement Notifications */}
      <AchievementNotification
        unlocks={recentUnlocks}
        onDismiss={dismissUnlockNotification}
        onDismissAll={clearNewAchievementFlags}
      />
    </div>
  );
};

export default Game;
