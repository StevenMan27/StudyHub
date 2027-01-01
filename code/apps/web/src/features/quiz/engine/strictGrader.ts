import type { QuestionGradeResult, QuizQuestion, UserAnswerPayload } from '../../../types';

/**
 * Case-insensitive exact normalization. Zero fuzzy matching or Levenshtein tolerance.
 */
export function normalizeAnswer(raw: string): string {
  return raw.trim().toLowerCase();
}

export function gradeQuestion(
  question: QuizQuestion,
  answer: UserAnswerPayload | undefined,
): QuestionGradeResult {
  if (question.kind === 'mcq_concept') {
    const selected = answer?.kind === 'mcq' ? answer.selectedOptionId : '';
    const userOpt = question.options.find((o) => o.id === selected);
    const keyOpt = question.options.find((o) => o.id === question.correctOptionId);
    return {
      questionId: question.id,
      isCorrect: selected === question.correctOptionId,
      userDisplay: userOpt ? `${userOpt.id.toUpperCase()}. ${userOpt.text}` : '(Belum dijawab)',
      keyDisplay: keyOpt ? `${keyOpt.id.toUpperCase()}. ${keyOpt.text}` : question.correctOptionId,
    };
  }

  if (question.kind === 'code_error_2input') {
    const lineRaw = answer?.kind === 'two_input' ? answer.lineNumberInput : '';
    const reasonRaw = answer?.kind === 'two_input' ? answer.reasonInput : '';
    const normLine = normalizeAnswer(lineRaw);
    const normReason = normalizeAnswer(reasonRaw);
    const lineCorrect = normLine === String(question.correctLineNumber);
    const reasonCorrect =
      normReason.length > 0 &&
      question.acceptedErrorReasons.some((candidate) => normalizeAnswer(candidate) === normReason);
    return {
      questionId: question.id,
      isCorrect: lineCorrect && reasonCorrect,
      lineCorrect,
      reasonCorrect,
      userDisplay: `Baris: "${lineRaw || '-'}" | Alasan: "${reasonRaw || '-'}"`,
      keyDisplay: `Baris: ${question.correctLineNumber} | Alasan baku: ${question.canonicalErrorReason}`,
    };
  }

  if (question.kind === 'code_fill_blank') {
    const textRaw = answer?.kind === 'typed' ? answer.textInput : '';
    const normText = normalizeAnswer(textRaw);
    const isCorrect =
      normText.length > 0 &&
      question.acceptedAnswers.some((candidate) => normalizeAnswer(candidate) === normText);
    return {
      questionId: question.id,
      isCorrect,
      userDisplay: textRaw || '(Belum dijawab)',
      keyDisplay: question.canonicalAnswer,
    };
  }

  // code_trace (mcq or strict typed)
  if (question.inputMode === 'mcq') {
    const selected = answer?.kind === 'mcq' ? answer.selectedOptionId : '';
    const userOpt = question.options?.find((o) => o.id === selected);
    const keyOpt = question.options?.find((o) => o.id === question.correctOptionId);
    return {
      questionId: question.id,
      isCorrect: selected === question.correctOptionId,
      userDisplay: userOpt ? `${userOpt.id.toUpperCase()}. ${userOpt.text}` : '(Belum dijawab)',
      keyDisplay: keyOpt ? `${keyOpt.id.toUpperCase()}. ${keyOpt.text}` : question.canonicalAnswer,
    };
  }

  const textRaw = answer?.kind === 'typed' ? answer.textInput : '';
  const normText = normalizeAnswer(textRaw);
  const isCorrect =
    normText.length > 0 &&
    (question.acceptedAnswers ?? []).some((candidate) => normalizeAnswer(candidate) === normText);

  return {
    questionId: question.id,
    isCorrect,
    userDisplay: textRaw || '(Belum dijawab)',
    keyDisplay: question.canonicalAnswer,
  };
}
