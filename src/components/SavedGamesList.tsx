import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { SavedGame } from '@/types/chess';
import { getSavedGames, deleteSavedGame, clearAllSavedGames, formatTimestamp } from '@/utils/savedGames';
import { ArrowLeft, Play, Trash2, Clock, User, Bot } from 'lucide-react';

interface SavedGamesListProps {
  onBack: () => void;
  onLoadGame: (savedGame: SavedGame) => void;
}

export const SavedGamesList: React.FC<SavedGamesListProps> = ({
  onBack,
  onLoadGame,
}) => {
  const [savedGames, setSavedGames] = React.useState<SavedGame[]>([]);
  const [refreshTrigger, setRefreshTrigger] = React.useState(0);

  React.useEffect(() => {
    setSavedGames(getSavedGames());
  }, [refreshTrigger]);

  const handleDelete = (id: string) => {
    deleteSavedGame(id);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleClearAll = () => {
    clearAllSavedGames();
    setRefreshTrigger(prev => prev + 1);
  };

  const getPlayerLabel = (game: SavedGame, color: 'white' | 'black') => {
    const player = color === 'white' ? game.settings.whitePlayer : game.settings.blackPlayer;
    if (player.type === 'human') {
      return { label: 'You', icon: <User className="w-3 h-3" /> };
    }
    return {
      label: player.modelName || player.difficulty || 'AI',
      icon: <Bot className="w-3 h-3" />
    };
  };

  const formatTimeRemaining = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md glass-card animate-fade-in">
        <CardHeader className="text-center pb-2">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            {savedGames.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-400 hover:bg-red-500/10"
                    data-testid="clear-all-saves-button"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Clear All
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete All Saved Games?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all {savedGames.length} saved games.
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
            )}
          </div>
          <CardTitle className="text-xl font-semibold text-foreground">
            Saved Games
          </CardTitle>
          <CardDescription className="text-muted-foreground text-sm">
            {savedGames.length > 0
              ? `${savedGames.length} saved game${savedGames.length > 1 ? 's' : ''}`
              : 'No saved games yet'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3 max-h-[60vh] overflow-y-auto">
          {savedGames.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">♟️</div>
              <p className="text-muted-foreground text-sm">
                Start a game and save it to continue later!
              </p>
            </div>
          ) : (
            savedGames.map((game) => {
              const whitePlayer = getPlayerLabel(game, 'white');
              const blackPlayer = getPlayerLabel(game, 'black');

              return (
                <Card
                  key={game.id}
                  className="bg-card/50 border-border hover:bg-card/80 transition-colors"
                  data-testid={`saved-game-${game.id}`}
                >
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        {/* Game name */}
                        <h3 className="text-sm font-medium text-foreground truncate">
                          {game.name}
                        </h3>

                        {/* Players */}
                        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-0.5">
                            {whitePlayer.icon}
                            <span className="truncate max-w-[60px]">{whitePlayer.label}</span>
                          </span>
                          <span>vs</span>
                          <span className="flex items-center gap-0.5">
                            {blackPlayer.icon}
                            <span className="truncate max-w-[60px]">{blackPlayer.label}</span>
                          </span>
                        </div>

                        {/* Status and metadata */}
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <Badge
                            variant={game.status === 'in_progress' ? 'default' : 'secondary'}
                            className={`text-[10px] ${
                              game.status === 'in_progress'
                                ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {game.status === 'in_progress' ? 'In Progress' : 'Completed'}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">
                            {game.moveHistory.length} moves
                          </span>
                          {game.clockState && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                              <Clock className="w-3 h-3" />
                              {formatTimeRemaining(game.clockState.whiteTimeMs)} / {formatTimeRemaining(game.clockState.blackTimeMs)}
                            </span>
                          )}
                        </div>

                        {/* Timestamp */}
                        <p className="text-[10px] text-muted-foreground/70 mt-1">
                          {formatTimestamp(game.timestamp)}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-col gap-1">
                        <Button
                          size="sm"
                          onClick={() => onLoadGame(game)}
                          className="h-8 px-2 bg-primary hover:bg-primary/90"
                          data-testid={`load-game-${game.id}`}
                        >
                          <Play className="w-3 h-3 mr-1" />
                          {game.status === 'in_progress' ? 'Resume' : 'View'}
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
                              <AlertDialogTitle>Delete Saved Game?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete "{game.name}".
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
                  </CardContent>
                </Card>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SavedGamesList;
