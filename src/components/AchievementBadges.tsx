import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAchievements } from '@/hooks/useAchievements';
import {
  Achievement,
  AchievementProgress,
  AchievementCategory,
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_TIERS,
} from '@/types/achievements';
import {
  ArrowLeft,
  Trophy,
  Lock,
  Star,
  Filter,
} from 'lucide-react';

interface AchievementBadgesProps {
  onBack: () => void;
}

// Single achievement badge component
const AchievementBadge: React.FC<{
  achievement: Achievement;
  progress: AchievementProgress;
  onClick?: () => void;
}> = ({ achievement, progress, onClick }) => {
  const isUnlocked = progress.unlockedAt !== undefined;
  const tierInfo = ACHIEVEMENT_TIERS[achievement.tier];

  const progressPercent = progress.targetValue > 0
    ? Math.min(100, Math.round((progress.currentValue / progress.targetValue) * 100))
    : 0;

  return (
    <button
      onClick={onClick}
      className={`
        relative p-3 rounded-lg border-2 transition-all duration-200
        ${isUnlocked
          ? `${tierInfo.bgColor} ${tierInfo.borderColor} hover:scale-105`
          : 'bg-muted/30 border-border/50 opacity-60 hover:opacity-80'
        }
        ${progress.isNew ? 'ring-2 ring-yellow-400 animate-pulse' : ''}
        w-full text-left
      `}
      data-testid={`achievement-badge-${achievement.id}`}
    >
      {/* Icon */}
      <div className={`text-3xl mb-2 ${isUnlocked ? '' : 'grayscale'}`}>
        {isUnlocked ? achievement.icon : <Lock className="w-8 h-8 text-muted-foreground" />}
      </div>

      {/* Title */}
      <div className={`text-sm font-medium ${isUnlocked ? tierInfo.color : 'text-muted-foreground'}`}>
        {achievement.title}
      </div>

      {/* Description */}
      <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
        {achievement.description}
      </div>

      {/* Progress bar (for locked achievements with progress) */}
      {!isUnlocked && progressPercent > 0 && (
        <div className="mt-2">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary/60 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {progress.currentValue}/{progress.targetValue}
          </div>
        </div>
      )}

      {/* Points badge */}
      <div className={`absolute top-2 right-2 text-xs font-medium ${isUnlocked ? tierInfo.color : 'text-muted-foreground'}`}>
        +{achievement.points}
      </div>

      {/* New badge */}
      {progress.isNew && (
        <div className="absolute -top-1 -right-1 bg-yellow-400 text-yellow-900 text-xs px-1.5 py-0.5 rounded-full font-bold">
          NEW
        </div>
      )}
    </button>
  );
};

