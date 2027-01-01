import type { FastifyInstance } from 'fastify';
import { checklistSchema, moduleProgressSchema } from '@s3/shared';
import { pool } from '../db/pool.js';
import { requireUser } from '../security/authMiddleware.js';
import { logActivity } from '../security/audit.js';

export async function progressRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/progress', { preHandler: [requireUser] }, async (request, reply) => {
    const userId = request.authUser!.id;
    const [modRes, chkRes, actRes] = await Promise.all([
      pool.query('SELECT module_key, completed, updated_at FROM user_progress WHERE user_id = $1', [userId]),
      pool.query('SELECT checklist_key, checked, updated_at FROM user_checklist WHERE user_id = $1', [userId]),
      pool.query(
        `SELECT id, user_id, event_type, entity_key, title, metadata, created_at
           FROM activity_logs
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT 60`,
        [userId],
      ),
    ]);

    const completedModules: Record<string, boolean> = {};
    for (const r of modRes.rows) {
      if (r.completed) completedModules[String(r.module_key)] = true;
    }

    const practiceChecklist: Record<string, boolean> = {};
    for (const r of chkRes.rows) {
      if (r.checked) practiceChecklist[String(r.checklist_key)] = true;
    }

    return reply.send({
      completedModules,
      practiceChecklist,
      activities: actRes.rows.map((a) => ({
        id: a.id,
        userId: a.user_id,
        eventType: a.event_type,
        entityKey: a.entity_key,
        title: a.title,
        metadata: a.metadata,
        createdAt: a.created_at.toISOString(),
      })),
    });
  });

  app.post('/api/progress/module', { preHandler: [requireUser] }, async (request, reply) => {
    const parsed = moduleProgressSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? 'Payload tidak valid.' });
    }
    const userId = request.authUser!.id;
    const { moduleKey, completed, title } = parsed.data;

    await pool.query(
      `INSERT INTO user_progress (user_id, module_key, completed, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id, module_key) DO UPDATE SET
         completed = EXCLUDED.completed,
         updated_at = NOW()`,
      [userId, moduleKey, completed],
    );

    await logActivity({
      userId,
      eventType: completed ? 'module_completed' : 'module_uncompleted',
      entityKey: moduleKey,
      title: title ?? (completed ? `Menyelesaikan modul ${moduleKey}` : `Membatalkan selesai ${moduleKey}`),
    });

    return reply.send({ ok: true, moduleKey, completed });
  });

  app.post('/api/progress/checklist', { preHandler: [requireUser] }, async (request, reply) => {
    const parsed = checklistSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Payload checklist tidak valid.' });
    }
    const userId = request.authUser!.id;
    const { checklistKey, checked, title } = parsed.data;

    await pool.query(
      `INSERT INTO user_checklist (user_id, checklist_key, checked, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id, checklist_key) DO UPDATE SET
         checked = EXCLUDED.checked,
         updated_at = NOW()`,
      [userId, checklistKey, checked],
    );

    await logActivity({
      userId,
      eventType: 'checklist_toggled',
      entityKey: checklistKey,
      title: title ?? `Memperbarui checklist ${checklistKey}`,
      metadata: { checked },
    });

    return reply.send({ ok: true, checklistKey, checked });
  });
}
