import { useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ScrollText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MoveHistoryProps {
  moves: string[];
  /** If provided, enables interactive mode with move selection */
  currentMoveIndex?: number;
  /** Callback when a move is clicked (move index 0-based) */
  onMoveClick?: (moveIndex: number) => void;
  /** Whether the component is in analysis mode */
  isAnalysisMode?: boolean;
}

export const MoveHistory: React.FC<MoveHistoryProps> = ({
  moves,
  currentMoveIndex,
  onMoveClick,
  isAnalysisMode = false,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isInteractive = isAnalysisMode && onMoveClick !== undefined;

  // Auto-scroll to show current move when in analysis mode, or to bottom otherwise
  useEffect(() => {
    if (scrollRef.current) {
      if (isAnalysisMode && currentMoveIndex !== undefined && currentMoveIndex >= 0) {
        // Find the element for the current move and scroll to it
        const moveElement = scrollRef.current.querySelector(`[data-move-index="${currentMoveIndex}"]`);
        if (moveElement) {
          moveElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      } else if (!isAnalysisMode) {
        // Normal mode: scroll to bottom
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }
  }, [moves.length, currentMoveIndex, isAnalysisMode]);

  // Group moves into pairs (white, black)
  const movePairs: { number: number; white: string; black?: string; whiteIndex: number; blackIndex?: number }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({
      number: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1],
      whiteIndex: i,
      blackIndex: moves[i + 1] !== undefined ? i + 1 : undefined,
    });
  }

  const handleMoveClick = (moveIndex: number) => {
    if (isInteractive && onMoveClick) {
      onMoveClick(moveIndex);
    }
  };

  return (
    <Card className="glass-card flex-1">
      <CardHeader className="py-3 pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <ScrollText className="w-3.5 h-3.5" />
          {isAnalysisMode ? 'Analysis' : 'Moves'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div
          ref={scrollRef}
          className="max-h-48 overflow-y-auto px-4 pb-3"
        >
          {movePairs.length === 0 ? (
            <p className="text-xs text-muted-foreground/50 text-center py-4">
              No moves yet
            </p>
          ) : (
            <div className="space-y-0.5">
              {movePairs.map((pair) => (
                <div
                  key={pair.number}
                  className="flex items-center text-sm font-mono py-1 px-2 rounded"
                >
                  <span className="w-7 text-muted-foreground/60 text-xs">{pair.number}.</span>
                  <span
                    data-move-index={pair.whiteIndex}
                    onClick={() => handleMoveClick(pair.whiteIndex)}
                    className={cn(
                      'w-14 font-medium rounded px-1 transition-colors',
                      currentMoveIndex === pair.whiteIndex
                        ? 'bg-primary/30 text-primary-foreground'
                        : 'text-foreground',
                      isInteractive && 'cursor-pointer hover:bg-primary/20'
                    )}
                  >
                    {pair.white}
                  </span>
                  {pair.black && (
                    <span
                      data-move-index={pair.blackIndex}
                      onClick={() => pair.blackIndex !== undefined && handleMoveClick(pair.blackIndex)}
                      className={cn(
                        'w-14 rounded px-1 transition-colors',
                        currentMoveIndex === pair.blackIndex
                          ? 'bg-primary/30 text-primary-foreground'
                          : 'text-muted-foreground',
                        isInteractive && 'cursor-pointer hover:bg-primary/20'
                      )}
                    >
                      {pair.black}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default MoveHistory;
