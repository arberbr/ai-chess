import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MoveCommentary } from '@/utils/openrouter';
import { MessageSquare, Loader2, AlertCircle, RefreshCw, ToggleLeft, ToggleRight } from 'lucide-react';

interface MoveCommentaryDisplayProps {
  commentary: MoveCommentary | undefined;
  isEnabled: boolean;
  onToggleEnabled: (enabled: boolean) => void;
  onRetry?: () => void;
  compact?: boolean;
}

export const MoveCommentaryDisplay: React.FC<MoveCommentaryDisplayProps> = ({
  commentary,
  isEnabled,
  onToggleEnabled,
  onRetry,
  compact = false,
}) => {
  if (compact) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between p-3 bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground">
              Move Commentary
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onToggleEnabled(!isEnabled)}
            className="h-8 px-2"
          >
            {isEnabled ? (
              <ToggleRight className="w-5 h-5 text-primary" />
            ) : (
              <ToggleLeft className="w-5 h-5 text-muted-foreground" />
            )}
          </Button>
        </div>
        {isEnabled && commentary && (
          <div
            className={cn(
              'p-3 rounded-lg border border-border bg-muted/30 text-sm',
              commentary.isLoading && 'animate-pulse'
            )}
          >
            {commentary.isLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing move...
              </div>
            ) : commentary.error ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-xs">{commentary.error}</span>
                </div>
                {onRetry && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onRetry}
                    className="h-6 px-2"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-foreground leading-relaxed">
                {commentary.commentary}
              </p>
            )}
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
            <MessageSquare className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Move Commentary</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onToggleEnabled(!isEnabled)}
            className="h-8 px-2"
          >
            {isEnabled ? (
              <ToggleRight className="w-5 h-5 text-primary" />
            ) : (
              <ToggleLeft className="w-5 h-5 text-muted-foreground" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!isEnabled ? (
          <p className="text-sm text-muted-foreground">
            Enable to get AI-generated explanations for each move.
          </p>
        ) : !commentary ? (
          <p className="text-sm text-muted-foreground">
            Make a move to see commentary.
          </p>
        ) : commentary.isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Analyzing {commentary.move}...
          </div>
        ) : commentary.error ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{commentary.error}</span>
            </div>
            {onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="w-4 h-4 mr-1" />
                Retry
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              {commentary.move}
            </div>
            <p className="text-sm text-foreground leading-relaxed">
              {commentary.commentary}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MoveCommentaryDisplay;
