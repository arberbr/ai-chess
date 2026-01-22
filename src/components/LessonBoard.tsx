import React, { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Square, Piece, BoardTheme, PieceSetConfig } from '@/types/chess';
import { getPieceSymbol, FILES, RANKS, getSquareColor } from '@/utils/chess';
import { Chess } from 'chess.js';
import { getBoardTheme, getPieceSet } from '@/data/themes';

// Default theme and piece set
const defaultTheme = getBoardTheme('classic');
const defaultPieceSet = getPieceSet('classical');

interface LessonBoardProps {
  chess: Chess;
  selectedSquare: Square | null;
  legalMoves: Square[];
  highlightSquares?: Square[];
  arrowFrom?: Square;
  arrowTo?: Square;
  lastMove?: { from: Square; to: Square } | null;
  onSquareClick: (square: Square) => void;
  disabled?: boolean;
  showLegalMoves?: boolean;
  boardTheme?: BoardTheme;
  pieceSet?: PieceSetConfig;
}

interface SquareProps {
  square: Square;
  piece: Piece | null;
  isLight: boolean;
  isSelected: boolean;
  isLegalMove: boolean;
  isHighlighted: boolean;
  isLastMove: boolean;
  isArrowStart: boolean;
  isArrowEnd: boolean;
  onClick: () => void;
  disabled: boolean;
  showLegalMoves: boolean;
  theme: BoardTheme;
  pieceSet: PieceSetConfig;
}

const LessonSquare: React.FC<SquareProps> = ({
  square,
  piece,
  isLight,
  isSelected,
  isLegalMove,
  isHighlighted,
  isLastMove,
  isArrowStart,
  isArrowEnd,
  onClick,
  disabled,
  showLegalMoves,
  theme,
  pieceSet,
}) => {
  // Compute dynamic styles based on theme
  const getSquareStyle = (): React.CSSProperties => {
    const baseColor = isLight ? theme.colors.lightSquare : theme.colors.darkSquare;
    const style: React.CSSProperties = { backgroundColor: baseColor };

    if (isSelected) {
      style.backgroundColor = theme.highlights.selected;
      style.boxShadow = `inset 0 0 0 2px ${theme.highlights.selectedRing}`;
    } else if (isArrowStart || isArrowEnd) {
      style.backgroundColor = theme.highlights.hint;
    } else if (isHighlighted) {
      style.backgroundColor = theme.highlights.lastMove;
    } else if (isLastMove) {
      style.backgroundColor = 'rgba(168, 230, 207, 0.4)';
    }

    return style;
  };

  return (
    <div
      data-square={square}
      className={cn(
        'w-[11vw] h-[11vw] max-w-[60px] max-h-[60px] min-w-[40px] min-h-[40px]',
        'sm:w-12 sm:h-12 md:w-14 md:h-14',
        'flex items-center justify-center relative transition-all duration-150',
        // Cursor
        disabled ? 'cursor-default' : 'cursor-pointer hover:brightness-105',
        'touch-none'
      )}
      style={getSquareStyle()}
      onClick={disabled ? undefined : onClick}
    >
      {/* Arrow indicators */}
      {(isArrowStart || isArrowEnd) && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="absolute inset-0.5 rounded-sm ring-2 animate-pulse"
            style={{
              '--tw-ring-color': isArrowStart ? theme.highlights.hint : theme.highlights.hint
            } as React.CSSProperties}
          />
        </div>
      )}

      {/* Legal move indicator */}
      {isLegalMove && showLegalMoves && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {piece ? (
            <div
              className="absolute inset-1 rounded-full ring-2"
              style={{ '--tw-ring-color': theme.highlights.legalCapture } as React.CSSProperties}
            />
          ) : (
            <div
              className="w-3.5 h-3.5 sm:w-3 sm:h-3 rounded-full shadow-sm"
              style={{ backgroundColor: theme.highlights.legalMove }}
            />
          )}
        </div>
      )}

      {/* Chess piece */}
      {piece && (
        <span
          className={cn(
            'text-[7vw] max-text-4xl min-text-2xl sm:text-4xl md:text-4xl',
            'select-none z-10 transition-transform duration-100',
            !disabled && 'sm:hover:scale-105'
          )}
          style={{
            color: piece.color === 'w' ? pieceSet.whiteColor : pieceSet.blackColor,
            filter: `drop-shadow(${piece.color === 'w' ? pieceSet.whiteShadow : pieceSet.blackShadow})`,
            fontWeight: pieceSet.fontWeight || 'normal',
          }}
        >
          {getPieceSymbol(piece)}
        </span>
      )}
    </div>
  );
};

