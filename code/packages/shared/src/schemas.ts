import { z } from 'zod';

export const THEME_IDS = [
  'glacier-light',
  'alabaster-pure',
  'emerald-botanical',
  'rose-quartz',
  'teal-ocean',
  'lavender-mist',
  'nordic-slate',
  'matcha-cream',
  'sky-mint',
  'pearl-lilac',
  'amber-sunlight',
  'terracotta-clay',
  'coral-dusk',
  'peach-horizon',
  'midnight-azure',
  'obsidian-noir',
  'deep-forest',
  'crimson-velvet',
  'indigo-dusk',
  'abyssal-teal',
  'espresso-roast',
  'plum-velvet',
  'moss-night',
  'steel-carbon',
] as const;

export const themeIdSchema = z.enum(THEME_IDS);
export const quizDifficultySchema = z.enum(['mudah', 'sedang', 'susah', 'extra_susah', 'super_susah']);
export const quizScopeSchema = z.enum(['module', 'week', 'semester']);
export const moduleTypeSchema = z.enum(['teori', 'praktikum']);

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80, 'Nama maksimal 80 karakter'),
  email: z.string().trim().toLowerCase().email('Format email tidak valid').max(160),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter')
    .max(128, 'Kata sandi maksimal 128 karakter')
    .refine((val) => /[A-Za-z]/.test(val) && /\d/.test(val), 'Kata sandi wajib mengandung huruf dan angka'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Format email tidak valid').max(160),
  password: z.string().min(1, 'Kata sandi wajib diisi').max(128),
});

export const preferencesSchema = z.object({
  themeId: themeIdSchema.optional(),
  languageCode: z
    .string()
    .trim()
    .regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,4})?$/, 'Kode bahasa tidak valid')
    .optional(),
});

export const moduleProgressSchema = z.object({
  moduleKey: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+::w?\d+::(teori|praktikum)$/, 'Format moduleKey tidak valid'),
  completed: z.boolean(),
  title: z.string().trim().max(180).optional(),
});

export const checklistSchema = z.object({
  checklistKey: z.string().trim().min(2).max(160),
  checked: z.boolean(),
  title: z.string().trim().max(180).optional(),
});

export const userAnswerPayloadSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('mcq'),
    selectedOptionId: z.string().trim().min(1).max(16),
  }),
  z.object({
    kind: z.literal('two_input'),
    lineNumberInput: z.string().max(32),
    reasonInput: z.string().max(240),
  }),
  z.object({
    kind: z.literal('typed'),
    textInput: z.string().max(300),
  }),
]);

export const createQuizSessionSchema = z.object({
  scope: quizScopeSchema,
  courseSlug: z.string().trim().min(1).max(60),
  weekNumber: z.number().int().min(1).max(16).nullable().default(null),
  moduleType: z.enum(['teori', 'praktikum', 'mixed']).default('mixed'),
  difficulty: quizDifficultySchema,
  title: z.string().trim().min(2).max(180),
});

export const saveAnswerSchema = z.object({
  questionId: z.string().trim().min(1).max(120),
  answer: userAnswerPayloadSchema,
});

export const focusLossSchema = z.object({
  delta: z.number().int().min(1).max(5).default(1),
});

export const adminSemesterUpdateSchema = z.object({
  title: z.string().trim().min(2).max(80),
  subtitle: z.string().trim().min(2).max(180),
  status: z.enum(['active', 'upcoming', 'archived']),
  accentHue: z.number().int().min(0).max(360).optional(),
});

export const adminCourseSchema = z.object({
  slug: z.string().trim().min(2).max(40).regex(/^[a-z0-9-]+$/),
  semesterNumber: z.number().int().min(1).max(8).default(3),
  acronym: z.string().trim().min(2).max(20),
  code: z.string().trim().min(2).max(30),
  title: z.string().trim().min(3).max(140),
  category: z.enum(['coding', 'non-coding']),
  codingIntensity: z.enum(['full', 'light', 'none']),
  programmingLanguages: z.array(z.string().trim().min(1).max(32)).max(10).default([]),
  activeWeeks: z.array(z.number().int().min(1).max(16)).max(16).default([]),
  summary: z.string().trim().min(5).max(800),
  topics: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
});

const questionOptionSchema = z.object({
  id: z.string().trim().min(1).max(10),
  text: z.string().trim().min(1).max(300),
});

const baseAdminQuestionFields = {
  id: z.string().trim().min(2).max(100).regex(/^[a-zA-Z0-9_-]+$/).optional(),
  courseSlug: z.string().trim().min(2).max(40),
  weekNumber: z.number().int().min(1).max(16).nullable().default(null),
  moduleType: z.enum(['teori', 'praktikum', 'mixed']).default('mixed'),
  difficulty: quizDifficultySchema,
  prompt: z.string().trim().min(6).max(1200),
  explanationWhyCorrect: z.string().trim().min(6).max(1200),
  explanationWhyWrong: z.string().trim().min(6).max(1200),
};

export const adminQuestionSchema = z.discriminatedUnion('kind', [
  z.object({
    ...baseAdminQuestionFields,
    kind: z.literal('mcq_concept'),
    options: z.array(questionOptionSchema).min(2).max(6),
    correctOptionId: z.string().trim().min(1).max(10),
  }),
  z.object({
    ...baseAdminQuestionFields,
    kind: z.literal('code_error_2input'),
    language: z.string().trim().min(1).max(32),
    code: z.string().min(4).max(6000),
    correctLineNumber: z.number().int().min(1).max(500),
    acceptedErrorReasons: z.array(z.string().trim().min(1).max(200)).min(1).max(30),
    canonicalErrorReason: z.string().trim().min(1).max(200),
    fixedLineCode: z.string().min(1).max(500),
  }),
  z.object({
    ...baseAdminQuestionFields,
    kind: z.literal('code_fill_blank'),
    language: z.string().trim().min(1).max(32),
    codeWithBlank: z.string().min(4).max(6000),
    blankLineNumber: z.number().int().min(1).max(500),
    acceptedAnswers: z.array(z.string().trim().min(1).max(200)).min(1).max(30),
    canonicalAnswer: z.string().trim().min(1).max(200),
  }),
  z.object({
    ...baseAdminQuestionFields,
    kind: z.literal('code_trace'),
    language: z.string().trim().min(1).max(32),
    code: z.string().min(4).max(6000),
    inputMode: z.enum(['mcq', 'typed']),
    options: z.array(questionOptionSchema).min(2).max(6).optional(),
    correctOptionId: z.string().trim().min(1).max(10).optional(),
    acceptedAnswers: z.array(z.string().trim().min(1).max(200)).max(30).optional(),
    canonicalAnswer: z.string().trim().min(1).max(200),
  }),
]);

export const adminUserStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
  unlock: z.boolean().optional(),
});
