import type { UserProgress, HebrewLevel } from '../types';

const STORAGE_KEY = 'ulpan-progress';

/**
 * Get user progress from localStorage
 */
export function getProgress(): UserProgress {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Convert date strings back to Date objects in reviewCards
      if (parsed.reviewCards) {
        Object.keys(parsed.reviewCards).forEach(key => {
          parsed.reviewCards[key].nextReviewDate = new Date(parsed.reviewCards[key].nextReviewDate);
          parsed.reviewCards[key].lastReviewDate = new Date(parsed.reviewCards[key].lastReviewDate);
        });
      }
      return parsed;
    } catch (e) {
      console.error('Failed to parse stored progress:', e);
    }
  }

  // Return default progress
  return {
    currentLevel: 'aleph' as HebrewLevel,
    completedLessons: [],
    masteredVocabulary: [],
    reviewCards: {},
    dailyGoal: 20,
    streak: 0,
    lastPracticeDate: '',
    stats: {
      totalWordsLearned: 0,
      totalLessonsCompleted: 0,
      totalPracticeTime: 0,
    },
  };
}

/**
 * Save user progress to localStorage
 */
export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save progress:', e);
  }
}

/**
 * Update streak based on last practice date
 */
export function updateStreak(progress: UserProgress): UserProgress {
  const today = new Date().toISOString().split('T')[0];
  const lastPractice = progress.lastPracticeDate;

  if (!lastPractice) {
    // First time practicing
    return {
      ...progress,
      streak: 1,
      lastPracticeDate: today,
    };
  }

  if (lastPractice === today) {
    // Already practiced today
    return progress;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (lastPractice === yesterdayStr) {
    // Practiced yesterday, increment streak
    return {
      ...progress,
      streak: progress.streak + 1,
      lastPracticeDate: today,
    };
  }

  // Streak broken, reset to 1
  return {
    ...progress,
    streak: 1,
    lastPracticeDate: today,
  };
}

/**
 * Mark a lesson as completed
 */
export function completeLesson(progress: UserProgress, lessonId: string): UserProgress {
  if (progress.completedLessons.includes(lessonId)) {
    return progress;
  }

  return {
    ...progress,
    completedLessons: [...progress.completedLessons, lessonId],
    stats: {
      ...progress.stats,
      totalLessonsCompleted: progress.stats.totalLessonsCompleted + 1,
    },
  };
}

/**
 * Add vocabulary to review system
 */
export function addToReview(
  progress: UserProgress,
  itemId: string,
  initialReview: any
): UserProgress {
  return {
    ...progress,
    reviewCards: {
      ...progress.reviewCards,
      [itemId]: initialReview,
    },
  };
}

/**
 * Clear all progress (for testing or reset)
 */
export function clearProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
}
