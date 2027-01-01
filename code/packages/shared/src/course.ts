export type CourseCategory = 'coding' | 'non-coding';
export type CodingIntensity = 'full' | 'light' | 'none';
export type ModuleType = 'teori' | 'praktikum';

export interface CourseMetadata {
  slug: string;
  acronym: string;
  code: string;
  title: string;
  category: CourseCategory;
  codingIntensity: CodingIntensity;
  programmingLanguages: string[];
  activeWeeks: number[];
  totalWeeks: 16;
  summary: string;
  topics: string[];
  sourceFolder: string;
  fileCount: number;
}

export type DownloadAsset =
  | {
      kind: 'local_static';
      id: string;
      displayName: string;
      relativeModulePath: string;
      extension: string;
      sizeBytes: number;
      courseSlug: string;
      weekNumber: number;
      moduleType: ModuleType;
      sessionLabel?: string;
    }
  | {
      kind: 'external_drive';
      id: string;
      displayName: string;
      url: string;
      extension: string;
      sizeBytes: number;
      note: string;
      courseSlug: string;
      weekNumber: number;
      moduleType: ModuleType;
      sessionLabel?: string;
    };

export interface WorkedExample {
  id: string;
  question: string;
  codeSnippet?: { language: string; filename?: string; code: string };
  mathFormula?: string;
  steps: string[];
  finalAnswer: string;
  explanation: string;
}

export interface TheorySection {
  id: string;
  heading: string;
  bodyParagraphs: string[];
  bulletPoints?: string[];
  analogy?: string;
  codeBlock?: { language: string; filename?: string; code: string };
  katexBlocks?: string[];
  svgDiagramId?: string;
}

export interface TheoryModuleData {
  weekNumber: number;
  title: string;
  learningObjectives: string[];
  summary: string;
  sections: TheorySection[];
  workedExamples: WorkedExample[];
  downloads: DownloadAsset[];
}

export interface PracticeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  commandOrCode?: { language: string; code: string };
  expectedOutput?: string;
}

export interface PracticeSession {
  sessionId: string;
  label: string;
  title: string;
  objectives: string[];
  prerequisites: string[];
  steps: PracticeStep[];
  checklistItems: Array<{ id: string; label: string }>;
  expectedOutcome: string[];
  downloads: DownloadAsset[];
}

export interface PracticeModuleData {
  weekNumber: number;
  title: string;
  sessions: PracticeSession[];
}

export interface WeekSlot {
  weekNumber: number;
  title: string;
  status: 'active' | 'uts' | 'uas' | 'empty';
  theory: TheoryModuleData | null;
  practice: PracticeModuleData | null;
  summary: string;
}

export interface CourseDetailData {
  courseSlug: string;
  weeks: WeekSlot[];
}
