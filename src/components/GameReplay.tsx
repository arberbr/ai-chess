import React, { useEffect, useCallback, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChessBoard } from '@/components/ChessBoard';
import { MoveHistory } from '@/components/MoveHistory';
import { CapturedPieces } from '@/components/CapturedPieces';
import { AnalysisControls } from '@/components/AnalysisControls';
import { EvaluationBar } from '@/components/EvaluationBar';
import { useAnalysisMode } from '@/hooks/useAnalysisMode';
import { useStockfishAnalysis } from '@/hooks/useStockfishAnalysis';
import { CompletedGame, PieceColor, PieceType, Square, BoardTheme, PieceSetConfig } from '@/types/chess';
import { getPlayerDisplayName, formatGameDate, formatDuration } from '@/utils/completedGames';
import { getBoardTheme, getPieceSet } from '@/data/themes';
import { ArrowLeft, Play, Cpu, Lightbulb, Trophy, Clock, User, Bot, Crown, X, Download } from 'lucide-react';
import { downloadPGN } from '@/utils/pgnExport';

// Initial piece counts for a standard chess game
const INITIAL_PIECES: Record<PieceType, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

// Default theme and piece set
const defaultBoardTheme = getBoardTheme('classic');
const defaultPieceSet = getPieceSet('classical');

interface GameReplayProps {
  game: CompletedGame;
  onBack: () => void;
  onPlayAgain?: () => void;
  boardTheme?: BoardTheme;
  pieceSet?: PieceSetConfig;
}

