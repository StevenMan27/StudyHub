import type { FastifyInstance } from 'fastify';
import { loginSchema, preferencesSchema, registerSchema, type ThemeId } from '@s3/shared';
import { pool } from '../db/pool.js';
import { hashPassword, verifyPassword } from '../security/crypto.js';
import { createSession, destroySession, lookupSessionUser } from '../security/sessions.js';
import { logActivity, logSecurityEvent } from '../security/audit.js';
import { requireUser } from '../security/authMiddleware.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

interface UserAuthRow {
  id: string;
  email: string;
  full_name: string;
  password_hash: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  failed_attempts: number;
  locked_until: Date | null;
  theme_id: ThemeId | null;
  language_code: string | null;
  created_at: Date;
  last_login_at: Date | null;
}

async function handleFailedAttempt(row: UserAuthRow, ip: string, ua: string, eventType: string): Promise<void> {
  const nextCount = row.failed_attempts + 1;
  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    const lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
    await pool.query(
      'UPDATE users SET failed_attempts = $1, locked_until = $2 WHERE id = $3',
      [nextCount, lockUntil, row.id],
    );
    await logSecurityEvent({
      userId: row.id,
      emailAttempt: row.email,
      eventType: 'account_locked',
      severity: 'critical',
      ipAddress: ip,
      userAgent: ua,
      details: { reason: eventType, lockMinutes: LOCK_MINUTES, failedAttempts: nextCount },
    });
  } else {
    await pool.query('UPDATE users SET failed_attempts = $1 WHERE id = $2', [nextCount, row.id]);
    await logSecurityEvent({
      userId: row.id,
      emailAttempt: row.email,
      eventType,
      severity: row.role === 'admin' ? 'critical' : 'warn',
      ipAddress: ip,
      userAgent: ua,
      details: { failedAttempts: nextCount },
    });
  }
}

