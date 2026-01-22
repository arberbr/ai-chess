import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PositionMetrics } from '@/hooks/usePositionEvaluation';
import { StockfishEvaluation } from '@/utils/stockfish';
import { TrendingUp, TrendingDown, Minus, Shield, Zap, Scale } from 'lucide-react';

interface PositionEvaluationProps {
  metrics: PositionMetrics | null;
  stockfishEval?: StockfishEvaluation | null;
  isAnalyzing?: boolean;
  flipped?: boolean;
  compact?: boolean;
}

// Convert centipawns to display score
const formatScore = (score: number, mate: number | null = null): string => {
  if (mate !== null) {
    const mateIn = Math.abs(mate);
    const sign = mate > 0 ? '+' : '-';
    return `${sign}M${mateIn}`;
  }

  const scoreInPawns = score / 100;
  const sign = scoreInPawns >= 0 ? '+' : '';
  return `${sign}${scoreInPawns.toFixed(1)}`;
};

// Get evaluation percentage for the bar (0-100, 50 = equal)
const getEvaluationPercentage = (score: number, mate: number | null = null): number => {
  if (mate !== null) {
    return mate > 0 ? 100 : 0;
  }

  // Use sigmoid function to map centipawns to percentage
  const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
  const normalized = sigmoid(score / 300) * 100;
  return Math.max(0, Math.min(100, normalized));
};

// Get color class based on score
const getScoreColorClass = (score: number): string => {
  if (score > 150) return 'text-emerald-400';
  if (score > 50) return 'text-emerald-300';
  if (score < -150) return 'text-red-400';
  if (score < -50) return 'text-red-300';
  return 'text-muted-foreground';
};

// Get advantage description
const getAdvantageText = (score: number, mate: number | null = null): string => {
  if (mate !== null) {
    return mate > 0 ? 'White has mate' : 'Black has mate';
  }

  const absScore = Math.abs(score);
  const side = score >= 0 ? 'White' : 'Black';

  if (absScore < 25) return 'Equal position';
  if (absScore < 100) return `${side} slightly better`;
  if (absScore < 300) return `${side} has advantage`;
  if (absScore < 500) return `${side} clearly better`;
  return `${side} winning`;
};

// Get trend icon based on score
const getTrendIcon = (score: number) => {
  if (score > 50) return <TrendingUp className="w-3 h-3 text-emerald-400" />;
  if (score < -50) return <TrendingDown className="w-3 h-3 text-red-400" />;
  return <Minus className="w-3 h-3 text-muted-foreground" />;
};

interface MetricItemProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  compact?: boolean;
}

