import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import type { UserProgress, Lesson } from './types';
import { getProgress, saveProgress } from './utils/storage';
import { Dashboard } from './components/Dashboard';
import { LessonView } from './components/LessonView';
import { ReviewSession } from './components/ReviewSession';
import { curriculum } from './data/curriculum';
import './App.css';

function App() {
  const [progress, setProgress] = useState<UserProgress>(getProgress());
  const [showTranslations, setShowTranslations] = useState(true);

  const handleProgressUpdate = (newProgress: UserProgress) => {
    setProgress(newProgress);
    saveProgress(newProgress);
  };

  return (
    <Router>
      <div className="app">
        <nav className="app-nav">
          <div className="nav-content">
            <a href="/" className="nav-brand">
              אולפן
              {showTranslations && <span className="brand-subtitle">Ulpan</span>}
            </a>
            <div className="nav-controls">
              <button
                onClick={() => setShowTranslations(!showTranslations)}
                className="translation-toggle"
                title={showTranslations ? 'Hide translations' : 'Show translations'}
              >
                {showTranslations ? '🌍 Translations: ON' : '🌍 Immersion Mode'}
              </button>
            </div>
          </div>
        </nav>

        <main className="app-main">
          <Routes>
            <Route
              path="/"
              element={
                <DashboardRoute
                  progress={progress}
                  showTranslations={showTranslations}
                />
              }
            />
            <Route
              path="/lesson/:lessonId"
              element={
                <LessonRoute
                  progress={progress}
                  onProgressUpdate={handleProgressUpdate}
                  showTranslations={showTranslations}
                />
              }
            />
            <Route
              path="/review"
              element={
                <ReviewRoute
                  progress={progress}
                  onProgressUpdate={handleProgressUpdate}
                  showTranslations={showTranslations}
                />
              }
            />
          </Routes>
        </main>

        <footer className="app-footer">
          <p>
            Built with the Ulpan methodology for effective Hebrew learning
            {showTranslations && <span> • Using spaced repetition for optimal retention</span>}
          </p>
        </footer>
      </div>
    </Router>
  );
}

function DashboardRoute({
  progress,
  showTranslations,
}: {
  progress: UserProgress;
  showTranslations: boolean;
}) {
  const navigate = useNavigate();

  return (
    <Dashboard
      progress={progress}
      onStartLesson={(lessonId) => navigate(`/lesson/${lessonId}`)}
      onStartReview={() => navigate('/review')}
      showTranslations={showTranslations}
    />
  );
}

function LessonRoute({
  progress,
  onProgressUpdate,
  showTranslations,
}: {
  progress: UserProgress;
  onProgressUpdate: (progress: UserProgress) => void;
  showTranslations: boolean;
}) {
  const { lessonId } = useParams<{ lessonId: string }>();
  const [lesson, setLesson] = useState<Lesson | null>(null);

  useEffect(() => {
    // Find the lesson in the curriculum
    for (const level of curriculum) {
      for (const unit of level.units) {
        const foundLesson = unit.lessons.find(l => l.id === lessonId);
        if (foundLesson) {
          setLesson(foundLesson);
          return;
        }
      }
    }
  }, [lessonId]);

  if (!lesson) {
    return (
      <div className="loading">
        <p>Loading lesson...</p>
      </div>
    );
  }

  return (
    <LessonView
      lesson={lesson}
      progress={progress}
      onProgressUpdate={onProgressUpdate}
      showTranslations={showTranslations}
    />
  );
}

function ReviewRoute({
  progress,
  onProgressUpdate,
  showTranslations,
}: {
  progress: UserProgress;
  onProgressUpdate: (progress: UserProgress) => void;
  showTranslations: boolean;
}) {
  const navigate = useNavigate();

  return (
    <ReviewSession
      progress={progress}
      onProgressUpdate={onProgressUpdate}
      onComplete={() => navigate('/')}
      showTranslations={showTranslations}
    />
  );
}

export default App;
