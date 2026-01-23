import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  getPlayerStatistics,
  formatStatsDuration,
  getPerformanceRating,
  GameResult,
} from '@/utils/playerStats';
import { EloRatingDisplay } from '@/components/EloRatingDisplay';
import { useEloRating } from '@/hooks/useEloRating';
import {
  ArrowLeft,
  Trophy,
  Target,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Flame,
  BookOpen,
  BarChart3,
  Swords,
  Crown,
  Shield,
} from 'lucide-react';

interface PlayerStatisticsProps {
  onBack: () => void;
}

// Donut chart for win/loss/draw
const DonutChart: React.FC<{
  wins: number;
  losses: number;
  draws: number;
}> = ({ wins, losses, draws }) => {
  const total = wins + losses + draws;
  if (total === 0) {
    return (
      <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center">
        <span className="text-muted-foreground text-xs">No games</span>
      </div>
    );
  }

  const winPercent = (wins / total) * 100;
  const lossPercent = (losses / total) * 100;
  const drawPercent = (draws / total) * 100;

  // Calculate stroke-dasharray for each segment
  const circumference = 2 * Math.PI * 45; // radius = 45
  const winDash = (winPercent / 100) * circumference;
  const lossDash = (lossPercent / 100) * circumference;
  const drawDash = (drawPercent / 100) * circumference;

  return (
    <div className="relative w-32 h-32">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-muted"
        />
        {/* Wins (green) */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#22c55e"
          strokeWidth="10"
          strokeDasharray={`${winDash} ${circumference}`}
          strokeDashoffset="0"
          className="transition-all duration-500"
        />
        {/* Losses (red) */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#ef4444"
          strokeWidth="10"
          strokeDasharray={`${lossDash} ${circumference}`}
          strokeDashoffset={`${-winDash}`}
          className="transition-all duration-500"
        />
        {/* Draws (yellow) */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#eab308"
          strokeWidth="10"
          strokeDasharray={`${drawDash} ${circumference}`}
          strokeDashoffset={`${-(winDash + lossDash)}`}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-foreground">{total}</div>
          <div className="text-xs text-muted-foreground">games</div>
        </div>
      </div>
    </div>
  );
};

// Recent games indicator (last 10)
const RecentGames: React.FC<{ games: GameResult[] }> = ({ games }) => {
  if (games.length === 0) {
    return <span className="text-muted-foreground text-xs">No recent games</span>;
  }

  return (
    <div className="flex gap-1">
      {games.map((result, idx) => (
        <div
          key={`game-${idx}-${result}`}
          className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium ${
            result === 'win'
              ? 'bg-green-500/20 text-green-500'
              : result === 'loss'
              ? 'bg-red-500/20 text-red-500'
              : 'bg-yellow-500/20 text-yellow-500'
          }`}
          title={result}
        >
          {result === 'win' ? 'W' : result === 'loss' ? 'L' : 'D'}
        </div>
      ))}
    </div>
  );
};

// Stat card component
const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  className?: string;
}> = ({ icon, label, value, subValue, className = '' }) => (
  <div className={`bg-card/50 border border-border rounded-lg p-3 ${className}`}>
    <div className="flex items-center gap-2 text-muted-foreground mb-1">
      {icon}
      <span className="text-xs uppercase tracking-wider">{label}</span>
    </div>
    <div className="text-xl font-bold text-foreground">{value}</div>
    {subValue && <div className="text-xs text-muted-foreground">{subValue}</div>}
  </div>
);

export const PlayerStatistics: React.FC<PlayerStatisticsProps> = ({ onBack }) => {
  const stats = useMemo(() => getPlayerStatistics(), []);
  const { rating: eloRating, resetRating } = useEloRating();

  const performanceRating = getPerformanceRating(stats.winRate);

  const trendIcon = stats.recentPerformance.trend === 'improving' ? (
    <TrendingUp className="w-4 h-4 text-green-500" />
  ) : stats.recentPerformance.trend === 'declining' ? (
    <TrendingDown className="w-4 h-4 text-red-500" />
  ) : (
    <Minus className="w-4 h-4 text-yellow-500" />
  );

  const trendLabel = stats.recentPerformance.trend === 'improving'
    ? 'Improving'
    : stats.recentPerformance.trend === 'declining'
    ? 'Declining'
    : 'Stable';

  // Get max games for bar chart scaling
  const maxDifficultyGames = Math.max(
    ...Object.values(stats.byDifficulty).map(d => d.games),
    1
  );

  const maxOpeningGames = Math.max(
    ...stats.favoriteOpenings.map(o => o.games),
    1
  );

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
              data-testid="stats-back-button"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <Badge className={performanceRating.color.replace('text-', 'bg-').replace('500', '500/20') + ' ' + performanceRating.color + ' border-0'}>
              {performanceRating.label}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            <CardTitle className="text-xl font-semibold text-foreground">
              Player Statistics
            </CardTitle>
          </div>
          <CardDescription className="text-muted-foreground text-sm">
            Your chess performance at a glance
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 max-h-[70vh] overflow-y-auto">
          {stats.totalGames === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">📊</div>
              <p className="text-muted-foreground">
                Play some games to see your statistics!
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Only Human vs AI games are tracked
              </p>
            </div>
          ) : (
            <>
              {/* Win/Loss/Draw Overview */}
              <div className="flex items-center justify-center gap-6">
                <DonutChart
                  wins={stats.wins}
                  losses={stats.losses}
                  draws={stats.draws}
                />
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full" />
                    <span className="text-sm text-foreground">Wins: {stats.wins}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full" />
                    <span className="text-sm text-foreground">Losses: {stats.losses}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                    <span className="text-sm text-foreground">Draws: {stats.draws}</span>
                  </div>
                  <div className="pt-2 border-t border-border">
                    <span className="text-lg font-bold text-foreground">
                      {stats.winRate.toFixed(1)}%
                    </span>
                    <span className="text-sm text-muted-foreground ml-1">win rate</span>
                  </div>
                </div>
              </div>

              {/* ELO Rating */}
              <EloRatingDisplay rating={eloRating} onReset={resetRating} />

              {/* Key Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  icon={<Trophy className="w-4 h-4" />}
                  label="Total Games"
                  value={stats.totalGames}
                />
                <StatCard
                  icon={<Target className="w-4 h-4" />}
                  label="Avg. Moves"
                  value={stats.averageMoves}
                />
                <StatCard
                  icon={<Clock className="w-4 h-4" />}
                  label="Avg. Duration"
                  value={formatStatsDuration(stats.averageDurationMs)}
                />
                <StatCard
                  icon={<Flame className="w-4 h-4" />}
                  label="Best Streak"
                  value={stats.bestWinStreak}
                  subValue={stats.currentStreak > 0 ? `Current: ${stats.currentStreak}` : undefined}
                />
              </div>

              {/* Performance by Color */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Swords className="w-4 h-4 text-primary" />
                  Performance by Color
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-card/50 border border-border rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Crown className="w-4 h-4 text-white drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]" />
                      <span className="text-sm font-medium text-foreground">White</span>
                    </div>
                    <div className="text-xl font-bold text-foreground">
                      {stats.asWhite.winRate.toFixed(0)}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {stats.asWhite.wins}W / {stats.asWhite.losses}L / {stats.asWhite.draws}D
                    </div>
                    <div className="text-xs text-muted-foreground">
                      ({stats.asWhite.games} games)
                    </div>
                  </div>
                  <div className="bg-card/50 border border-border rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-gray-800 drop-shadow-[0_0_2px_rgba(255,255,255,0.3)]" />
                      <span className="text-sm font-medium text-foreground">Black</span>
                    </div>
                    <div className="text-xl font-bold text-foreground">
                      {stats.asBlack.winRate.toFixed(0)}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {stats.asBlack.wins}W / {stats.asBlack.losses}L / {stats.asBlack.draws}D
                    </div>
                    <div className="text-xs text-muted-foreground">
                      ({stats.asBlack.games} games)
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance by Difficulty */}
              {Object.keys(stats.byDifficulty).length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    Performance by Opponent
                  </h3>
                  <div className="space-y-2 bg-card/50 border border-border rounded-lg p-3">
                    {Object.values(stats.byDifficulty)
                      .sort((a, b) => b.games - a.games)
                      .map((diff) => (
                        <div key={diff.name} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-foreground truncate max-w-[150px]" title={diff.name}>
                              {diff.name}
                            </span>
                            <span className="text-muted-foreground">
                              {diff.winRate.toFixed(0)}% ({diff.games} games)
                            </span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500"
                              style={{ width: `${(diff.games / maxDifficultyGames) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Favorite Openings */}
              {stats.favoriteOpenings.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    Favorite Openings
                  </h3>
                  <div className="space-y-2 bg-card/50 border border-border rounded-lg p-3">
                    {stats.favoriteOpenings.slice(0, 5).map((opening) => (
                      <div key={opening.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-foreground truncate max-w-[180px]" title={opening.name}>
                            {opening.name}
                          </span>
                          <span className="text-muted-foreground">
                            {opening.winRate.toFixed(0)}% ({opening.games})
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500"
                            style={{ width: `${(opening.games / maxOpeningGames) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Performance */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  {trendIcon}
                  Recent Performance
                  <Badge variant="outline" className="text-xs">
                    {trendLabel}
                  </Badge>
                </h3>
                <div className="bg-card/50 border border-border rounded-lg p-3 space-y-3">
                  <div>
                    <div className="text-xs text-muted-foreground mb-2">Last 10 Games</div>
                    <RecentGames games={stats.recentPerformance.last10Games} />
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-border">
                    <span className="text-xs text-muted-foreground">Last 30 days win rate</span>
                    <span className="text-sm font-medium text-foreground">
                      {stats.recentPerformance.last30DaysWinRate.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Game Length Stats */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  Game Length
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-card/50 border border-border rounded-lg p-2 text-center">
                    <div className="text-xs text-muted-foreground">Shortest</div>
                    <div className="text-lg font-bold text-foreground">{stats.shortestGame}</div>
                    <div className="text-xs text-muted-foreground">moves</div>
                  </div>
                  <div className="bg-card/50 border border-border rounded-lg p-2 text-center">
                    <div className="text-xs text-muted-foreground">Average</div>
                    <div className="text-lg font-bold text-foreground">{stats.averageMoves}</div>
                    <div className="text-xs text-muted-foreground">moves</div>
                  </div>
                  <div className="bg-card/50 border border-border rounded-lg p-2 text-center">
                    <div className="text-xs text-muted-foreground">Longest</div>
                    <div className="text-lg font-bold text-foreground">{stats.longestGame}</div>
                    <div className="text-xs text-muted-foreground">moves</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PlayerStatistics;
