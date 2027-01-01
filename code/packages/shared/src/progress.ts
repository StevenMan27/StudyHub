import type { QuizIndexEntry, SavedQuizSession } from './quiz.js';
import type { ThemeId } from './theme.js';

export interface LearningProgressState {
  schemaVersion: 1;
  completedModules: Record<string, boolean>;
  practiceChecklist: Record<string, boolean>;
  updatedAt: string;
}

export interface ProgressBackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  app: 'portal-semester-3';
  themeId: ThemeId;
  languageCode: string;
  progress: LearningProgressState;
  quizIndex: QuizIndexEntry[];
  quizSessions: Record<string, SavedQuizSession>;
}