// Achievement detail modal/expanded view
const AchievementDetail: React.FC<{
  achievement: Achievement;
  progress: AchievementProgress;
  onClose: () => void;
}> = ({ achievement, progress, onClose }) => {
  const isUnlocked = progress.unlockedAt !== undefined;
  const tierInfo = ACHIEVEMENT_TIERS[achievement.tier];
  const categoryInfo = ACHIEVEMENT_CATEGORIES[achievement.category];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className={`bg-card rounded-xl p-6 max-w-sm w-full border-2 ${tierInfo.borderColor} animate-fade-in`}
        onClick={e => e.stopPropagation()}
      >
        {/* Icon and Title */}
        <div className="text-center mb-4">
          <div className={`text-6xl mb-3 ${isUnlocked ? '' : 'grayscale'}`}>
            {achievement.icon}
          </div>
          <h3 className={`text-xl font-bold ${isUnlocked ? tierInfo.color : 'text-muted-foreground'}`}>
            {achievement.title}
          </h3>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Badge className={`${tierInfo.bgColor} ${tierInfo.color} border-0`}>
              {tierInfo.title}
            </Badge>
            <Badge variant="outline" className={categoryInfo.color}>
              {categoryInfo.icon} {categoryInfo.title}
            </Badge>
          </div>
        </div>

        {/* Description */}
        <p className="text-center text-muted-foreground mb-4">
          {achievement.description}
        </p>

        {/* Progress */}
        <div className="bg-muted/30 rounded-lg p-3 mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Progress</span>
            <span className={isUnlocked ? 'text-green-500' : 'text-foreground'}>
              {progress.currentValue}/{progress.targetValue}
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isUnlocked ? 'bg-green-500' : 'bg-primary'
              }`}
              style={{
                width: `${Math.min(100, (progress.currentValue / progress.targetValue) * 100)}%`
              }}
            />
          </div>
        </div>

        {/* Status */}
        <div className="text-center mb-4">
          {isUnlocked ? (
            <div className="text-green-500 flex items-center justify-center gap-2">
              <Trophy className="w-5 h-5" />
              <span>Unlocked on {new Date(progress.unlockedAt!).toLocaleDateString()}</span>
            </div>
          ) : (
            <div className="text-muted-foreground flex items-center justify-center gap-2">
              <Lock className="w-5 h-5" />
              <span>Not yet unlocked</span>
            </div>
          )}
        </div>

        {/* Points */}
        <div className="text-center text-lg font-bold">
          <Star className={`w-5 h-5 inline mr-1 ${isUnlocked ? 'text-yellow-400' : 'text-muted-foreground'}`} />
          <span className={isUnlocked ? tierInfo.color : 'text-muted-foreground'}>
            {achievement.points} points
          </span>
        </div>

        <Button
          onClick={onClose}
          className="w-full mt-4"
          variant="outline"
        >
          Close
        </Button>
      </div>
    </div>
  );
};

export const AchievementBadges: React.FC<AchievementBadgesProps> = ({ onBack }) => {
  const {
    getAllAchievementsWithProgress,
    getSummary,
    clearNewAchievementFlags,
  } = useAchievements();

  const [selectedAchievement, setSelectedAchievement] = useState<{
    achievement: Achievement;
    progress: AchievementProgress;
  } | null>(null);

  const [filterCategory, setFilterCategory] = useState<AchievementCategory | 'all'>('all');
  const [showUnlockedOnly, setShowUnlockedOnly] = useState(false);

  const allAchievements = getAllAchievementsWithProgress();
  const summary = getSummary();

  // Filter achievements
  const filteredAchievements = useMemo(() => {
    return allAchievements.filter(item => {
      if (filterCategory !== 'all' && item.achievement.category !== filterCategory) {
        return false;
      }
      if (showUnlockedOnly && !item.progress.unlockedAt) {
        return false;
      }
      return true;
    });
  }, [allAchievements, filterCategory, showUnlockedOnly]);

  // Group achievements by tier for display
  const achievementsByTier = useMemo(() => {
    const groups: Record<string, typeof filteredAchievements> = {
      platinum: [],
      gold: [],
      silver: [],
      bronze: [],
    };
    for (const item of filteredAchievements) {
      groups[item.achievement.tier].push(item);
    }
    return groups;
  }, [filteredAchievements]);

  // Clear new flags when viewing
  React.useEffect(() => {
    // Clear new flags after a delay so user can see them
    const timer = setTimeout(() => {
      clearNewAchievementFlags();
    }, 3000);
    return () => clearTimeout(timer);
  }, [clearNewAchievementFlags]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-2xl glass-card animate-fade-in">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-muted-foreground hover:text-foreground"
              data-testid="achievements-back-button"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <Badge className="bg-yellow-500/20 text-yellow-500 border-0">
              <Star className="w-3 h-3 mr-1" />
              {summary.points} pts
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <CardTitle className="text-xl font-semibold text-foreground">
              Achievements
            </CardTitle>
          </div>
          <CardDescription className="text-muted-foreground text-sm">
            {summary.unlocked} of {summary.total} achievements unlocked ({summary.percentage}%)
          </CardDescription>

          {/* Progress bar */}
          <div className="mt-3">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-full transition-all duration-500"
                style={{ width: `${summary.percentage}%` }}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 max-h-[65vh] overflow-y-auto">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 items-center" role="group" aria-label="Achievement filters">
            <Filter className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="achievement-category-filter" className="sr-only">Filter by category</label>
            <select
              id="achievement-category-filter"
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value as AchievementCategory | 'all')}
              className="bg-muted/50 border border-border rounded px-2 py-1 text-sm"
              data-testid="achievement-category-filter"
              aria-label="Filter achievements by category"
            >
              <option value="all">All Categories</option>
              {Object.entries(ACHIEVEMENT_CATEGORIES).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.icon} {info.title}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={showUnlockedOnly}
                onChange={e => setShowUnlockedOnly(e.target.checked)}
                className="rounded"
                aria-describedby="unlocked-only-desc"
              />
              <span id="unlocked-only-desc">Unlocked only</span>
            </label>
          </div>

          {/* Achievements by tier */}
          {(['platinum', 'gold', 'silver', 'bronze'] as const).map(tier => {
            const tierAchievements = achievementsByTier[tier];
            if (tierAchievements.length === 0) return null;

            const tierInfo = ACHIEVEMENT_TIERS[tier];

            return (
              <div key={tier} className="space-y-2">
                <h3 className={`text-sm font-medium flex items-center gap-2 ${tierInfo.color}`}>
                  <span>{tierInfo.title}</span>
                  <span className="text-muted-foreground">
                    ({tierAchievements.filter(a => a.progress.unlockedAt).length}/{tierAchievements.length})
                  </span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {tierAchievements.map(item => (
                    <AchievementBadge
                      key={item.achievement.id}
                      achievement={item.achievement}
                      progress={item.progress}
                      onClick={() => setSelectedAchievement(item)}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {filteredAchievements.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No achievements found with current filters
            </div>
          )}
        </CardContent>
      </Card>

      {/* Achievement detail modal */}
      {selectedAchievement && (
        <AchievementDetail
          achievement={selectedAchievement.achievement}
          progress={selectedAchievement.progress}
          onClose={() => setSelectedAchievement(null)}
        />
      )}
    </div>
  );
};

export default AchievementBadges;
