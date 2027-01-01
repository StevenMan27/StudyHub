import type { PublicQuizQuestion, QuizDifficulty, QuizQuestion, ModuleType } from '@s3/shared';

export interface QuizQuestionRow {
  id: string;
  course_slug: string;
  week_number: number | null;
  module_type: ModuleType | 'mixed';
  difficulty: QuizDifficulty;
  kind: QuizQuestion['kind'];
  prompt: string;
  payload_json: Record<string, unknown>;
  answer_key_json: Record<string, unknown>;
  explanation_why_correct: string;
  explanation_why_wrong: string;
}

export function splitQuestionForDb(q: QuizQuestion): {
  payload: Record<string, unknown>;
  answerKey: Record<string, unknown>;
} {
  if (q.kind === 'mcq_concept') {
    return {
      payload: { options: q.options },
      answerKey: { correctOptionId: q.correctOptionId },
    };
  }
  if (q.kind === 'code_error_2input') {
    return {
      payload: { language: q.language, code: q.code },
      answerKey: {
        correctLineNumber: q.correctLineNumber,
        acceptedErrorReasons: q.acceptedErrorReasons,
        canonicalErrorReason: q.canonicalErrorReason,
        fixedLineCode: q.fixedLineCode,
      },
    };
  }
  if (q.kind === 'code_fill_blank') {
    return {
      payload: {
        language: q.language,
        codeWithBlank: q.codeWithBlank,
        blankLineNumber: q.blankLineNumber,
      },
      answerKey: {
        acceptedAnswers: q.acceptedAnswers,
        canonicalAnswer: q.canonicalAnswer,
      },
    };
  }
  return {
    payload: {
      language: q.language,
      code: q.code,
      inputMode: q.inputMode,
      ...(q.options ? { options: q.options } : {}),
    },
    answerKey: {
      ...(q.correctOptionId ? { correctOptionId: q.correctOptionId } : {}),
      ...(q.acceptedAnswers ? { acceptedAnswers: q.acceptedAnswers } : {}),
      canonicalAnswer: q.canonicalAnswer,
    },
  };
}

export function rowToPublicQuestion(row: QuizQuestionRow): PublicQuizQuestion {
  const p = row.payload_json;
  if (row.kind === 'mcq_concept') {
    return {
      id: row.id,
      courseSlug: row.course_slug,
      weekNumber: row.week_number,
      moduleType: row.module_type,
      difficulty: row.difficulty,
      kind: 'mcq_concept',
      prompt: row.prompt,
      options: (p.options as Array<{ id: string; text: string }>) ?? [],
    };
  }
  if (row.kind === 'code_error_2input') {
    return {
      id: row.id,
      courseSlug: row.course_slug,
      weekNumber: row.week_number,
      moduleType: row.module_type,
      difficulty: row.difficulty,
      kind: 'code_error_2input',
      prompt: row.prompt,
      language: String(p.language ?? 'text'),
      code: String(p.code ?? ''),
    };
  }
  if (row.kind === 'code_fill_blank') {
    return {
      id: row.id,
      courseSlug: row.course_slug,
      weekNumber: row.week_number,
      moduleType: row.module_type,
      difficulty: row.difficulty,
      kind: 'code_fill_blank',
      prompt: row.prompt,
      language: String(p.language ?? 'text'),
      codeWithBlank: String(p.codeWithBlank ?? ''),
      blankLineNumber: Number(p.blankLineNumber ?? 1),
    };
  }
  const inputMode = p.inputMode === 'typed' ? 'typed' : 'mcq';
  const options = p.options as Array<{ id: string; text: string }> | undefined;
  return {
    id: row.id,
    courseSlug: row.course_slug,
    weekNumber: row.week_number,
    moduleType: row.module_type,
    difficulty: row.difficulty,
    kind: 'code_trace',
    prompt: row.prompt,
    language: String(p.language ?? 'text'),
    code: String(p.code ?? ''),
    inputMode,
    ...(options ? { options } : {}),
  };
}

export function rowToFullQuestion(row: QuizQuestionRow): QuizQuestion {
  const p = row.payload_json;
  const k = row.answer_key_json;
  if (row.kind === 'mcq_concept') {
    return {
      id: row.id,
      courseSlug: row.course_slug,
      weekNumber: row.week_number,
      moduleType: row.module_type,
      difficulty: row.difficulty,
      kind: 'mcq_concept',
      prompt: row.prompt,
      options: (p.options as Array<{ id: string; text: string }>) ?? [],
      correctOptionId: String(k.correctOptionId ?? ''),
      explanationWhyCorrect: row.explanation_why_correct,
      explanationWhyWrong: row.explanation_why_wrong,
    };
  }
  if (row.kind === 'code_error_2input') {
    return {
      id: row.id,
      courseSlug: row.course_slug,
      weekNumber: row.week_number,
      moduleType: row.module_type,
      difficulty: row.difficulty,
      kind: 'code_error_2input',
      prompt: row.prompt,
      language: String(p.language ?? 'text'),
      code: String(p.code ?? ''),
      correctLineNumber: Number(k.correctLineNumber ?? 1),
      acceptedErrorReasons: (k.acceptedErrorReasons as string[]) ?? [],
      canonicalErrorReason: String(k.canonicalErrorReason ?? ''),
      fixedLineCode: String(k.fixedLineCode ?? ''),
      explanationWhyCorrect: row.explanation_why_correct,
      explanationWhyWrong: row.explanation_why_wrong,
    };
  }
  if (row.kind === 'code_fill_blank') {
    return {
      id: row.id,
      courseSlug: row.course_slug,
      weekNumber: row.week_number,
      moduleType: row.module_type,
      difficulty: row.difficulty,
      kind: 'code_fill_blank',
      prompt: row.prompt,
      language: String(p.language ?? 'text'),
      codeWithBlank: String(p.codeWithBlank ?? ''),
      blankLineNumber: Number(p.blankLineNumber ?? 1),
      acceptedAnswers: (k.acceptedAnswers as string[]) ?? [],
      canonicalAnswer: String(k.canonicalAnswer ?? ''),
      explanationWhyCorrect: row.explanation_why_correct,
      explanationWhyWrong: row.explanation_why_wrong,
    };
  }
  const inputMode = p.inputMode === 'typed' ? 'typed' : 'mcq';
  const options = p.options as Array<{ id: string; text: string }> | undefined;
  const acceptedAnswers = k.acceptedAnswers as string[] | undefined;
  return {
    id: row.id,
    courseSlug: row.course_slug,
    weekNumber: row.week_number,
    moduleType: row.module_type,
    difficulty: row.difficulty,
    kind: 'code_trace',
    prompt: row.prompt,
    language: String(p.language ?? 'text'),
    code: String(p.code ?? ''),
    inputMode,
    ...(options ? { options } : {}),
    ...(k.correctOptionId ? { correctOptionId: String(k.correctOptionId) } : {}),
    ...(acceptedAnswers ? { acceptedAnswers } : {}),
    canonicalAnswer: String(k.canonicalAnswer ?? ''),
    explanationWhyCorrect: row.explanation_why_correct,
    explanationWhyWrong: row.explanation_why_wrong,
  };
}
