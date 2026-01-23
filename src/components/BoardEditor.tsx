import React, { useState, useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Square, Piece, PieceType, PieceColor, BoardTheme, PieceSetConfig } from '@/types/chess';
import { getPieceSymbol, FILES, RANKS, getSquareColor } from '@/utils/chess';
import { getBoardTheme, getPieceSet } from '@/data/themes';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  RotateCcw,
  Trash2,
  Copy,
  CheckCircle2,
  AlertCircle,
  Eraser,
} from 'lucide-react';

// Board editor types
export interface BoardEditorState {
  board: (Piece | null)[][];
  turn: PieceColor;
  castlingRights: {
    whiteKingside: boolean;
    whiteQueenside: boolean;
    blackKingside: boolean;
    blackQueenside: boolean;
  };
  enPassantSquare: Square | null;
  halfmoveClock: number;
  fullmoveNumber: number;
}

export interface BoardEditorValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

interface BoardEditorProps {
  onFenGenerated: (fen: string) => void;
  boardTheme?: BoardTheme;
  pieceSet?: PieceSetConfig;
}

// Piece palette items
const WHITE_PIECES: { type: PieceType; piece: Piece }[] = [
  { type: 'k', piece: { type: 'k', color: 'w' } },
  { type: 'q', piece: { type: 'q', color: 'w' } },
  { type: 'r', piece: { type: 'r', color: 'w' } },
  { type: 'b', piece: { type: 'b', color: 'w' } },
  { type: 'n', piece: { type: 'n', color: 'w' } },
  { type: 'p', piece: { type: 'p', color: 'w' } },
];

const BLACK_PIECES: { type: PieceType; piece: Piece }[] = [
  { type: 'k', piece: { type: 'k', color: 'b' } },
  { type: 'q', piece: { type: 'q', color: 'b' } },
  { type: 'r', piece: { type: 'r', color: 'b' } },
  { type: 'b', piece: { type: 'b', color: 'b' } },
  { type: 'n', piece: { type: 'n', color: 'b' } },
  { type: 'p', piece: { type: 'p', color: 'b' } },
];

// Create initial empty board
function createEmptyBoard(): (Piece | null)[][] {
  return Array(8).fill(null).map(() => Array(8).fill(null));
}

// Create starting position board
function createStartingBoard(): (Piece | null)[][] {
  const board = createEmptyBoard();

  // Black pieces (rank 8)
  board[0] = [
    { type: 'r', color: 'b' }, { type: 'n', color: 'b' }, { type: 'b', color: 'b' }, { type: 'q', color: 'b' },
    { type: 'k', color: 'b' }, { type: 'b', color: 'b' }, { type: 'n', color: 'b' }, { type: 'r', color: 'b' },
  ];
  // Black pawns (rank 7)
  board[1] = Array(8).fill(null).map(() => ({ type: 'p', color: 'b' } as Piece));

  // White pawns (rank 2)
  board[6] = Array(8).fill(null).map(() => ({ type: 'p', color: 'w' } as Piece));
  // White pieces (rank 1)
  board[7] = [
    { type: 'r', color: 'w' }, { type: 'n', color: 'w' }, { type: 'b', color: 'w' }, { type: 'q', color: 'w' },
    { type: 'k', color: 'w' }, { type: 'b', color: 'w' }, { type: 'n', color: 'w' }, { type: 'r', color: 'w' },
  ];

  return board;
}

// Convert board array to FEN piece placement
function boardToFenPlacement(board: (Piece | null)[][]): string {
  const pieceToFen: Record<string, string> = {
    'w-k': 'K', 'w-q': 'Q', 'w-r': 'R', 'w-b': 'B', 'w-n': 'N', 'w-p': 'P',
    'b-k': 'k', 'b-q': 'q', 'b-r': 'r', 'b-b': 'b', 'b-n': 'n', 'b-p': 'p',
  };

  const ranks: string[] = [];

  for (let rank = 0; rank < 8; rank++) {
    let rankStr = '';
    let emptyCount = 0;

    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece) {
        if (emptyCount > 0) {
          rankStr += emptyCount;
          emptyCount = 0;
        }
        rankStr += pieceToFen[`${piece.color}-${piece.type}`];
      } else {
        emptyCount++;
      }
    }

    if (emptyCount > 0) {
      rankStr += emptyCount;
    }

    ranks.push(rankStr);
  }

  return ranks.join('/');
}

