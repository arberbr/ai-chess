import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';

interface AnalysisControlsProps {
  currentMoveIndex: number;
  totalMoves: number;
  isInVariation: boolean;
  onGoToStart: () => void;
  onGoToEnd: () => void;
  onPreviousMove: () => void;
  onNextMove: () => void;
  onExitVariation: () => void;
}

export const AnalysisControls: React.FC<AnalysisControlsProps> = ({
  currentMoveIndex,
  totalMoves,
  isInVariation,
  onGoToStart,
  onGoToEnd,
  onPreviousMove,
  onNextMove,
  onExitVariation,
}) => {
  const canGoBack = currentMoveIndex >= 0 || isInVariation;
  const canGoForward = !isInVariation && currentMoveIndex < totalMoves - 1;

  return (
    <Card className="glass-card">
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between">
          {/* Navigation buttons */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onGoToStart}
              disabled={!canGoBack}
              className="h-9 w-9 p-0"
              title="Go to start (Home)"
            >
              <ChevronFirst className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onPreviousMove}
              disabled={!canGoBack}
              className="h-9 w-9 p-0"
              title="Previous move (←)"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onNextMove}
              disabled={!canGoForward}
              className="h-9 w-9 p-0"
              title="Next move (→)"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onGoToEnd}
              disabled={!canGoForward}
              className="h-9 w-9 p-0"
              title="Go to end (End)"
            >
              <ChevronLast className="h-5 w-5" />
            </Button>
          </div>

          {/* Move counter */}
          <div className="text-sm text-muted-foreground">
            {isInVariation ? (
              <span className="text-amber-500">Variation</span>
            ) : (
              <span>
                Move {Math.max(0, currentMoveIndex + 1)} / {totalMoves}
              </span>
            )}
          </div>

          {/* Exit variation button */}
          {isInVariation && (
            <Button
              variant="outline"
              size="sm"
              onClick={onExitVariation}
              className="h-8 text-xs"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Exit Variation
            </Button>
          )}
        </div>

        {/* Keyboard shortcuts hint */}
        <div className="mt-2 text-xs text-muted-foreground/60 text-center">
          Use arrow keys ← → to navigate, Home/End to jump
        </div>
      </CardContent>
    </Card>
  );
};

export default AnalysisControls;
