import type { FastifyReply, FastifyRequest } from 'fastify';
import type { PublicUser } from '@s3/shared';
import { lookupSessionUser } from './sessions.js';
import { logSecurityEvent } from './audit.js';

declare module 'fastify' {
  interface FastifyRequest {
    authUser: PublicUser | null;
    adminUser: PublicUser | null;
  }
}

export async function attachOptionalUser(request: FastifyRequest): Promise<void> {
  request.authUser = await lookupSessionUser(request, 'user');
  request.adminUser = await lookupSessionUser(request, 'admin');
}

export async function requireUser(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const user = await lookupSessionUser(request, 'user');
  if (!user) {
    reply.code(401).send({ error: 'Silakan masuk terlebih dahulu.' });
    return;
  }
  request.authUser = user;
}

export async function requireAdmin(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const admin = await lookupSessionUser(request, 'admin');
  if (!admin || admin.role !== 'admin') {
    await logSecurityEvent({
      userId: request.authUser?.id ?? null,
      emailAttempt: request.authUser?.email ?? null,
      eventType: 'admin_route_denied',
      severity: 'warn',
      ipAddress: request.ip,
      userAgent: String(request.headers['user-agent'] ?? ''),
      details: { method: request.method, url: request.url },
    });
    reply.code(403).send({ error: 'Akses ditolak. Diperlukan sesi administrator resmi.' });
    return;
  }
  request.adminUser = admin;
}