export const GameReplay: React.FC<GameReplayProps> = ({
  game,
  onBack,
  onPlayAgain,
  boardTheme = defaultBoardTheme,
  pieceSet = defaultPieceSet,
}) => {
  const {
    analysisChess,
    currentMoveIndex,
    totalMoves,
    goToStart,
    goToEnd,
    goToPreviousMove,
    goToNextMove,
    goToMove,
    isInVariation,
    exitVariation,
    lastMoveHighlight,
    legalMoves,
    selectedSquare,
    selectSquare,
  } = useAnalysisMode({ moveHistory: game.moveHistory });

  // Stockfish analysis
  const [showAnalysis, setShowAnalysis] = useState(true);
  const { evaluation, bestMove, isAnalyzing, analyze, stopAnalysis } = useStockfishAnalysis({
    enabled: showAnalysis,
    depth: 18,
  });

  // Best move highlight for display
  const [_bestMoveHighlight, setBestMoveHighlight] = useState<{ from: Square; to: Square } | null>(null);

  // Analyze position when it changes
  useEffect(() => {
    if (showAnalysis) {
      const fen = analysisChess.fen();
      analyze(fen);
    }
  }, [analysisChess, showAnalysis, analyze]);

  // Update best move highlight when best move changes
  useEffect(() => {
    if (bestMove && bestMove.length >= 4) {
      const from = bestMove.slice(0, 2) as Square;
      const to = bestMove.slice(2, 4) as Square;
      setBestMoveHighlight({ from, to });
    } else {
      setBestMoveHighlight(null);
    }
  }, [bestMove]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAnalysis();
    };
  }, [stopAnalysis]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          goToPreviousMove();
          break;
        case 'ArrowRight':
          event.preventDefault();
          goToNextMove();
          break;
        case 'Home':
          event.preventDefault();
          goToStart();
          break;
        case 'End':
          event.preventDefault();
          goToEnd();
          break;
        case 'Escape':
          if (isInVariation) {
            event.preventDefault();
            exitVariation();
          }
          break;
      }
    },
    [goToPreviousMove, goToNextMove, goToStart, goToEnd, isInVariation, exitVariation]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Calculate captured pieces from current analysis position
  const capturedPieces = React.useMemo(() => {
    const currentWhitePieces: Record<PieceType, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
    const currentBlackPieces: Record<PieceType, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };

    // Count pieces on the board
    const board = analysisChess.board();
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
  }, [analysisChess]);

  // Determine if board should be flipped (human plays black)
  const shouldFlipBoard =
    game.settings.mode === 'human-vs-ai' && game.settings.blackPlayer.type === 'human';

  const whitePlayer = getPlayerDisplayName(game.settings, 'white');
  const blackPlayer = getPlayerDisplayName(game.settings, 'black');

  const getResultIcon = () => {
    if (game.winner === 'draw') {
      return <span className="text-yellow-500 text-2xl">½</span>;
    }
    if (game.settings.mode === 'human-vs-ai') {
      const humanColor = game.settings.whitePlayer.type === 'human' ? 'white' : 'black';
      if (game.winner === humanColor) {
        return <Crown className="w-6 h-6 text-yellow-500" />;
      } else {
        return <X className="w-6 h-6 text-red-500" />;
      }
    }
    return <Trophy className="w-6 h-6 text-primary" />;
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/3 rounded-full blur-3xl" />
      </div>

      <div className="max-w-6xl mx-auto relative">
        {/* Header */}
        <header className="flex items-center justify-between mb-6 animate-fade-in">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-muted-foreground hover:text-foreground"
              data-testid="back-button"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
              <Trophy className="w-3 h-3 mr-1" />
              Game Replay
            </Badge>
            {isInVariation && (
              <Badge variant="outline" className="border-amber-500/50 text-amber-500">
                Exploring Variation
              </Badge>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant={showAnalysis ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowAnalysis(!showAnalysis)}
              className={showAnalysis
                ? 'bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
              }
              data-testid="toggle-stockfish-analysis"
            >
              <Cpu className="w-4 h-4 mr-1" />
              {showAnalysis ? 'Engine On' : 'Engine Off'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadPGN(game)}
              className="border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              data-testid="export-pgn-button"
            >
              <Download className="w-4 h-4 mr-1" />
              Export PGN
            </Button>
            {onPlayAgain && (
              <Button
                variant="outline"
                size="sm"
                onClick={onPlayAgain}
                className="border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Play className="w-4 h-4 mr-1" />
                Play Again
              </Button>
            )}
          </div>
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {/* Left Column - Chess Board */}
          <div className="space-y-4">
            {/* Game Result Banner */}
            <Card className="glass-card border-primary/30">
              <CardContent className="py-4">
                <div className="flex items-center justify-center gap-3">
                  {getResultIcon()}
                  <div className="text-center">
                    <p className="text-foreground text-lg font-semibold">{game.result}</p>
                    <div className="flex items-center justify-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span>{game.moveCount} moves</span>
                      {game.durationMs && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDuration(game.durationMs)}
                          </span>
                        </>
                      )}
                      <span>•</span>
                      <span>{formatGameDate(game.timestamp)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Opening Name */}
            {game.openingName && (
              <Card className="glass-card border-emerald-500/30 bg-emerald-500/5">
                <CardContent className="py-2">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-emerald-500 text-sm">📖</span>
                    <span className="text-emerald-400 text-sm font-medium">
                      {game.openingName}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Chess Board */}
            <div className="flex justify-center lg:justify-start">
              <ChessBoard
                chess={analysisChess}
                selectedSquare={selectedSquare}
                legalMoves={legalMoves}
                lastMove={lastMoveHighlight}
                onSquareClick={selectSquare}
                flipped={shouldFlipBoard}
                disabled={false}
                boardTheme={boardTheme}
                pieceSet={pieceSet}
              />
            </div>

            {/* Analysis Controls */}
            <AnalysisControls
              currentMoveIndex={currentMoveIndex}
              totalMoves={totalMoves}
              isInVariation={isInVariation}
              onGoToStart={goToStart}
              onGoToEnd={goToEnd}
              onPreviousMove={goToPreviousMove}
              onNextMove={goToNextMove}
              onExitVariation={exitVariation}
            />
          </div>

          {/* Right Column - Info Panel */}
          <div className="space-y-4">
            {/* Stockfish Evaluation */}
            {showAnalysis && (
              <Card className="glass-card border-primary/30">
                <CardContent className="py-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Cpu className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">Stockfish Analysis</span>
                    {isAnalyzing && (
                      <Badge variant="outline" className="text-[10px] animate-pulse">
                        Analyzing...
                      </Badge>
                    )}
                  </div>
                  <EvaluationBar
                    evaluation={evaluation}
                    isAnalyzing={isAnalyzing}
                    flipped={shouldFlipBoard}
                  />
                  {bestMove && !isAnalyzing && (
                    <div className="mt-3 p-2 bg-primary/10 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-primary" />
                        <span className="text-xs text-muted-foreground">Best Move:</span>
                        <span className="text-sm font-mono font-bold text-primary">{bestMove}</span>
                      </div>
                      {evaluation?.pv && evaluation.pv.length > 1 && (
                        <div className="mt-1 text-[10px] text-muted-foreground font-mono truncate">
                          Line: {evaluation.pv.slice(0, 5).join(' ')}
                          {evaluation.pv.length > 5 && '...'}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Player Info */}
            <Card className="glass-card">
              <CardContent className="py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">♔</span>
                    <span className={`font-medium ${game.winner === 'white' ? 'text-foreground' : 'text-muted-foreground'}`}>
                      White
                    </span>
                    {game.winner === 'white' && (
                      <Crown className="w-4 h-4 text-yellow-500" />
                    )}
                  </div>
                  <Badge
                    variant={game.settings.whitePlayer.type === 'ai' ? 'secondary' : 'default'}
                    className={game.settings.whitePlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}
                  >
                    {game.settings.whitePlayer.type === 'ai' ? (
                      <>
                        <Bot className="w-3 h-3 mr-1" />
                        {whitePlayer}
                      </>
                    ) : (
                      <>
                        <User className="w-3 h-3 mr-1" />
                        {whitePlayer}
                      </>
                    )}
                  </Badge>
                </div>

                <div className="border-t border-border/50" />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">♚</span>
                    <span className={`font-medium ${game.winner === 'black' ? 'text-foreground' : 'text-muted-foreground'}`}>
                      Black
                    </span>
                    {game.winner === 'black' && (
                      <Crown className="w-4 h-4 text-yellow-500" />
                    )}
                  </div>
                  <Badge
                    variant={game.settings.blackPlayer.type === 'ai' ? 'secondary' : 'default'}
                    className={game.settings.blackPlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}
                  >
                    {game.settings.blackPlayer.type === 'ai' ? (
                      <>
                        <Bot className="w-3 h-3 mr-1" />
                        {blackPlayer}
                      </>
                    ) : (
                      <>
                        <User className="w-3 h-3 mr-1" />
                        {blackPlayer}
                      </>
                    )}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Captured Pieces */}
            <CapturedPieces
              capturedByWhite={capturedPieces.capturedByWhite}
              capturedByBlack={capturedPieces.capturedByBlack}
            />

            {/* Interactive Move History */}
            <MoveHistory
              moves={game.moveHistory}
              currentMoveIndex={currentMoveIndex}
              onMoveClick={goToMove}
              isAnalysisMode={true}
            />

            {/* Instructions */}
            <Card className="glass-card">
              <CardContent className="py-3">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <strong>Navigate:</strong> Use arrow keys or click moves to view positions.
                  <br />
                  <strong>Explore:</strong> Click pieces to try alternative moves.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameReplay;
