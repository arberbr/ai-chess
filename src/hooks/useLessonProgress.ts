import { useState, useCallback, useEffect } from 'react';
import {
  LessonProgress,
  LessonProgressState,
  DEFAULT_LESSON_PROGRESS,
  LESSON_PROGRESS_STORAGE_KEY,
} from '@/types/lessons';
import { ALL_LESSONS } from '@/data/lessons';

const DEFAULT_PROGRESS_STATE: LessonProgressState = {
  lessons: {},
  totalCompleted: 0,
  lastPlayedLessonId: undefined,
};

export function useLessonProgress() {
  const [progressState, setProgressState] = useState<LessonProgressState>(() => {
    const saved = localStorage.getItem(LESSON_PROGRESS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_PROGRESS_STATE;
      }
    }
    return DEFAULT_PROGRESS_STATE;
  });

  // Save to localStorage whenever progress changes
  useEffect(() => {
    localStorage.setItem(LESSON_PROGRESS_STORAGE_KEY, JSON.stringify(progressState));
  }, [progressState]);

  // Get progress for a specific lesson
  const getLessonProgress = useCallback(
    (lessonId: string): LessonProgress | null => {
      return progressState.lessons[lessonId] || null;
    },
    [progressState.lessons]
  );

  // Initialize progress for a lesson (when starting)
  const initializeLessonProgress = useCallback((lessonId: string) => {
    setProgressState((prev) => {
      if (prev.lessons[lessonId]) {
        // Already initialized, just update last played
        return {
          ...prev,
          lastPlayedLessonId: lessonId,
        };
      }
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...DEFAULT_LESSON_PROGRESS,
            lessonId,
          },
        },
        lastPlayedLessonId: lessonId,
      };
    });
  }, []);

  // Update current step in a lesson
  const updateCurrentStep = useCallback((lessonId: string, stepIndex: number) => {
    setProgressState((prev) => {
      const existing = prev.lessons[lessonId] || {
        ...DEFAULT_LESSON_PROGRESS,
        lessonId,
      };
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...existing,
            currentStepIndex: stepIndex,
          },
        },
        lastPlayedLessonId: lessonId,
      };
    });
  }, []);

  // Increment attempts for a lesson
  const incrementAttempts = useCallback((lessonId: string) => {
    setProgressState((prev) => {
      const existing = prev.lessons[lessonId];
      if (!existing) return prev;
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...existing,
            attempts: existing.attempts + 1,
          },
        },
      };
    });
  }, []);

  // Increment hints used for a lesson
  const incrementHintsUsed = useCallback((lessonId: string) => {
    setProgressState((prev) => {
      const existing = prev.lessons[lessonId];
      if (!existing) return prev;
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...existing,
            hintsUsed: existing.hintsUsed + 1,
          },
        },
      };
    });
  }, []);

  // Mark lesson as completed
  const markLessonCompleted = useCallback((lessonId: string) => {
    setProgressState((prev) => {
      const existing = prev.lessons[lessonId];
      if (!existing || existing.completed) return prev;

      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...existing,
            completed: true,
            completedAt: Date.now(),
          },
        },
        totalCompleted: prev.totalCompleted + 1,
      };
    });
  }, []);

  // Reset progress for a specific lesson
  const resetLessonProgress = useCallback((lessonId: string) => {
    setProgressState((prev) => {
      const wasCompleted = prev.lessons[lessonId]?.completed;
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...DEFAULT_LESSON_PROGRESS,
            lessonId,
          },
        },
        totalCompleted: wasCompleted ? prev.totalCompleted - 1 : prev.totalCompleted,
      };
    });
  }, []);

  // Reset all progress
  const resetAllProgress = useCallback(() => {
    setProgressState(DEFAULT_PROGRESS_STATE);
  }, []);

  // Check if a lesson's prerequisites are met
  const arePrerequisitesMet = useCallback(
    (lessonId: string): boolean => {
      const lesson = ALL_LESSONS.find((l) => l.id === lessonId);
      if (!lesson || !lesson.prerequisites || lesson.prerequisites.length === 0) {
        return true;
      }
      return lesson.prerequisites.every((prereqId) => {
        const progress = progressState.lessons[prereqId];
        return progress?.completed === true;
      });
    },
    [progressState.lessons]
  );

  // Get overall completion percentage
  const getOverallProgress = useCallback((): number => {
    const totalLessons = ALL_LESSONS.length;
    if (totalLessons === 0) return 0;
    return Math.round((progressState.totalCompleted / totalLessons) * 100);
  }, [progressState.totalCompleted]);

  // Get category completion
  const getCategoryProgress = useCallback(
    (category: string): { completed: number; total: number } => {
      const categoryLessons = ALL_LESSONS.filter((l) => l.category === category);
      const completed = categoryLessons.filter(
        (l) => progressState.lessons[l.id]?.completed
      ).length;
      return { completed, total: categoryLessons.length };
    },
    [progressState.lessons]
  );

  // Get next recommended lesson
  const getNextLesson = useCallback((): string | null => {
    // First, check if there's an incomplete lesson that was last played
    if (progressState.lastPlayedLessonId) {
      const lastProgress = progressState.lessons[progressState.lastPlayedLessonId];
      if (lastProgress && !lastProgress.completed) {
        return progressState.lastPlayedLessonId;
      }
    }

    // Find the first incomplete lesson with met prerequisites
    for (const lesson of ALL_LESSONS) {
      const progress = progressState.lessons[lesson.id];
      if (!progress?.completed && arePrerequisitesMet(lesson.id)) {
        return lesson.id;
      }
    }

    return null;
  }, [progressState, arePrerequisitesMet]);

  return {
    progressState,
    getLessonProgress,
    initializeLessonProgress,
    updateCurrentStep,
    incrementAttempts,
    incrementHintsUsed,
    markLessonCompleted,
    resetLessonProgress,
    resetAllProgress,
    arePrerequisitesMet,
    getOverallProgress,
    getCategoryProgress,
    getNextLesson,
  };
}
