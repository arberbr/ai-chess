import { cn } from '@/lib/utils';
import { Square, Piece, AnimatingMove, AnimationSpeed, ANIMATION_DURATIONS, HintMove, BoardTheme, PieceSetConfig, CoordinateDisplay, BoardAnnotations, AnnotationColor } from '@/types/chess';
import { getPieceSymbol, FILES, RANKS, getSquareColor } from '@/utils/chess';
import { Chess } from 'chess.js';
import React, { useRef, useEffect, useState, useCallback, useMemo, memo } from 'react';
import { useTouchDrag } from '@/hooks/useTouchDrag';
import { getBoardTheme, getPieceSet } from '@/data/themes';

// Annotation color values for rendering
const ANNOTATION_COLORS: Record<AnnotationColor, string> = {
  green: 'rgba(21, 128, 61, 0.8)',   // green-700
  red: 'rgba(185, 28, 28, 0.8)',     // red-700
  blue: 'rgba(29, 78, 216, 0.8)',    // blue-700
  yellow: 'rgba(161, 98, 7, 0.8)',   // yellow-700
};

const HIGHLIGHT_COLORS: Record<AnnotationColor, string> = {
  green: 'rgba(34, 197, 94, 0.5)',   // green-500
  red: 'rgba(239, 68, 68, 0.5)',     // red-500
  blue: 'rgba(59, 130, 246, 0.5)',   // blue-500
  yellow: 'rgba(234, 179, 8, 0.5)',  // yellow-500
};

interface ChessBoardProps {
  chess: Chess;
  selectedSquare: Square | null;
  legalMoves: Square[];
  lastMove?: { from: Square; to: Square } | null;
  animatingMove?: AnimatingMove | null;
  animationSpeed?: AnimationSpeed;
  hintMove?: HintMove | null;
  invalidMoveSquare?: Square | null;
  onSquareClick: (square: Square) => void;
  onDragMove?: (from: Square, to: Square) => void;
  flipped?: boolean;
  disabled?: boolean;
  boardTheme?: BoardTheme;
  pieceSet?: PieceSetConfig;
  coordinateDisplay?: CoordinateDisplay;
  annotations?: BoardAnnotations;
  onAddArrow?: (from: Square, to: Square) => void;
  onAddHighlight?: (square: Square) => void;
  onClearAnnotations?: () => void;
}

