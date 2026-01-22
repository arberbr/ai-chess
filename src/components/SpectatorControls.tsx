import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SpectatorState, SpectatorSpeed, SPECTATOR_SPEED_LABELS } from '@/types/chess';
import { Play, Pause, SkipForward, FastForward, Rewind, StepForward } from 'lucide-react';

interface SpectatorControlsProps {
  spectatorState: SpectatorState;
  onTogglePause: () => void;
  onSetSpeed: (speed: SpectatorSpeed) => void;
  onToggleStepMode: () => void;
  onRequestStep: () => void;
  disabled?: boolean;
}

export const SpectatorControls: React.FC<SpectatorControlsProps> = ({
  spectatorState,
  onTogglePause,
  onSetSpeed,
  onToggleStepMode,
  onRequestStep,
  disabled = false,
}) => {
  const { isPaused, speed, isStepMode } = spectatorState;

  const speeds: SpectatorSpeed[] = ['slow', 'normal', 'fast'];

  return (
    <Card className="glass-card border-cyan-500/30 bg-cyan-500/5" data-testid="spectator-controls">
      <CardContent className="py-3 px-4">
        <div className="flex flex-col gap-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground uppercase tracking-wider">
              Spectator Controls
            </span>
            <Badge
              variant="outline"
              className={`text-[10px] ${
                isStepMode
                  ? 'border-amber-500/50 text-amber-500'
                  : isPaused
                  ? 'border-yellow-500/50 text-yellow-500'
                  : 'border-green-500/50 text-green-500'
              }`}
            >
              {isStepMode ? 'Step Mode' : isPaused ? 'Paused' : 'Playing'}
            </Badge>
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between gap-2">
            {/* Playback Controls */}
            <div className="flex items-center gap-1">
              {/* Play/Pause Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={onTogglePause}
                disabled={disabled || isStepMode}
                className={`min-h-[40px] min-w-[40px] p-2 ${
                  isPaused && !isStepMode
                    ? 'border-green-500/50 text-green-500 hover:bg-green-500/10'
                    : 'border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10'
                }`}
                title={isPaused ? 'Resume' : 'Pause'}
                data-testid="spectator-play-pause"
              >
                {isPaused && !isStepMode ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </Button>

              {/* Step Mode Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={onToggleStepMode}
                disabled={disabled}
                className={`min-h-[40px] min-w-[40px] p-2 ${
                  isStepMode
                    ? 'border-amber-500/50 text-amber-500 bg-amber-500/10'
                    : 'border-border text-muted-foreground hover:bg-muted'
                }`}
                title={isStepMode ? 'Exit Step Mode' : 'Enter Step Mode'}
                data-testid="spectator-step-mode"
              >
                <StepForward className="w-4 h-4" />
              </Button>

              {/* Step Forward Button (only in step mode) */}
              {isStepMode && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRequestStep}
                  disabled={disabled}
                  className="min-h-[40px] min-w-[40px] p-2 border-cyan-500/50 text-cyan-500 hover:bg-cyan-500/10 animate-pulse"
                  title="Next Move"
                  data-testid="spectator-next-step"
                >
                  <SkipForward className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Speed Controls */}
            <div className="flex items-center gap-1">
              <Rewind className="w-3 h-3 text-muted-foreground" />
              <div className="flex gap-0.5">
                {speeds.map((s) => (
                  <Button
                    key={s}
                    variant="outline"
                    size="sm"
                    onClick={() => onSetSpeed(s)}
                    disabled={disabled || isStepMode}
                    className={`min-h-[32px] px-2 text-xs ${
                      speed === s && !isStepMode
                        ? 'border-cyan-500/50 text-cyan-500 bg-cyan-500/10'
                        : 'border-border text-muted-foreground hover:bg-muted'
                    }`}
                    title={`Set speed to ${SPECTATOR_SPEED_LABELS[s]}`}
                    data-testid={`spectator-speed-${s}`}
                  >
                    {SPECTATOR_SPEED_LABELS[s]}
                  </Button>
                ))}
              </div>
              <FastForward className="w-3 h-3 text-muted-foreground" />
            </div>
          </div>

          {/* Keyboard Shortcuts Hint */}
          <div className="hidden sm:flex items-center justify-center gap-4 text-[10px] text-muted-foreground">
            <span>
              <kbd className="px-1 py-0.5 bg-muted rounded text-[9px]">Space</kbd> Play/Pause
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-muted rounded text-[9px]">S</kbd> Step Mode
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-muted rounded text-[9px]">N</kbd> Next Move
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-muted rounded text-[9px]">1-3</kbd> Speed
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SpectatorControls;
