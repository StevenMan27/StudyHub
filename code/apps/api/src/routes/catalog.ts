import fs from 'node:fs';
import type { FastifyInstance } from 'fastify';
import { pool } from '../db/pool.js';
import { resolveSafeUploadPath } from '../security/upload.js';
import { logActivity } from '../security/audit.js';

export async function catalogRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/semesters', async (_request, reply) => {
    const res = await pool.query(
      `SELECT s.number, s.slug, s.title, s.subtitle, s.status, s.accent_hue, s.updated_at,
              COUNT(c.slug)::int AS course_count
         FROM semesters s
         LEFT JOIN courses c ON c.semester_number = s.number
        GROUP BY s.number
        ORDER BY s.number ASC`,
    );
    return reply.send({
      semesters: res.rows.map((r) => ({
        number: r.number,
        slug: r.slug,
        title: r.title,
        subtitle: r.subtitle,
        status: r.status,
        accentHue: r.accent_hue,
        courseCount: r.course_count,
        updatedAt: r.updated_at.toISOString(),
      })),
    });
  });

  app.get('/api/courses', async (request, reply) => {
    const query = request.query as { semester?: string };
    const semNum = query.semester ? Number(query.semester) : null;

    const res = semNum && Number.isInteger(semNum)
      ? await pool.query(
          `SELECT * FROM courses WHERE semester_number = $1 ORDER BY acronym ASC`,
          [semNum],
        )
      : await pool.query('SELECT * FROM courses ORDER BY semester_number ASC, acronym ASC');

    return reply.send({
      courses: res.rows.map((c) => ({
        slug: c.slug,
        semesterNumber: c.semester_number,
        acronym: c.acronym,
        code: c.code,
        title: c.title,
        category: c.category,
        codingIntensity: c.coding_intensity,
        programmingLanguages: c.programming_languages,
        activeWeeks: c.active_weeks,
        totalWeeks: 16,
        summary: c.summary,
        topics: c.topics,
      })),
    });
  });

  app.get('/api/downloads', async (request, reply) => {
    const q = request.query as { course?: string; week?: string; type?: string };
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (q.course && /^[a-z0-9-]+$/.test(q.course)) {
      params.push(q.course);
      conditions.push(`course_slug = $${params.length}`);
    }
    if (q.week && Number.isInteger(Number(q.week))) {
      params.push(Number(q.week));
      conditions.push(`week_number = $${params.length}`);
    }
    if (q.type === 'teori' || q.type === 'praktikum') {
      params.push(q.type);
      conditions.push(`module_type = $${params.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await pool.query(
      `SELECT id, course_slug, week_number, module_type, session_label, display_name,
              kind, relative_path, external_url, extension, size_bytes, download_count, created_at
         FROM module_downloads
         ${where}
        ORDER BY course_slug ASC, week_number ASC, module_type ASC, display_name ASC`,
      params,
    );

    return reply.send({
      downloads: res.rows.map((d) => ({
        id: d.id,
        courseSlug: d.course_slug,
        weekNumber: d.week_number,
        moduleType: d.module_type,
        sessionLabel: d.session_label,
        displayName: d.display_name,
        kind: d.kind,
        relativePath: d.relative_path,
        externalUrl: d.external_url,
        extension: d.extension,
        sizeBytes: Number(d.size_bytes),
        downloadCount: d.download_count,
        createdAt: d.created_at.toISOString(),
      })),
    });
  });

  app.post('/api/downloads/:id/track', async (request, reply) => {
    const { id } = request.params as { id: string };
    const res = await pool.query(
      `UPDATE module_downloads SET download_count = download_count + 1
        WHERE id = $1
        RETURNING display_name, course_slug, week_number, download_count`,
      [id],
    );
    const row = res.rows[0];
    if (!row) {
      return reply.code(404).send({ error: 'File modul tidak ditemukan.' });
    }
    if (request.authUser) {
      await logActivity({
        userId: request.authUser.id,
        eventType: 'download',
        entityKey: id,
        title: `Mengunduh ${row.display_name}`,
        metadata: { courseSlug: row.course_slug, weekNumber: row.week_number },
      });
    }
    return reply.send({ downloadCount: row.download_count });
  });

  // Safe download endpoint for files uploaded by Admin into UPLOAD_DIR
  app.get('/api/downloads/:id/file', async (request, reply) => {
    const { id } = request.params as { id: string };
    const res = await pool.query(
      `SELECT display_name, kind, relative_path, extension FROM module_downloads WHERE id = $1 LIMIT 1`,
      [id],
    );
    const row = res.rows[0];
    if (!row || row.kind !== 'uploaded' || !row.relative_path) {
      return reply.code(404).send({ error: 'Berkas unggahan tidak tersedia.' });
    }

    const absPath = resolveSafeUploadPath(String(row.relative_path));
    if (!absPath || !fs.existsSync(absPath)) {
      return reply.code(404).send({ error: 'Berkas tidak ditemukan di penyimpanan server.' });
    }

    await pool.query('UPDATE module_downloads SET download_count = download_count + 1 WHERE id = $1', [id]);
    if (request.authUser) {
      await logActivity({
        userId: request.authUser.id,
        eventType: 'download',
        entityKey: id,
        title: `Mengunduh ${row.display_name}`,
      });
    }

    const safeDownloadName = String(row.display_name).replace(/[\r\n"]/g, '_');
    reply.header('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
    reply.header('X-Content-Type-Options', 'nosniff');
    return reply.send(fs.createReadStream(absPath));
  });
}