// Generate full FEN from editor state
function generateFen(state: BoardEditorState): string {
  const placement = boardToFenPlacement(state.board);
  const turn = state.turn;

  let castling = '';
  if (state.castlingRights.whiteKingside) castling += 'K';
  if (state.castlingRights.whiteQueenside) castling += 'Q';
  if (state.castlingRights.blackKingside) castling += 'k';
  if (state.castlingRights.blackQueenside) castling += 'q';
  if (castling === '') castling = '-';

  const enPassant = state.enPassantSquare || '-';

  return `${placement} ${turn} ${castling} ${enPassant} ${state.halfmoveClock} ${state.fullmoveNumber}`;
}

// Validate board position
function validateBoard(state: BoardEditorState): BoardEditorValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Count kings
  let whiteKings = 0;
  let blackKings = 0;
  let whitePawns = 0;
  let blackPawns = 0;

  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = state.board[rank][file];
      if (piece) {
        if (piece.type === 'k') {
          if (piece.color === 'w') whiteKings++;
          else blackKings++;
        }
        if (piece.type === 'p') {
          if (piece.color === 'w') whitePawns++;
          else blackPawns++;

          // Pawns on promotion ranks
          if (rank === 0 || rank === 7) {
            errors.push(`Pawn cannot be on ${rank === 0 ? '8th' : '1st'} rank`);
          }
        }
      }
    }
  }

  // King validation
  if (whiteKings !== 1) {
    errors.push(`Position must have exactly 1 white king (found ${whiteKings})`);
  }
  if (blackKings !== 1) {
    errors.push(`Position must have exactly 1 black king (found ${blackKings})`);
  }

  // Pawn count warnings
  if (whitePawns > 8) {
    warnings.push(`White has ${whitePawns} pawns (max 8 in standard chess)`);
  }
  if (blackPawns > 8) {
    warnings.push(`Black has ${blackPawns} pawns (max 8 in standard chess)`);
  }

  // Validate castling rights
  if (whiteKings === 1) {
    const whiteKingPos = findKingPosition(state.board, 'w');
    if (whiteKingPos) {
      if (whiteKingPos.rank !== 7 || whiteKingPos.file !== 4) {
        if (state.castlingRights.whiteKingside || state.castlingRights.whiteQueenside) {
          warnings.push('White king not on e1 - castling rights may be invalid');
        }
      }
      // Check rook positions for castling
      if (state.castlingRights.whiteKingside) {
        const rookPos = state.board[7][7];
        if (!rookPos || rookPos.type !== 'r' || rookPos.color !== 'w') {
          warnings.push('White kingside castling set but no rook on h1');
        }
      }
      if (state.castlingRights.whiteQueenside) {
        const rookPos = state.board[7][0];
        if (!rookPos || rookPos.type !== 'r' || rookPos.color !== 'w') {
          warnings.push('White queenside castling set but no rook on a1');
        }
      }
    }
  }

  if (blackKings === 1) {
    const blackKingPos = findKingPosition(state.board, 'b');
    if (blackKingPos) {
      if (blackKingPos.rank !== 0 || blackKingPos.file !== 4) {
        if (state.castlingRights.blackKingside || state.castlingRights.blackQueenside) {
          warnings.push('Black king not on e8 - castling rights may be invalid');
        }
      }
      // Check rook positions for castling
      if (state.castlingRights.blackKingside) {
        const rookPos = state.board[0][7];
        if (!rookPos || rookPos.type !== 'r' || rookPos.color !== 'b') {
          warnings.push('Black kingside castling set but no rook on h8');
        }
      }
      if (state.castlingRights.blackQueenside) {
        const rookPos = state.board[0][0];
        if (!rookPos || rookPos.type !== 'r' || rookPos.color !== 'b') {
          warnings.push('Black queenside castling set but no rook on a8');
        }
      }
    }
  }

  // Validate en passant
  if (state.enPassantSquare) {
    const file = FILES.indexOf(state.enPassantSquare[0]);
    const rank = state.enPassantSquare[1];

    if (state.turn === 'w' && rank !== '6') {
      errors.push('En passant square must be on rank 6 when white to move');
    }
    if (state.turn === 'b' && rank !== '3') {
      errors.push('En passant square must be on rank 3 when black to move');
    }

    // Check for pawn that could have made the double push
    const pawnRank = state.turn === 'w' ? 3 : 4; // Rank index (0-7)
    const pawnPiece = state.board[pawnRank][file];
    const expectedColor = state.turn === 'w' ? 'b' : 'w';

    if (!pawnPiece || pawnPiece.type !== 'p' || pawnPiece.color !== expectedColor) {
      warnings.push('No pawn found that could have made the en passant double push');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

// Find king position
function findKingPosition(board: (Piece | null)[][], color: PieceColor): { rank: number; file: number } | null {
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece && piece.type === 'k' && piece.color === color) {
        return { rank, file };
      }
    }
  }
  return null;
}

