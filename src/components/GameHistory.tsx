import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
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
import { CompletedGame, GameHistoryFilter } from '@/types/chess';
import {
  getCompletedGames,
  deleteCompletedGame,
  clearAllCompletedGames,
  filterCompletedGames,
  getPlayerDisplayName,
  getUniqueOpenings,
  formatGameDate,
  formatDuration,
} from '@/utils/completedGames';
import {
  ArrowLeft,
  Play,
  Trash2,
  Search,
  Filter,
  Trophy,
  Clock,
  User,
  Bot,
  Crown,
  ChevronDown,
  ChevronUp,
  X,
  Calendar,
  Download,
} from 'lucide-react';
import { downloadPGN, downloadMultiplePGN } from '@/utils/pgnExport';

// Helper functions moved outside component to avoid recreation on every render
const getResultIcon = (game: CompletedGame) => {
  if (game.winner === 'draw') {
    return <span className="text-yellow-500">½</span>;
  }
  // In human-vs-ai, determine if human won
  if (game.settings.mode === 'human-vs-ai') {
    const humanColor = game.settings.whitePlayer.type === 'human' ? 'white' : 'black';
    if (game.winner === humanColor) {
      return <Crown className="w-4 h-4 text-yellow-500" />;
    } else {
      return <X className="w-4 h-4 text-red-500" />;
    }
  }
  // For AI vs AI, just show winner
  return game.winner === 'white' ? (
    <span className="text-lg">♔</span>
  ) : (
    <span className="text-lg">♚</span>
  );
};

const getResultBadge = (game: CompletedGame) => {
  if (game.winner === 'draw') {
    return (
      <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-[10px]">
        Draw
      </Badge>
    );
  }

  if (game.settings.mode === 'human-vs-ai') {
    const humanColor = game.settings.whitePlayer.type === 'human' ? 'white' : 'black';
    const humanWon = game.winner === humanColor;
    return (
      <Badge
        variant={humanWon ? 'default' : 'secondary'}
        className={`text-[10px] ${
          humanWon
            ? 'bg-green-500/20 text-green-400 border-green-500/30'
            : 'bg-red-500/20 text-red-400 border-red-500/30'
        }`}
      >
        {humanWon ? 'Victory' : 'Defeat'}
      </Badge>
    );
  }

  return (
    <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30 text-[10px]">
      {game.winner === 'white' ? 'White Won' : 'Black Won'}
    </Badge>
  );
};

const getResultTypeLabel = (game: CompletedGame) => {
  switch (game.resultType) {
    case 'checkmate':
      return 'Checkmate';
    case 'resignation':
      return 'Resignation';
    case 'timeout':
      return 'Time';
    case 'draw':
      return 'Draw';
    default:
      return '';
  }
};

interface GameHistoryProps {
  onBack: () => void;
  onReplayGame: (game: CompletedGame) => void;
}

