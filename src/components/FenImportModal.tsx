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
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { validateFen, parseFenInfo, STARTING_FEN } from '@/utils/fenValidation';
import { FEN_PRESETS, FEN_PRESET_CATEGORIES, FenPreset, FenPresetCategory } from '@/data/fenPresets';
import {
  getSavedPositions,
  savePosition,
  deleteSavedPosition,
  SavedPosition,
  formatTimestamp,
} from '@/utils/savedPositions';
import { BoardEditor } from '@/components/BoardEditor';
import { useBoardTheme } from '@/hooks/useBoardTheme';
import {
  AlertCircle,
  CheckCircle2,
  Search,
  Bookmark,
  BookOpen,
  Save,
  Trash2,
  RotateCcw,
  Play,
  Copy,
  ClipboardPaste,
  X,
  Edit3,
} from 'lucide-react';

type TabType = 'input' | 'presets' | 'saved' | 'editor';

interface FenImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartGame: (fen: string) => void;
}

export const FenImportModal: React.FC<FenImportModalProps> = ({
  isOpen,
  onClose,
  onStartGame,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('input');
  const [fenInput, setFenInput] = useState('');
  const [presetCategory, setPresetCategory] = useState<FenPresetCategory>('endgames');
  const [presetSearch, setPresetSearch] = useState('');
  const [savedPositions, setSavedPositions] = useState<SavedPosition[]>([]);
  const [saveNameInput, setSaveNameInput] = useState('');
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [copiedFen, setCopiedFen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Load saved positions on mount and when modal opens
  useEffect(() => {
    if (isOpen) {
      setSavedPositions(getSavedPositions());
    }
  }, [isOpen]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setFenInput('');
      setSaveNameInput('');
      setShowSaveForm(false);
      setPresetSearch('');
      setCopiedFen(false);
      setSaveError(null);
    }
  }, [isOpen]);

  // Validate FEN input
  const validation = useMemo(() => validateFen(fenInput), [fenInput]);
  const fenInfo = useMemo(
    () => (validation.isValid && validation.normalizedFen ? parseFenInfo(validation.normalizedFen) : null),
    [validation]
  );

  // Filter presets
  const filteredPresets = useMemo(() => {
    if (presetSearch.trim()) {
      const search = presetSearch.toLowerCase();
      return FEN_PRESETS.filter(
        p =>
          p.name.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }
    return FEN_PRESETS.filter(p => p.category === presetCategory);
  }, [presetCategory, presetSearch]);

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setFenInput(text.trim());
    } catch (error) {
      // Clipboard access denied or not available - log for debugging
      console.warn('Clipboard paste failed:', error);
    }
  };

  const handleCopyFen = async () => {
    if (validation.normalizedFen) {
      try {
        await navigator.clipboard.writeText(validation.normalizedFen);
        setCopiedFen(true);
        setTimeout(() => setCopiedFen(false), 2000);
      } catch (error) {
        console.warn('Clipboard copy failed:', error);
      }
    }
  };

  const handleResetToStart = () => {
    setFenInput(STARTING_FEN);
  };

  const handleSavePosition = () => {
    if (!validation.isValid || !validation.normalizedFen) return;

    const name = saveNameInput.trim() || 'Custom Position';
    const result = savePosition(name, validation.normalizedFen);

    if (result.success) {
      setSavedPositions(getSavedPositions());
      setSaveNameInput('');
      setShowSaveForm(false);
      setSaveError(null);
    } else {
      // Position already validated, so this is likely a storage error
      console.error('Failed to save position:', result.error);
      setSaveError(result.error);
    }
  };

  const handleDeleteSavedPosition = (id: string) => {
    deleteSavedPosition(id);
    setSavedPositions(getSavedPositions());
  };

  const handleSelectPreset = (preset: FenPreset) => {
    setFenInput(preset.fen);
    setActiveTab('input');
  };

  const handleSelectSavedPosition = (position: SavedPosition) => {
    setFenInput(position.fen);
    setActiveTab('input');
  };

  const handleStartGame = () => {
    if (validation.isValid && validation.normalizedFen) {
      onStartGame(validation.normalizedFen);
    }
  };

  // Board editor FEN state
  const [editorFen, setEditorFen] = useState('');
  const handleEditorFenGenerated = useCallback((fen: string) => {
    setEditorFen(fen);
  }, []);

  // Get board theme for the editor
  const { boardTheme, pieceSet } = useBoardTheme();

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'input', label: 'Enter FEN', icon: <ClipboardPaste className="w-4 h-4" /> },
    { id: 'editor', label: 'Board Editor', icon: <Edit3 className="w-4 h-4" /> },
    { id: 'presets', label: 'Presets', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'saved', label: 'Saved', icon: <Bookmark className="w-4 h-4" /> },
  ];

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="max-w-lg max-h-[90vh] flex flex-col">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Play className="w-5 h-5" />
            Start from Position
          </AlertDialogTitle>
          <AlertDialogDescription>
            Enter a FEN string, select a preset position, or load a saved position
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Tabs */}
        <div className="flex border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-sm font-medium transition-colors',
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary bg-primary/5'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )}
              data-testid={`tab-${tab.id}`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'input' && (
            <div className="space-y-4 p-1">
              {/* FEN Input */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    value={fenInput}
                    onChange={(e) => setFenInput(e.target.value)}
                    placeholder="Enter FEN string (e.g., rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1)"
                    className="flex-1 font-mono text-xs"
                    data-testid="fen-input"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handlePasteFromClipboard}
                    title="Paste from clipboard"
                    data-testid="paste-fen-button"
                  >
                    <ClipboardPaste className="w-4 h-4" />
                  </Button>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetToStart}
                    className="h-7 text-xs"
                    data-testid="reset-to-start-button"
                  >
                    <RotateCcw className="w-3 h-3 mr-1" />
                    Starting Position
                  </Button>
                  {validation.isValid && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyFen}
                        className="h-7 text-xs"
                        data-testid="copy-fen-button"
                      >
                        {copiedFen ? (
                          <CheckCircle2 className="w-3 h-3 mr-1 text-green-500" />
                        ) : (
                          <Copy className="w-3 h-3 mr-1" />
                        )}
                        {copiedFen ? 'Copied!' : 'Copy'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowSaveForm(true)}
                        className="h-7 text-xs"
                        data-testid="save-position-button"
                      >
                        <Save className="w-3 h-3 mr-1" />
                        Save
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Validation Result */}
              {fenInput && (
                <div
                  className={cn(
                    'rounded-lg p-3 text-sm',
                    validation.isValid
                      ? 'bg-green-500/10 border border-green-500/30'
                      : 'bg-red-500/10 border border-red-500/30'
                  )}
                  data-testid="validation-result"
                >
                  <div className="flex items-start gap-2">
                    {validation.isValid ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      {validation.isValid ? (
                        <>
                          <div className="font-medium text-green-500">Valid Position</div>
                          {fenInfo && (
                            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
                              <div>Turn: {fenInfo.turn === 'w' ? 'White' : 'Black'}</div>
                              <div>Move: {fenInfo.fullmoveNumber}</div>
                              <div>White pieces: {fenInfo.pieceCount.white}</div>
                              <div>Black pieces: {fenInfo.pieceCount.black}</div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-red-500">{validation.error}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Save Form */}
              {showSaveForm && validation.isValid && (
                <div className="rounded-lg border border-border p-3 space-y-2 bg-muted/30">
                  <div className="text-sm font-medium">Save this position</div>
                  <div className="flex gap-2">
                    <Input
                      value={saveNameInput}
                      onChange={(e) => {
                        setSaveNameInput(e.target.value);
                        setSaveError(null); // Clear error when user types
                      }}
                      placeholder="Position name"
                      className="flex-1"
                      data-testid="save-position-name-input"
                    />
                    <Button size="sm" onClick={handleSavePosition} data-testid="confirm-save-button">
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setShowSaveForm(false);
                        setSaveError(null);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  {saveError && (
                    <div className="text-sm text-red-500" role="alert">
                      {saveError}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'presets' && (
            <div className="space-y-3 p-1">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={presetSearch}
                  onChange={(e) => setPresetSearch(e.target.value)}
                  placeholder="Search presets..."
                  className="pl-9"
                  data-testid="preset-search-input"
                />
              </div>

              {/* Category Pills */}
              {!presetSearch && (
                <div className="flex gap-1.5 flex-wrap">
                  {FEN_PRESET_CATEGORIES.map((cat) => (
                    <Badge
                      key={cat.id}
                      variant={presetCategory === cat.id ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => setPresetCategory(cat.id)}
                      data-testid={`category-${cat.id}`}
                    >
                      {cat.name}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Preset List */}
              <ScrollArea className="h-[200px]">
                <div className="space-y-1.5">
                  {filteredPresets.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset)}
                      className="w-full text-left p-2.5 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors"
                      data-testid={`preset-${preset.id}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-sm truncate">{preset.name}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {preset.description}
                          </div>
                        </div>
                        {preset.difficulty && (
                          <Badge
                            variant="outline"
                            className={cn(
                              'text-[10px] flex-shrink-0',
                              preset.difficulty === 'beginner' && 'border-green-500/50 text-green-500',
                              preset.difficulty === 'intermediate' && 'border-yellow-500/50 text-yellow-500',
                              preset.difficulty === 'advanced' && 'border-orange-500/50 text-orange-500',
                              preset.difficulty === 'expert' && 'border-red-500/50 text-red-500'
                            )}
                          >
                            {preset.difficulty}
                          </Badge>
                        )}
                      </div>
                    </button>
                  ))}
                  {filteredPresets.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No presets found
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="p-1">
              <ScrollArea className="h-[280px]">
                <div className="space-y-1.5">
                  {savedPositions.map((position) => (
                    <div
                      key={position.id}
                      className="flex items-center gap-2 p-2.5 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors group"
                    >
                      <button
                        onClick={() => handleSelectSavedPosition(position)}
                        className="flex-1 text-left min-w-0"
                        data-testid={`saved-position-${position.id}`}
                      >
                        <div className="font-medium text-sm truncate">{position.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatTimestamp(position.timestamp)}
                        </div>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                        onClick={() => handleDeleteSavedPosition(position.id)}
                        data-testid={`delete-saved-${position.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                  {savedPositions.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <div>No saved positions yet</div>
                      <div className="text-xs mt-1">
                        Enter a FEN and click Save to bookmark positions
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}

          {activeTab === 'editor' && (
            <div className="p-1">
              <ScrollArea className="h-[400px]">
                <BoardEditor
                  onFenGenerated={handleEditorFenGenerated}
                  boardTheme={boardTheme}
                  pieceSet={pieceSet}
                />
              </ScrollArea>
            </div>
          )}
        </div>

        <AlertDialogFooter className="border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          {activeTab === 'editor' ? (
            <Button
              onClick={() => {
                if (editorFen) {
                  onStartGame(editorFen);
                }
              }}
              disabled={!editorFen}
              data-testid="start-game-button"
            >
              <Play className="w-4 h-4 mr-1" />
              Start Game
            </Button>
          ) : (
            <Button
              onClick={handleStartGame}
              disabled={!validation.isValid}
              data-testid="start-game-button"
            >
              <Play className="w-4 h-4 mr-1" />
              Start Game
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default FenImportModal;