// Get possible en passant squares based on current turn
function getPossibleEnPassantSquares(turn: PieceColor): Square[] {
  const rank = turn === 'w' ? '6' : '3';
  return FILES.map(file => `${file}${rank}` as Square);
}

// Default theme and piece set
const defaultTheme = getBoardTheme('classic');
const defaultPieceSet = getPieceSet('classical');

export const BoardEditor: React.FC<BoardEditorProps> = ({
  onFenGenerated,
  boardTheme = defaultTheme,
  pieceSet = defaultPieceSet,
}) => {
  // Editor state
  const [board, setBoard] = useState<(Piece | null)[][]>(createStartingBoard);
  const [turn, setTurn] = useState<PieceColor>('w');
  const [castlingRights, setCastlingRights] = useState({
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  });
  const [enPassantSquare, setEnPassantSquare] = useState<Square | null>(null);
  const [halfmoveClock] = useState(0);
  const [fullmoveNumber] = useState(1);

  // Selected piece for placement
  const [selectedPiece, setSelectedPiece] = useState<Piece | null>(null);
  const [isEraseMode, setIsEraseMode] = useState(false);

  // Copied FEN feedback
  const [copiedFen, setCopiedFen] = useState(false);

  // Current editor state
  const editorState: BoardEditorState = useMemo(() => ({
    board,
    turn,
    castlingRights,
    enPassantSquare,
    halfmoveClock,
    fullmoveNumber,
  }), [board, turn, castlingRights, enPassantSquare, halfmoveClock, fullmoveNumber]);

  // Generated FEN
  const generatedFen = useMemo(() => generateFen(editorState), [editorState]);

  // Validation
  const validation = useMemo(() => validateBoard(editorState), [editorState]);

  // Notify parent of FEN changes
  React.useEffect(() => {
    if (validation.isValid) {
      onFenGenerated(generatedFen);
    }
  }, [generatedFen, validation.isValid, onFenGenerated]);

  // Handle square click
  const handleSquareClick = useCallback((rank: number, file: number) => {
    if (isEraseMode) {
      // Erase piece
      setBoard(prev => {
        const newBoard = prev.map(r => [...r]);
        newBoard[rank][file] = null;
        return newBoard;
      });
    } else if (selectedPiece) {
      // Place piece
      setBoard(prev => {
        const newBoard = prev.map(r => [...r]);
        newBoard[rank][file] = { ...selectedPiece };
        return newBoard;
      });
    } else {
      // Pick up piece (if any) for moving
      const existingPiece = board[rank][file];
      if (existingPiece) {
        setSelectedPiece(existingPiece);
        // Remove from current position
        setBoard(prev => {
          const newBoard = prev.map(r => [...r]);
          newBoard[rank][file] = null;
          return newBoard;
        });
      }
    }
  }, [selectedPiece, isEraseMode, board]);

  // Handle piece palette click
  const handlePaletteClick = useCallback((piece: Piece) => {
    setIsEraseMode(false);
    setSelectedPiece(prev =>
      prev?.type === piece.type && prev?.color === piece.color ? null : piece
    );
  }, []);

  // Handle erase mode toggle
  const handleEraseMode = useCallback(() => {
    setSelectedPiece(null);
    setIsEraseMode(prev => !prev);
  }, []);

  // Clear board
  const handleClearBoard = useCallback(() => {
    setBoard(createEmptyBoard());
    setCastlingRights({
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });
    setEnPassantSquare(null);
  }, []);

  // Reset to starting position
  const handleResetBoard = useCallback(() => {
    setBoard(createStartingBoard());
    setTurn('w');
    setCastlingRights({
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    });
    setEnPassantSquare(null);
  }, []);

  // Copy FEN to clipboard
  const handleCopyFen = useCallback(async () => {
    await navigator.clipboard.writeText(generatedFen);
    setCopiedFen(true);
    setTimeout(() => setCopiedFen(false), 2000);
  }, [generatedFen]);

  // Toggle castling right
  const toggleCastling = useCallback((key: keyof typeof castlingRights) => {
    setCastlingRights(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Get piece styling for palette
  const getPieceStyle = (color: 'w' | 'b'): React.CSSProperties => ({
    color: color === 'w' ? pieceSet.whiteColor : pieceSet.blackColor,
    filter: `drop-shadow(${color === 'w' ? pieceSet.whiteShadow : pieceSet.blackShadow})`,
    fontWeight: pieceSet.fontWeight || 'normal',
  });

  return (
    <div className="space-y-4">
      {/* Piece Palette */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-muted-foreground">Piece Palette (click to select, then click board)</div>
        <div className="flex flex-wrap gap-1">
          {/* White pieces */}
          {WHITE_PIECES.map(({ piece }) => (
            <button
              key={`w-${piece.type}`}
              onClick={() => handlePaletteClick(piece)}
              className={cn(
                'w-10 h-10 flex items-center justify-center rounded border transition-all',
                selectedPiece?.type === piece.type && selectedPiece?.color === 'w'
                  ? 'border-primary bg-primary/20 ring-2 ring-primary'
                  : 'border-border hover:border-primary/50 hover:bg-muted/50'
              )}
              data-testid={`palette-w-${piece.type}`}
            >
              <span className="text-2xl" style={getPieceStyle('w')}>
                {getPieceSymbol(piece)}
              </span>
            </button>
          ))}
          <div className="w-2" />
          {/* Black pieces */}
          {BLACK_PIECES.map(({ piece }) => (
            <button
              key={`b-${piece.type}`}
              onClick={() => handlePaletteClick(piece)}
              className={cn(
                'w-10 h-10 flex items-center justify-center rounded border transition-all',
                selectedPiece?.type === piece.type && selectedPiece?.color === 'b'
                  ? 'border-primary bg-primary/20 ring-2 ring-primary'
                  : 'border-border hover:border-primary/50 hover:bg-muted/50'
              )}
              data-testid={`palette-b-${piece.type}`}
            >
              <span className="text-2xl" style={getPieceStyle('b')}>
                {getPieceSymbol(piece)}
              </span>
            </button>
          ))}
          <div className="w-2" />
          {/* Erase mode */}
          <button
            onClick={handleEraseMode}
            className={cn(
              'w-10 h-10 flex items-center justify-center rounded border transition-all',
              isEraseMode
                ? 'border-destructive bg-destructive/20 ring-2 ring-destructive'
                : 'border-border hover:border-destructive/50 hover:bg-destructive/10'
            )}
            title="Erase pieces"
            data-testid="palette-erase"
          >
            <Eraser className="w-5 h-5 text-destructive" />
          </button>
        </div>
      </div>

      {/* Board */}
      <div className="flex justify-center">
        <div
          className="inline-block rounded-lg overflow-hidden shadow-lg"
          style={{ borderColor: boardTheme.colors.border }}
        >
          <div className="grid grid-cols-8">
            {RANKS.map((rank, rankIdx) =>
              FILES.map((file, fileIdx) => {
                const piece = board[rankIdx][fileIdx];
                const isLight = getSquareColor(fileIdx, rankIdx) === 'light';
                const square = `${file}${rank}` as Square;

                return (
                  <button
                    key={square}
                    onClick={() => handleSquareClick(rankIdx, fileIdx)}
                    className={cn(
                      'w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center',
                      'transition-all hover:brightness-110',
                      isEraseMode && piece && 'hover:bg-destructive/30',
                      selectedPiece && !piece && 'hover:bg-primary/30'
                    )}
                    style={{
                      backgroundColor: isLight
                        ? boardTheme.colors.lightSquare
                        : boardTheme.colors.darkSquare
                    }}
                    data-testid={`editor-square-${square}`}
                  >
                    {piece && (
                      <span
                        className="text-2xl sm:text-3xl select-none"
                        style={getPieceStyle(piece.color)}
                      >
                        {getPieceSymbol(piece)}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Board Controls */}
      <div className="flex justify-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleResetBoard}
          data-testid="editor-reset"
        >
          <RotateCcw className="w-4 h-4 mr-1" />
          Starting Position
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleClearBoard}
          data-testid="editor-clear"
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Clear Board
        </Button>
      </div>

      {/* Turn Selection */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-muted-foreground">Side to Move</div>
        <div className="flex gap-2">
          <Button
            variant={turn === 'w' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTurn('w')}
            data-testid="turn-white"
          >
            White
          </Button>
          <Button
            variant={turn === 'b' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTurn('b')}
            data-testid="turn-black"
          >
            Black
          </Button>
        </div>
      </div>

      {/* Castling Rights */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-muted-foreground">Castling Rights</div>
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={castlingRights.whiteKingside ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => toggleCastling('whiteKingside')}
            data-testid="castling-wk"
          >
            White O-O
          </Badge>
          <Badge
            variant={castlingRights.whiteQueenside ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => toggleCastling('whiteQueenside')}
            data-testid="castling-wq"
          >
            White O-O-O
          </Badge>
          <Badge
            variant={castlingRights.blackKingside ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => toggleCastling('blackKingside')}
            data-testid="castling-bk"
          >
            Black O-O
          </Badge>
          <Badge
            variant={castlingRights.blackQueenside ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => toggleCastling('blackQueenside')}
            data-testid="castling-bq"
          >
            Black O-O-O
          </Badge>
        </div>
      </div>

      {/* En Passant */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-muted-foreground">En Passant Square</div>
        <div className="flex flex-wrap gap-1">
          <Badge
            variant={enPassantSquare === null ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setEnPassantSquare(null)}
            data-testid="ep-none"
          >
            None
          </Badge>
          {getPossibleEnPassantSquares(turn).map(square => (
            <Badge
              key={square}
              variant={enPassantSquare === square ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setEnPassantSquare(square)}
              data-testid={`ep-${square}`}
            >
              {square}
            </Badge>
          ))}
        </div>
      </div>

      {/* Generated FEN */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs font-medium text-muted-foreground">Generated FEN</div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyFen}
            className="h-6 text-xs"
            data-testid="copy-fen"
          >
            {copiedFen ? (
              <>
                <CheckCircle2 className="w-3 h-3 mr-1 text-green-500" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 mr-1" />
                Copy
              </>
            )}
          </Button>
        </div>
        <div className="p-2 bg-muted rounded text-xs font-mono break-all" data-testid="generated-fen">
          {generatedFen}
        </div>
      </div>

      {/* Validation Status */}
      <div
        className={cn(
          'rounded-lg p-3 text-sm',
          validation.isValid
            ? 'bg-green-500/10 border border-green-500/30'
            : 'bg-red-500/10 border border-red-500/30'
        )}
        data-testid="validation-status"
      >
        <div className="flex items-start gap-2">
          {validation.isValid ? (
            <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            {validation.isValid ? (
              <div className="font-medium text-green-500">Valid Position</div>
            ) : (
              <>
                <div className="font-medium text-red-500 mb-1">Invalid Position</div>
                <ul className="text-xs text-red-400 space-y-0.5">
                  {validation.errors.map((error, idx) => (
                    <li key={idx}>• {error}</li>
                  ))}
                </ul>
              </>
            )}
            {validation.warnings.length > 0 && (
              <div className="mt-2">
                <div className="text-xs text-yellow-500 font-medium">Warnings:</div>
                <ul className="text-xs text-yellow-400 space-y-0.5">
                  {validation.warnings.map((warning, idx) => (
                    <li key={idx}>• {warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BoardEditor;