// Helper to convert square notation to grid position
const squareToPosition = (square: Square): { row: number; col: number } => {
  const file = square[0];
  const rank = parseInt(square[1]);
  const fileIndex = FILES.indexOf(file);
  const rankIndex = 8 - rank;
  return { row: rankIndex, col: fileIndex };
};

export const LessonBoard: React.FC<LessonBoardProps> = ({
  chess,
  selectedSquare,
  legalMoves,
  highlightSquares = [],
  arrowFrom,
  arrowTo,
  lastMove,
  onSquareClick,
  disabled = false,
  showLegalMoves = true,
  boardTheme = defaultTheme,
  pieceSet = defaultPieceSet,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [arrowCoords, setArrowCoords] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  // Calculate arrow coordinates
  useEffect(() => {
    if (arrowFrom && arrowTo && boardRef.current) {
      const board = boardRef.current;
      const squareSize = board.offsetWidth / 8;

      const fromPos = squareToPosition(arrowFrom);
      const toPos = squareToPosition(arrowTo);

      setArrowCoords({
        x1: (fromPos.col + 0.5) * squareSize,
        y1: (fromPos.row + 0.5) * squareSize,
        x2: (toPos.col + 0.5) * squareSize,
        y2: (toPos.row + 0.5) * squareSize,
      });
    } else {
      setArrowCoords(null);
    }
  }, [arrowFrom, arrowTo]);

  return (
    <div className="inline-block rounded-lg overflow-hidden shadow-xl shadow-black/30">
      {/* Board with coordinates */}
      <div className="flex">
        {/* Left rank labels */}
        <div
          className="hidden xs:flex flex-col justify-around px-1 sm:px-1.5 text-[9px] sm:text-xs font-medium"
          style={{
            backgroundColor: boardTheme.colors.coordinatesBg,
            color: boardTheme.colors.coordinates,
            opacity: 0.9
          }}
        >
          {RANKS.map((rank) => (
            <div
              key={rank}
              className="h-[11vw] max-h-[60px] min-h-[40px] sm:h-12 md:h-14 flex items-center justify-center"
            >
              {rank}
            </div>
          ))}
        </div>

        {/* Chess board */}
        <div className="relative">
          <div ref={boardRef} className="grid grid-cols-8 relative" data-testid="lesson-board">
            {RANKS.map((rank, rankIdx) =>
              FILES.map((file, fileIdx) => {
                const square = `${file}${rank}` as Square;
                const piece = chess.get(square) || null;
                const isLight = getSquareColor(fileIdx, rankIdx) === 'light';
                const isSelected = selectedSquare === square;
                const isLegalMove = legalMoves.includes(square);
                const isHighlighted = highlightSquares.includes(square);
                const isLastMove = lastMove?.from === square || lastMove?.to === square;
                const isArrowStart = arrowFrom === square;
                const isArrowEnd = arrowTo === square;

                return (
                  <LessonSquare
                    key={square}
                    square={square}
                    piece={piece}
                    isLight={isLight}
                    isSelected={isSelected}
                    isLegalMove={isLegalMove}
                    isHighlighted={isHighlighted}
                    isLastMove={isLastMove}
                    isArrowStart={isArrowStart}
                    isArrowEnd={isArrowEnd}
                    onClick={() => onSquareClick(square)}
                    disabled={disabled}
                    showLegalMoves={showLegalMoves}
                    theme={boardTheme}
                    pieceSet={pieceSet}
                  />
                );
              })
            )}

            {/* Arrow SVG overlay */}
            {arrowCoords && (
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-20"
                style={{ overflow: 'visible' }}
              >
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="10"
                    markerHeight="7"
                    refX="9"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 10 3.5, 0 7" fill="#06b6d4" />
                  </marker>
                </defs>
                <line
                  x1={arrowCoords.x1}
                  y1={arrowCoords.y1}
                  x2={arrowCoords.x2}
                  y2={arrowCoords.y2}
                  stroke="#06b6d4"
                  strokeWidth="4"
                  strokeLinecap="round"
                  markerEnd="url(#arrowhead)"
                  opacity="0.8"
                />
              </svg>
            )}
          </div>

          {/* Bottom file labels */}
          <div
            className="flex py-0.5 sm:py-1 text-[9px] sm:text-xs font-medium"
            style={{
              backgroundColor: boardTheme.colors.coordinatesBg,
              color: boardTheme.colors.coordinates,
              opacity: 0.9
            }}
          >
            {FILES.map((file) => (
              <div
                key={file}
                className="w-[11vw] max-w-[60px] min-w-[40px] sm:w-12 md:w-14 text-center"
              >
                {file}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonBoard;
