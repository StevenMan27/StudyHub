import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '../../..');

dotenv.config({ path: path.join(REPO_ROOT, '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().min(10).default('postgresql://postgres:postgres@127.0.0.1:5432/portal_semester'),
  FRONTEND_ORIGINS: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  SESSION_SECRET: z.string().min(16).default('dev-local-only-secret-change-in-production-32chars'),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(10).optional(),
  ADMIN_NAME: z.string().min(2).max(80).default('Christian Steven Manurung'),
  UPLOAD_DIR: z.string().default('./uploads'),
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Konfigurasi environment tidak valid:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

export const env = {
  ...raw,
  isProd: raw.NODE_ENV === 'production',
  trustProxy: raw.TRUST_PROXY === 'true',
  repoRoot: REPO_ROOT,
  uploadRoot: path.isAbsolute(raw.UPLOAD_DIR)
    ? path.resolve(raw.UPLOAD_DIR)
    : path.resolve(REPO_ROOT, raw.UPLOAD_DIR),
  webDistDir: path.join(REPO_ROOT, 'apps', 'web', 'dist'),
  allowedOrigins: raw.FRONTEND_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
};
