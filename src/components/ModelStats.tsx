import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getModelStats, clearAllStats, getGameRecords } from '@/utils/modelStats';
import { ModelStats as ModelStatsType } from '@/types/chess';
import { Trophy, Trash2, BarChart3 } from 'lucide-react';

interface ModelStatsProps {
  onClose?: () => void;
  refreshTrigger?: number;
}

export const ModelStats: React.FC<ModelStatsProps> = ({ onClose, refreshTrigger }) => {
  const [stats, setStats] = useState<ModelStatsType[]>([]);
  const [totalGames, setTotalGames] = useState(0);

  useEffect(() => {
    const modelStats = getModelStats();
    setStats(modelStats);
    setTotalGames(getGameRecords().length);
  }, [refreshTrigger]);

  const handleClearStats = () => {
    if (confirm('Are you sure you want to clear all statistics? This cannot be undone.')) {
      clearAllStats();
      setStats([]);
      setTotalGames(0);
    }
  };

  const getWinRate = (model: ModelStatsType): string => {
    if (model.gamesPlayed === 0) return '0%';
    return `${Math.round((model.wins / model.gamesPlayed) * 100)}%`;
  };

  return (
    <Card className="glass-card" data-testid="model-stats-card">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Model Statistics</CardTitle>
          </div>
          {totalGames > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearStats}
              className="text-muted-foreground hover:text-destructive"
              data-testid="clear-stats-button"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {totalGames} game{totalGames !== 1 ? 's' : ''} recorded
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        {stats.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No games recorded yet. Play some AI vs AI matches to see statistics!
          </p>
        ) : (
          <div className="space-y-2" data-testid="stats-list">
            {stats.map((model, index) => (
              <div
                key={model.modelId}
                className="flex items-center justify-between p-2 rounded-lg bg-muted/30"
                data-testid={`stat-row-${model.modelId}`}
              >
                <div className="flex items-center gap-2">
                  {index === 0 && model.wins > 0 && (
                    <Trophy className="w-4 h-4 text-yellow-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">{model.modelName}</p>
                    <p className="text-xs text-muted-foreground">
                      {model.gamesPlayed} game{model.gamesPlayed !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <Badge variant="outline" className="text-xs bg-green-500/10 text-green-500 border-green-500/30">
                        W: {model.wins}
                      </Badge>
                      <Badge variant="outline" className="text-xs bg-red-500/10 text-red-500 border-red-500/30">
                        L: {model.losses}
                      </Badge>
                      <Badge variant="outline" className="text-xs bg-gray-500/10 text-gray-400 border-gray-500/30">
                        D: {model.draws}
                      </Badge>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className="min-w-[45px] justify-center text-xs"
                    data-testid={`win-rate-${model.modelId}`}
                  >
                    {getWinRate(model)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
        {onClose && (
          <Button onClick={onClose} variant="outline" size="sm" className="w-full mt-3">
            Close
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default ModelStats;
