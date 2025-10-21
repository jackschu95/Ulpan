import { useState } from 'react';
import type { VocabularyItem } from '../types';

interface FlashcardProps {
  item: VocabularyItem;
  onRate: (quality: 0 | 1 | 2 | 3 | 4 | 5) => void;
  showTranslations: boolean;
}

export function Flashcard({ item, onRate, showTranslations }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showRating, setShowRating] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    if (!isFlipped) {
      setShowRating(true);
    }
  };

  const handleRate = (quality: 0 | 1 | 2 | 3 | 4 | 5) => {
    onRate(quality);
    setIsFlipped(false);
    setShowRating(false);
  };

  return (
    <div className="flashcard-container">
      <div className={`flashcard ${isFlipped ? 'flipped' : ''}`} onClick={handleFlip}>
        <div className="flashcard-content">
          {!isFlipped ? (
            // Front: Hebrew word
            <div className="flashcard-front">
              <div className="hebrew-text">{item.hebrew}</div>
              {showTranslations && (
                <div className="transliteration">{item.transliteration}</div>
              )}
              <div className="hint">Click to reveal</div>
            </div>
          ) : (
            // Back: Meaning and examples
            <div className="flashcard-back">
              <div className="hebrew-text">{item.hebrew}</div>
              <div className="transliteration">{item.transliteration}</div>
              <div className="english">{item.english}</div>
              <div className="part-of-speech">{item.partOfSpeech}</div>

              {item.exampleSentence && (
                <div className="example">
                  <div className="hebrew-example">{item.exampleSentence.hebrew}</div>
                  {showTranslations && (
                    <>
                      <div className="transliteration-example">
                        {item.exampleSentence.transliteration}
                      </div>
                      <div className="english-example">{item.exampleSentence.english}</div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showRating && isFlipped && (
        <div className="rating-buttons">
          <p>How well did you know this?</p>
          <div className="rating-grid">
            <button onClick={() => handleRate(0)} className="rating-btn again">
              Again<br /><small>Complete blackout</small>
            </button>
            <button onClick={() => handleRate(2)} className="rating-btn hard">
              Hard<br /><small>Difficult recall</small>
            </button>
            <button onClick={() => handleRate(3)} className="rating-btn good">
              Good<br /><small>Correct with effort</small>
            </button>
            <button onClick={() => handleRate(4)} className="rating-btn easy">
              Easy<br /><small>Quick recall</small>
            </button>
            <button onClick={() => handleRate(5)} className="rating-btn perfect">
              Perfect<br /><small>Instant recall</small>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