export async function authRoutes(app: FastifyInstance): Promise<void> {
  // Public user registration: role is strictly hardcoded to 'user'
  app.post(
    '/api/auth/register',
    { config: { rateLimit: { max: 6, timeWindow: '1 minute' } } },
    async (request, reply) => {
      const parsed = registerSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({
          error: parsed.error.issues[0]?.message ?? 'Data registrasi tidak valid.',
          issues: parsed.error.flatten().fieldErrors,
        });
      }

      const { fullName, email, password } = parsed.data;
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if ((existing.rowCount ?? 0) > 0) {
        return reply.code(409).send({ error: 'Email tersebut sudah terdaftar.' });
      }

      const passwordHash = await hashPassword(password);
      const inserted = await pool.query<{ id: string; created_at: Date }>(
        `INSERT INTO users (email, full_name, password_hash, role, status)
         VALUES ($1, $2, $3, 'user', 'active')
         RETURNING id, created_at`,
        [email, fullName, passwordHash],
      );
      const created = inserted.rows[0];
      if (!created) {
        return reply.code(500).send({ error: 'Gagal membuat akun.' });
      }

      await pool.query(
        `INSERT INTO user_preferences (user_id, theme_id, language_code)
         VALUES ($1, 'glacier-light', 'id')
         ON CONFLICT (user_id) DO NOTHING`,
        [created.id],
      );

      await createSession(reply, request, created.id, 'user');
      await logActivity({
        userId: created.id,
        eventType: 'register',
        entityKey: created.id,
        title: 'Membuat akun baru StudyHub',
      });
      await logSecurityEvent({
        userId: created.id,
        emailAttempt: email,
        eventType: 'user_register',
        severity: 'info',
        ipAddress: request.ip,
        userAgent: String(request.headers['user-agent'] ?? ''),
      });

      return reply.code(201).send({
        user: {
          id: created.id,
          email,
          fullName,
          role: 'user',
          status: 'active',
          themeId: 'glacier-light',
          languageCode: 'id',
          createdAt: created.created_at.toISOString(),
          lastLoginAt: new Date().toISOString(),
        },
      });
    },
  );

  // Regular user login (never issues admin cookie)
  app.post(
    '/api/auth/login',
    { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } },
    async (request, reply) => {
      const parsed = loginSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' });
      }
      const { email, password } = parsed.data;
      const ua = String(request.headers['user-agent'] ?? '');

      const res = await pool.query<UserAuthRow>(
        `SELECT u.id, u.email, u.full_name, u.password_hash, u.role, u.status,
                u.failed_attempts, u.locked_until, u.created_at, u.last_login_at,
                p.theme_id, p.language_code
           FROM users u
           LEFT JOIN user_preferences p ON p.user_id = u.id
          WHERE u.email = $1
          LIMIT 1`,
        [email],
      );
      const row = res.rows[0];
      if (!row) {
        await logSecurityEvent({
          emailAttempt: email,
          eventType: 'login_unknown_email',
          severity: 'info',
          ipAddress: request.ip,
          userAgent: ua,
        });
        return reply.code(401).send({ error: 'Email atau kata sandi salah.' });
      }

      if (row.status !== 'active') {
        return reply.code(403).send({ error: 'Akun ini sedang ditangguhkan oleh administrator.' });
      }

      if (row.locked_until && row.locked_until.getTime() > Date.now()) {
        const remainMin = Math.max(1, Math.ceil((row.locked_until.getTime() - Date.now()) / 60000));
        return reply.code(429).send({
          error: `Akun terkunci sementara karena percobaan gagal berulang. Coba lagi dalam ${remainMin} menit.`,
        });
      }

      const valid = await verifyPassword(password, row.password_hash);
      if (!valid) {
        await handleFailedAttempt(row, request.ip, ua, 'user_login_failed');
        return reply.code(401).send({ error: 'Email atau kata sandi salah.' });
      }

      await pool.query(
        'UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = $1',
        [row.id],
      );

      // Strictly issues 'user' session only, even if the account holds admin privileges
      await createSession(reply, request, row.id, 'user');
      await logActivity({
        userId: row.id,
        eventType: 'login',
        title: 'Masuk ke akun StudyHub',
      });
      await logSecurityEvent({
        userId: row.id,
        emailAttempt: row.email,
        eventType: 'user_login_success',
        severity: 'info',
        ipAddress: request.ip,
        userAgent: ua,
      });

      return reply.send({
        user: {
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          role: row.role,
          status: row.status,
          themeId: row.theme_id ?? 'glacier-light',
          languageCode: row.language_code ?? 'id',
          createdAt: row.created_at.toISOString(),
          lastLoginAt: new Date().toISOString(),
        },
      });
    },
  );

  // Dedicated hardened Admin Login endpoint
  app.post(
    '/api/auth/admin/login',
    { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } },
    async (request, reply) => {
      const parsed = loginSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: 'Kredensial administrator tidak valid.' });
      }
      const { email, password } = parsed.data;
      const ua = String(request.headers['user-agent'] ?? '');

      const res = await pool.query<UserAuthRow>(
        `SELECT u.id, u.email, u.full_name, u.password_hash, u.role, u.status,
                u.failed_attempts, u.locked_until, u.created_at, u.last_login_at,
                p.theme_id, p.language_code
           FROM users u
           LEFT JOIN user_preferences p ON p.user_id = u.id
          WHERE u.email = $1
          LIMIT 1`,
        [email],
      );
      const row = res.rows[0];
      if (!row || row.role !== 'admin') {
        await logSecurityEvent({
          userId: row?.id ?? null,
          emailAttempt: email,
          eventType: 'admin_login_unauthorized_role',
          severity: 'critical',
          ipAddress: request.ip,
          userAgent: ua,
        });
        return reply.code(401).send({ error: 'Kredensial administrator tidak valid.' });
      }

      if (row.status !== 'active') {
        return reply.code(403).send({ error: 'Akun administrator tidak aktif.' });
      }

      if (row.locked_until && row.locked_until.getTime() > Date.now()) {
        const remainMin = Math.max(1, Math.ceil((row.locked_until.getTime() - Date.now()) / 60000));
        return reply.code(429).send({
          error: `Gerbang admin terkunci sementara (${remainMin} menit lagi).`,
        });
      }

      const valid = await verifyPassword(password, row.password_hash);
      if (!valid) {
        await handleFailedAttempt(row, request.ip, ua, 'admin_login_failed');
        return reply.code(401).send({ error: 'Kredensial administrator tidak valid.' });
      }

      await pool.query(
        'UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = $1',
        [row.id],
      );

      await createSession(reply, request, row.id, 'admin');
      await logSecurityEvent({
        userId: row.id,
        emailAttempt: row.email,
        eventType: 'admin_login_success',
        severity: 'info',
        ipAddress: request.ip,
        userAgent: ua,
      });

      return reply.send({
        adminUser: {
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          role: 'admin',
          status: row.status,
          themeId: row.theme_id ?? 'glacier-light',
          languageCode: row.language_code ?? 'id',
          createdAt: row.created_at.toISOString(),
          lastLoginAt: new Date().toISOString(),
        },
      });
    },
  );

  app.post('/api/auth/logout', async (request, reply) => {
    await destroySession(reply, request, 'user');
    return reply.send({ ok: true });
  });

  app.post('/api/auth/admin/logout', async (request, reply) => {
    await destroySession(reply, request, 'admin');
    return reply.send({ ok: true });
  });

  app.get('/api/auth/me', async (request, reply) => {
    const user = await lookupSessionUser(request, 'user');
    const adminUser = await lookupSessionUser(request, 'admin');
    return reply.send({
      user,
      hasAdminSession: Boolean(adminUser && adminUser.role === 'admin'),
      adminUser,
    });
  });

  app.patch('/api/auth/preferences', { preHandler: [requireUser] }, async (request, reply) => {
    const parsed = preferencesSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Preferensi tidak valid.' });
    }
    const user = request.authUser!;
    const themeId = parsed.data.themeId ?? user.themeId;
    const languageCode = parsed.data.languageCode ?? user.languageCode;

    await pool.query(
      `INSERT INTO user_preferences (user_id, theme_id, language_code, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         theme_id = EXCLUDED.theme_id,
         language_code = EXCLUDED.language_code,
         updated_at = NOW()`,
      [user.id, themeId, languageCode],
    );

    return reply.send({ themeId, languageCode });
  });
}
