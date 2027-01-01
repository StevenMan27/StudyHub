export * from '@s3/shared';

export interface SearchIndexItem {
  id: string;
  kind: 'course' | 'module' | 'quiz' | 'download';
  courseSlug: string;
  courseAcronym: string;
  weekNumber: number | null;
  moduleType?: 'teori' | 'praktikum';
  title: string;
  subtitle: string;
  keywords: string[];
  route: string;
}