const MetricItem: React.FC<MetricItemProps> = ({ icon, label, value, compact }) => {
  const displayValue = (value / 100).toFixed(1);
  const sign = value >= 0 ? '+' : '';
  const colorClass = getScoreColorClass(value);

  if (compact) {
    return (
      <div className="flex items-center gap-1" title={label}>
        {icon}
        <span className={`text-xs font-mono ${colorClass}`}>
          {sign}{displayValue}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <span className={`text-xs font-mono font-medium ${colorClass}`}>
        {sign}{displayValue}
      </span>
    </div>
  );
};

export const PositionEvaluation: React.FC<PositionEvaluationProps> = ({
  metrics,
  stockfishEval,
  isAnalyzing = false,
  flipped = false,
  compact = false,
}) => {
  // Use Stockfish eval if available, otherwise use heuristic total
  const score = stockfishEval?.score ?? metrics?.total ?? 0;
  const mate = stockfishEval?.mate ?? null;

  const percentage = getEvaluationPercentage(score, mate);
  const displayPercentage = flipped ? 100 - percentage : percentage;
  const whiteAdvantage = score >= 0;

  if (compact) {
    return (
      <Card className="glass-card" data-testid="position-evaluation">
        <CardContent className="py-2 px-3">
          <div className="space-y-2">
            {/* Compact score display */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Evaluation</span>
              <div className="flex items-center gap-2">
                {getTrendIcon(score)}
                <span
                  className={`font-mono font-bold text-sm ${
                    whiteAdvantage ? 'text-white' : 'text-gray-400'
                  }`}
                  data-testid="eval-score"
                >
                  {isAnalyzing ? '...' : formatScore(score, mate)}
                </span>
              </div>
            </div>

            {/* Compact evaluation bar */}
            <div className="relative h-4 w-full rounded-sm overflow-hidden border border-border/50">
              <div className="absolute inset-0 bg-gray-800" />
              <div
                className="absolute top-0 left-0 h-full bg-white transition-all duration-300 ease-out"
                style={{ width: `${displayPercentage}%` }}
                data-testid="eval-bar"
              />
              <div className="absolute top-0 left-1/2 w-px h-full bg-primary/50 -translate-x-1/2" />
              {isAnalyzing && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-pulse" />
              )}
            </div>

            {/* Compact metrics row */}
            {metrics && (
              <div className="flex items-center justify-between gap-2">
                <MetricItem
                  icon={<Scale className="w-3 h-3 text-blue-400" />}
                  label="Material"
                  value={metrics.material}
                  compact
                />
                <MetricItem
                  icon={<Zap className="w-3 h-3 text-amber-400" />}
                  label="Activity"
                  value={metrics.activity}
                  compact
                />
                <MetricItem
                  icon={<Shield className="w-3 h-3 text-purple-400" />}
                  label="King Safety"
                  value={metrics.kingSafety}
                  compact
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card" data-testid="position-evaluation">
      <CardContent className="py-3 px-4">
        <div className="space-y-3">
          {/* Header with score */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">
                Position Evaluation
              </span>
              {isAnalyzing && (
                <span className="text-xs text-primary animate-pulse">analyzing...</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {getTrendIcon(score)}
              <span
                className={`font-mono font-bold text-lg ${
                  whiteAdvantage ? 'text-white' : 'text-gray-400'
                }`}
                data-testid="eval-score"
              >
                {isAnalyzing ? '...' : formatScore(score, mate)}
              </span>
            </div>
          </div>

          {/* Evaluation bar */}
          <div className="space-y-1">
            <div className="relative h-6 w-full rounded-sm overflow-hidden border border-border/50">
              {/* Background (black side) */}
              <div className="absolute inset-0 bg-gray-800" />

              {/* White advantage fill */}
              <div
                className="absolute top-0 left-0 h-full bg-white transition-all duration-300 ease-out"
                style={{ width: `${displayPercentage}%` }}
                data-testid="eval-bar"
              />

              {/* Center line marker */}
              <div className="absolute top-0 left-1/2 w-px h-full bg-primary/50 -translate-x-1/2" />

              {/* Side labels */}
              <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-medium pointer-events-none">
                <span className={percentage > 15 ? 'text-gray-800' : 'text-white/70'}>W</span>
                <span className={percentage < 85 ? 'text-white/70' : 'text-gray-800'}>B</span>
              </div>

              {/* Loading indicator */}
              {isAnalyzing && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-pulse" />
              )}
            </div>

            {/* Advantage text */}
            <div className="text-center">
              <span className="text-[10px] text-muted-foreground">
                {getAdvantageText(score, mate)}
              </span>
            </div>
          </div>

          {/* Metric breakdown */}
          {metrics && (
            <div className="space-y-1.5 pt-2 border-t border-border/50">
              <MetricItem
                icon={<Scale className="w-3.5 h-3.5 text-blue-400" />}
                label="Material"
                value={metrics.material}
              />
              <MetricItem
                icon={<Zap className="w-3.5 h-3.5 text-amber-400" />}
                label="Activity"
                value={metrics.activity}
              />
              <MetricItem
                icon={<Shield className="w-3.5 h-3.5 text-purple-400" />}
                label="King Safety"
                value={metrics.kingSafety}
              />
            </div>
          )}

          {/* Stockfish info if available */}
          {stockfishEval && (
            <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-2 border-t border-border/50">
              <span>Depth: {stockfishEval.depth}</span>
              {stockfishEval.pv.length > 0 && (
                <span className="font-mono truncate max-w-[150px]" title={stockfishEval.pv.join(' ')}>
                  Best: {stockfishEval.pv[0]}
                </span>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PositionEvaluation;
