import { useState } from 'react';
import type { Lesson, UserProgress } from '../types';
import { Flashcard } from './Flashcard';
import { Exercise } from './Exercise';
import { DialogueView } from './DialogueView';
import { calculateNextReview } from '../utils/spacedRepetition';
import { completeLesson, saveProgress, updateStreak } from '../utils/storage';

interface LessonViewProps {
  lesson: Lesson;
  progress: UserProgress;
  onProgressUpdate: (progress: UserProgress) => void;
  showTranslations: boolean;
}

type LessonSection = 'intro' | 'vocabulary' | 'grammar' | 'dialogue' | 'exercises' | 'complete';

export function LessonView({ lesson, progress, onProgressUpdate, showTranslations }: LessonViewProps) {
  const [section, setSection] = useState<LessonSection>('intro');
  const [currentVocabIndex, setCurrentVocabIndex] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentDialogueIndex, setCurrentDialogueIndex] = useState(0);
  const [exerciseScores, setExerciseScores] = useState<boolean[]>([]);

  const handleVocabRate = (quality: 0 | 1 | 2 | 3 | 4 | 5) => {
    const vocabItem = lesson.vocabulary[currentVocabIndex];
    const currentReview = progress.reviewCards[vocabItem.id];
    const newReview = calculateNextReview(currentReview, quality);
    newReview.itemId = vocabItem.id;

    const updatedProgress = {
      ...progress,
      reviewCards: {
        ...progress.reviewCards,
        [vocabItem.id]: newReview,
      },
      stats: {
        ...progress.stats,
        totalWordsLearned: currentReview
          ? progress.stats.totalWordsLearned
          : progress.stats.totalWordsLearned + 1,
      },
    };

    const progressWithStreak = updateStreak(updatedProgress);
    saveProgress(progressWithStreak);
    onProgressUpdate(progressWithStreak);

    // Move to next vocabulary item
    if (currentVocabIndex < lesson.vocabulary.length - 1) {
      setCurrentVocabIndex(currentVocabIndex + 1);
    } else {
      // Done with vocabulary, move to next section
      if (lesson.grammar && lesson.grammar.length > 0) {
        setSection('grammar');
      } else if (lesson.dialogues && lesson.dialogues.length > 0) {
        setSection('dialogue');
      } else {
        setSection('exercises');
      }
    }
  };

  const handleExerciseComplete = (correct: boolean) => {
    setExerciseScores([...exerciseScores, correct]);

    if (currentExerciseIndex < lesson.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    } else {
      // Lesson complete!
      const updatedProgress = completeLesson(progress, lesson.id);
      const progressWithStreak = updateStreak(updatedProgress);
      saveProgress(progressWithStreak);
      onProgressUpdate(progressWithStreak);
      setSection('complete');
    }
  };

  const renderSection = () => {
    switch (section) {
      case 'intro':
        return (
          <div className="lesson-intro">
            <h1>{lesson.title}</h1>
            {showTranslations && <h2 className="hebrew-title">{lesson.titleHebrew}</h2>}
            <p className="description">{lesson.description}</p>

            <div className="lesson-overview">
              <h3>In this lesson you will learn:</h3>
              <ul>
                <li>{lesson.vocabulary.length} new vocabulary words</li>
                {lesson.grammar && <li>{lesson.grammar.length} grammar points</li>}
                {lesson.dialogues && <li>{lesson.dialogues.length} real-life dialogues</li>}
                <li>{lesson.exercises.length} practice exercises</li>
              </ul>
            </div>

            <button onClick={() => setSection('vocabulary')} className="start-btn">
              Start Lesson
            </button>
          </div>
        );

      case 'vocabulary':
        const vocabItem = lesson.vocabulary[currentVocabIndex];
        return (
          <div className="vocabulary-section">
            <div className="progress-indicator">
              Vocabulary: {currentVocabIndex + 1} / {lesson.vocabulary.length}
            </div>
            <Flashcard
              item={vocabItem}
              onRate={handleVocabRate}
              showTranslations={showTranslations}
            />
          </div>
        );

      case 'grammar':
        return (
          <div className="grammar-section">
            <h2>Grammar</h2>
            {lesson.grammar?.map((grammar) => (
              <div key={grammar.id} className="grammar-point">
                <h3>{grammar.title}</h3>
                {showTranslations && <h4 className="hebrew-title">{grammar.titleHebrew}</h4>}
                <p>{grammar.explanation}</p>
                <div className="examples">
                  <h4>Examples:</h4>
                  {grammar.examples.map((example, idx) => (
                    <div key={idx} className="example">
                      <div className="hebrew-text">{example.hebrew}</div>
                      {showTranslations && (
                        <>
                          <div className="transliteration">{example.transliteration}</div>
                          <div className="english-text">{example.english}</div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button
              onClick={() => {
                if (lesson.dialogues && lesson.dialogues.length > 0) {
                  setSection('dialogue');
                } else {
                  setSection('exercises');
                }
              }}
              className="next-btn"
            >
              Continue
            </button>
          </div>
        );

      case 'dialogue':
        const dialogue = lesson.dialogues?.[currentDialogueIndex];
        return (
          <div className="dialogue-section">
            {dialogue && (
              <>
                <DialogueView dialogue={dialogue} showTranslations={showTranslations} />
                <button
                  onClick={() => {
                    if (currentDialogueIndex < (lesson.dialogues?.length || 0) - 1) {
                      setCurrentDialogueIndex(currentDialogueIndex + 1);
                    } else {
                      setSection('exercises');
                    }
                  }}
                  className="next-btn"
                >
                  {currentDialogueIndex < (lesson.dialogues?.length || 0) - 1
                    ? 'Next Dialogue'
                    : 'Continue to Exercises'}
                </button>
              </>
            )}
          </div>
        );

      case 'exercises':
        const exercise = lesson.exercises[currentExerciseIndex];
        return (
          <div className="exercises-section">
            <div className="progress-indicator">
              Exercise: {currentExerciseIndex + 1} / {lesson.exercises.length}
            </div>
            <Exercise
              exercise={exercise}
              onComplete={handleExerciseComplete}
              showTranslations={showTranslations}
            />
          </div>
        );

      case 'complete':
        const score = exerciseScores.filter(s => s).length;
        const total = exerciseScores.length;
        const percentage = Math.round((score / total) * 100);

        return (
          <div className="lesson-complete">
            <h1>🎉 Lesson Complete!</h1>
            <div className="score">
              <h2>Your Score: {percentage}%</h2>
              <p>{score} out of {total} exercises correct</p>
            </div>
            <div className="stats">
              <p>✓ {lesson.vocabulary.length} new words learned</p>
              <p>✓ Streak: {progress.streak} days</p>
            </div>
            <button onClick={() => window.location.href = '/'} className="home-btn">
              Return to Dashboard
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return <div className="lesson-view">{renderSection()}</div>;
}
