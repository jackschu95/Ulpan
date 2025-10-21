import { useState } from 'react';
import type { Exercise as ExerciseType } from '../types';

interface ExerciseProps {
  exercise: ExerciseType;
  onComplete: (correct: boolean) => void;
  showTranslations: boolean;
}

export function Exercise({ exercise, onComplete, showTranslations }: ExerciseProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSubmit = () => {
    const correct = checkAnswer();
    setIsCorrect(correct);
    setShowResult(true);
  };

  const checkAnswer = (): boolean => {
    if (Array.isArray(exercise.correctAnswer)) {
      return exercise.correctAnswer.includes(selectedAnswer);
    }
    return selectedAnswer.trim().toLowerCase() === exercise.correctAnswer.toLowerCase();
  };

  const handleNext = () => {
    onComplete(isCorrect);
    setSelectedAnswer('');
    setShowResult(false);
  };

  const renderExercise = () => {
    switch (exercise.type) {
      case 'multiple-choice':
        return (
          <div className="exercise-multiple-choice">
            <h3>{exercise.question}</h3>
            {showTranslations && exercise.questionHebrew && (
              <p className="hebrew-question">{exercise.questionHebrew}</p>
            )}
            <div className="options">
              {exercise.options?.map((option, index) => (
                <button
                  key={index}
                  className={`option ${selectedAnswer === option ? 'selected' : ''} ${
                    showResult
                      ? option === exercise.correctAnswer
                        ? 'correct'
                        : selectedAnswer === option
                        ? 'incorrect'
                        : ''
                      : ''
                  }`}
                  onClick={() => !showResult && setSelectedAnswer(option)}
                  disabled={showResult}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        );

      case 'fill-in-blank':
        return (
          <div className="exercise-fill-blank">
            <h3>{exercise.question}</h3>
            {showTranslations && exercise.questionHebrew && (
              <p className="hebrew-question">{exercise.questionHebrew}</p>
            )}
            <input
              type="text"
              value={selectedAnswer}
              onChange={(e) => setSelectedAnswer(e.target.value)}
              disabled={showResult}
              placeholder="Type your answer..."
              className={showResult ? (isCorrect ? 'correct' : 'incorrect') : ''}
            />
          </div>
        );

      case 'translation':
        return (
          <div className="exercise-translation">
            <h3>{exercise.question}</h3>
            <textarea
              value={selectedAnswer}
              onChange={(e) => setSelectedAnswer(e.target.value)}
              disabled={showResult}
              placeholder="Type your translation..."
              className={showResult ? (isCorrect ? 'correct' : 'incorrect') : ''}
              rows={3}
            />
          </div>
        );

      default:
        return <div>Unsupported exercise type</div>;
    }
  };

  return (
    <div className="exercise-container">
      {renderExercise()}

      {!showResult ? (
        <button
          onClick={handleSubmit}
          disabled={!selectedAnswer}
          className="submit-btn"
        >
          Check Answer
        </button>
      ) : (
        <div className="result">
          <div className={`result-message ${isCorrect ? 'correct' : 'incorrect'}`}>
            {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
          </div>
          {!isCorrect && (
            <div className="correct-answer">
              Correct answer: {Array.isArray(exercise.correctAnswer)
                ? exercise.correctAnswer.join(', ')
                : exercise.correctAnswer}
            </div>
          )}
          {exercise.explanation && (
            <div className="explanation">{exercise.explanation}</div>
          )}
          <button onClick={handleNext} className="next-btn">
            Continue
          </button>
        </div>
      )}
    </div>
  );
}
