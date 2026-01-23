import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { parsePgn, getGameSummary } from '@/utils/pgnImport';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Upload,
  Play,
  ChevronRight,
  ClipboardPaste,
  X,
  FileUp,
} from 'lucide-react';

interface PgnImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportGame: (moves: string[], startingFen?: string) => void;
}

export const PgnImportModal: React.FC<PgnImportModalProps> = ({
  isOpen,
  onClose,
  onImportGame,
}) => {
  const [pgnInput, setPgnInput] = useState('');
  const [selectedGameIndex, setSelectedGameIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Parse PGN input
  const parseResult = useMemo(() => {
    if (!pgnInput.trim()) return null;
    return parsePgn(pgnInput);
  }, [pgnInput]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPgnInput('');
      setSelectedGameIndex(null);
    }
  }, [isOpen]);

  // Auto-select first valid game when there's only one
  useEffect(() => {
    if (parseResult && parseResult.validGames === 1) {
      const firstValidIndex = parseResult.games.findIndex(g => g.isValid);
      setSelectedGameIndex(firstValidIndex);
    }
  }, [parseResult]);

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setPgnInput(text.trim());
    } catch {
      // Clipboard access denied or not available
    }
  };

  const handleFileUpload = useCallback((file: File) => {
    if (file.type !== 'application/x-chess-pgn' && !file.name.endsWith('.pgn')) {
      // Allow any text file for flexibility
      if (!file.type.startsWith('text/') && file.type !== '') {
        return;
      }
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        setPgnInput(content);
      }
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleImport = () => {
    if (parseResult && selectedGameIndex !== null) {
      const game = parseResult.games[selectedGameIndex];
      if (game && game.isValid) {
        onImportGame(game.moves);
        onClose();
      }
    }
  };

  const selectedGame = selectedGameIndex !== null && parseResult
    ? parseResult.games[selectedGameIndex]
    : null;

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="max-w-lg max-h-[90vh] flex flex-col">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Import PGN
          </AlertDialogTitle>
          <AlertDialogDescription>
            Paste PGN text or upload a PGN file to replay or analyze a game
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex-1 overflow-hidden space-y-4">
          {/* Input Area */}
          <div
            className={cn(
              'relative rounded-lg border-2 border-dashed transition-colors',
              isDragging
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <textarea
              value={pgnInput}
              onChange={(e) => setPgnInput(e.target.value)}
              placeholder={`Paste PGN text here or drag & drop a .pgn file...\n\nExample:\n[Event "Casual Game"]\n[White "Player 1"]\n[Black "Player 2"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *`}
              className="w-full h-40 p-3 bg-transparent resize-none focus:outline-none font-mono text-xs"
              data-testid="pgn-input"
            />

            {/* Overlay for empty state */}
            {!pgnInput && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-50">
                <Upload className="w-8 h-8 mb-2" />
                <span className="text-sm">Drop PGN file here</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePasteFromClipboard}
              className="flex-1"
              data-testid="paste-pgn-button"
            >
              <ClipboardPaste className="w-4 h-4 mr-1" />
              Paste
            </Button>
            <label className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                asChild
              >
                <span>
                  <FileUp className="w-4 h-4 mr-1" />
                  Upload File
                </span>
              </Button>
              <input
                type="file"
                accept=".pgn,text/plain"
                onChange={handleFileInputChange}
                className="hidden"
                data-testid="pgn-file-input"
              />
            </label>
            {pgnInput && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPgnInput('')}
                data-testid="clear-pgn-button"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Parse Results */}
          {parseResult && (
            <div className="space-y-3">
              {/* Summary */}
              <div
                className={cn(
                  'rounded-lg p-3 text-sm',
                  parseResult.validGames > 0
                    ? 'bg-green-500/10 border border-green-500/30'
                    : 'bg-red-500/10 border border-red-500/30'
                )}
              >
                <div className="flex items-center gap-2">
                  {parseResult.validGames > 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  )}
                  <span className={parseResult.validGames > 0 ? 'text-green-500' : 'text-red-500'}>
                    {parseResult.validGames > 0
                      ? `Found ${parseResult.validGames} valid game${parseResult.validGames > 1 ? 's' : ''}`
                      : parseResult.errors[0] || 'No valid games found'}
                  </span>
                </div>
              </div>

              {/* Game List (if multiple games) */}
              {parseResult.totalGames > 1 && (
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">
                    Select a game to import:
                  </div>
                  <ScrollArea className="h-[150px]">
                    <div className="space-y-1">
                      {parseResult.games.map((game, index) => (
                        <button
                          key={index}
                          onClick={() => game.isValid && setSelectedGameIndex(index)}
                          disabled={!game.isValid}
                          className={cn(
                            'w-full text-left p-2.5 rounded-lg border transition-colors',
                            selectedGameIndex === index
                              ? 'border-primary bg-primary/10'
                              : game.isValid
                                ? 'border-border hover:border-primary/50 hover:bg-primary/5'
                                : 'border-border/50 opacity-50 cursor-not-allowed'
                          )}
                          data-testid={`game-${index}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="text-sm truncate">
                                {getGameSummary(game)}
                              </div>
                              {!game.isValid && game.error && (
                                <div className="text-xs text-red-500 truncate">
                                  {game.error}
                                </div>
                              )}
                            </div>
                            {game.isValid && (
                              <ChevronRight className={cn(
                                'w-4 h-4 transition-colors',
                                selectedGameIndex === index
                                  ? 'text-primary'
                                  : 'text-muted-foreground'
                              )} />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}

              {/* Selected Game Preview */}
              {selectedGame && (
                <div className="rounded-lg border border-border p-3 space-y-2 bg-muted/30">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">
                      Selected Game
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {selectedGame.moves.length} moves
                    </Badge>
                  </div>
                  <div className="text-sm font-medium">
                    {selectedGame.headers.white || 'Unknown'} vs {selectedGame.headers.black || 'Unknown'}
                  </div>
                  {selectedGame.headers.opening && (
                    <div className="text-xs text-muted-foreground">
                      {selectedGame.headers.opening}
                    </div>
                  )}
                  {selectedGame.headers.date && (
                    <div className="text-xs text-muted-foreground">
                      {selectedGame.headers.date}
                    </div>
                  )}
                  <ScrollArea className="h-[60px]">
                    <div className="text-xs font-mono text-muted-foreground">
                      {selectedGame.moves.slice(0, 20).map((move, i) => (
                        <span key={i}>
                          {i % 2 === 0 && <span className="text-foreground">{Math.floor(i / 2) + 1}. </span>}
                          {move}{' '}
                        </span>
                      ))}
                      {selectedGame.moves.length > 20 && '...'}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
          )}
        </div>

        <AlertDialogFooter className="border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={!selectedGame || !selectedGame.isValid}
            data-testid="import-button"
          >
            <Play className="w-4 h-4 mr-1" />
            Import & Replay
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default PgnImportModal;