export const GameHistory: React.FC<GameHistoryProps> = ({
  onBack,
  onReplayGame,
}) => {
  const [completedGames, setCompletedGames] = useState<CompletedGame[]>(() => getCompletedGames());
  const [showFilters, setShowFilters] = useState(false);
  const [filter, setFilter] = useState<GameHistoryFilter>({
    opponentType: 'all',
    result: 'all',
    opening: 'all',
    searchQuery: '',
  });

  // Get unique openings for filter dropdown
  const uniqueOpenings = useMemo(() => getUniqueOpenings(completedGames), [completedGames]);

  // Apply filters
  const filteredGames = useMemo(
    () => filterCompletedGames(completedGames, filter),
    [completedGames, filter]
  );

  const handleDelete = (id: string) => {
    deleteCompletedGame(id);
    setCompletedGames(getCompletedGames());
  };

  const handleClearAll = () => {
    clearAllCompletedGames();
    setCompletedGames([]);
  };

  const clearFilters = () => {
    setFilter({
      opponentType: 'all',
      result: 'all',
      opening: 'all',
      searchQuery: '',
    });
  };

  const hasActiveFilters =
    filter.opponentType !== 'all' ||
    filter.result !== 'all' ||
    filter.opening !== 'all' ||
    (filter.searchQuery && filter.searchQuery.length > 0);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-lg glass-card animate-fade-in">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between mb-4">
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
            {completedGames.length > 0 && (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => downloadMultiplePGN(filteredGames.length > 0 ? filteredGames : completedGames)}
                  className="text-primary hover:text-primary/80 hover:bg-primary/10"
                  data-testid="export-all-pgn-button"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Export All
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-400 hover:bg-red-500/10"
                      data-testid="clear-all-history-button"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Clear All
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete All Game History?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all {completedGames.length} completed games from your history.
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleClearAll}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete All
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            <CardTitle className="text-xl font-semibold text-foreground">
              Game History
            </CardTitle>
          </div>
          <CardDescription className="text-muted-foreground text-sm">
            {completedGames.length > 0
              ? `${completedGames.length} completed game${completedGames.length > 1 ? 's' : ''}`
              : 'No completed games yet'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Search and Filters */}
          {completedGames.length > 0 && (
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search games..."
                  value={filter.searchQuery || ''}
                  onChange={(e) => setFilter({ ...filter, searchQuery: e.target.value })}
                  className="pl-9 bg-input border-border text-foreground h-10 rounded-lg"
                  data-testid="search-input"
                />
              </div>

              {/* Filter Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="w-full flex items-center justify-between p-2 h-auto bg-card border border-border rounded-lg"
                data-testid="filter-toggle"
              >
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Filter className="w-3 h-3" />
                  Filters
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="ml-1 text-[10px] bg-primary/20 text-primary">
                      Active
                    </Badge>
                  )}
                </span>
                {showFilters ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </Button>

              {/* Filter Options */}
              {showFilters && (
                <div className="space-y-3 p-3 bg-card/50 rounded-lg border border-border animate-fade-in">
                  {/* Opponent Type */}
                  <div className="space-y-1">
                    <label htmlFor="filter-opponent" className="text-xs text-muted-foreground">Opponent</label>
                    <Select
                      id="filter-opponent"
                      value={filter.opponentType || 'all'}
                      onChange={(e) =>
                        setFilter({ ...filter, opponentType: e.target.value as GameHistoryFilter['opponentType'] })
                      }
                      className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                      data-testid="filter-opponent"
                      aria-label="Filter by opponent type"
                    >
                      <option value="all">All Games</option>
                      <option value="ai">vs AI</option>
                      <option value="human">AI vs AI (Watched)</option>
                    </Select>
                  </div>

                  {/* Result */}
                  <div className="space-y-1">
                    <label htmlFor="filter-result" className="text-xs text-muted-foreground">Result</label>
                    <Select
                      id="filter-result"
                      value={filter.result || 'all'}
                      onChange={(e) =>
                        setFilter({ ...filter, result: e.target.value as GameHistoryFilter['result'] })
                      }
                      className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                      data-testid="filter-result"
                      aria-label="Filter by game result"
                    >
                      <option value="all">All Results</option>
                      <option value="win">Wins</option>
                      <option value="loss">Losses</option>
                      <option value="draw">Draws</option>
                    </Select>
                  </div>

                  {/* Opening */}
                  {uniqueOpenings.length > 0 && (
                    <div className="space-y-1">
                      <label htmlFor="filter-opening" className="text-xs text-muted-foreground">Opening</label>
                      <Select
                        id="filter-opening"
                        value={filter.opening || 'all'}
                        onChange={(e) => setFilter({ ...filter, opening: e.target.value })}
                        className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                        data-testid="filter-opening"
                        aria-label="Filter by opening"
                      >
                        <option value="all">All Openings</option>
                        {uniqueOpenings.map((opening) => (
                          <option key={opening} value={opening}>
                            {opening}
                          </option>
                        ))}
                      </Select>
                    </div>
                  )}

                  {/* Clear Filters */}
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="w-full text-xs text-muted-foreground hover:text-foreground"
                      data-testid="clear-filters"
                    >
                      <X className="w-3 h-3 mr-1" />
                      Clear Filters
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Games List */}
          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {completedGames.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🏆</div>
                <p className="text-muted-foreground text-sm">
                  Complete a game to see it in your history!
                </p>
              </div>
            ) : filteredGames.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🔍</div>
                <p className="text-muted-foreground text-sm">
                  No games match your filters
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="mt-2 text-primary"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              filteredGames.map((game) => {
                const whitePlayer = getPlayerDisplayName(game.settings, 'white');
                const blackPlayer = getPlayerDisplayName(game.settings, 'black');

                return (
                  <Card
                    key={game.id}
                    className="bg-card/50 border-border hover:bg-card/80 transition-colors"
                    data-testid={`game-${game.id}`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          {/* Result indicator and players */}
                          <div className="flex items-center gap-2">
                            {getResultIcon(game)}
                            <div className="flex items-center gap-1 text-sm">
                              <span className={`flex items-center gap-0.5 ${
                                game.winner === 'white' ? 'font-semibold text-foreground' : 'text-muted-foreground'
                              }`}>
                                {game.settings.whitePlayer.type === 'human' ? (
                                  <User className="w-3 h-3" />
                                ) : (
                                  <Bot className="w-3 h-3" />
                                )}
                                <span className="truncate max-w-[60px]">{whitePlayer}</span>
                              </span>
                              <span className="text-muted-foreground">vs</span>
                              <span className={`flex items-center gap-0.5 ${
                                game.winner === 'black' ? 'font-semibold text-foreground' : 'text-muted-foreground'
                              }`}>
                                {game.settings.blackPlayer.type === 'human' ? (
                                  <User className="w-3 h-3" />
                                ) : (
                                  <Bot className="w-3 h-3" />
                                )}
                                <span className="truncate max-w-[60px]">{blackPlayer}</span>
                              </span>
                            </div>
                          </div>

                          {/* Opening name */}
                          {game.openingName && (
                            <p className="text-xs text-primary/80 mt-1 truncate">
                              📖 {game.openingName}
                            </p>
                          )}

                          {/* Badges row */}
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            {getResultBadge(game)}
                            <span className="text-[10px] text-muted-foreground">
                              {getResultTypeLabel(game)}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {game.moveCount} moves
                            </span>
                            {game.durationMs && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                <Clock className="w-3 h-3" />
                                {formatDuration(game.durationMs)}
                              </span>
                            )}
                          </div>

                          {/* Timestamp */}
                          <p className="text-[10px] text-muted-foreground/70 mt-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatGameDate(game.timestamp)}
                          </p>
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-col gap-1">
                          <Button
                            size="sm"
                            onClick={() => onReplayGame(game)}
                            className="h-8 px-2 bg-primary hover:bg-primary/90"
                            data-testid={`replay-game-${game.id}`}
                          >
                            <Play className="w-3 h-3 mr-1" />
                            Replay
                          </Button>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => downloadPGN(game)}
                              className="h-8 px-2 text-muted-foreground hover:text-foreground hover:bg-muted"
                              data-testid={`export-game-${game.id}`}
                              title="Export as PGN"
                            >
                              <Download className="w-3 h-3" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 px-2 text-red-500 hover:text-red-400 hover:bg-red-500/10"
                                  data-testid={`delete-game-${game.id}`}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Game?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently remove this game from your history.
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(game.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          {/* Showing X of Y games */}
          {completedGames.length > 0 && hasActiveFilters && filteredGames.length > 0 && (
            <p className="text-xs text-muted-foreground text-center">
              Showing {filteredGames.length} of {completedGames.length} games
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GameHistory;
