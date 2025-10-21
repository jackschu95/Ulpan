import type { UserProgress } from '../types';
import { getDueCount, getReviewStats } from '../utils/spacedRepetition';
import { curriculum } from '../data/curriculum';

interface DashboardProps {
  progress: UserProgress;
  onStartLesson: (lessonId: string) => void;
  onStartReview: () => void;
  showTranslations: boolean;
}

export function Dashboard({
  progress,
  onStartLesson,
  onStartReview,
  showTranslations,
}: DashboardProps) {
  const dueCount = getDueCount(progress.reviewCards);
  const stats = getReviewStats(progress.reviewCards);
  const currentLevel = curriculum.find(level => level.id === progress.currentLevel);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>לימוד עברית</h1>
        {showTranslations && <p className="subtitle">Hebrew Learning</p>}
      </header>

      {/* Stats Overview */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{dueCount}</div>
          <div className="stat-label">Cards Due</div>
          {dueCount > 0 && (
            <button onClick={onStartReview} className="review-btn">
              Start Review
            </button>
          )}
        </div>

        <div className="stat-card">
          <div className="stat-value">{progress.streak}</div>
          <div className="stat-label">Day Streak 🔥</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{progress.stats.totalWordsLearned}</div>
          <div className="stat-label">Words Learned</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{progress.stats.totalLessonsCompleted}</div>
          <div className="stat-label">Lessons Completed</div>
        </div>
      </div>

      {/* Vocabulary Mastery Breakdown */}
      <div className="mastery-section">
        <h2>Vocabulary Mastery</h2>
        <div className="mastery-grid">
          <div className="mastery-item">
            <span className="mastery-label">New</span>
            <span className="mastery-count">{stats.new}</span>
          </div>
          <div className="mastery-item">
            <span className="mastery-label">Learning</span>
            <span className="mastery-count">{stats.learning}</span>
          </div>
          <div className="mastery-item">
            <span className="mastery-label">Familiar</span>
            <span className="mastery-count">{stats.familiar}</span>
          </div>
          <div className="mastery-item">
            <span className="mastery-label">Mastered</span>
            <span className="mastery-count">{stats.mastered}</span>
          </div>
        </div>
      </div>

      {/* Current Level and Lessons */}
      <div className="current-level-section">
        <h2>
          {currentLevel?.name}
          {showTranslations && <span className="hebrew-subtitle"> - {currentLevel?.nameHebrew}</span>}
        </h2>
        <p>{currentLevel?.description}</p>

        {currentLevel?.units.map(unit => (
          <div key={unit.id} className="unit-card">
            <h3>
              {unit.title}
              {showTranslations && <span className="hebrew-subtitle"> - {unit.titleHebrew}</span>}
            </h3>

            <div className="lessons-list">
              {unit.lessons.map(lesson => {
                const isCompleted = progress.completedLessons.includes(lesson.id);
                return (
                  <div key={lesson.id} className={`lesson-item ${isCompleted ? 'completed' : ''}`}>
                    <div className="lesson-info">
                      <div className="lesson-title">
                        {isCompleted && <span className="checkmark">✓ </span>}
                        {lesson.title}
                      </div>
                      {showTranslations && (
                        <div className="lesson-title-hebrew">{lesson.titleHebrew}</div>
                      )}
                      <div className="lesson-description">{lesson.description}</div>
                      <div className="lesson-meta">
                        {lesson.vocabulary.length} words • {lesson.exercises.length} exercises
                      </div>
                    </div>
                    <button
                      onClick={() => onStartLesson(lesson.id)}
                      className={isCompleted ? 'review-lesson-btn' : 'start-lesson-btn'}
                    >
                      {isCompleted ? 'Review' : 'Start'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* All Levels Navigator */}
      <div className="levels-navigator">
        <h2>All Levels</h2>
        <div className="levels-grid">
          {curriculum.map(level => {
            const isCurrent = level.id === progress.currentLevel;
            const levelLessons = level.units.flatMap(u => u.lessons);
            const completedInLevel = levelLessons.filter(l =>
              progress.completedLessons.includes(l.id)
            ).length;

            return (
              <div key={level.id} className={`level-card ${isCurrent ? 'current' : ''}`}>
                <h3>{level.name}</h3>
                {showTranslations && <h4 className="hebrew-title">{level.nameHebrew}</h4>}
                <p>{level.description}</p>
                <div className="level-progress">
                  {completedInLevel} / {levelLessons.length} lessons
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
