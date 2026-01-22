import React from 'react';
import { StockfishEvaluation, StockfishEngine } from '@/utils/stockfish';

interface EvaluationBarProps {
  evaluation: StockfishEvaluation | null;
  isAnalyzing?: boolean;
  flipped?: boolean;
}

export const EvaluationBar: React.FC<EvaluationBarProps> = ({
  evaluation,
  isAnalyzing = false,
  flipped = false,
}) => {
  // Calculate the percentage for white's advantage
  const percentage = evaluation
    ? StockfishEngine.getEvaluationPercentage(evaluation)
    : 50;

  // Format score for display
  const formatScore = (): string => {
    if (!evaluation) return '0.00';

    if (evaluation.mate != null) {
      const mateIn = Math.abs(evaluation.mate);
      const sign = evaluation.mate > 0 ? '+' : '-';
      return `${sign}M${mateIn}`;
    }

    const scoreInPawns = evaluation.score / 100;
    const sign = scoreInPawns >= 0 ? '+' : '';
    return `${sign}${scoreInPawns.toFixed(2)}`;
  };

  // Determine which side has advantage for styling
  const whiteAdvantage = percentage >= 50;
  const displayPercentage = flipped ? 100 - percentage : percentage;
  const hasMate = evaluation?.mate != null;

  return (
    <div className="flex flex-col gap-1">
      {/* Score Display */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Engine Eval</span>
        <span
          className={`font-mono font-bold ${
            hasMate
              ? (evaluation!.mate! > 0 ? 'text-white' : 'text-gray-900')
              : whiteAdvantage
                ? 'text-white'
                : 'text-gray-900'
          }`}
        >
          {isAnalyzing ? '...' : formatScore()}
        </span>
      </div>

      {/* Evaluation Bar */}
      <div className="relative h-6 w-full rounded-sm overflow-hidden border border-border/50">
        {/* Background (black side) */}
        <div className="absolute inset-0 bg-gray-900" />

        {/* White advantage fill */}
        <div
          className="absolute top-0 left-0 h-full bg-white transition-all duration-300 ease-out"
          style={{ width: `${displayPercentage}%` }}
        />

        {/* Center line marker */}
        <div className="absolute top-0 left-1/2 w-px h-full bg-primary/50 -translate-x-1/2" />

        {/* Loading indicator */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-pulse" />
        )}
      </div>

      {/* Depth info */}
      {evaluation && (
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Depth: {evaluation.depth}</span>
          {evaluation.pv.length > 0 && (
            <span className="font-mono truncate max-w-[150px]" title={evaluation.pv.join(' ')}>
              Best: {evaluation.pv[0]}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default EvaluationBar;
