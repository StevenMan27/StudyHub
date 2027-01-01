import type { ModuleType } from './course.js';

export type QuizDifficulty = 'mudah' | 'sedang' | 'susah' | 'extra_susah' | 'super_susah';
export type QuizScope = 'module' | 'week' | 'semester';

export interface BaseQuestion {
  id: string;
  courseSlug: string;
  weekNumber: number | null;
  moduleType: ModuleType | 'mixed';
  difficulty: QuizDifficulty;
  prompt: string;
  explanationWhyCorrect: string;
  explanationWhyWrong: string;
}

export interface McqConceptQuestion extends BaseQuestion {
  kind: 'mcq_concept';
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
}

export interface CodeErrorTwoInputQuestion extends BaseQuestion {
  kind: 'code_error_2input';
  language: string;
  code: string;
  correctLineNumber: number;
  acceptedErrorReasons: string[];
  canonicalErrorReason: string;
  fixedLineCode: string;
}

export interface CodeFillBlankQuestion extends BaseQuestion {
  kind: 'code_fill_blank';
  language: string;
  codeWithBlank: string;
  blankLineNumber: number;
  acceptedAnswers: string[];
  canonicalAnswer: string;
}

export interface CodeTraceQuestion extends BaseQuestion {
  kind: 'code_trace';
  language: string;
  code: string;
  inputMode: 'mcq' | 'typed';
  options?: Array<{ id: string; text: string }>;
  correctOptionId?: string;
  acceptedAnswers?: string[];
  canonicalAnswer: string;
}

export type QuizQuestion =
  | McqConceptQuestion
  | CodeErrorTwoInputQuestion
  | CodeFillBlankQuestion
  | CodeTraceQuestion;

/**
 * Public-safe quiz question sent by the API before quiz submission.
 * Never includes answer keys or grading explanations.
 */
export type PublicQuizQuestion =
  | {
      id: string;
      courseSlug: string;
      weekNumber: number | null;
      moduleType: ModuleType | 'mixed';
      difficulty: QuizDifficulty;
      kind: 'mcq_concept';
      prompt: string;
      options: Array<{ id: string; text: string }>;
    }
  | {
      id: string;
      courseSlug: string;
      weekNumber: number | null;
      moduleType: ModuleType | 'mixed';
      difficulty: QuizDifficulty;
      kind: 'code_error_2input';
      prompt: string;
      language: string;
      code: string;
    }
  | {
      id: string;
      courseSlug: string;
      weekNumber: number | null;
      moduleType: ModuleType | 'mixed';
      difficulty: QuizDifficulty;
      kind: 'code_fill_blank';
      prompt: string;
      language: string;
      codeWithBlank: string;
      blankLineNumber: number;
    }
  | {
      id: string;
      courseSlug: string;
      weekNumber: number | null;
      moduleType: ModuleType | 'mixed';
      difficulty: QuizDifficulty;
      kind: 'code_trace';
      prompt: string;
      language: string;
      code: string;
      inputMode: 'mcq' | 'typed';
      options?: Array<{ id: string; text: string }>;
    };

export type UserAnswerPayload =
  | { kind: 'mcq'; selectedOptionId: string }
  | { kind: 'two_input'; lineNumberInput: string; reasonInput: string }
  | { kind: 'typed'; textInput: string };

export interface QuestionGradeResult {
  questionId: string;
  isCorrect: boolean;
  lineCorrect?: boolean;
  reasonCorrect?: boolean;
  userDisplay: string;
  keyDisplay: string;
}

export interface SavedQuizSession {
  schemaVersion: 1;
  sessionId: string;
  storageKey: string;
  scope: QuizScope;
  targetId: string;
  courseSlug: string | 'all';
  weekNumber: number | null;
  moduleType: ModuleType | 'mixed';
  title: string;
  difficulty: QuizDifficulty;
  questionIds: string[];
  answers: Record<string, UserAnswerPayload>;
  status: 'in_progress' | 'submitted';
  scorePercent: number | null;
  correctCount: number;
  totalCount: number;
  startedAt: string;
  updatedAt: string;
  submittedAt: string | null;
  focusLossCount?: number;
}

export interface QuizIndexEntry {
  sessionId: string;
  storageKey: string;
  title: string;
  scope: QuizScope;
  courseSlug: string | 'all';
  difficulty: QuizDifficulty;
  status: 'in_progress' | 'submitted';
  scorePercent: number | null;
  correctCount: number;
  totalCount: number;
  updatedAt: string;
  submittedAt: string | null;
}

export interface ServerQuizReviewItem {
  question: QuizQuestion;
  userAnswer: UserAnswerPayload | undefined;
  grade: QuestionGradeResult;
}