interface SquareProps {
  square: Square;
  piece: Piece | null;
  isLight: boolean;
  isSelected: boolean;
  isLegalMove: boolean;
  isHoverPreviewMove: boolean;
  isHoveredPiece: boolean;
  isLastMove: boolean;
  isAnimatingFrom: boolean;
  isHintFrom: boolean;
  isHintTo: boolean;
  isDragSource: boolean;
  isDragTarget: boolean;
  isInvalidTarget: boolean;
  isHighlighted: boolean;
  highlightColor?: string;
  onClick: () => void;
  onTouchStart: (e: React.TouchEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  disabled: boolean;
  theme: BoardTheme;
  pieceSet: PieceSetConfig;
}

const ChessSquare = memo<SquareProps>(({
  square,
  piece,
  isLight,
  isSelected,
  isLegalMove,
  isHoverPreviewMove,
  isHoveredPiece,
  isLastMove,
  isAnimatingFrom,
  isHintFrom,
  isHintTo,
  isDragSource,
  isDragTarget,
  isInvalidTarget,
  isHighlighted,
  highlightColor,
  onClick,
  onTouchStart,
  onContextMenu,
  onMouseEnter,
  onMouseLeave,
  disabled,
  theme,
  pieceSet,
}) => {
  // Memoize square style computation
  const squareStyle = useMemo((): React.CSSProperties => {
    const baseColor = isLight ? theme.colors.lightSquare : theme.colors.darkSquare;
    const style: React.CSSProperties = { backgroundColor: baseColor };

    // Layer highlight colors on top
    if (isSelected) {
      style.backgroundColor = theme.highlights.selected;
      style.boxShadow = `inset 0 0 0 2px ${theme.highlights.selectedRing}`;
    } else if (isDragSource) {
      style.backgroundColor = theme.highlights.dragSource;
      style.boxShadow = `inset 0 0 0 2px rgba(251, 191, 36, 0.8)`;
    } else if (isDragTarget) {
      style.backgroundColor = theme.highlights.dragTarget;
      style.boxShadow = `inset 0 0 0 2px rgba(6, 214, 160, 0.8)`;
    } else if (isHoveredPiece) {
      style.backgroundColor = theme.highlights.hoverPreview;
      style.boxShadow = `inset 0 0 0 2px rgba(168, 85, 247, 0.6)`;
    } else if (isHintFrom || isHintTo) {
      style.backgroundColor = theme.highlights.hint;
    } else if (isLastMove) {
      style.backgroundColor = theme.highlights.lastMove;
    }

    if (isInvalidTarget) {
      style.boxShadow = `inset 0 0 0 2px ${theme.highlights.invalidMove}`;
    }

    return style;
  }, [isLight, theme, isSelected, isDragSource, isDragTarget, isHoveredPiece, isHintFrom, isHintTo, isLastMove, isInvalidTarget]);

  // Memoize piece style computation
  const pieceStyle = useMemo((): React.CSSProperties | undefined => {
    if (!piece) return undefined;
    return {
      color: piece.color === 'w' ? pieceSet.whiteColor : pieceSet.blackColor,
      filter: `drop-shadow(${piece.color === 'w' ? pieceSet.whiteShadow : pieceSet.blackShadow})`,
      fontWeight: pieceSet.fontWeight || 'normal',
    };
  }, [piece, pieceSet]);

  return (
    <div
      data-square={square}
      data-hint-from={isHintFrom || undefined}
      data-hint-to={isHintTo || undefined}
      data-hover-preview={isHoverPreviewMove || undefined}
      data-hovered-piece={isHoveredPiece || undefined}
      className={cn(
        // Mobile-first: larger touch targets (min 44px recommended, we use 48-68px)
        'w-[11vw] h-[11vw] max-w-[68px] max-h-[68px] min-w-[44px] min-h-[44px]',
        'sm:w-14 sm:h-14 md:w-17 md:h-17',
        'flex items-center justify-center relative transition-all duration-150',
        // Invalid move target highlight - red flash animation
        isInvalidTarget && 'animate-flash-red',
        // Cursor - use pointer for touch-friendly indication
        disabled ? 'cursor-default' : 'cursor-pointer hover:brightness-105',
        // Touch action for smooth dragging
        'touch-none'
      )}
      style={squareStyle}
      onClick={disabled ? undefined : onClick}
      onTouchStart={disabled ? undefined : onTouchStart}
      onContextMenu={onContextMenu}
      onMouseEnter={disabled ? undefined : onMouseEnter}
      onMouseLeave={disabled ? undefined : onMouseLeave}
    >
      {/* User highlight indicator (right-click highlight) */}
      {isHighlighted && highlightColor && (
        <div
          className="absolute inset-0 pointer-events-none z-5"
          style={{ backgroundColor: highlightColor }}
        />
      )}

      {/* Hint indicator - pulsing ring for emphasis */}
      {(isHintFrom || isHintTo) && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="absolute inset-0.5 rounded-sm ring-2 animate-pulse"
            style={{
              '--tw-ring-color': isHintFrom ? theme.highlights.hint : theme.highlights.hint
            } as React.CSSProperties}
          />
        </div>
      )}

      {/* Legal move indicator - larger on mobile for visibility */}
      {isLegalMove && !isHintTo && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {piece ? (
            // Capture indicator - ring around the piece
            <div
              className="absolute inset-1 sm:inset-1 rounded-full ring-2 sm:ring-2"
              style={{ '--tw-ring-color': theme.highlights.legalCapture } as React.CSSProperties}
            />
          ) : (
            // Move indicator - dot in center (larger on mobile)
            <div
              className="w-4 h-4 sm:w-3 sm:h-3 rounded-full shadow-sm"
              style={{ backgroundColor: theme.highlights.legalMove }}
            />
          )}
        </div>
      )}

      {/* Hover preview move indicator - shown when hovering over a piece (purple/violet) */}
      {isHoverPreviewMove && !isLegalMove && !isHintTo && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {piece ? (
            // Capture preview indicator - ring around the piece (purple)
            <div
              className="absolute inset-1 sm:inset-1 rounded-full ring-2 sm:ring-2"
              style={{ '--tw-ring-color': theme.highlights.hoverPreview } as React.CSSProperties}
            />
          ) : (
            // Move preview indicator - dot in center (purple, slightly smaller/lighter than selected)
            <div
              className="w-3.5 h-3.5 sm:w-2.5 sm:h-2.5 rounded-full shadow-sm"
              style={{ backgroundColor: theme.highlights.hoverPreview }}
            />
          )}
        </div>
      )}

