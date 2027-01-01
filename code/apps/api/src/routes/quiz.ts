import type { FastifyInstance } from 'fastify';
import {
  createQuizSessionSchema,
  focusLossSchema,
  gradeQuestion,
  saveAnswerSchema,
  type QuestionGradeResult,
  type UserAnswerPayload,
} from '@s3/shared';
import { pool } from '../db/pool.js';
import { requireUser } from '../security/authMiddleware.js';
import { logActivity } from '../security/audit.js';
import { rowToFullQuestion, rowToPublicQuestion, type QuizQuestionRow } from '../services/quizMapper.js';

export async function quizRoutes(app: FastifyInstance): Promise<void> {
  // List user's own quiz sessions
  app.get('/api/quiz/sessions', { preHandler: [requireUser] }, async (request, reply) => {
    const res = await pool.query(
      `SELECT session_id, scope, course_slug, week_number, module_type, title, difficulty,
              status, score_percent, correct_count, total_count, focus_loss_count, started_at, updated_at, submitted_at
         FROM quiz_sessions
        WHERE user_id = $1
        ORDER BY updated_at DESC
        LIMIT 60`,
      [request.authUser!.id],
    );
    return reply.send({
      sessions: res.rows.map((r) => ({
        sessionId: r.session_id,
        scope: r.scope,
        courseSlug: r.course_slug,
        weekNumber: r.week_number,
        moduleType: r.module_type,
        title: r.title,
        difficulty: r.difficulty,
        status: r.status,
        scorePercent: r.score_percent,
        correctCount: r.correct_count,
        totalCount: r.total_count,
        focusLossCount: r.focus_loss_count,
        startedAt: r.started_at.toISOString(),
        updatedAt: r.updated_at.toISOString(),
        submittedAt: r.submitted_at ? r.submitted_at.toISOString() : null,
      })),
    });
  });

  // Create a new server-backed quiz session (questions stripped of answer keys)
  app.post('/api/quiz/sessions', { preHandler: [requireUser] }, async (request, reply) => {
    const parsed = createQuizSessionSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? 'Konfigurasi kuis tidak valid.' });
    }
    const { scope, courseSlug, weekNumber, moduleType, difficulty, title } = parsed.data;
    const userId = request.authUser!.id;

    let res;
    if (scope === 'semester' && courseSlug === 'all') {
      res = await pool.query<QuizQuestionRow>(
        `SELECT * FROM quiz_questions
          ORDER BY (difficulty = $1) DESC, random()
          LIMIT 12`,
        [difficulty],
      );
    } else if (scope === 'week' && weekNumber) {
      res = await pool.query<QuizQuestionRow>(
        `SELECT * FROM quiz_questions
          WHERE course_slug = $1
          ORDER BY (week_number = $2) DESC, (difficulty = $3) DESC, random()
          LIMIT 6`,
        [courseSlug, weekNumber, difficulty],
      );
    } else {
      res = await pool.query<QuizQuestionRow>(
        `SELECT * FROM quiz_questions
          WHERE course_slug = $1
          ORDER BY (difficulty = $2) DESC, random()
          LIMIT 6`,
        [courseSlug, difficulty],
      );
    }

    if (res.rows.length === 0) {
      return reply.code(404).send({ error: 'Belum ada bank soal untuk pilihan tersebut.' });
    }

    const questionIds = res.rows.map((r) => r.id);
    const created = await pool.query(
      `INSERT INTO quiz_sessions (user_id, scope, course_slug, week_number, module_type, title, difficulty, question_ids, total_count)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::text[], $9)
       RETURNING session_id, started_at, updated_at`,
      [userId, scope, courseSlug, weekNumber, moduleType, title, difficulty, questionIds, questionIds.length],
    );
    const row = created.rows[0]!;

    await logActivity({
      userId,
      eventType: 'quiz_started',
      entityKey: String(row.session_id),
      title: `Memulai ${title} (${difficulty})`,
      metadata: { scope, courseSlug, difficulty },
    });

    return reply.code(201).send({
      sessionId: row.session_id,
      questions: res.rows.map(rowToPublicQuestion),
      startedAt: row.started_at.toISOString(),
    });
  });

  // Get session state with PUBLIC-ONLY questions (NEVER leaks answer keys while in_progress)
  app.get('/api/quiz/sessions/:sessionId', { preHandler: [requireUser] }, async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const sessRes = await pool.query(
      `SELECT * FROM quiz_sessions WHERE session_id = $1 AND user_id = $2 LIMIT 1`,
      [sessionId, request.authUser!.id],
    );
    const sess = sessRes.rows[0];
    if (!sess) {
      return reply.code(404).send({ error: 'Sesi kuis tidak ditemukan.' });
    }

    const qRes = await pool.query<QuizQuestionRow>(
      `SELECT * FROM quiz_questions WHERE id = ANY($1::text[])`,
      [sess.question_ids],
    );
    const byId = new Map(qRes.rows.map((r) => [r.id, r]));
    const orderedRows = (sess.question_ids as string[])
      .map((id) => byId.get(id))
      .filter((r): r is QuizQuestionRow => Boolean(r));

    return reply.send({
      session: {
        sessionId: sess.session_id,
        scope: sess.scope,
        courseSlug: sess.course_slug,
        weekNumber: sess.week_number,
        moduleType: sess.module_type,
        title: sess.title,
        difficulty: sess.difficulty,
        answers: sess.answers_json,
        status: sess.status,
        scorePercent: sess.score_percent,
        correctCount: sess.correct_count,
        totalCount: sess.total_count,
        focusLossCount: sess.focus_loss_count,
        startedAt: sess.started_at.toISOString(),
        updatedAt: sess.updated_at.toISOString(),
        submittedAt: sess.submitted_at ? sess.submitted_at.toISOString() : null,
      },
      questions: orderedRows.map(rowToPublicQuestion),
    });
  });

  // Autosave single answer
  app.patch('/api/quiz/sessions/:sessionId/answer', { preHandler: [requireUser] }, async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const parsed = saveAnswerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Format jawaban tidak valid.' });
    }
    const { questionId, answer } = parsed.data;

    const updated = await pool.query(
      `UPDATE quiz_sessions
          SET answers_json = jsonb_set(answers_json, ARRAY[$3::text], $4::jsonb, true),
              updated_at = NOW()
        WHERE session_id = $1 AND user_id = $2 AND status = 'in_progress'
        RETURNING session_id`,
      [sessionId, request.authUser!.id, questionId, JSON.stringify(answer)],
    );
    if ((updated.rowCount ?? 0) === 0) {
      return reply.code(409).send({ error: 'Sesi tidak aktif atau sudah dikumpulkan.' });
    }
    return reply.send({ ok: true });
  });

  // Record focus loss (tab switch / screenshot key trigger) for Admin integrity audit
  app.post('/api/quiz/sessions/:sessionId/focus-loss', { preHandler: [requireUser] }, async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const parsed = focusLossSchema.safeParse(request.body ?? {});
    const delta = parsed.success ? parsed.data.delta : 1;

    await pool.query(
      `UPDATE quiz_sessions
          SET focus_loss_count = focus_loss_count + $3,
              updated_at = NOW()
        WHERE session_id = $1 AND user_id = $2 AND status = 'in_progress'`,
      [sessionId, request.authUser!.id, delta],
    );
    return reply.send({ ok: true });
  });

  // Submit & grade strictly server-side
  app.post('/api/quiz/sessions/:sessionId/submit', { preHandler: [requireUser] }, async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const sessRes = await pool.query(
      `SELECT * FROM quiz_sessions WHERE session_id = $1 AND user_id = $2 LIMIT 1`,
      [sessionId, request.authUser!.id],
    );
    const sess = sessRes.rows[0];
    if (!sess) {
      return reply.code(404).send({ error: 'Sesi kuis tidak ditemukan.' });
    }
    if (sess.status === 'submitted') {
      return reply.send({
        sessionId: sess.session_id,
        scorePercent: sess.score_percent,
        correctCount: sess.correct_count,
        totalCount: sess.total_count,
      });
    }

    const qRes = await pool.query<QuizQuestionRow>(
      `SELECT * FROM quiz_questions WHERE id = ANY($1::text[])`,
      [sess.question_ids],
    );
    const byId = new Map(qRes.rows.map((r) => [r.id, r]));
    const answers = (sess.answers_json ?? {}) as Record<string, UserAnswerPayload>;

    const grades: QuestionGradeResult[] = [];
    let correctCount = 0;
    for (const qId of sess.question_ids as string[]) {
      const row = byId.get(qId);
      if (!row) continue;
      const fullQ = rowToFullQuestion(row);
      const res = gradeQuestion(fullQ, answers[qId]);
      grades.push(res);
      if (res.isCorrect) correctCount++;
    }

    const totalCount = grades.length;
    const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    await pool.query(
      `UPDATE quiz_sessions
          SET status = 'submitted',
              grades_json = $3::jsonb,
              correct_count = $4,
              total_count = $5,
              score_percent = $6,
              submitted_at = NOW(),
              updated_at = NOW()
        WHERE session_id = $1 AND user_id = $2`,
      [sessionId, request.authUser!.id, JSON.stringify(grades), correctCount, totalCount, scorePercent],
    );

    await logActivity({
      userId: request.authUser!.id,
      eventType: 'quiz_submitted',
      entityKey: sessionId,
      title: `Menyelesaikan ${sess.title} (Skor ${scorePercent}%)`,
      metadata: { scorePercent, correctCount, totalCount, focusLossCount: sess.focus_loss_count },
    });

    return reply.send({ sessionId, scorePercent, correctCount, totalCount });
  });

  // Review locked until submitted!
  app.get('/api/quiz/sessions/:sessionId/review', { preHandler: [requireUser] }, async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const sessRes = await pool.query(
      `SELECT * FROM quiz_sessions WHERE session_id = $1 AND user_id = $2 LIMIT 1`,
      [sessionId, request.authUser!.id],
    );
    const sess = sessRes.rows[0];
    if (!sess) {
      return reply.code(404).send({ error: 'Sesi kuis tidak ditemukan.' });
    }
    if (sess.status !== 'submitted') {
      return reply.code(403).send({ error: 'Pembahasan hanya terbuka setelah seluruh kuis dikumpulkan.' });
    }

    const qRes = await pool.query<QuizQuestionRow>(
      `SELECT * FROM quiz_questions WHERE id = ANY($1::text[])`,
      [sess.question_ids],
    );
    const byId = new Map(qRes.rows.map((r) => [r.id, r]));
    const answers = (sess.answers_json ?? {}) as Record<string, UserAnswerPayload>;
    const grades = (sess.grades_json ?? []) as QuestionGradeResult[];
    const gradeById = new Map(grades.map((g) => [g.questionId, g]));

    const items = (sess.question_ids as string[])
      .map((id) => byId.get(id))
      .filter((r): r is QuizQuestionRow => Boolean(r))
      .map((row) => {
        const question = rowToFullQuestion(row);
        return {
          question,
          userAnswer: answers[question.id],
          grade: gradeById.get(question.id) ?? gradeQuestion(question, answers[question.id]),
        };
      });

    return reply.send({
      session: {
        sessionId: sess.session_id,
        title: sess.title,
        difficulty: sess.difficulty,
        scope: sess.scope,
        courseSlug: sess.course_slug,
        scorePercent: sess.score_percent,
        correctCount: sess.correct_count,
        totalCount: sess.total_count,
        focusLossCount: sess.focus_loss_count,
        submittedAt: sess.submitted_at?.toISOString() ?? null,
      },
      items,
    });
  });
}
