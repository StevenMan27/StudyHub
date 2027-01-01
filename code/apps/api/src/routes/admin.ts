import crypto from 'node:crypto';
import fs from 'node:fs';
import type { FastifyInstance } from 'fastify';
import {
  adminCourseSchema,
  adminQuestionSchema,
  adminSemesterUpdateSchema,
  adminUserStatusSchema,
  type AdminOverviewData,
} from '@s3/shared';
import { pool } from '../db/pool.js';
import { requireAdmin } from '../security/authMiddleware.js';
import { logSecurityEvent } from '../security/audit.js';
import { persistUploadedFile, resolveSafeUploadPath } from '../security/upload.js';
import { rowToFullQuestion, splitQuestionForDb, type QuizQuestionRow } from '../services/quizMapper.js';

export async function adminRoutes(app: FastifyInstance): Promise<void> {
  // Every single /api/admin/* route strictly requires verified admin cookie + DB role='admin'
  app.addHook('preHandler', requireAdmin);

  app.get('/api/admin/overview', async (_request, reply) => {
    const [countsRes, warnRes, topDlRes, scoresRes, alertsRes, seriesRes] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM users) AS total_users,
          (SELECT COUNT(*)::int FROM users WHERE status = 'active') AS active_users,
          (SELECT COUNT(*)::int FROM users WHERE status = 'suspended') AS suspended_users,
          (SELECT COUNT(*)::int FROM courses) AS total_courses,
          (SELECT COUNT(*)::int FROM quiz_questions) AS total_questions,
          (SELECT COUNT(*)::int FROM module_downloads) AS total_downloads,
          (SELECT COALESCE(SUM(download_count), 0)::int FROM module_downloads) AS total_download_hits,
          (SELECT COUNT(*)::int FROM quiz_sessions WHERE status = 'submitted') AS submitted_quizzes,
          (SELECT COALESCE(ROUND(AVG(score_percent)), 0)::int FROM quiz_sessions WHERE status = 'submitted') AS avg_quiz_score
      `),
      pool.query(`
        SELECT COUNT(*)::int AS cnt
          FROM security_logs
         WHERE severity IN ('warn', 'critical')
           AND created_at > NOW() - INTERVAL '24 hours'
      `),
      pool.query(`
        SELECT id, display_name, course_slug, week_number, download_count
          FROM module_downloads
         ORDER BY download_count DESC, display_name ASC
         LIMIT 6
      `),
      pool.query(`
        SELECT c.slug AS course_slug, c.acronym,
               COALESCE(ROUND(AVG(qs.score_percent)), 0)::int AS avg_score,
               COUNT(qs.session_id)::int AS attempts
          FROM courses c
          LEFT JOIN quiz_sessions qs ON qs.course_slug = c.slug AND qs.status = 'submitted'
         GROUP BY c.slug, c.acronym
         ORDER BY c.acronym ASC
      `),
      pool.query(`
        SELECT id, user_id, email_attempt, event_type, severity, ip_address, user_agent, details, created_at
          FROM security_logs
         ORDER BY created_at DESC
         LIMIT 8
      `),
      pool.query(`
        SELECT to_char(d::date, 'YYYY-MM-DD') AS day,
               COALESCE(SUM(CASE WHEN a.event_type = 'quiz_submitted' THEN 1 ELSE 0 END), 0)::int AS quizzes,
               COALESCE(SUM(CASE WHEN a.event_type = 'download' THEN 1 ELSE 0 END), 0)::int AS downloads,
               COALESCE(SUM(CASE WHEN a.event_type = 'login' THEN 1 ELSE 0 END), 0)::int AS logins
          FROM generate_series(NOW() - INTERVAL '6 days', NOW(), INTERVAL '1 day') AS d
          LEFT JOIN activity_logs a ON a.created_at::date = d::date
         GROUP BY d::date
         ORDER BY d::date ASC
      `),
    ]);

    const c = countsRes.rows[0] ?? {};
    const payload: AdminOverviewData = {
      kpis: {
        totalUsers: Number(c.total_users ?? 0),
        activeUsers: Number(c.active_users ?? 0),
        suspendedUsers: Number(c.suspended_users ?? 0),
        totalCourses: Number(c.total_courses ?? 0),
        totalQuestions: Number(c.total_questions ?? 0),
        totalDownloads: Number(c.total_downloads ?? 0),
        totalDownloadHits: Number(c.total_download_hits ?? 0),
        submittedQuizzes: Number(c.submitted_quizzes ?? 0),
        avgQuizScore: Number(c.avg_quiz_score ?? 0),
        securityWarnings24h: Number(warnRes.rows[0]?.cnt ?? 0),
      },
      activitySeries: seriesRes.rows.map((r) => ({
        date: String(r.day).slice(5),
        quizzes: Number(r.quizzes),
        downloads: Number(r.downloads),
        logins: Number(r.logins),
      })),
      courseScores: scoresRes.rows.map((r) => ({
        courseSlug: String(r.course_slug),
        acronym: String(r.acronym),
        avgScore: Number(r.avg_score),
        attempts: Number(r.attempts),
      })),
      topDownloads: topDlRes.rows.map((r) => ({
        id: String(r.id),
        displayName: String(r.display_name),
        courseSlug: String(r.course_slug),
        weekNumber: Number(r.week_number),
        downloadCount: Number(r.download_count),
      })),
      recentAlerts: alertsRes.rows.map((r) => ({
        id: String(r.id),
        userId: r.user_id ? String(r.user_id) : null,
        emailAttempt: r.email_attempt ? String(r.email_attempt) : null,
        eventType: String(r.event_type),
        severity: r.severity,
        ipAddress: String(r.ip_address),
        userAgent: String(r.user_agent),
        details: (r.details ?? {}) as Record<string, unknown>,
        createdAt: r.created_at.toISOString(),
      })),
    };

    return reply.send(payload);
  });

  // Semesters management
  app.patch('/api/admin/semesters/:number', async (request, reply) => {
    const num = Number((request.params as { number: string }).number);
    if (!Number.isInteger(num) || num < 1 || num > 8) {
      return reply.code(400).send({ error: 'Nomor semester harus 1 sampai 8.' });
    }
    const parsed = adminSemesterUpdateSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? 'Data semester tidak valid.' });
    }
    const { title, subtitle, status, accentHue } = parsed.data;
    const res = await pool.query(
      `UPDATE semesters
          SET title = $2, subtitle = $3, status = $4,
              accent_hue = COALESCE($5, accent_hue),
              updated_at = NOW()
        WHERE number = $1
        RETURNING number, slug, title, subtitle, status, accent_hue, updated_at`,
      [num, title, subtitle, status, accentHue ?? null],
    );
    if ((res.rowCount ?? 0) === 0) {
      return reply.code(404).send({ error: 'Semester tidak ditemukan.' });
    }
    await logSecurityEvent({
      userId: request.adminUser!.id,
      emailAttempt: request.adminUser!.email,
      eventType: 'admin_semester_updated',
      severity: 'info',
      ipAddress: request.ip,
      details: { semester: num, status },
    });
    return reply.send({ semester: res.rows[0] });
  });

  // Courses CRUD
  app.post('/api/admin/courses', async (request, reply) => {
    const parsed = adminCourseSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? 'Data matkul tidak valid.' });
    }
    const c = parsed.data;
    await pool.query(
      `INSERT INTO courses (slug, semester_number, acronym, code, title, category, coding_intensity, programming_languages, active_weeks, summary, topics, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::text[],$9::smallint[],$10,$11::text[],NOW())
       ON CONFLICT (slug) DO UPDATE SET
         semester_number = EXCLUDED.semester_number,
         acronym = EXCLUDED.acronym,
         code = EXCLUDED.code,
         title = EXCLUDED.title,
         category = EXCLUDED.category,
         coding_intensity = EXCLUDED.coding_intensity,
         programming_languages = EXCLUDED.programming_languages,
         active_weeks = EXCLUDED.active_weeks,
         summary = EXCLUDED.summary,
         topics = EXCLUDED.topics,
         updated_at = NOW()`,
      [c.slug, c.semesterNumber, c.acronym, c.code, c.title, c.category, c.codingIntensity, c.programmingLanguages, c.activeWeeks, c.summary, c.topics],
    );
    await logSecurityEvent({
      userId: request.adminUser!.id,
      emailAttempt: request.adminUser!.email,
      eventType: 'admin_course_saved',
      severity: 'info',
      ipAddress: request.ip,
      details: { slug: c.slug },
    });
    return reply.code(201).send({ ok: true, slug: c.slug });
  });

  app.delete('/api/admin/courses/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const del = await pool.query('DELETE FROM courses WHERE slug = $1', [slug]);
    if ((del.rowCount ?? 0) === 0) {
      return reply.code(404).send({ error: 'Mata kuliah tidak ditemukan.' });
    }
    await logSecurityEvent({
      userId: request.adminUser!.id,
      emailAttempt: request.adminUser!.email,
      eventType: 'admin_course_deleted',
      severity: 'warn',
      ipAddress: request.ip,
      details: { slug },
    });
    return reply.send({ ok: true });
  });

  // Quiz Questions CRUD (returns full answer keys ONLY inside verified Admin route)
  app.get('/api/admin/questions', async (request, reply) => {
    const q = request.query as { course?: string; difficulty?: string; search?: string };
    const conds: string[] = [];
    const params: unknown[] = [];
    if (q.course && /^[a-z0-9-]+$/.test(q.course)) {
      params.push(q.course);
      conds.push(`course_slug = $${params.length}`);
    }
    if (q.difficulty && ['mudah', 'sedang', 'susah', 'extra_susah', 'super_susah'].includes(q.difficulty)) {
      params.push(q.difficulty);
      conds.push(`difficulty = $${params.length}`);
    }
    if (q.search && q.search.trim()) {
      params.push(`%${q.search.trim()}%`);
      conds.push(`(prompt ILIKE $${params.length} OR id ILIKE $${params.length})`);
    }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const res = await pool.query<QuizQuestionRow>(
      `SELECT * FROM quiz_questions ${where} ORDER BY course_slug ASC, difficulty ASC, id ASC LIMIT 250`,
      params,
    );
    return reply.send({ questions: res.rows.map(rowToFullQuestion) });
  });

  app.post('/api/admin/questions', async (request, reply) => {
    const parsed = adminQuestionSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? 'Skema soal tidak valid.' });
    }
    const data = parsed.data;
    const id = data.id ?? `${data.courseSlug.slice(0, 3)}-${crypto.randomBytes(3).toString('hex')}`;
    const fullQ = { ...data, id } as Parameters<typeof splitQuestionForDb>[0];
    const { payload, answerKey } = splitQuestionForDb(fullQ);

    await pool.query(
      `INSERT INTO quiz_questions (id, course_slug, week_number, module_type, difficulty, kind, prompt, payload_json, answer_key_json, explanation_why_correct, explanation_why_wrong, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11,NOW())
       ON CONFLICT (id) DO UPDATE SET
         course_slug = EXCLUDED.course_slug,
         week_number = EXCLUDED.week_number,
         module_type = EXCLUDED.module_type,
         difficulty = EXCLUDED.difficulty,
         kind = EXCLUDED.kind,
         prompt = EXCLUDED.prompt,
         payload_json = EXCLUDED.payload_json,
         answer_key_json = EXCLUDED.answer_key_json,
         explanation_why_correct = EXCLUDED.explanation_why_correct,
         explanation_why_wrong = EXCLUDED.explanation_why_wrong,
         updated_at = NOW()`,
      [
        id,
        data.courseSlug,
        data.weekNumber,
        data.moduleType,
        data.difficulty,
        data.kind,
        data.prompt,
        JSON.stringify(payload),
        JSON.stringify(answerKey),
        data.explanationWhyCorrect,
        data.explanationWhyWrong,
      ],
    );

    await logSecurityEvent({
      userId: request.adminUser!.id,
      emailAttempt: request.adminUser!.email,
      eventType: 'admin_question_saved',
      severity: 'info',
      ipAddress: request.ip,
      details: { id, courseSlug: data.courseSlug, kind: data.kind },
    });
    return reply.code(201).send({ ok: true, id });
  });

  app.delete('/api/admin/questions/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const del = await pool.query('DELETE FROM quiz_questions WHERE id = $1', [id]);
    if ((del.rowCount ?? 0) === 0) {
      return reply.code(404).send({ error: 'Soal tidak ditemukan.' });
    }
    await logSecurityEvent({
      userId: request.adminUser!.id,
      emailAttempt: request.adminUser!.email,
      eventType: 'admin_question_deleted',
      severity: 'warn',
      ipAddress: request.ip,
      details: { id },
    });
    return reply.send({ ok: true });
  });

  // Safe multipart upload for module files
  app.post('/api/admin/downloads/upload', async (request, reply) => {
    const filePart = await request.file();
    if (!filePart) {
      return reply.code(400).send({ error: 'Tidak ada berkas yang diunggah.' });
    }

    const fields = filePart.fields as Record<string, { value?: string } | undefined>;
    const courseSlug = String(fields.courseSlug?.value ?? '').trim().toLowerCase();
    const weekNumber = Number(fields.weekNumber?.value ?? 1);
    const moduleType = fields.moduleType?.value === 'praktikum' ? 'praktikum' : 'teori';
    const sessionLabel = fields.sessionLabel?.value ? String(fields.sessionLabel.value).trim().slice(0, 40) : null;

    if (!/^[a-z0-9-]+$/.test(courseSlug) || !Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 16) {
      return reply.code(400).send({ error: 'Metadata mata kuliah atau minggu tidak valid.' });
    }

    const buffer = await filePart.toBuffer();
    let stored;
    try {
      stored = persistUploadedFile({
        courseSlug,
        weekNumber,
        moduleType,
        originalFilename: filePart.filename,
        buffer,
      });
    } catch (err) {
      return reply.code(400).send({ error: err instanceof Error ? err.message : 'Unggahan ditolak.' });
    }

    const id = `up-${crypto.randomUUID().slice(0, 12)}`;
    await pool.query(
      `INSERT INTO module_downloads (id, course_slug, week_number, module_type, session_label, display_name, kind, relative_path, extension, size_bytes, uploaded_by)
       VALUES ($1,$2,$3,$4,$5,$6,'uploaded',$7,$8,$9,$10)`,
      [
        id,
        courseSlug,
        weekNumber,
        moduleType,
        sessionLabel,
        stored.displayName,
        stored.relativePath,
        stored.ext,
        buffer.length,
        request.adminUser!.id,
      ],
    );

    await logSecurityEvent({
      userId: request.adminUser!.id,
      emailAttempt: request.adminUser!.email,
      eventType: 'admin_file_uploaded',
      severity: 'info',
      ipAddress: request.ip,
      details: { id, displayName: stored.displayName, sizeBytes: buffer.length, courseSlug },
    });

    return reply.code(201).send({ ok: true, id, displayName: stored.displayName });
  });

  app.delete('/api/admin/downloads/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await pool.query(
      'DELETE FROM module_downloads WHERE id = $1 RETURNING kind, relative_path, display_name',
      [id],
    );
    const row = existing.rows[0];
    if (!row) {
      return reply.code(404).send({ error: 'Entri file tidak ditemukan.' });
    }
    if (row.kind === 'uploaded' && row.relative_path) {
      const absPath = resolveSafeUploadPath(String(row.relative_path));
      if (absPath && fs.existsSync(absPath)) {
        fs.unlinkSync(absPath);
      }
    }
    await logSecurityEvent({
      userId: request.adminUser!.id,
      emailAttempt: request.adminUser!.email,
      eventType: 'admin_file_deleted',
      severity: 'warn',
      ipAddress: request.ip,
      details: { id, displayName: row.display_name },
    });
    return reply.send({ ok: true });
  });

  // Users management
  app.get('/api/admin/users', async (_request, reply) => {
    const res = await pool.query(`
      SELECT u.id, u.email, u.full_name, u.role, u.status, u.failed_attempts, u.locked_until,
             u.created_at, u.last_login_at,
             (SELECT COUNT(*)::int FROM user_progress up WHERE up.user_id = u.id AND up.completed = TRUE) AS completed_modules,
             (SELECT COUNT(*)::int FROM quiz_sessions qs WHERE qs.user_id = u.id AND qs.status = 'submitted') AS submitted_quizzes
        FROM users u
       ORDER BY u.created_at DESC
       LIMIT 200
    `);
    return reply.send({
      users: res.rows.map((u) => ({
        id: String(u.id),
        email: String(u.email),
        fullName: String(u.full_name),
        role: u.role,
        status: u.status,
        failedAttempts: Number(u.failed_attempts),
        lockedUntil: u.locked_until ? u.locked_until.toISOString() : null,
        completedModulesCount: Number(u.completed_modules),
        submittedQuizzesCount: Number(u.submitted_quizzes),
        createdAt: u.created_at.toISOString(),
        lastLoginAt: u.last_login_at ? u.last_login_at.toISOString() : null,
      })),
    });
  });

  app.patch('/api/admin/users/:id/status', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = adminUserStatusSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Status pengguna tidak valid.' });
    }
    if (id === request.adminUser!.id && parsed.data.status === 'suspended') {
      return reply.code(400).send({ error: 'Administrator tidak dapat menangguhkan dirinya sendiri.' });
    }

    const res = await pool.query(
      `UPDATE users
          SET status = $2,
              failed_attempts = CASE WHEN $3 THEN 0 ELSE failed_attempts END,
              locked_until = CASE WHEN $3 THEN NULL ELSE locked_until END
        WHERE id = $1
        RETURNING email, status`,
      [id, parsed.data.status, Boolean(parsed.data.unlock)],
    );
    if ((res.rowCount ?? 0) === 0) {
      return reply.code(404).send({ error: 'Pengguna tidak ditemukan.' });
    }
    if (parsed.data.status === 'suspended') {
      await pool.query('DELETE FROM sessions WHERE user_id = $1', [id]);
    }

    await logSecurityEvent({
      userId: request.adminUser!.id,
      emailAttempt: String(res.rows[0]?.email ?? ''),
      eventType: parsed.data.status === 'suspended' ? 'admin_user_suspended' : 'admin_user_activated',
      severity: parsed.data.status === 'suspended' ? 'warn' : 'info',
      ipAddress: request.ip,
      details: { targetUserId: id, unlock: Boolean(parsed.data.unlock) },
    });
    return reply.send({ ok: true });
  });

  // Quiz submissions audit log
  app.get('/api/admin/quiz-logs', async (_request, reply) => {
    const res = await pool.query(`
      SELECT qs.session_id, qs.user_id, u.full_name AS user_name, u.email AS user_email,
             qs.course_slug, qs.scope, qs.title, qs.difficulty, qs.status,
             qs.score_percent, qs.correct_count, qs.total_count, qs.focus_loss_count,
             qs.started_at, qs.submitted_at
        FROM quiz_sessions qs
        LEFT JOIN users u ON u.id = qs.user_id
       ORDER BY qs.updated_at DESC
       LIMIT 150
    `);
    return reply.send({
      logs: res.rows.map((r) => ({
        sessionId: String(r.session_id),
        userId: r.user_id ? String(r.user_id) : null,
        userName: String(r.user_name ?? 'Anonim'),
        userEmail: r.user_email ? String(r.user_email) : null,
        courseSlug: String(r.course_slug),
        scope: String(r.scope),
        title: String(r.title),
        difficulty: String(r.difficulty),
        status: String(r.status),
        scorePercent: r.score_percent === null ? null : Number(r.score_percent),
        correctCount: Number(r.correct_count),
        totalCount: Number(r.total_count),
        focusLossCount: Number(r.focus_loss_count),
        startedAt: r.started_at.toISOString(),
        submittedAt: r.submitted_at ? r.submitted_at.toISOString() : null,
      })),
    });
  });

  // Security audit log
  app.get('/api/admin/security-logs', async (request, reply) => {
    const { severity } = request.query as { severity?: string };
    const hasFilter = severity === 'info' || severity === 'warn' || severity === 'critical';
    const res = hasFilter
      ? await pool.query(
          `SELECT * FROM security_logs WHERE severity = $1 ORDER BY created_at DESC LIMIT 200`,
          [severity],
        )
      : await pool.query(`SELECT * FROM security_logs ORDER BY created_at DESC LIMIT 200`);

    return reply.send({
      logs: res.rows.map((r) => ({
        id: String(r.id),
        userId: r.user_id ? String(r.user_id) : null,
        emailAttempt: r.email_attempt ? String(r.email_attempt) : null,
        eventType: String(r.event_type),
        severity: r.severity,
        ipAddress: String(r.ip_address),
        userAgent: String(r.user_agent),
        details: (r.details ?? {}) as Record<string, unknown>,
        createdAt: r.created_at.toISOString(),
      })),
    });
  });
}
