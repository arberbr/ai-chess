import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { EloRating, getRatingCategory, getPercentile } from '@/utils/eloRating';
import { TrendingUp, TrendingDown, Minus, Trophy, Target, BarChart3, RotateCcw } from 'lucide-react';

interface EloRatingDisplayProps {
  rating: EloRating;
  onReset?: () => void;
  compact?: boolean;
}

export const EloRatingDisplay: React.FC<EloRatingDisplayProps> = ({
  rating,
  onReset,
  compact = false,
}) => {
  const category = getRatingCategory(rating.rating);
  const percentile = getPercentile(rating.rating);

  // Get recent trend (last 5 games)
  const recentHistory = rating.history.slice(-5);
  const recentChange = recentHistory.reduce((sum, entry) => sum + entry.change, 0);

  // Get win rate
  const winRate = rating.gamesPlayed > 0
    ? Math.round((rating.wins / rating.gamesPlayed) * 100)
    : 0;

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <span className="text-2xl font-bold">{rating.rating}</span>
        </div>
        <Badge variant="outline" className="text-xs">
          {category}
        </Badge>
        {rating.gamesPlayed > 0 && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            {recentChange > 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : recentChange < 0 ? (
              <TrendingDown className="w-4 h-4 text-red-500" />
            ) : (
              <Minus className="w-4 h-4" />
            )}
            <span className={cn(
              recentChange > 0 && 'text-green-500',
              recentChange < 0 && 'text-red-500'
            )}>
              {recentChange > 0 ? '+' : ''}{recentChange}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <CardTitle className="text-lg">ELO Rating</CardTitle>
          </div>
          {onReset && rating.gamesPlayed > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
            </Button>
          )}
        </div>
        <CardDescription>
          Track your skill level over time
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main rating display */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-4xl font-bold">{rating.rating}</div>
              <Badge variant="outline" className="mt-1">
                {category}
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end">
              <Target className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Top {(100 - percentile).toFixed(1)}%</span>
            </div>
            {rating.gamesPlayed > 0 && (
              <div className={cn(
                'flex items-center gap-1 justify-end text-sm mt-1',
                recentChange > 0 && 'text-green-500',
                recentChange < 0 && 'text-red-500'
              )}>
                {recentChange > 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : recentChange < 0 ? (
                  <TrendingDown className="w-4 h-4" />
                ) : (
                  <Minus className="w-4 h-4" />
                )}
                {recentChange > 0 ? '+' : ''}{recentChange} (last 5)
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="p-2 rounded bg-muted/30">
            <div className="text-lg font-semibold">{rating.gamesPlayed}</div>
            <div className="text-xs text-muted-foreground">Games</div>
          </div>
          <div className="p-2 rounded bg-green-500/10">
            <div className="text-lg font-semibold text-green-500">{rating.wins}</div>
            <div className="text-xs text-muted-foreground">Wins</div>
          </div>
          <div className="p-2 rounded bg-red-500/10">
            <div className="text-lg font-semibold text-red-500">{rating.losses}</div>
            <div className="text-xs text-muted-foreground">Losses</div>
          </div>
          <div className="p-2 rounded bg-muted/30">
            <div className="text-lg font-semibold">{rating.draws}</div>
            <div className="text-xs text-muted-foreground">Draws</div>
          </div>
        </div>

        {/* Win rate */}
        {rating.gamesPlayed > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Win Rate</span>
              <span className="font-medium">{winRate}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all duration-300"
                style={{ width: `${winRate}%` }}
              />
            </div>
          </div>
        )}

        {/* Recent history */}
        {rating.history.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <BarChart3 className="w-4 h-4" />
              Recent Games
            </div>
            <div className="flex gap-1">
              {rating.history.slice(-10).map((entry, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex-1 h-8 rounded flex items-center justify-center text-xs font-medium transition-all',
                    entry.result === 'win' && 'bg-green-500/20 text-green-500',
                    entry.result === 'loss' && 'bg-red-500/20 text-red-500',
                    entry.result === 'draw' && 'bg-muted text-muted-foreground'
                  )}
                  title={`${entry.result === 'win' ? 'Win' : entry.result === 'loss' ? 'Loss' : 'Draw'}: ${entry.change > 0 ? '+' : ''}${entry.change}`}
                >
                  {entry.change > 0 ? '+' : ''}{entry.change}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No games message */}
        {rating.gamesPlayed === 0 && (
          <div className="text-center text-sm text-muted-foreground p-4">
            Play games against AI to track your rating!
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EloRatingDisplay;
