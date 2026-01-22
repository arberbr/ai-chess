import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PieceColor, ClockState, LOW_TIME_WARNING_MS, CRITICAL_TIME_WARNING_MS } from '@/types/chess';
import { Clock, AlertTriangle } from 'lucide-react';

interface ChessClockProps {
  clockState: ClockState;
  currentTurn: PieceColor;
  isGameOver: boolean;
}

function formatTime(ms: number): string {
  if (ms <= 0) return '0:00';

  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}:${remainingMinutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function getTimeWarningClass(timeMs: number, isActive: boolean): string {
  if (timeMs <= CRITICAL_TIME_WARNING_MS) {
    return isActive ? 'text-red-500 animate-pulse' : 'text-red-500';
  }
  if (timeMs <= LOW_TIME_WARNING_MS) {
    return 'text-amber-500';
  }
  return '';
}

interface SingleClockProps {
  timeMs: number;
  color: PieceColor;
  isActive: boolean;
  isGameOver: boolean;
}

const SingleClock: React.FC<SingleClockProps> = ({ timeMs, color, isActive, isGameOver }) => {
  const warningClass = getTimeWarningClass(timeMs, isActive);
  const isWhite = color === 'w';
  const isCritical = timeMs <= CRITICAL_TIME_WARNING_MS;
  const isLowTime = timeMs <= LOW_TIME_WARNING_MS;

  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
        isActive && !isGameOver
          ? isWhite
            ? 'bg-white/20 ring-2 ring-white/50'
            : 'bg-gray-800/50 ring-2 ring-gray-500/50'
          : 'bg-muted/30'
      }`}
      data-testid={`clock-${isWhite ? 'white' : 'black'}`}
    >
      <div className="flex items-center gap-1.5">
        <span className="text-lg">{isWhite ? '♔' : '♚'}</span>
        {isLowTime && !isGameOver && (
          <AlertTriangle className={`w-3.5 h-3.5 ${isCritical ? 'text-red-500' : 'text-amber-500'}`} />
        )}
      </div>
      <div
        className={`font-mono text-lg font-semibold tabular-nums ${warningClass} ${
          !warningClass && (isActive && !isGameOver ? 'text-foreground' : 'text-muted-foreground')
        }`}
      >
        {formatTime(timeMs)}
      </div>
    </div>
  );
};

export const ChessClock: React.FC<ChessClockProps> = ({ clockState, currentTurn, isGameOver }) => {
  return (
    <Card className="glass-card" data-testid="chess-clock">
      <CardContent className="py-2 px-3">
        <div className="flex items-center justify-between gap-2">
          {/* White clock */}
          <SingleClock
            timeMs={clockState.whiteTimeMs}
            color="w"
            isActive={currentTurn === 'w'}
            isGameOver={isGameOver}
          />

          {/* Clock icon in the middle */}
          <div className="flex items-center text-muted-foreground">
            <Clock className="w-4 h-4" />
          </div>

          {/* Black clock */}
          <SingleClock
            timeMs={clockState.blackTimeMs}
            color="b"
            isActive={currentTurn === 'b'}
            isGameOver={isGameOver}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default ChessClock;
