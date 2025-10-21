// Core types for the Ulpan Hebrew learning app

export type HebrewLevel = 'aleph' | 'bet' | 'gimel' | 'dalet' | 'heh' | 'vav';

export interface VocabularyItem {
  id: string;
  hebrew: string;
  transliteration: string;
  english: string;
  partOfSpeech: string;
  exampleSentence?: {
    hebrew: string;
    transliteration: string;
    english: string;
  };
  audioUrl?: string;
  imageUrl?: string;
  frequency: 'high' | 'medium' | 'low'; // Based on usage frequency
}

export interface GrammarPoint {
  id: string;
  title: string;
  titleHebrew: string;
  explanation: string;
  examples: Array<{
    hebrew: string;
    transliteration: string;
    english: string;
  }>;
}

export interface Dialogue {
  id: string;
  title: string;
  titleHebrew: string;
  scenario: string; // Real-life context (e.g., "At the supermarket")
  lines: Array<{
    speaker: string;
    hebrew: string;
    transliteration: string;
    english: string;
  }>;
}

export interface Exercise {
  id: string;
  type: 'multiple-choice' | 'fill-in-blank' | 'matching' | 'translation' | 'ordering';
  question: string;
  questionHebrew?: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
}

export interface Lesson {
  id: string;
  title: string;
  titleHebrew: string;
  description: string;
  vocabulary: VocabularyItem[];
  grammar?: GrammarPoint[];
  dialogues?: Dialogue[];
  exercises: Exercise[];
  order: number;
}

export interface Unit {
  id: string;
  title: string;
  titleHebrew: string;
  lessons: Lesson[];
  order: number;
}

export interface Level {
  id: HebrewLevel;
  name: string;
  nameHebrew: string;
  description: string;
  units: Unit[];
  order: number;
}

// Spaced Repetition System types (SM-2 algorithm)
export interface CardReview {
  itemId: string;
  easeFactor: number; // Default 2.5
  interval: number; // Days until next review
  repetitions: number; // Number of consecutive correct answers
  nextReviewDate: Date;
  lastReviewDate: Date;
}

export type ReviewQuality = 0 | 1 | 2 | 3 | 4 | 5; // 0-5 scale for recall quality

// Progress tracking
export interface UserProgress {
  currentLevel: HebrewLevel;
  completedLessons: string[]; // Lesson IDs
  masteredVocabulary: string[]; // Vocabulary IDs with high mastery
  reviewCards: Record<string, CardReview>; // itemId -> CardReview
  dailyGoal: number; // Items to review per day
  streak: number; // Days of consecutive practice
  lastPracticeDate: string;
  stats: {
    totalWordsLearned: number;
    totalLessonsCompleted: number;
    totalPracticeTime: number; // minutes
  };
}

export interface AppState {
  userProgress: UserProgress;
  showTranslations: boolean; // Toggle for immersion mode
  curriculum: Level[];
}
