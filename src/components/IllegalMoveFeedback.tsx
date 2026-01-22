import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, X } from 'lucide-react';
import { IllegalMoveInfo } from '@/types/chess';
import { cn } from '@/lib/utils';

interface IllegalMoveFeedbackProps {
  illegalMoveInfo: IllegalMoveInfo | null;
  onDismiss?: () => void;
}

export const IllegalMoveFeedback: React.FC<IllegalMoveFeedbackProps> = ({
  illegalMoveInfo,
  onDismiss,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (illegalMoveInfo) {
      setIsVisible(true);
      setIsExiting(false);
    } else {
      // Start exit animation
      setIsExiting(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setIsExiting(false);
      }, 200); // Match animation duration
      return () => clearTimeout(timer);
    }
  }, [illegalMoveInfo]);

  if (!isVisible && !illegalMoveInfo) return null;

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsExiting(false);
      onDismiss?.();
    }, 200);
  };

  return (
    <Card
      className={cn(
        'bg-red-500/10 border-red-500/30 backdrop-blur-sm',
        'transform transition-all duration-200 ease-out',
        isExiting ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0',
        !isExiting && 'animate-shake'
      )}
      data-testid="illegal-move-feedback"
    >
      <CardContent className="py-2 sm:py-3 px-3 sm:px-4">
        <div className="flex items-start gap-2 sm:gap-3">
          <div className="flex-shrink-0 mt-0.5">
            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-red-500 text-xs sm:text-sm font-medium">
              Invalid Move
            </p>
            <p className="text-red-400/80 text-xs sm:text-sm mt-0.5 leading-relaxed">
              {illegalMoveInfo?.message}
            </p>
            {illegalMoveInfo && (
              <p className="text-red-400/60 text-[10px] sm:text-xs mt-1">
                Tried: {illegalMoveInfo.from} → {illegalMoveInfo.to}
              </p>
            )}
          </div>
          {onDismiss && (
            <button
              onClick={handleDismiss}
              className="flex-shrink-0 p-1 hover:bg-red-500/20 rounded transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4 text-red-400/60" />
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default IllegalMoveFeedback;
