import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { BoardThemeId, PieceSetId, BoardTheme, PieceSetConfig, CoordinateDisplay } from '@/types/chess';
import { BOARD_THEMES, PIECE_SETS, getBoardTheme, getPieceSet, getAvailableThemeIds, getAvailablePieceSetIds } from '@/data/themes';
import { Check, RotateCcw, Palette } from 'lucide-react';

interface ThemeCustomizerProps {
  currentBoardTheme: BoardThemeId;
  currentPieceSet: PieceSetId;
  currentCoordinateDisplay?: CoordinateDisplay;
  onBoardThemeChange: (themeId: BoardThemeId) => void;
  onPieceSetChange: (pieceSetId: PieceSetId) => void;
  onCoordinateDisplayChange?: (display: CoordinateDisplay) => void;
  onReset: () => void;
}

// Coordinate display options configuration
const COORDINATE_DISPLAY_OPTIONS: { id: CoordinateDisplay; name: string; description: string }[] = [
  { id: 'outside', name: 'Outside', description: 'Coordinates on board edges' },
  { id: 'inside', name: 'Inside', description: 'Coordinates on corner squares' },
  { id: 'hidden', name: 'Hidden', description: 'No coordinates shown' },
];

// Mini board preview component
const BoardPreview: React.FC<{
  theme: BoardTheme;
  pieceSet: PieceSetConfig;
  size?: 'small' | 'medium';
}> = ({ theme, pieceSet, size = 'small' }) => {
  const squareSize = size === 'small' ? 'w-5 h-5' : 'w-7 h-7';
  const fontSize = size === 'small' ? 'text-sm' : 'text-lg';

  // Sample pieces for preview
  const previewPieces: { row: number; col: number; piece: string; color: 'w' | 'b' }[] = [
    { row: 0, col: 0, piece: '♜', color: 'b' },
    { row: 0, col: 1, piece: '♞', color: 'b' },
    { row: 0, col: 2, piece: '♝', color: 'b' },
    { row: 0, col: 3, piece: '♛', color: 'b' },
    { row: 1, col: 0, piece: '♟', color: 'b' },
    { row: 1, col: 1, piece: '♟', color: 'b' },
    { row: 1, col: 2, piece: '♟', color: 'b' },
    { row: 1, col: 3, piece: '♟', color: 'b' },
    { row: 2, col: 1, piece: '♘', color: 'w' },
    { row: 3, col: 0, piece: '♙', color: 'w' },
    { row: 3, col: 1, piece: '♙', color: 'w' },
    { row: 3, col: 2, piece: '♙', color: 'w' },
    { row: 3, col: 3, piece: '♕', color: 'w' },
  ];

  const getPiece = (row: number, col: number) => {
    return previewPieces.find(p => p.row === row && p.col === col);
  };

  return (
    <div
      className="inline-grid grid-cols-4 rounded-md overflow-hidden shadow-md"
      style={{ border: `2px solid ${theme.colors.border}` }}
    >
      {[0, 1, 2, 3].map(row =>
        [0, 1, 2, 3].map(col => {
          const isLight = (row + col) % 2 === 0;
          const pieceData = getPiece(row, col);

          return (
            <div
              key={`${row}-${col}`}
              className={cn(squareSize, 'flex items-center justify-center')}
              style={{
                backgroundColor: isLight ? theme.colors.lightSquare : theme.colors.darkSquare,
              }}
            >
              {pieceData && (
                <span
                  className={cn(fontSize, 'select-none')}
                  style={{
                    color: pieceData.color === 'w' ? pieceSet.whiteColor : pieceSet.blackColor,
                    filter: `drop-shadow(${pieceData.color === 'w' ? pieceSet.whiteShadow : pieceSet.blackShadow})`,
                    fontWeight: pieceSet.fontWeight || 'normal',
                  }}
                >
                  {pieceData.piece}
                </span>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

// Theme option card
const ThemeOption: React.FC<{
  theme: BoardTheme;
  pieceSet: PieceSetConfig;
  isSelected: boolean;
  onClick: () => void;
}> = ({ theme, pieceSet, isSelected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all duration-200',
        'hover:scale-[1.02] hover:shadow-md',
        isSelected
          ? 'border-primary bg-primary/10 shadow-sm'
          : 'border-border hover:border-primary/50'
      )}
    >
      {isSelected && (
        <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
          <Check className="w-3 h-3 text-primary-foreground" />
        </div>
      )}
      <BoardPreview theme={theme} pieceSet={pieceSet} size="small" />
      <span className="text-xs font-medium text-foreground">{theme.name}</span>
    </button>
  );
};

// Piece set option
const PieceSetOption: React.FC<{
  pieceSet: PieceSetConfig;
  boardTheme: BoardTheme;
  isSelected: boolean;
  onClick: () => void;
}> = ({ pieceSet, boardTheme, isSelected, onClick }) => {
  const pieces = ['♔', '♕', '♖', '♗', '♘', '♙'];

  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all duration-200',
        'hover:scale-[1.02] hover:shadow-md',
        isSelected
          ? 'border-primary bg-primary/10 shadow-sm'
          : 'border-border hover:border-primary/50'
      )}
    >
      {isSelected && (
        <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
          <Check className="w-3 h-3 text-primary-foreground" />
        </div>
      )}
      <div
        className="flex gap-0.5 p-2 rounded"
        style={{ backgroundColor: boardTheme.colors.darkSquare }}
      >
        {pieces.map((piece, i) => (
          <span
            key={i}
            className="text-lg select-none"
            style={{
              color: pieceSet.whiteColor,
              filter: `drop-shadow(${pieceSet.whiteShadow})`,
              fontWeight: pieceSet.fontWeight || 'normal',
            }}
          >
            {piece}
          </span>
        ))}
      </div>
      <span className="text-xs font-medium text-foreground">{pieceSet.name}</span>
    </button>
  );
};

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  currentBoardTheme,
  currentPieceSet,
  currentCoordinateDisplay = 'outside',
  onBoardThemeChange,
  onPieceSetChange,
  onCoordinateDisplayChange,
  onReset,
}) => {
  const [previewTheme, setPreviewTheme] = useState<BoardThemeId>(currentBoardTheme);
  const [previewPieceSet, setPreviewPieceSet] = useState<PieceSetId>(currentPieceSet);
  const [previewCoordinateDisplay, setPreviewCoordinateDisplay] = useState<CoordinateDisplay>(currentCoordinateDisplay);

  const boardTheme = useMemo(() => getBoardTheme(previewTheme), [previewTheme]);
  const pieceSet = useMemo(() => getPieceSet(previewPieceSet), [previewPieceSet]);

  const themeIds = getAvailableThemeIds();
  const pieceSetIds = getAvailablePieceSetIds();

  const handleThemeSelect = (themeId: BoardThemeId) => {
    setPreviewTheme(themeId);
    onBoardThemeChange(themeId);
  };

  const handlePieceSetSelect = (pieceSetId: PieceSetId) => {
    setPreviewPieceSet(pieceSetId);
    onPieceSetChange(pieceSetId);
  };

  const handleCoordinateDisplaySelect = (display: CoordinateDisplay) => {
    setPreviewCoordinateDisplay(display);
    onCoordinateDisplayChange?.(display);
  };

  const handleReset = () => {
    setPreviewTheme('classic');
    setPreviewPieceSet('classical');
    setPreviewCoordinateDisplay('outside');
    onReset();
  };

  const hasChanges = previewTheme !== 'classic' || previewPieceSet !== 'classical' || previewCoordinateDisplay !== 'outside';

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <CardTitle>Board Appearance</CardTitle>
        </div>
        <CardDescription>
          Customize your chess board theme and piece style
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Live Preview */}
        <div className="flex flex-col items-center gap-3 p-4 rounded-lg bg-muted/50">
          <span className="text-sm font-medium text-muted-foreground">Preview</span>
          <BoardPreview theme={boardTheme} pieceSet={pieceSet} size="medium" />
          <span className="text-xs text-muted-foreground">
            {boardTheme.name} + {pieceSet.name}
          </span>
        </div>

        {/* Board Theme Selection */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Board Theme</h3>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {themeIds.map(themeId => (
              <ThemeOption
                key={themeId}
                theme={BOARD_THEMES[themeId]}
                pieceSet={pieceSet}
                isSelected={previewTheme === themeId}
                onClick={() => handleThemeSelect(themeId)}
              />
            ))}
          </div>
        </div>

        {/* Piece Set Selection */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Piece Style</h3>
          <div className="grid grid-cols-3 gap-2">
            {pieceSetIds.map(pieceSetId => (
              <PieceSetOption
                key={pieceSetId}
                pieceSet={PIECE_SETS[pieceSetId]}
                boardTheme={boardTheme}
                isSelected={previewPieceSet === pieceSetId}
                onClick={() => handlePieceSetSelect(pieceSetId)}
              />
            ))}
          </div>
        </div>

        {/* Coordinate Display Selection */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Board Coordinates</h3>
          <div className="grid grid-cols-3 gap-2">
            {COORDINATE_DISPLAY_OPTIONS.map(option => (
              <button
                key={option.id}
                onClick={() => handleCoordinateDisplaySelect(option.id)}
                className={cn(
                  'relative flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-all duration-200',
                  'hover:scale-[1.02] hover:shadow-md',
                  previewCoordinateDisplay === option.id
                    ? 'border-primary bg-primary/10 shadow-sm'
                    : 'border-border hover:border-primary/50'
                )}
              >
                {previewCoordinateDisplay === option.id && (
                  <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </div>
                )}
                <span className="text-sm font-medium text-foreground">{option.name}</span>
                <span className="text-xs text-muted-foreground text-center">{option.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Reset Button */}
        {hasChanges && (
          <div className="flex justify-end pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset to Default
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Compact version for inline settings
export const ThemeCustomizerCompact: React.FC<ThemeCustomizerProps> = ({
  currentBoardTheme,
  currentPieceSet,
  currentCoordinateDisplay = 'outside',
  onBoardThemeChange,
  onPieceSetChange,
  onCoordinateDisplayChange,
  onReset,
}) => {
  const boardTheme = useMemo(() => getBoardTheme(currentBoardTheme), [currentBoardTheme]);
  const pieceSet = useMemo(() => getPieceSet(currentPieceSet), [currentPieceSet]);

  return (
    <div className="space-y-4">
      {/* Preview */}
      <div className="flex items-center gap-4">
        <BoardPreview theme={boardTheme} pieceSet={pieceSet} size="small" />
        <div className="text-sm text-muted-foreground">
          {boardTheme.name} + {pieceSet.name}
        </div>
      </div>

      {/* Selects */}
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Board Theme"
          value={currentBoardTheme}
          onChange={(e) => onBoardThemeChange(e.target.value as BoardThemeId)}
        >
          {getAvailableThemeIds().map(themeId => (
            <option key={themeId} value={themeId}>
              {BOARD_THEMES[themeId].name}
            </option>
          ))}
        </Select>

        <Select
          label="Piece Style"
          value={currentPieceSet}
          onChange={(e) => onPieceSetChange(e.target.value as PieceSetId)}
        >
          {getAvailablePieceSetIds().map(pieceSetId => (
            <option key={pieceSetId} value={pieceSetId}>
              {PIECE_SETS[pieceSetId].name}
            </option>
          ))}
        </Select>
      </div>

      {/* Coordinate Display */}
      <Select
        label="Board Coordinates"
        value={currentCoordinateDisplay}
        onChange={(e) => onCoordinateDisplayChange?.(e.target.value as CoordinateDisplay)}
      >
        {COORDINATE_DISPLAY_OPTIONS.map(option => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </Select>

      {/* Reset */}
      {(currentBoardTheme !== 'classic' || currentPieceSet !== 'classical' || currentCoordinateDisplay !== 'outside') && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="w-3 h-3" />
          Reset to default
        </Button>
      )}
    </div>
  );
};

export default ThemeCustomizer;
