import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import {
  Trophy,
  Target,
  Flame,
  Star,
  Filter,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import {
  Puzzle,
  PuzzleCategory,
  PuzzleDifficulty,
  PUZZLE_CATEGORIES,
  PUZZLE_DIFFICULTIES,
} from '@/types/puzzles';
import { PUZZLES } from '@/data/puzzles';
import { usePuzzleProgress } from '@/hooks/usePuzzleProgress';

interface PuzzleSelectorProps {
  onSelectPuzzle: (puzzle: Puzzle) => void;
  onBack: () => void;
}

export const PuzzleSelector: React.FC<PuzzleSelectorProps> = ({
  onSelectPuzzle,
  onBack,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<PuzzleCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<PuzzleDifficulty | 'all'>('all');
  const { getStats, getRecommendedPuzzle, getPuzzleProgress } = usePuzzleProgress();

  const stats = getStats();

  // Filter puzzles
  const filteredPuzzles = useMemo(() => {
    return PUZZLES.filter((puzzle) => {
      if (categoryFilter !== 'all' && puzzle.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && puzzle.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [categoryFilter, difficultyFilter]);

  // Group puzzles by category for display
  const puzzlesByCategory = useMemo(() => {
    const grouped: Record<string, Puzzle[]> = {};
    for (const puzzle of filteredPuzzles) {
      const cat = puzzle.category;
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(puzzle);
    }
    return grouped;
  }, [filteredPuzzles]);

  // Handle recommended puzzle
  const handlePlayRecommended = () => {
    const puzzleId = getRecommendedPuzzle();
    if (puzzleId) {
      const puzzle = PUZZLES.find(p => p.id === puzzleId);
      if (puzzle) onSelectPuzzle(puzzle);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center p-4 gap-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="w-full max-w-2xl flex items-center gap-3 animate-fade-in">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ChevronRight className="w-4 h-4 rotate-180" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            <Target className="w-6 h-6 text-primary" />
            Puzzle Mode
          </h1>
          <p className="text-sm text-muted-foreground">
            Solve tactical puzzles to improve your chess
          </p>
        </div>
      </div>

      {/* Stats Card */}
      <Card className="w-full max-w-2xl glass-card animate-fade-in">
        <CardContent className="p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="p-2 rounded-lg bg-green-500/20">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <div className="text-lg font-semibold text-foreground">{stats.totalSolved}</div>
                <div className="text-xs text-muted-foreground">Solved</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <Trophy className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <div className="text-lg font-semibold text-foreground">{stats.userRating}</div>
                <div className="text-xs text-muted-foreground">Rating</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="p-2 rounded-lg bg-orange-500/20">
                <Flame className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <div className="text-lg font-semibold text-foreground">{stats.currentStreak}</div>
                <div className="text-xs text-muted-foreground">Streak</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="p-2 rounded-lg bg-purple-500/20">
                <Star className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <div className="text-lg font-semibold text-foreground">{stats.solveRate}%</div>
                <div className="text-xs text-muted-foreground">Success</div>
              </div>
            </div>
          </div>

          {/* Recommended Puzzle Button */}
          <Button
            onClick={handlePlayRecommended}
            className="w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-all btn-glow shadow-lg shadow-primary/20"
            data-testid="play-recommended-button"
          >
            <Target className="w-4 h-4 mr-2" />
            Play Recommended Puzzle
          </Button>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card className="w-full max-w-2xl glass-card animate-fade-in">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Filters</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Category</label>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as PuzzleCategory | 'all')}
                className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                data-testid="category-filter"
              >
                <option value="all">All Categories</option>
                {Object.entries(PUZZLE_CATEGORIES).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.icon} {info.title}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Difficulty</label>
              <Select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as PuzzleDifficulty | 'all')}
                className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                data-testid="difficulty-filter"
              >
                <option value="all">All Difficulties</option>
                {Object.entries(PUZZLE_DIFFICULTIES).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.title}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Puzzle List */}
      <div className="w-full max-w-2xl space-y-4 animate-fade-in">
        {Object.entries(puzzlesByCategory).map(([category, puzzles]) => {
          const categoryInfo = PUZZLE_CATEGORIES[category as PuzzleCategory];
          return (
            <Card key={category} className="glass-card overflow-hidden">
              <div className="p-3 bg-muted/30 border-b border-border/50 flex items-center gap-2">
                <span className="text-lg">{categoryInfo.icon}</span>
                <span className={`font-medium ${categoryInfo.color}`}>
                  {categoryInfo.title}
                </span>
                <Badge variant="outline" className="ml-auto text-xs">
                  {puzzles.length} puzzles
                </Badge>
              </div>
              <CardContent className="p-2">
                <div className="space-y-1">
                  {puzzles.map((puzzle) => {
                    const progress = getPuzzleProgress(puzzle.id);
                    const diffInfo = PUZZLE_DIFFICULTIES[puzzle.difficulty];
                    return (
                      <button
                        key={puzzle.id}
                        onClick={() => onSelectPuzzle(puzzle)}
                        className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors text-left"
                        data-testid={`puzzle-${puzzle.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground truncate">
                              {puzzle.title}
                            </span>
                            {progress?.solved && (
                              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge
                              variant="outline"
                              className={`text-xs ${diffInfo.color} border-current/30`}
                            >
                              {diffInfo.title}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              Rating: {puzzle.rating}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {filteredPuzzles.length === 0 && (
          <Card className="glass-card p-6 text-center">
            <p className="text-muted-foreground">No puzzles match your filters</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCategoryFilter('all');
                setDifficultyFilter('all');
              }}
              className="mt-3"
            >
              Clear Filters
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PuzzleSelector;
