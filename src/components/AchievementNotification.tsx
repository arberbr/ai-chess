import React, { useEffect, useState } from 'react';
import { AchievementUnlock, ACHIEVEMENT_TIERS } from '@/types/achievements';
import { Trophy, X } from 'lucide-react';

interface AchievementNotificationProps {
  unlocks: AchievementUnlock[];
  onDismiss: (achievementId: string) => void;
  onDismissAll: () => void;
}

const SingleNotification: React.FC<{
  unlock: AchievementUnlock;
  onDismiss: () => void;
  delay: number;
}> = ({ unlock, onDismiss, delay }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const tierInfo = ACHIEVEMENT_TIERS[unlock.achievement.tier];

  useEffect(() => {
    const showTimer = setTimeout(() => {
      setIsVisible(true);
    }, delay);

    const hideTimer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(onDismiss, 300);
    }, delay + 5000);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [delay, onDismiss]);

  if (!isVisible) return null;

  return (
    <div
      className={`
        relative flex items-center gap-3 p-4 rounded-lg border-2
        ${tierInfo.bgColor} ${tierInfo.borderColor}
        shadow-lg backdrop-blur-sm
        transition-all duration-300
        ${isExiting ? 'opacity-0 translate-x-full' : 'opacity-100 translate-x-0'}
      `}
      data-testid={`achievement-notification-${unlock.achievement.id}`}
    >
      {/* Close button */}
      <button
        onClick={() => {
          setIsExiting(true);
          setTimeout(onDismiss, 300);
        }}
        className="absolute top-1 right-1 p-1 text-muted-foreground hover:text-foreground rounded"
      >
        <X className="w-3 h-3" />
      </button>

      {/* Trophy icon */}
      <div className={`flex-shrink-0 ${tierInfo.color}`}>
        <Trophy className="w-8 h-8" />
      </div>

      {/* Content */}
      <div className="flex-grow min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">
            Achievement Unlocked!
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">{unlock.achievement.icon}</span>
          <div>
            <div className={`font-bold ${tierInfo.color}`}>
              {unlock.achievement.title}
            </div>
            <div className="text-xs text-muted-foreground">
              +{unlock.achievement.points} points
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AchievementNotification: React.FC<AchievementNotificationProps> = ({
  unlocks,
  onDismiss,
  onDismissAll,
}) => {
  if (unlocks.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {unlocks.map((unlock, index) => (
        <SingleNotification
          key={unlock.achievement.id}
          unlock={unlock}
          onDismiss={() => onDismiss(unlock.achievement.id)}
          delay={index * 500}
        />
      ))}
      {unlocks.length > 1 && (
        <button
          onClick={onDismissAll}
          className="text-xs text-muted-foreground hover:text-foreground text-right"
        >
          Dismiss all
        </button>
      )}
    </div>
  );
};

export default AchievementNotification;
