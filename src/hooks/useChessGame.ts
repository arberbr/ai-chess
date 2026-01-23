import { useState, useCallback, useRef, useEffect } from 'react';
import { Chess } from 'chess.js';
import {
  GameSettings,
  GameState,
  Square,
  PieceType,
  DifficultyLevel,
  AnimatingMove,
  AnimationSettings,
  ANIMATION_DURATIONS,
  DrawReason,
  IllegalMoveInfo,
  StockfishLevel,
  SpectatorState,
  SPECTATOR_SPEED_DELAYS,
  PersonalityMode,
} from '../types/chess';
import {
  createChessInstance,
  getGameState,
  getLegalMoves,
  makeMove,
  isPromotion,
  getPositionKey,
  getIllegalMoveReason,
} from '../utils/chess';
import { getAIMove, getAIMoveWithModel, getAIMoveWithStrength } from '../utils/openrouter';
import { getStockfishMove, StockfishEvaluation } from '../utils/stockfish';
import {
  getOpeningBookMove,
  OpeningBookConfig,
  DEFAULT_OPENING_BOOK_CONFIG,
} from '../utils/openingBook';

// Move result information for sound effects
export interface MoveResult {
  isCapture: boolean;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
}

interface InitialGameState {
  fen: string;
  moveHistory: string[];
  positionHistory: string[];
}

interface UseChessGameOptions {
  apiKey: string;
  settings: GameSettings;
  animationSettings?: AnimationSettings;
  openingBookConfig?: OpeningBookConfig;
  initialState?: InitialGameState;
  spectatorState?: SpectatorState; // Spectator controls for AI vs AI mode
  onGameEnd?: (result: string, openingName?: string) => void;
  onMoveComplete?: (result: MoveResult) => void;
  onIllegalMove?: (info: IllegalMoveInfo) => void;
  onOpeningBookMove?: (openingName: string) => void;
  onSpectatorStepConsumed?: () => void; // Called when a step is consumed in step mode
}

export type DrawOfferStatus = 'none' | 'pending' | 'accepted' | 'declined';

// Pending promotion state for the modal
export interface PendingPromotion {
  from: Square;
  to: Square;
  color: 'w' | 'b';
}

interface UseChessGameReturn {
  gameState: GameState;
  selectedSquare: Square | null;
  legalMoves: Square[];
  isThinking: boolean;
  thinkingPlayer: 'white' | 'black' | null;
  error: string | null;
  animatingMove: AnimatingMove | null;
  lastMove: { from: Square; to: Square } | null;
  drawOfferStatus: DrawOfferStatus;
  illegalMoveInfo: IllegalMoveInfo | null;
  pendingPromotion: PendingPromotion | null;
  stockfishEvaluation: StockfishEvaluation | null;
  currentOpeningName: string | null;
  positionHistory: string[];
  selectSquare: (square: Square) => void;
  makePlayerMove: (from: Square, to: Square, promotion?: PieceType) => boolean;
  resetGame: () => void;
  undoMove: () => void;
  resignGame: (resigningColor: 'w' | 'b') => void;
  offerDraw: () => Promise<void>;
  clearDrawOfferStatus: () => void;
  claimDraw: (reason: DrawReason) => void;
  clearIllegalMoveInfo: () => void;
  completePromotion: (pieceType: PieceType) => void;
  cancelPromotion: () => void;
}

const DEFAULT_ANIMATION_SETTINGS: AnimationSettings = {
  enabled: true,
  speed: 'normal',
};

