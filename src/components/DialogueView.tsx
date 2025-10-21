import type { Dialogue } from '../types';

interface DialogueViewProps {
  dialogue: Dialogue;
  showTranslations: boolean;
}

export function DialogueView({ dialogue, showTranslations }: DialogueViewProps) {
  return (
    <div className="dialogue-container">
      <h2>{dialogue.title}</h2>
      {showTranslations && <h3 className="hebrew-title">{dialogue.titleHebrew}</h3>}
      <p className="scenario">Scenario: {dialogue.scenario}</p>

      <div className="dialogue-lines">
        {dialogue.lines.map((line, index) => (
          <div key={index} className="dialogue-line">
            <div className="speaker">{line.speaker}:</div>
            <div className="line-content">
              <div className="hebrew-text">{line.hebrew}</div>
              {showTranslations && (
                <>
                  <div className="transliteration">{line.transliteration}</div>
                  <div className="english-text">{line.english}</div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="practice-tip">
        <strong>Practice tip:</strong> Read the dialogue out loud multiple times to improve your pronunciation and fluency!
      </div>
    </div>
  );
}
