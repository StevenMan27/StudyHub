import type { ThemeId } from './theme.js';

export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'suspended';
export type SemesterStatus = 'active' | 'upcoming' | 'archived';
export type SecuritySeverity = 'info' | 'warn' | 'critical';

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  themeId: ThemeId;
  languageCode: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AuthMeResponse {
  user: PublicUser | null;
  hasAdminSession: boolean;
  adminUser: PublicUser | null;
}

export interface SemesterItem {
  number: number;
  slug: string;
  title: string;
  subtitle: string;
  status: SemesterStatus;
  courseCount: number;
  accentHue: number;
  updatedAt: string;
}

export interface ActivityLogItem {
  id: string;
  userId: string;
  eventType: 'module_completed' | 'module_uncompleted' | 'checklist_toggled' | 'download' | 'quiz_started' | 'quiz_submitted' | 'preferences_updated' | 'login' | 'register';
  entityKey: string;
  title: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface SecurityLogItem {
  id: string;
  userId: string | null;
  emailAttempt: string | null;
  eventType: string;
  severity: SecuritySeverity;
  ipAddress: string;
  userAgent: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface AdminDownloadItem {
  id: string;
  courseSlug: string;
  weekNumber: number;
  moduleType: 'teori' | 'praktikum';
  sessionLabel: string | null;
  displayName: string;
  kind: 'local_static' | 'uploaded' | 'external_drive';
  relativePath: string | null;
  externalUrl: string | null;
  extension: string;
  sizeBytes: number;
  downloadCount: number;
  createdAt: string;
}

export interface AdminQuizSubmissionItem {
  sessionId: string;
  userId: string | null;
  userName: string;
  userEmail: string | null;
  courseSlug: string;
  scope: string;
  title: string;
  difficulty: string;
  status: string;
  scorePercent: number | null;
  correctCount: number;
  totalCount: number;
  focusLossCount: number;
  startedAt: string;
  submittedAt: string | null;
}

export interface AdminUserItem {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  failedAttempts: number;
  lockedUntil: string | null;
  completedModulesCount: number;
  submittedQuizzesCount: number;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AdminOverviewData {
  kpis: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    totalCourses: number;
    totalQuestions: number;
    totalDownloads: number;
    totalDownloadHits: number;
    submittedQuizzes: number;
    avgQuizScore: number;
    securityWarnings24h: number;
  };
  activitySeries: Array<{ date: string; quizzes: number; downloads: number; logins: number }>;
  courseScores: Array<{ courseSlug: string; acronym: string; avgScore: number; attempts: number }>;
  topDownloads: Array<{ id: string; displayName: string; courseSlug: string; weekNumber: number; downloadCount: number }>;
  recentAlerts: SecurityLogItem[];
}