      {/* Chess piece - hide if this square is the source of an animation or being dragged */}
      {piece && !isAnimatingFrom && !isDragSource && pieceStyle && (
        <span
          className={cn(
            // Responsive font size for pieces
            'text-[8vw] max-text-5xl min-text-3xl sm:text-5xl md:text-5xl',
            'select-none z-10 transition-transform duration-100',
            // Disable hover scale on touch devices (handled by drag)
            !disabled && 'sm:hover:scale-105'
          )}
          style={pieceStyle}
        >
          {getPieceSymbol(piece)}
        </span>
      )}
    </div>
  );
});

// Add displayName for better debugging in React DevTools
ChessSquare.displayName = 'ChessSquare';

// Helper to convert square notation to grid position
const squareToPosition = (square: Square, flipped: boolean): { row: number; col: number } => {
  const file = square[0];
  const rank = parseInt(square[1]);
  const fileIndex = FILES.indexOf(file);
  const rankIndex = 8 - rank;

  if (flipped) {
    return { row: 7 - rankIndex, col: 7 - fileIndex };
  }
  return { row: rankIndex, col: fileIndex };
};

// Default theme and piece set
const defaultTheme = getBoardTheme('classic');
const defaultPieceSet = getPieceSet('classical');

export const ChessBoard: React.FC<ChessBoardProps> = ({
  chess,
  selectedSquare,
  legalMoves,
  lastMove,
  animatingMove,
  animationSpeed = 'normal',
  hintMove,
  invalidMoveSquare,
  onSquareClick,
  onDragMove,
  flipped = false,
  disabled = false,
  boardTheme = defaultTheme,
  pieceSet = defaultPieceSet,
  coordinateDisplay = 'outside',
  annotations,
  onAddArrow,
  onAddHighlight,
  onClearAnnotations: _onClearAnnotations,
}) => {
  // Memoize files and ranks arrays to prevent unnecessary re-renders
  const files = useMemo(() => flipped ? [...FILES].reverse() : FILES, [flipped]);
  const ranks = useMemo(() => flipped ? [...RANKS].reverse() : RANKS, [flipped]);
  const boardRef = useRef<HTMLDivElement>(null);
  const [animationStarted, setAnimationStarted] = useState(false);
  const [dragTargetSquare, setDragTargetSquare] = useState<Square | null>(null);
  const [hoveredSquare, setHoveredSquare] = useState<Square | null>(null);
  const [hoverPreviewMoves, setHoverPreviewMoves] = useState<Square[]>([]);

  // Right-click drawing state for arrows
  const [rightClickStart, setRightClickStart] = useState<Square | null>(null);
  const [rightClickCurrent, setRightClickCurrent] = useState<Square | null>(null);

  // Handle drag move completion
  const handleDragEnd = useCallback(
    (sourceSquare: Square, targetSquare: Square | null) => {
      setDragTargetSquare(null);
      if (targetSquare && targetSquare !== sourceSquare) {
        // Check if it's a valid move
        const piece = chess.get(sourceSquare);
        if (piece) {
          const moves = chess.moves({ square: sourceSquare, verbose: true });
          const validMove = moves.find((m) => m.to === targetSquare);
          if (validMove) {
            if (onDragMove) {
              onDragMove(sourceSquare, targetSquare);
            } else {
              // Fall back to click-based flow
              onSquareClick(sourceSquare);
              setTimeout(() => onSquareClick(targetSquare), 10);
            }
            return;
          }
        }
      }
      // If not a valid drag move, treat as a tap/click
      onSquareClick(sourceSquare);
    },
    [chess, onDragMove, onSquareClick]
  );

  // Handle tap on square
  const handleTap = useCallback(
    (square: Square) => {
      onSquareClick(square);
    },
    [onSquareClick]
  );

  // Handle drag start - select the piece
  const handleDragStart = useCallback(
    (square: Square) => {
      // This will highlight legal moves
      onSquareClick(square);
    },
    [onSquareClick]
  );

  // Touch drag hook
  const { dragState, handleTouchStart, handleTouchMove, handleTouchEnd } =
    useTouchDrag({
      onDragStart: handleDragStart,
      onDragEnd: handleDragEnd,
      onTap: handleTap,
      disabled,
      boardRef,
      flipped,
    });

  // Compute hover preview moves when hovering over a piece
  useEffect(() => {
    if (hoveredSquare && !selectedSquare && !disabled && !dragState.isDragging) {
      const piece = chess.get(hoveredSquare);
      // Only show hover preview for pieces of the current turn
      if (piece && piece.color === chess.turn()) {
        const moves = chess.moves({ square: hoveredSquare, verbose: true });
        setHoverPreviewMoves(moves.map((m) => m.to as Square));
      } else {
        setHoverPreviewMoves([]);
      }
    } else {
      setHoverPreviewMoves([]);
    }
  }, [hoveredSquare, selectedSquare, disabled, chess, dragState.isDragging]);

  // Handle mouse enter on a square
  const handleMouseEnter = useCallback((square: Square) => {
    setHoveredSquare(square);
  }, []);

  // Handle mouse leave from a square
  const handleMouseLeave = useCallback(() => {
    setHoveredSquare(null);
  }, []);

  // Get square from mouse position on the board
  const getSquareFromPosition = useCallback((clientX: number, clientY: number): Square | null => {
    if (!boardRef.current) return null;
    const rect = boardRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return null;

    const squareSize = rect.width / 8;
    let col = Math.floor(x / squareSize);
    let row = Math.floor(y / squareSize);

    col = Math.max(0, Math.min(7, col));
    row = Math.max(0, Math.min(7, row));

    if (flipped) {
      col = 7 - col;
      row = 7 - row;
    }

    const file = FILES[col];
    const rank = 8 - row;
    return `${file}${rank}` as Square;
  }, [flipped]);

  // Handle right-click on a square (for drawing arrows/highlights)
  const handleContextMenu = useCallback((e: React.MouseEvent, square: Square) => {
    e.preventDefault();
    if (!onAddArrow && !onAddHighlight) return;

    // Start tracking for arrow drawing
    setRightClickStart(square);
    setRightClickCurrent(square);
  }, [onAddArrow, onAddHighlight]);

  // Handle mouse move during right-click (for arrow preview)
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (rightClickStart) {
      const square = getSquareFromPosition(e.clientX, e.clientY);
      if (square) {
        setRightClickCurrent(square);
      }
    }
  }, [rightClickStart, getSquareFromPosition]);

  // Handle mouse up after right-click (complete arrow or add highlight)
  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (e.button === 2 && rightClickStart) {
      const endSquare = getSquareFromPosition(e.clientX, e.clientY);

      if (endSquare) {
        if (rightClickStart === endSquare) {
          // Single square click - add/toggle highlight
          onAddHighlight?.(endSquare);
        } else {
          // Drag from one square to another - add arrow
          onAddArrow?.(rightClickStart, endSquare);
        }
      }

      setRightClickStart(null);
      setRightClickCurrent(null);
    }
  }, [rightClickStart, getSquareFromPosition, onAddArrow, onAddHighlight]);

  // Clear right-click state on mouse leave from board
  const handleBoardMouseLeave = useCallback(() => {
    if (rightClickStart) {
      setRightClickStart(null);
      setRightClickCurrent(null);
    }
  }, [rightClickStart]);

  // Get position for SVG arrow rendering (center of square)
  const getSquareCenter = useCallback((square: Square): { x: number; y: number } => {
    const file = square[0];
    const rank = parseInt(square[1]);
    let col = FILES.indexOf(file);
    let row = 8 - rank;

    if (flipped) {
      col = 7 - col;
      row = 7 - row;
    }

    // Return percentage-based coordinates (0-100)
    return {
      x: (col + 0.5) * 12.5,
      y: (row + 0.5) * 12.5,
    };
  }, [flipped]);

  // Update drag target square based on current touch position
  useEffect(() => {
    if (dragState.isDragging && dragState.currentPosition && boardRef.current) {
      const board = boardRef.current;
      const rect = board.getBoundingClientRect();
      const { x, y } = dragState.currentPosition;

      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        const squareSize = rect.width / 8;
        let col = Math.floor((x - rect.left) / squareSize);
        let row = Math.floor((y - rect.top) / squareSize);

        col = Math.max(0, Math.min(7, col));
        row = Math.max(0, Math.min(7, row));

        if (flipped) {
          col = 7 - col;
          row = 7 - row;
        }

        const file = FILES[col];
        const rank = 8 - row;
        const square = `${file}${rank}` as Square;

        // Only highlight if it's a legal move
        if (legalMoves.includes(square)) {
          setDragTargetSquare(square);
        } else {
          setDragTargetSquare(null);
        }
      } else {
        setDragTargetSquare(null);
      }
    } else {
      setDragTargetSquare(null);
    }
  }, [dragState.isDragging, dragState.currentPosition, flipped, legalMoves]);

  // Calculate square size based on first square element
  const getSquareSize = () => {
    if (boardRef.current) {
      const firstSquare = boardRef.current.querySelector('[data-square]');
      if (firstSquare) {
        return firstSquare.getBoundingClientRect().width;
      }
    }
    return 48; // Default fallback
  };

  // Reset animation state when animatingMove changes
  useEffect(() => {
    if (animatingMove) {
      setAnimationStarted(false);
      // Trigger animation on next frame
      requestAnimationFrame(() => {
        setAnimationStarted(true);
      });
    }
  }, [animatingMove]);

  // Calculate animation positions
  const getAnimationStyle = () => {
    if (!animatingMove) return {};

    const squareSize = getSquareSize();
    const fromPos = squareToPosition(animatingMove.from, flipped);
    const toPos = squareToPosition(animatingMove.to, flipped);

    const duration = ANIMATION_DURATIONS[animationSpeed];

    if (!animationStarted) {
      // Initial position (at source)
      return {
        transform: `translate(${fromPos.col * squareSize}px, ${fromPos.row * squareSize}px)`,
        transition: 'none',
      };
    }

    // Animated position (moving to destination)
    return {
      transform: `translate(${toPos.col * squareSize}px, ${toPos.row * squareSize}px)`,
      transition: `transform ${duration}ms ease-out`,
    };
  };

  // Determine if inside coordinates should show on a specific square
  const shouldShowInsideRank = (_rankIdx: number, fileIdx: number) => {
    return coordinateDisplay === 'inside' && fileIdx === 0;
  };

  const shouldShowInsideFile = (rankIdx: number, _fileIdx: number) => {
    return coordinateDisplay === 'inside' && rankIdx === 7;
  };

  return (
    <div
      className="inline-block rounded-xl overflow-hidden shadow-2xl shadow-black/30 touch-none select-none"
      style={{ borderColor: boardTheme.colors.border }}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleBoardMouseLeave}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Board with coordinates */}
      <div className="flex">
        {/* Left rank labels - only show in 'outside' mode */}
        {coordinateDisplay === 'outside' && (
          <div
            className="hidden xs:flex flex-col justify-around px-1 sm:px-2 text-[10px] sm:text-xs font-medium"
            style={{
              backgroundColor: boardTheme.colors.coordinatesBg,
              color: boardTheme.colors.coordinates,
              opacity: 0.9
            }}
          >
            {ranks.map((rank) => (
              <div key={rank} className="h-[11vw] max-h-[68px] min-h-[44px] sm:h-14 md:h-16 flex items-center justify-center">
                {rank}
              </div>
            ))}
          </div>
        )}

        {/* Chess board */}
        <div>
          <div
            ref={boardRef}
            className="grid grid-cols-8 relative"
            data-testid="chess-board"
          >
            {ranks.map((rank, rankIdx) =>
              files.map((file, fileIdx) => {
                const square = `${file}${rank}` as Square;
                const piece = chess.get(square) || null;
                const isLight = getSquareColor(fileIdx, rankIdx) === 'light';
                const isSelected = selectedSquare === square;
                const isLegalMove = legalMoves.includes(square);
                const isHoverPreviewMove = hoverPreviewMoves.includes(square);
                const isHoveredPiece = hoveredSquare === square && hoverPreviewMoves.length > 0;
                const isLastMove =
                  lastMove?.from === square || lastMove?.to === square;
                const isAnimatingFrom = animatingMove?.from === square;
                const isHintFrom = hintMove?.from === square;
                const isHintTo = hintMove?.to === square;
                const isDragSource = dragState.isDragging && dragState.sourceSquare === square;
                const isDragTarget = dragTargetSquare === square;
                const isInvalidTarget = invalidMoveSquare === square;
                const showInsideRank = shouldShowInsideRank(rankIdx, fileIdx);
                const showInsideFile = shouldShowInsideFile(rankIdx, fileIdx);
                const highlight = annotations?.highlights.find(h => h.square === square);
                const isHighlighted = !!highlight;
                const highlightColor = highlight ? HIGHLIGHT_COLORS[highlight.color] : undefined;

                return (
                  <div key={square} className="relative">
                    <ChessSquare
                      square={square}
                      piece={piece}
                      isLight={isLight}
                      isSelected={isSelected}
                      isLegalMove={isLegalMove}
                      isHoverPreviewMove={isHoverPreviewMove}
                      isHoveredPiece={isHoveredPiece}
                      isLastMove={isLastMove}
                      isAnimatingFrom={isAnimatingFrom}
                      isHintFrom={isHintFrom}
                      isHintTo={isHintTo}
                      isDragSource={isDragSource}
                      isDragTarget={isDragTarget}
                      isInvalidTarget={isInvalidTarget}
                      isHighlighted={isHighlighted}
                      highlightColor={highlightColor}
                      onClick={() => onSquareClick(square)}
                      onTouchStart={(e) => handleTouchStart(e, square, piece ? getPieceSymbol(piece) : null)}
                      onContextMenu={(e) => handleContextMenu(e, square)}
                      onMouseEnter={() => handleMouseEnter(square)}
                      onMouseLeave={handleMouseLeave}
                      disabled={disabled}
                      theme={boardTheme}
                      pieceSet={pieceSet}
                    />
                    {/* Inside coordinates - rank on left edge squares */}
                    {showInsideRank && (
                      <span
                        className="absolute top-0.5 left-0.5 text-[8px] sm:text-[10px] font-semibold pointer-events-none select-none z-10"
                        style={{ color: isLight ? boardTheme.colors.darkSquare : boardTheme.colors.lightSquare }}
                      >
                        {rank}
                      </span>
                    )}
                    {/* Inside coordinates - file on bottom edge squares */}
                    {showInsideFile && (
                      <span
                        className="absolute bottom-0.5 right-0.5 text-[8px] sm:text-[10px] font-semibold pointer-events-none select-none z-10"
                        style={{ color: isLight ? boardTheme.colors.darkSquare : boardTheme.colors.lightSquare }}
                      >
                        {file}
                      </span>
                    )}
                  </div>
                );
              })
            )}

            {/* Animating piece overlay */}
            {animatingMove && (
              <div
                className="absolute top-0 left-0 w-[11vw] h-[11vw] max-w-[68px] max-h-[68px] min-w-[44px] min-h-[44px] sm:w-14 sm:h-14 md:w-17 md:h-17 flex items-center justify-center pointer-events-none z-20"
                style={getAnimationStyle()}
                data-testid="animating-piece"
              >
                <span
                  className="text-[8vw] sm:text-5xl md:text-5xl select-none"
                  style={{
                    color: animatingMove.piece.color === 'w' ? pieceSet.whiteColor : pieceSet.blackColor,
                    filter: `drop-shadow(${animatingMove.piece.color === 'w' ? pieceSet.whiteShadow : pieceSet.blackShadow})`,
                    fontWeight: pieceSet.fontWeight || 'normal',
                  }}
                >
                  {getPieceSymbol(animatingMove.piece)}
                </span>
              </div>
            )}

            {/* Arrow overlay SVG */}
            {((annotations?.arrows && annotations.arrows.length > 0) || (rightClickStart && rightClickCurrent && rightClickStart !== rightClickCurrent)) && (
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-30"
                viewBox="0 0 100 100"
                data-testid="arrow-overlay"
              >
                <defs>
                  {/* Arrow markers for each color */}
                  <marker
                    id="arrow-green"
                    markerWidth="4"
                    markerHeight="4"
                    refX="2"
                    refY="2"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <polygon points="0,0 4,2 0,4" fill={ANNOTATION_COLORS.green} />
                  </marker>
                  <marker
                    id="arrow-red"
                    markerWidth="4"
                    markerHeight="4"
                    refX="2"
                    refY="2"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <polygon points="0,0 4,2 0,4" fill={ANNOTATION_COLORS.red} />
                  </marker>
                  <marker
                    id="arrow-blue"
                    markerWidth="4"
                    markerHeight="4"
                    refX="2"
                    refY="2"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <polygon points="0,0 4,2 0,4" fill={ANNOTATION_COLORS.blue} />
                  </marker>
                  <marker
                    id="arrow-yellow"
                    markerWidth="4"
                    markerHeight="4"
                    refX="2"
                    refY="2"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <polygon points="0,0 4,2 0,4" fill={ANNOTATION_COLORS.yellow} />
                  </marker>
                </defs>

                {/* Render saved arrows */}
                {annotations?.arrows.map((arrow, index) => {
                  const from = getSquareCenter(arrow.from);
                  const to = getSquareCenter(arrow.to);
                  return (
                    <line
                      key={`arrow-${index}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={ANNOTATION_COLORS[arrow.color]}
                      strokeWidth="2"
                      strokeLinecap="round"
                      markerEnd={`url(#arrow-${arrow.color})`}
                      opacity="0.9"
                    />
                  );
                })}

                {/* Render preview arrow during right-click drag */}
                {rightClickStart && rightClickCurrent && rightClickStart !== rightClickCurrent && (() => {
                  const from = getSquareCenter(rightClickStart);
                  const to = getSquareCenter(rightClickCurrent);
                  return (
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={ANNOTATION_COLORS.green}
                      strokeWidth="2"
                      strokeLinecap="round"
                      markerEnd="url(#arrow-green)"
                      opacity="0.7"
                      strokeDasharray="4,2"
                    />
                  );
                })()}
              </svg>
            )}
          </div>

          {/* Bottom file labels - only show in 'outside' mode */}
          {coordinateDisplay === 'outside' && (
            <div
              className="flex py-1 sm:py-1.5 text-[10px] sm:text-xs font-medium"
              style={{
                backgroundColor: boardTheme.colors.coordinatesBg,
                color: boardTheme.colors.coordinates,
                opacity: 0.9
              }}
            >
              {files.map((file) => (
                <div
                  key={file}
                  className="w-[11vw] max-w-[68px] min-w-[44px] sm:w-14 md:w-16 text-center"
                >
                  {file}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dragging piece overlay - follows touch position */}
      {dragState.isDragging && dragState.piece && dragState.currentPosition && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: dragState.currentPosition.x,
            top: dragState.currentPosition.y,
            transform: 'translate(-50%, -50%)',
          }}
          data-testid="dragging-piece"
        >
          <span
            className="text-6xl sm:text-7xl select-none drop-shadow-lg scale-110 transition-transform duration-75"
            style={{
              color: (dragState.piece.includes('♔') || dragState.piece.includes('♕') ||
                dragState.piece.includes('♖') || dragState.piece.includes('♗') ||
                dragState.piece.includes('♘') || dragState.piece.includes('♙'))
                ? pieceSet.whiteColor
                : pieceSet.blackColor,
              filter: `drop-shadow(${(dragState.piece.includes('♔') || dragState.piece.includes('♕') ||
                dragState.piece.includes('♖') || dragState.piece.includes('♗') ||
                dragState.piece.includes('♘') || dragState.piece.includes('♙'))
                ? '0 4px 6px rgba(0,0,0,0.5)'
                : '0 2px 3px rgba(255,255,255,0.2)'})`,
              fontWeight: pieceSet.fontWeight || 'normal',
            }}
          >
            {dragState.piece}
          </span>
        </div>
      )}
    </div>
  );
};

export default ChessBoard;
