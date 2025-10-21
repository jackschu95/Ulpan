import type { CardReview, ReviewQuality } from '../types';

/**
 * Spaced Repetition System using SM-2 Algorithm
 * This algorithm is widely used in apps like Anki and SuperMemo
 *
 * Quality scale (0-5):
 * 5 - Perfect response
 * 4 - Correct response after hesitation
 * 3 - Correct response with difficulty
 * 2 - Incorrect response; correct answer seemed easy to recall
 * 1 - Incorrect response; correct answer seemed familiar
 * 0 - Complete blackout
 */

export function calculateNextReview(
  currentReview: CardReview | undefined,
  quality: ReviewQuality
): CardReview {
  const now = new Date();

  // Initialize new card if no review history
  if (!currentReview) {
    return {
      itemId: '',
      easeFactor: 2.5,
      interval: quality >= 3 ? 1 : 0,
      repetitions: quality >= 3 ? 1 : 0,
      nextReviewDate: new Date(now.getTime() + (quality >= 3 ? 86400000 : 600000)), // 1 day or 10 minutes
      lastReviewDate: now,
    };
  }

  let { easeFactor, interval, repetitions } = currentReview;

  // Calculate new ease factor
  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  // If quality < 3, reset repetitions
  if (quality < 3) {
    repetitions = 0;
    interval = 1; // Review again tomorrow
  } else {
    repetitions += 1;

    // Calculate new interval based on repetitions
    if (repetitions === 1) {
      interval = 1; // 1 day
    } else if (repetitions === 2) {
      interval = 6; // 6 days
    } else {
      interval = Math.round(interval * easeFactor);
    }
  }

  // Calculate next review date
  const nextReviewDate = new Date(now.getTime() + interval * 86400000); // Convert days to milliseconds

  return {
    itemId: currentReview.itemId,
    easeFactor,
    interval,
    repetitions,
    nextReviewDate,
    lastReviewDate: now,
  };
}

/**
 * Get items due for review today
 */
export function getDueItems(reviews: Record<string, CardReview>): string[] {
  const now = new Date();
  return Object.entries(reviews)
    .filter(([_, review]) => new Date(review.nextReviewDate) <= now)
    .map(([itemId]) => itemId);
}

/**
 * Get number of items due for review
 */
export function getDueCount(reviews: Record<string, CardReview>): number {
  return getDueItems(reviews).length;
}

/**
 * Get items that will be due in the next N days
 */
export function getUpcomingItems(
  reviews: Record<string, CardReview>,
  days: number
): string[] {
  const now = new Date();
  const future = new Date(now.getTime() + days * 86400000);

  return Object.entries(reviews)
    .filter(([_, review]) => {
      const reviewDate = new Date(review.nextReviewDate);
      return reviewDate > now && reviewDate <= future;
    })
    .map(([itemId]) => itemId);
}

/**
 * Calculate mastery level based on ease factor and repetitions
 */
export function getMasteryLevel(review: CardReview): 'new' | 'learning' | 'familiar' | 'mastered' {
  if (review.repetitions === 0) return 'new';
  if (review.repetitions < 3) return 'learning';
  if (review.easeFactor < 2.2 || review.repetitions < 5) return 'familiar';
  return 'mastered';
}

/**
 * Get review statistics
 */
export function getReviewStats(reviews: Record<string, CardReview>) {
  const stats = {
    total: Object.keys(reviews).length,
    new: 0,
    learning: 0,
    familiar: 0,
    mastered: 0,
    dueToday: getDueCount(reviews),
  };

  Object.values(reviews).forEach(review => {
    const level = getMasteryLevel(review);
    stats[level]++;
  });

  return stats;
}
