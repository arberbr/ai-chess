import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, CheckCircle2, Lock, Play, RotateCcw } from 'lucide-react';
import { LESSON_CATEGORIES, LessonCategory, Lesson } from '@/types/lessons';
import { getLessonsByCategory } from '@/data/lessons';
import { useLessonProgress } from '@/hooks/useLessonProgress';

interface LessonsProps {
  onBack: () => void;
  onStartLesson: (lessonId: string) => void;
}

export const Lessons: React.FC<LessonsProps> = ({ onBack, onStartLesson }) => {
  const {
    getLessonProgress,
    arePrerequisitesMet,
    getOverallProgress,
    getCategoryProgress,
    getNextLesson,
    resetAllProgress,
  } = useLessonProgress();

  const overallProgress = getOverallProgress();
  const nextLessonId = getNextLesson();

  const renderLessonCard = (lesson: Lesson) => {
    const progress = getLessonProgress(lesson.id);
    const isLocked = !arePrerequisitesMet(lesson.id);
    const isCompleted = progress?.completed ?? false;
    const isInProgress = progress && !progress.completed && progress.currentStepIndex > 0;

    return (
      <div
        key={lesson.id}
        className={`p-3 rounded-lg border transition-all ${
          isLocked
            ? 'border-border/50 bg-muted/30 opacity-60 cursor-not-allowed'
            : isCompleted
            ? 'border-primary/50 bg-primary/10 cursor-pointer hover:bg-primary/20'
            : 'border-border bg-card cursor-pointer hover:bg-muted'
        }`}
        onClick={() => !isLocked && onStartLesson(lesson.id)}
      >
        <div className="flex items-start gap-3">
          <div className="text-2xl">{lesson.icon}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-foreground truncate">{lesson.title}</h4>
              {isLocked && <Lock className="w-4 h-4 text-muted-foreground" />}
              {isCompleted && <CheckCircle2 className="w-4 h-4 text-primary" />}
              {isInProgress && !isCompleted && (
                <Badge variant="outline" className="text-xs">
                  In Progress
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
              {lesson.description}
            </p>
            <div className="flex items-center gap-2 mt-1.5">
              <Badge
                variant="outline"
                className={`text-[10px] ${
                  lesson.difficulty === 'beginner'
                    ? 'border-green-500/50 text-green-400'
                    : lesson.difficulty === 'intermediate'
                    ? 'border-yellow-500/50 text-yellow-400'
                    : 'border-red-500/50 text-red-400'
                }`}
              >
                {lesson.difficulty}
              </Badge>
              <span className="text-[10px] text-muted-foreground">{lesson.estimatedTime}</span>
            </div>
          </div>
          {!isLocked && (
            <Button
              size="sm"
              variant={isCompleted ? 'outline' : 'default'}
              className="shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                onStartLesson(lesson.id);
              }}
            >
              {isCompleted ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderCategory = (categoryId: LessonCategory) => {
    const category = LESSON_CATEGORIES[categoryId];
    const lessons = getLessonsByCategory(categoryId);
    const { completed, total } = getCategoryProgress(categoryId);

    return (
      <div key={categoryId} className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`text-xl ${category.color}`}>{category.icon}</span>
            <div>
              <h3 className="font-semibold text-foreground">{category.title}</h3>
              <p className="text-xs text-muted-foreground">{category.description}</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {completed}/{total}
          </Badge>
        </div>
        <div className="space-y-2">{lessons.map(renderLessonCard)}</div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-lg glass-card animate-fade-in">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onBack} className="shrink-0">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="flex-1">
              <CardTitle className="text-xl font-semibold text-foreground">
                Chess Lessons
              </CardTitle>
              <CardDescription className="text-sm">
                Learn chess basics with interactive tutorials
              </CardDescription>
            </div>
          </div>

          {/* Overall Progress */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="text-foreground font-medium">{overallProgress}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>

          {/* Next Lesson CTA */}
          {nextLessonId && (
            <div className="mt-4">
              <Button
                className="w-full"
                onClick={() => onStartLesson(nextLessonId)}
              >
                <Play className="w-4 h-4 mr-2" />
                Continue Learning
              </Button>
            </div>
          )}
        </CardHeader>

        <CardContent className="pt-4">
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-6">
              {(Object.keys(LESSON_CATEGORIES) as LessonCategory[]).map(renderCategory)}
            </div>
          </ScrollArea>

          {/* Reset Progress */}
          {overallProgress > 0 && (
            <div className="mt-4 pt-4 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-muted-foreground hover:text-destructive"
                onClick={() => {
                  if (window.confirm('Are you sure you want to reset all lesson progress?')) {
                    resetAllProgress();
                  }
                }}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset All Progress
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Lessons;