export function useChessGame({
  apiKey,
  settings,
  animationSettings = DEFAULT_ANIMATION_SETTINGS,
  openingBookConfig = DEFAULT_OPENING_BOOK_CONFIG,
  initialState,
  spectatorState,
  onGameEnd,
  onMoveComplete,
  onIllegalMove,
  onOpeningBookMove,
  onSpectatorStepConsumed,
}: UseChessGameOptions): UseChessGameReturn {
  // Create initial chess instance - need to handle initialState
  const chessRef = useRef<Chess>(null as unknown as Chess);
  if (chessRef.current === null) {
    const chess = createChessInstance();
    if (initialState?.fen) {
      chess.load(initialState.fen);
    }
    chessRef.current = chess;
  }
  // Track position history for threefold repetition detection
  const positionHistoryRef = useRef<string[]>(
    initialState?.positionHistory || [getPositionKey(chessRef.current.fen())]
  );
  const [gameState, setGameState] = useState<GameState>(() =>
    getGameState(chessRef.current, positionHistoryRef.current)
  );
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Square[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingPlayer, setThinkingPlayer] = useState<'white' | 'black' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [animatingMove, setAnimatingMove] = useState<AnimatingMove | null>(null);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [drawOfferStatus, setDrawOfferStatus] = useState<DrawOfferStatus>('none');
  const [illegalMoveInfo, setIllegalMoveInfo] = useState<IllegalMoveInfo | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [stockfishEvaluation, setStockfishEvaluation] = useState<StockfishEvaluation | null>(null);
  const [currentOpeningName, setCurrentOpeningName] = useState<string | null>(null);
  const currentOpeningNameRef = useRef<string | null>(null);
  const isProcessingAIMove = useRef(false);
  const isAnimating = useRef(false);
  const illegalMoveTimeoutRef = useRef<number | null>(null);
  const drawOfferTimeoutRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  // Cleanup on unmount - clear all timeouts and mark as unmounted
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (illegalMoveTimeoutRef.current) {
        clearTimeout(illegalMoveTimeoutRef.current);
      }
      if (drawOfferTimeoutRef.current) {
        clearTimeout(drawOfferTimeoutRef.current);
      }
    };
  }, []);

  const updateGameState = useCallback(() => {
    // Add current position to history for repetition tracking
    const currentPosition = getPositionKey(chessRef.current.fen());
    positionHistoryRef.current.push(currentPosition);

    const newState = getGameState(chessRef.current, positionHistoryRef.current);
    setGameState(newState);
    return newState;
  }, []);

  const checkGameEnd = useCallback(
    (state: GameState) => {
      if (state.isGameOver && onGameEnd) {
        const openingName = currentOpeningNameRef.current || undefined;
        if (state.isCheckmate) {
          const winner = state.turn === 'w' ? 'Black' : 'White';
          onGameEnd(`Checkmate! ${winner} wins!`, openingName);
        } else if (state.isDraw) {
          // Provide specific draw reason messages
          let drawMessage = 'Game ended in a draw!';
          switch (state.drawReason) {
            case 'stalemate':
              drawMessage = 'Draw by stalemate!';
              break;
            case 'insufficient_material':
              drawMessage = 'Draw by insufficient material!';
              break;
            case 'threefold_repetition':
              drawMessage = 'Draw by threefold repetition!';
              break;
            case 'fifty_move_rule':
              drawMessage = 'Draw by fifty-move rule!';
              break;
          }
          onGameEnd(drawMessage, openingName);
        }
      }
    },
    [onGameEnd]
  );

  // Execute a move with animation
  const executeAnimatedMove = useCallback(
    (from: Square, to: Square, promotion?: PieceType): Promise<boolean> => {
      return new Promise((resolve) => {
        const piece = chessRef.current.get(from);
        if (!piece) {
          resolve(false);
          return;
        }

        // Check if this move is a capture before executing
        const targetPiece = chessRef.current.get(to);
        const isEnPassant = piece.type === 'p' && from[0] !== to[0] && !targetPiece;
        const isCapture = !!targetPiece || isEnPassant;

        // If animation is disabled, just make the move immediately
        if (!animationSettings.enabled) {
          const success = makeMove(chessRef.current, from, to, promotion);
          if (success) {
            setLastMove({ from, to });
            const newState = updateGameState();
            checkGameEnd(newState);
            // Notify about the move for sound effects
            if (onMoveComplete) {
              onMoveComplete({
                isCapture,
                isCheck: newState.isCheck,
                isCheckmate: newState.isCheckmate,
                isDraw: newState.isDraw,
              });
            }
          }
          resolve(success);
          return;
        }

        // Start animation
        isAnimating.current = true;
        setAnimatingMove({ from, to, piece: { type: piece.type, color: piece.color } });

        // Make the actual move after a small delay to allow initial render
        setTimeout(() => {
          const success = makeMove(chessRef.current, from, to, promotion);
          if (success) {
            setLastMove({ from, to });
            const newState = updateGameState();
            checkGameEnd(newState);
            // Notify about the move for sound effects
            if (onMoveComplete) {
              onMoveComplete({
                isCapture,
                isCheck: newState.isCheck,
                isCheckmate: newState.isCheckmate,
                isDraw: newState.isDraw,
              });
            }
          }

          // Clear animation after the duration
          const duration = ANIMATION_DURATIONS[animationSettings.speed];
          setTimeout(() => {
            setAnimatingMove(null);
            isAnimating.current = false;
            resolve(success);
          }, duration);
        }, 10);
      });
    },
    [animationSettings, updateGameState, checkGameEnd, onMoveComplete]
  );

  const makeAIMove = useCallback(
    async (
      difficulty: DifficultyLevel | undefined,
      color: 'white' | 'black',
      model?: string,
      engine?: 'openrouter' | 'stockfish',
      stockfishLevel?: StockfishLevel,
      personality?: PersonalityMode,
      strengthLevel?: number
    ) => {
      if (isProcessingAIMove.current) return;

      // Check if game is already over before starting AI move
      if (chessRef.current.isGameOver()) return;

      isProcessingAIMove.current = true;

      setIsThinking(true);
      setThinkingPlayer(color);
      setError(null);

      try {
        // Double-check game state and legal moves
        const moves = getLegalMoves(chessRef.current);
        if (moves.length === 0 || chessRef.current.isGameOver()) {
          // Game has ended, clean up and exit
          setIsThinking(false);
          setThinkingPlayer(null);
          isProcessingAIMove.current = false;
          return;
        }

        const fen = chessRef.current.fen();
        let uciMove: string;

        // First, try to get a move from the opening book
        const openingBookResult = getOpeningBookMove(fen, openingBookConfig);

        if (openingBookResult) {
          // Use the opening book move
          uciMove = openingBookResult.move;
          setCurrentOpeningName(openingBookResult.name);
          currentOpeningNameRef.current = openingBookResult.name;

          // Notify about the opening book move
          if (onOpeningBookMove) {
            onOpeningBookMove(openingBookResult.name);
          }
        } else {
          // Clear opening name if we're out of book
          setCurrentOpeningName(null);

          // Determine which engine to use
          if (engine === 'stockfish' && stockfishLevel) {
            // Use Stockfish
            // Convert stockfish level to depth string for getStockfishMove
            const depthMap: Record<StockfishLevel, string> = {
              'stockfish-beginner': 'beginner',
              'stockfish-intermediate': 'intermediate',
              'stockfish-advanced': 'advanced',
              'stockfish-expert': 'expert',
              'stockfish-maximum': 'maximum',
            };

            const result = await getStockfishMove(fen, depthMap[stockfishLevel]);
            uciMove = result.move;
            setStockfishEvaluation(result.evaluation);
          } else {
            // Use OpenRouter (LLM)
            let response;
            if (model) {
              response = await getAIMoveWithModel(apiKey, fen, moves, model, personality);
            } else if (strengthLevel !== undefined) {
              response = await getAIMoveWithStrength(apiKey, fen, moves, strengthLevel, personality);
            } else {
              response = await getAIMove(apiKey, fen, moves, difficulty!, personality);
            }
            uciMove = response.move;
          }
        }

        // Parse the UCI move to get from/to squares
        const from = uciMove.slice(0, 2) as Square;
        const to = uciMove.slice(2, 4) as Square;
        const promotion = uciMove.length > 4 ? uciMove[4] as PieceType : undefined;

        const success = await executeAnimatedMove(from, to, promotion);
        if (!success) {
          setError(`Invalid move from AI: ${uciMove}`);
        }
      } catch (err) {
        // Only update state if still mounted
        if (isMountedRef.current) {
          setError(err instanceof Error ? err.message : 'Error making AI move');
        }
      } finally {
        // Only update state if still mounted
        if (isMountedRef.current) {
          setIsThinking(false);
          setThinkingPlayer(null);
        }
        isProcessingAIMove.current = false;
      }
    },
    [apiKey, executeAnimatedMove, openingBookConfig, onOpeningBookMove]
  );

  // Check if it's AI's turn
  useEffect(() => {
    // Don't proceed if game is over, AI is already thinking, or currently processing
    if (gameState.isGameOver || isThinking || isProcessingAIMove.current) return;

    // Additional check: verify the game state directly from chess instance
    if (chessRef.current.isGameOver()) return;

    const currentTurn = gameState.turn;
    const currentPlayer =
      currentTurn === 'w' ? settings.whitePlayer : settings.blackPlayer;
    const currentColor = currentTurn === 'w' ? 'white' : 'black';

    // Check if AI should play (either has difficulty/model for OpenRouter, or stockfishLevel for Stockfish)
    const shouldAIPlay = currentPlayer.type === 'ai' &&
      (currentPlayer.difficulty || currentPlayer.model || currentPlayer.stockfishLevel);

    if (shouldAIPlay) {
      // Check spectator controls for AI vs AI mode
      const isAIvsAI = settings.mode === 'ai-vs-ai';

      // If in AI vs AI mode with spectator controls
      if (isAIvsAI && spectatorState) {
        // If paused and not in step mode, don't proceed
        if (spectatorState.isPaused && !spectatorState.isStepMode) {
          return;
        }

        // If in step mode, only proceed if there's a pending step
        if (spectatorState.isStepMode && !spectatorState.pendingStep) {
          return;
        }
      }

      // Calculate delay based on spectator speed (for AI vs AI) or default delay
      const baseDelay = isAIvsAI && spectatorState
        ? SPECTATOR_SPEED_DELAYS[spectatorState.speed]
        : 500;

      // Add a small delay for AI moves so the board updates are visible
      const timer = setTimeout(() => {
        // Final check before making move - game might have ended during the delay
        if (!chessRef.current.isGameOver() && !isProcessingAIMove.current) {
          // Re-check spectator state before making the move
          if (isAIvsAI && spectatorState) {
            if (spectatorState.isPaused && !spectatorState.isStepMode) {
              return;
            }
            if (spectatorState.isStepMode && !spectatorState.pendingStep) {
              return;
            }
            // Consume the step if in step mode
            if (spectatorState.isStepMode && spectatorState.pendingStep && onSpectatorStepConsumed) {
              onSpectatorStepConsumed();
            }
          }

          makeAIMove(
            currentPlayer.difficulty,
            currentColor,
            currentPlayer.model,
            currentPlayer.engine,
            currentPlayer.stockfishLevel,
            currentPlayer.personality,
            currentPlayer.strengthLevel
          );
        }
      }, baseDelay);

      return () => clearTimeout(timer);
    }
  }, [gameState.turn, gameState.isGameOver, settings, isThinking, makeAIMove, spectatorState, onSpectatorStepConsumed]);

  const selectSquare = useCallback(
    (square: Square) => {
      // Don't allow selection during AI thinking, animation, or if game is over
      if (isThinking || gameState.isGameOver || isAnimating.current) return;

      // Check if it's human's turn
      const currentTurn = gameState.turn;
      const currentPlayer =
        currentTurn === 'w' ? settings.whitePlayer : settings.blackPlayer;
      if (currentPlayer.type === 'ai') return;

      const piece = chessRef.current.get(square);

      // If we have a selected square, try to make a move
      if (selectedSquare) {
        // Check if this is a valid move
        const moves = chessRef.current.moves({ square: selectedSquare, verbose: true });
        const validMove = moves.find((m) => m.to === square);

        if (validMove) {
          const fromSquare = selectedSquare;
          setSelectedSquare(null);
          setLegalMoves([]);

          // Check for promotion - if so, show modal instead of auto-promoting
          if (isPromotion(chessRef.current, fromSquare, square)) {
            const piece = chessRef.current.get(fromSquare);
            setPendingPromotion({
              from: fromSquare,
              to: square,
              color: piece?.color || 'w',
            });
            return;
          }

          // Execute move without promotion
          executeAnimatedMove(fromSquare, square, undefined);
          return;
        }

        // If clicking on own piece, select it instead
        if (piece && piece.color === currentTurn) {
          setSelectedSquare(square);
          const pieceMoves = chessRef.current.moves({ square, verbose: true });
          setLegalMoves(pieceMoves.map((m) => m.to as Square));
          return;
        }

        // Trying to move to an invalid square - determine why and provide feedback
        if (square !== selectedSquare) {
          const illegalInfo = getIllegalMoveReason(chessRef.current, selectedSquare, square, currentTurn);
          setIllegalMoveInfo(illegalInfo);

          // Clear previous timeout if exists
          if (illegalMoveTimeoutRef.current) {
            clearTimeout(illegalMoveTimeoutRef.current);
          }

          // Auto-clear after 3 seconds
          illegalMoveTimeoutRef.current = window.setTimeout(() => {
            if (isMountedRef.current) {
              setIllegalMoveInfo(null);
            }
            illegalMoveTimeoutRef.current = null;
          }, 3000);

          if (onIllegalMove) {
            onIllegalMove(illegalInfo);
          }
        }

        // Otherwise, deselect
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }

      // Select a piece
      if (piece && piece.color === currentTurn) {
        setSelectedSquare(square);
        const pieceMoves = chessRef.current.moves({ square, verbose: true });
        setLegalMoves(pieceMoves.map((m) => m.to as Square));
      }
    },
    [
      selectedSquare,
      gameState.turn,
      gameState.isGameOver,
      settings,
      isThinking,
      executeAnimatedMove,
      onIllegalMove,
    ]
  );

  const makePlayerMove = useCallback(
    (from: Square, to: Square, promotion?: PieceType): boolean => {
      if (isThinking || gameState.isGameOver || isAnimating.current) return false;

      const currentTurn = gameState.turn;
      const currentPlayer =
        currentTurn === 'w' ? settings.whitePlayer : settings.blackPlayer;
      if (currentPlayer.type === 'ai') return false;

      setSelectedSquare(null);
      setLegalMoves([]);
      executeAnimatedMove(from, to, promotion);
      return true;
    },
    [gameState.turn, gameState.isGameOver, settings, isThinking, executeAnimatedMove]
  );

  const resetGame = useCallback(() => {
    chessRef.current = createChessInstance();
    // Reset position history with initial position
    positionHistoryRef.current = [getPositionKey(chessRef.current.fen())];
    // Update game state without adding to history (we just set it)
    const newState = getGameState(chessRef.current, positionHistoryRef.current);
    setGameState(newState);
    setSelectedSquare(null);
    setLegalMoves([]);
    setError(null);
    setIsThinking(false);
    setThinkingPlayer(null);
    setAnimatingMove(null);
    setLastMove(null);
    setDrawOfferStatus('none');
    setIllegalMoveInfo(null);
    setPendingPromotion(null);
    setStockfishEvaluation(null);
    setCurrentOpeningName(null);
    if (illegalMoveTimeoutRef.current) {
      clearTimeout(illegalMoveTimeoutRef.current);
      illegalMoveTimeoutRef.current = null;
    }
    isProcessingAIMove.current = false;
    isAnimating.current = false;
  }, []);

  const undoMove = useCallback(() => {
    if (isThinking) return;

    // Pop position history for each undo (don't use updateGameState which pushes)
    chessRef.current.undo();
    if (positionHistoryRef.current.length > 1) {
      positionHistoryRef.current.pop();
    }

    // In Human vs AI mode, undo twice to undo both player and AI move
    if (
      settings.mode === 'human-vs-ai' &&
      chessRef.current.history().length > 0
    ) {
      chessRef.current.undo();
      if (positionHistoryRef.current.length > 1) {
        positionHistoryRef.current.pop();
      }
    }

    // Update game state without adding to history
    const newState = getGameState(chessRef.current, positionHistoryRef.current);
    setGameState(newState);
    setSelectedSquare(null);
    setLegalMoves([]);
  }, [isThinking, settings.mode]);

  // Resign the game
  const resignGame = useCallback(
    (resigningColor: 'w' | 'b') => {
      if (gameState.isGameOver) return;

      const winner = resigningColor === 'w' ? 'Black' : 'White';
      if (onGameEnd) {
        onGameEnd(`${winner} wins by resignation!`, currentOpeningNameRef.current || undefined);
      }
    },
    [gameState.isGameOver, onGameEnd]
  );

  // Offer a draw - AI will decide whether to accept based on position evaluation
  const offerDraw = useCallback(async () => {
    if (gameState.isGameOver || isThinking) return;

    setDrawOfferStatus('pending');

    // In AI mode, the AI decides whether to accept the draw
    // We'll simulate the AI's decision based on simple heuristics
    // A real implementation could use the AI to evaluate the position

    // Simple heuristic: AI accepts draws in roughly equal positions
    // For now, use move count and piece balance as a proxy
    const moveCount = gameState.moveHistory.length;

    // AI is more likely to accept draws in longer games or when position is roughly equal
    // This is a simplified simulation - in real multiplayer, this would be handled differently
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate thinking time

    // Simple decision: Accept draw if game has gone on for a while (40+ moves)
    // or randomly with 30% chance after 20 moves
    const acceptDraw = moveCount >= 40 || (moveCount >= 20 && Math.random() < 0.3);

    if (acceptDraw) {
      setDrawOfferStatus('accepted');
      if (onGameEnd) {
        onGameEnd('Game drawn by agreement!', currentOpeningNameRef.current || undefined);
      }
    } else {
      setDrawOfferStatus('declined');
      // Clear previous timeout if exists
      if (drawOfferTimeoutRef.current) {
        clearTimeout(drawOfferTimeoutRef.current);
      }
      // Auto-clear declined status after a delay
      drawOfferTimeoutRef.current = window.setTimeout(() => {
        if (isMountedRef.current) {
          setDrawOfferStatus('none');
        }
        drawOfferTimeoutRef.current = null;
      }, 3000);
    }
  }, [gameState.isGameOver, gameState.moveHistory.length, isThinking, onGameEnd]);

  const clearDrawOfferStatus = useCallback(() => {
    setDrawOfferStatus('none');
  }, []);

  const clearIllegalMoveInfo = useCallback(() => {
    setIllegalMoveInfo(null);
    if (illegalMoveTimeoutRef.current) {
      clearTimeout(illegalMoveTimeoutRef.current);
      illegalMoveTimeoutRef.current = null;
    }
  }, []);

  // Complete a pending pawn promotion with the selected piece
  const completePromotion = useCallback(
    (pieceType: PieceType) => {
      if (!pendingPromotion) return;

      const { from, to } = pendingPromotion;
      setPendingPromotion(null);
      executeAnimatedMove(from, to, pieceType);
    },
    [pendingPromotion, executeAnimatedMove]
  );

  // Cancel a pending pawn promotion
  const cancelPromotion = useCallback(() => {
    setPendingPromotion(null);
  }, []);

  // Claim a draw based on threefold repetition or fifty-move rule
  const claimDraw = useCallback(
    (reason: DrawReason) => {
      if (gameState.isGameOver) return;

      const { canClaimThreefold, canClaimFiftyMove } = gameState.drawClaimable;
      const openingName = currentOpeningNameRef.current || undefined;

      if (reason === 'threefold_repetition' && canClaimThreefold) {
        if (onGameEnd) {
          onGameEnd('Draw claimed by threefold repetition!', openingName);
        }
      } else if (reason === 'fifty_move_rule' && canClaimFiftyMove) {
        if (onGameEnd) {
          onGameEnd('Draw claimed by fifty-move rule!', openingName);
        }
      }
    },
    [gameState.isGameOver, gameState.drawClaimable, onGameEnd]
  );

  return {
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
    stockfishEvaluation,
    currentOpeningName,
    positionHistory: positionHistoryRef.current,
    selectSquare,
    makePlayerMove,
    resetGame,
    undoMove,
    resignGame,
    offerDraw,
    clearDrawOfferStatus,
    claimDraw,
    clearIllegalMoveInfo,
    completePromotion,
    cancelPromotion,
  };
}
