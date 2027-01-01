import type { SecuritySeverity } from '@s3/shared';
import { pool } from '../db/pool.js';

export async function logActivity(params: {
  userId: string;
  eventType:
    | 'module_completed'
    | 'module_uncompleted'
    | 'checklist_toggled'
    | 'download'
    | 'quiz_started'
    | 'quiz_submitted'
    | 'preferences_updated'
    | 'login'
    | 'register';
  entityKey?: string;
  title: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await pool.query(
      `INSERT INTO activity_logs (user_id, event_type, entity_key, title, metadata)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [
        params.userId,
        params.eventType,
        params.entityKey ?? '',
        params.title.slice(0, 180),
        JSON.stringify(params.metadata ?? {}),
      ],
    );
  } catch (err) {
    console.error('Gagal menulis activity_logs:', err instanceof Error ? err.message : err);
  }
}

export async function logSecurityEvent(params: {
  userId?: string | null;
  emailAttempt?: string | null;
  eventType: string;
  severity?: SecuritySeverity;
  ipAddress: string;
  userAgent?: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  try {
    await pool.query(
      `INSERT INTO security_logs (user_id, email_attempt, event_type, severity, ip_address, user_agent, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
      [
        params.userId ?? null,
        params.emailAttempt ? params.emailAttempt.slice(0, 160) : null,
        params.eventType.slice(0, 80),
        params.severity ?? 'info',
        params.ipAddress.slice(0, 64),
        (params.userAgent ?? '').slice(0, 260),
        JSON.stringify(params.details ?? {}),
      ],
    );
  } catch (err) {
    console.error('Gagal menulis security_logs:', err instanceof Error ? err.message : err);
  }
}
