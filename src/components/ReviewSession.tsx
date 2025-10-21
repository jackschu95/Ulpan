import { useState, useEffect } from 'react';
import type { UserProgress, VocabularyItem } from '../types';
import { Flashcard } from './Flashcard';
import { getDueItems, calculateNextReview } from '../utils/spacedRepetition';
import { saveProgress, updateStreak } from '../utils/storage';
import { curriculum } from '../data/curriculum';

interface ReviewSessionProps {
  progress: UserProgress;
  onProgressUpdate: (progress: UserProgress) => void;
  onComplete: () => void;
  showTranslations: boolean;
}

export function ReviewSession({
  progress,
  onProgressUpdate,
  onComplete,
  showTranslations,
}: ReviewSessionProps) {
  const [dueItemIds, setDueItemIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reviewedCount, setReviewedCount] = useState(0);

  useEffect(() => {
    const due = getDueItems(progress.reviewCards);
    setDueItemIds(due);
  }, [progress.reviewCards]);

  const getCurrentVocabItem = (): VocabularyItem | null => {
    if (currentIndex >= dueItemIds.length) return null;

    const itemId = dueItemIds[currentIndex];

    // Find the vocabulary item in the curriculum
    for (const level of curriculum) {
      for (const unit of level.units) {
        for (const lesson of unit.lessons) {
          const item = lesson.vocabulary.find(v => v.id === itemId);
          if (item) return item;
        }
      }
    }

    return null;
  };

  const handleRate = (quality: 0 | 1 | 2 | 3 | 4 | 5) => {
    const itemId = dueItemIds[currentIndex];
    const currentReview = progress.reviewCards[itemId];
    const newReview = calculateNextReview(currentReview, quality);
    newReview.itemId = itemId;

    const updatedProgress = {
      ...progress,
      reviewCards: {
        ...progress.reviewCards,
        [itemId]: newReview,
      },
    };

    const progressWithStreak = updateStreak(updatedProgress);
    saveProgress(progressWithStreak);
    onProgressUpdate(progressWithStreak);

    setReviewedCount(reviewedCount + 1);

    if (currentIndex < dueItemIds.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete();
    }
  };

  const vocabItem = getCurrentVocabItem();

  if (dueItemIds.length === 0) {
    return (
      <div className="review-session">
        <div className="no-reviews">
          <h2>🎉 All caught up!</h2>
          <p>You have no cards due for review right now.</p>
          <p>Keep up the great work and come back tomorrow!</p>
          <button onClick={onComplete} className="done-btn">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!vocabItem) {
    return (
      <div className="review-session">
        <div className="session-complete">
          <h2>✓ Review Session Complete!</h2>
          <p>You reviewed {reviewedCount} cards</p>
          <p>Streak: {progress.streak} days 🔥</p>
          <button onClick={onComplete} className="done-btn">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="review-session">
      <div className="review-header">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${((currentIndex + 1) / dueItemIds.length) * 100}%` }}
          />
        </div>
        <div className="progress-text">
          {currentIndex + 1} / {dueItemIds.length} cards
        </div>
      </div>

      <Flashcard item={vocabItem} onRate={handleRate} showTranslations={showTranslations} />
    </div>
  );
}
