import { useState, useCallback, useEffect } from 'react';
import {
  AchievementState,
  AchievementProgress,
  AchievementUnlock,
  DEFAULT_ACHIEVEMENT_STATE,
  ACHIEVEMENT_STORAGE_KEY,
} from '@/types/achievements';
import { ACHIEVEMENTS } from '@/data/achievements';
import {
  checkAchievements,
  createAchievementContext,
  getAchievementSummary,
  clearNewFlags,
  AchievementContext,
} from '@/utils/achievements';
import { CompletedGame } from '@/types/chess';

export function useAchievements() {
  const [achievementState, setAchievementState] = useState<AchievementState>(() => {
    const saved = localStorage.getItem(ACHIEVEMENT_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_ACHIEVEMENT_STATE;
      }
    }
    return DEFAULT_ACHIEVEMENT_STATE;
  });

  const [recentUnlocks, setRecentUnlocks] = useState<AchievementUnlock[]>([]);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(ACHIEVEMENT_STORAGE_KEY, JSON.stringify(achievementState));
  }, [achievementState]);

  // Check achievements with optional context override
  const checkForNewAchievements = useCallback((
    currentGame?: CompletedGame,
    contextOverride?: Partial<AchievementContext>
  ): AchievementUnlock[] => {
    const baseContext = createAchievementContext(currentGame);
    const context = { ...baseContext, ...contextOverride };

    const { newState, newUnlocks } = checkAchievements(achievementState, context);

    if (newUnlocks.length > 0) {
      setAchievementState(newState);
      setRecentUnlocks(newUnlocks);
    } else {
      // Still update progress values even if no new unlocks
      setAchievementState(prev => ({
        ...prev,
        achievements: newState.achievements,
        lastChecked: Date.now(),
      }));
    }

    return newUnlocks;
  }, [achievementState]);

  // Get progress for a specific achievement
  const getAchievementProgress = useCallback(
    (achievementId: string): AchievementProgress | null => {
      return achievementState.achievements[achievementId] || null;
    },
    [achievementState.achievements]
  );

  // Get all achievements with their progress
  const getAllAchievementsWithProgress = useCallback(() => {
    return ACHIEVEMENTS.map(achievement => ({
      achievement,
      progress: achievementState.achievements[achievement.id] || {
        achievementId: achievement.id,
        currentValue: 0,
        targetValue: achievement.condition.value || 1,
        unlockedAt: undefined,
        isNew: false,
      },
    }));
  }, [achievementState.achievements]);

  // Get unlocked achievements
  const getUnlockedAchievements = useCallback(() => {
    return getAllAchievementsWithProgress().filter(
      item => item.progress.unlockedAt !== undefined
    );
  }, [getAllAchievementsWithProgress]);

  // Get locked achievements
  const getLockedAchievements = useCallback(() => {
    return getAllAchievementsWithProgress().filter(
      item => item.progress.unlockedAt === undefined
    );
  }, [getAllAchievementsWithProgress]);

  // Get achievements by category
  const getAchievementsByCategory = useCallback((category: string) => {
    return getAllAchievementsWithProgress().filter(
      item => item.achievement.category === category
    );
  }, [getAllAchievementsWithProgress]);

  // Get summary statistics
  const getSummary = useCallback(() => {
    return getAchievementSummary(achievementState);
  }, [achievementState]);

  // Clear the "new" flag from all achievements
  const clearNewAchievementFlags = useCallback(() => {
    setAchievementState(prev => clearNewFlags(prev));
    setRecentUnlocks([]);
  }, []);

  // Dismiss a specific recent unlock notification
  const dismissUnlockNotification = useCallback((achievementId: string) => {
    setRecentUnlocks(prev => prev.filter(u => u.achievement.id !== achievementId));
    setAchievementState(prev => ({
      ...prev,
      recentlyUnlocked: prev.recentlyUnlocked.filter(id => id !== achievementId),
      achievements: {
        ...prev.achievements,
        [achievementId]: {
          ...prev.achievements[achievementId],
          isNew: false,
        },
      },
    }));
  }, []);

  // Reset all achievements (for testing/debugging)
  const resetAllAchievements = useCallback(() => {
    setAchievementState(DEFAULT_ACHIEVEMENT_STATE);
    setRecentUnlocks([]);
  }, []);

  // Get total points
  const getTotalPoints = useCallback(() => {
    return achievementState.totalPoints;
  }, [achievementState.totalPoints]);

  return {
    achievementState,
    recentUnlocks,
    checkForNewAchievements,
    getAchievementProgress,
    getAllAchievementsWithProgress,
    getUnlockedAchievements,
    getLockedAchievements,
    getAchievementsByCategory,
    getSummary,
    clearNewAchievementFlags,
    dismissUnlockNotification,
    resetAllAchievements,
    getTotalPoints,
  };
}
