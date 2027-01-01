import type { FastifyReply, FastifyRequest } from 'fastify';
import type { PublicUser, ThemeId, UserRole, UserStatus } from '@s3/shared';
import { env } from '../env.js';
import { pool } from '../db/pool.js';
import { generateSessionToken, hashSessionToken } from './crypto.js';

export const USER_COOKIE_NAME = 's3_user_sid';
export const ADMIN_COOKIE_NAME = 's3_admin_sid';

const USER_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ADMIN_TTL_MS = 4 * 60 * 60 * 1000;

interface SessionRow {
  session_id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: UserRole;
  status: UserStatus;
  theme_id: ThemeId;
  language_code: string;
  created_at: Date;
  last_login_at: Date | null;
}

function mapUser(row: SessionRow): PublicUser {
  return {
    id: row.user_id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    status: row.status,
    themeId: row.theme_id ?? 'glacier-light',
    languageCode: row.language_code ?? 'id',
    createdAt: row.created_at.toISOString(),
    lastLoginAt: row.last_login_at ? row.last_login_at.toISOString() : null,
  };
}

export async function createSession(
  reply: FastifyReply,
  request: FastifyRequest,
  userId: string,
  scope: 'user' | 'admin',
): Promise<void> {
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const ttlMs = scope === 'admin' ? ADMIN_TTL_MS : USER_TTL_MS;
  const expiresAt = new Date(Date.now() + ttlMs);

  await pool.query(
    `INSERT INTO sessions (user_id, token_hash, session_scope, ip_address, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      userId,
      tokenHash,
      scope,
      request.ip,
      String(request.headers['user-agent'] ?? '').slice(0, 260),
      expiresAt,
    ],
  );

  const cookieName = scope === 'admin' ? ADMIN_COOKIE_NAME : USER_COOKIE_NAME;
  reply.setCookie(cookieName, rawToken, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: scope === 'admin' ? 'strict' : 'lax',
    path: '/',
    maxAge: Math.floor(ttlMs / 1000),
    expires: expiresAt,
  });
}

export async function destroySession(
  reply: FastifyReply,
  request: FastifyRequest,
  scope: 'user' | 'admin',
): Promise<void> {
  const cookieName = scope === 'admin' ? ADMIN_COOKIE_NAME : USER_COOKIE_NAME;
  const rawToken = request.cookies[cookieName];
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await pool.query('DELETE FROM sessions WHERE token_hash = $1 AND session_scope = $2', [tokenHash, scope]);
  }
  reply.clearCookie(cookieName, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: scope === 'admin' ? 'strict' : 'lax',
    path: '/',
  });
}

export async function lookupSessionUser(
  request: FastifyRequest,
  scope: 'user' | 'admin',
): Promise<PublicUser | null> {
  const cookieName = scope === 'admin' ? ADMIN_COOKIE_NAME : USER_COOKIE_NAME;
  const rawToken = request.cookies[cookieName];
  if (!rawToken || rawToken.length < 20) return null;

  const tokenHash = hashSessionToken(rawToken);
  const res = await pool.query<SessionRow>(
    `SELECT s.id AS session_id, u.id AS user_id, u.email, u.full_name, u.role, u.status,
            COALESCE(p.theme_id, 'glacier-light') AS theme_id,
            COALESCE(p.language_code, 'id') AS language_code,
            u.created_at, u.last_login_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN user_preferences p ON p.user_id = u.id
      WHERE s.token_hash = $1
        AND s.session_scope = $2
        AND s.expires_at > NOW()
      LIMIT 1`,
    [tokenHash, scope],
  );
  const row = res.rows[0];
  if (!row) return null;
  if (row.status !== 'active') return null;
  if (scope === 'admin' && row.role !== 'admin') return null;
  return mapUser(row);
}
