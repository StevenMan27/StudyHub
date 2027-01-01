import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../env.js';

export const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.docx',
  '.pptx',
  '.xlsx',
  '.zip',
  '.rar',
  '.txt',
  '.pka',
  '.sql',
  '.java',
  '.py',
  '.c',
  '.h',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

export const MAX_UPLOAD_BYTES = 45 * 1024 * 1024;

function sanitizeSlug(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'umum';
}

function sanitizeDisplayName(raw: string): string {
  return path
    .basename(raw)
    .replace(/[\r\n\t<>:"/\\|?*]/g, '_')
    .trim()
    .slice(0, 140) || 'modul';
}

export function validateMagicBytes(ext: string, buffer: Buffer): boolean {
  if (buffer.length === 0) return false;
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.png') {
    return buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === '.webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (ext === '.zip' || ext === '.docx' || ext === '.pptx' || ext === '.xlsx') {
    return buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b;
  }
  return true;
}

export function resolveSafeUploadPath(relativePath: string): string | null {
  const cleaned = relativePath.replace(/^[/\\]+/, '');
  const resolved = path.resolve(env.uploadRoot, cleaned);
  if (!resolved.startsWith(env.uploadRoot + path.sep) && resolved !== env.uploadRoot) {
    return null;
  }
  return resolved;
}

export function persistUploadedFile(params: {
  courseSlug: string;
  weekNumber: number;
  moduleType: 'teori' | 'praktikum';
  originalFilename: string;
  buffer: Buffer;
}): { relativePath: string; displayName: string; ext: string } {
  const displayName = sanitizeDisplayName(params.originalFilename);
  const ext = path.extname(displayName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(`Ekstensi file ${ext || '(kosong)'} tidak diizinkan.`);
  }
  if (params.buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Ukuran file melebihi batas maksimum 45 MB.');
  }
  if (!validateMagicBytes(ext, params.buffer)) {
    throw new Error('Isi biner file tidak cocok dengan ekstensi yang dinyatakan.');
  }

  const courseSafe = sanitizeSlug(params.courseSlug);
  const weekSafe = `week-${String(Math.max(1, Math.min(16, params.weekNumber))).padStart(2, '0')}`;
  const storedName = `${crypto.randomUUID()}${ext}`;
  const relativePath = path.posix.join(courseSafe, weekSafe, params.moduleType, storedName);
  const absPath = resolveSafeUploadPath(relativePath);
  if (!absPath) {
    throw new Error('Path unggahan tidak valid.');
  }

  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  fs.writeFileSync(absPath, params.buffer);
  return { relativePath, displayName, ext };
}
