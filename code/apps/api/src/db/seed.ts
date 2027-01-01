import fs from 'node:fs';
import path from 'node:path';
import type { CourseMetadata, DownloadAsset, QuizQuestion } from '@s3/shared';
import { env } from '../env.js';
import { pool } from './pool.js';
import { hashPassword } from '../security/crypto.js';
import { splitQuestionForDb } from '../services/quizMapper.js';

const DEFAULT_SEMESTERS = [
  { number: 1, slug: 'semester-1', title: 'Semester 1', subtitle: 'Fondasi Informatika & Dasar Pemrograman', status: 'upcoming', accentHue: 205 },
  { number: 2, slug: 'semester-2', title: 'Semester 2', subtitle: 'Struktur Dasar & Matematika Diskrit', status: 'upcoming', accentHue: 192 },
  { number: 3, slug: 'semester-3', title: 'Semester 3', subtitle: '8 Mata Kuliah Aktif (105 Minggu Terkurasi)', status: 'active', accentHue: 217 },
  { number: 4, slug: 'semester-4', title: 'Semester 4', subtitle: 'Arsitektur & Rekayasa Perangkat Lunak', status: 'upcoming', accentHue: 245 },
  { number: 5, slug: 'semester-5', title: 'Semester 5', subtitle: 'Sistem Terdistribusi & Kecerdasan Lanjut', status: 'upcoming', accentHue: 270 },
  { number: 6, slug: 'semester-6', title: 'Semester 6', subtitle: 'Keamanan, Cloud & Integrasi Enterprise', status: 'upcoming', accentHue: 162 },
  { number: 7, slug: 'semester-7', title: 'Semester 7', subtitle: 'Riset Terapan & Kerja Praktik', status: 'upcoming', accentHue: 28 },
  { number: 8, slug: 'semester-8', title: 'Semester 8', subtitle: 'Tugas Akhir & Publikasi Ilmiah', status: 'upcoming', accentHue: 342 },
];

interface SeedSnapshot {
  courses: CourseMetadata[];
  questions: QuizQuestion[];
}

async function seed(): Promise<void> {
  // 1. Semesters 1-8
  for (const s of DEFAULT_SEMESTERS) {
    await pool.query(
      `INSERT INTO semesters (number, slug, title, subtitle, status, accent_hue)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (number) DO NOTHING`,
      [s.number, s.slug, s.title, s.subtitle, s.status, s.accentHue],
    );
  }

  // 2. Courses & Quiz Questions from seed snapshot JSON (generated from apps/web/src/data)
  const snapshotPath = path.join(env.repoRoot, 'apps', 'api', 'src', 'db', 'seed-data.json');
  if (fs.existsSync(snapshotPath)) {
    const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8')) as SeedSnapshot;

    for (const c of snapshot.courses) {
      await pool.query(
        `INSERT INTO courses (slug, semester_number, acronym, code, title, category, coding_intensity, programming_languages, active_weeks, summary, topics)
         VALUES ($1, 3, $2, $3, $4, $5, $6, $7::text[], $8::smallint[], $9, $10::text[])
         ON CONFLICT (slug) DO UPDATE SET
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
        [
          c.slug,
          c.acronym,
          c.code,
          c.title,
          c.category,
          c.codingIntensity,
          c.programmingLanguages,
          c.activeWeeks,
          c.summary,
          c.topics,
        ],
      );
    }

    for (const q of snapshot.questions) {
      const { payload, answerKey } = splitQuestionForDb(q);
      await pool.query(
        `INSERT INTO quiz_questions (id, course_slug, week_number, module_type, difficulty, kind, prompt, payload_json, answer_key_json, explanation_why_correct, explanation_why_wrong)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10, $11)
         ON CONFLICT (id) DO NOTHING`,
        [
          q.id,
          q.courseSlug,
          q.weekNumber,
          q.moduleType,
          q.difficulty,
          q.kind,
          q.prompt,
          JSON.stringify(payload),
          JSON.stringify(answerKey),
          q.explanationWhyCorrect,
          q.explanationWhyWrong,
        ],
      );
    }
    console.log(`Seed katalog selesai: ${snapshot.courses.length} matkul, ${snapshot.questions.length} soal.`);
  } else {
    console.warn('seed-data.json belum ditemukan; jalankan node scripts/sync-seed-data.mjs terlebih dahulu.');
  }

  // 3. Curated Download Manifest
  const manifestPath = path.join(env.repoRoot, 'apps', 'web', 'src', 'data', 'downloads.manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as DownloadAsset[];
    let synced = 0;
    for (const item of manifest) {
      const isDrive = item.kind === 'external_drive';
      await pool.query(
        `INSERT INTO module_downloads (id, course_slug, week_number, module_type, session_label, display_name, kind, relative_path, external_url, extension, size_bytes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.courseSlug,
          item.weekNumber,
          item.moduleType,
          item.sessionLabel ?? null,
          item.displayName,
          item.kind,
          isDrive ? null : item.relativeModulePath,
          isDrive ? item.url : null,
          item.extension,
          item.sizeBytes,
        ],
      );
      synced++;
    }
    console.log(`Seed unduhan selesai: ${synced} entri manifest.`);
  }

  // 4. Initial Admin Account (ONLY from .env, never public register!)
  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    const email = env.ADMIN_EMAIL.trim().toLowerCase();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount === 0) {
      const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
      const inserted = await pool.query<{ id: string }>(
        `INSERT INTO users (email, full_name, password_hash, role, status)
         VALUES ($1, $2, $3, 'admin', 'active')
         RETURNING id`,
        [email, env.ADMIN_NAME, passwordHash],
      );
      const adminId = inserted.rows[0]?.id;
      if (adminId) {
        await pool.query(
          `INSERT INTO user_preferences (user_id, theme_id, language_code)
           VALUES ($1, 'glacier-light', 'id')
           ON CONFLICT (user_id) DO NOTHING`,
          [adminId],
        );
      }
      console.log(`Akun Admin awal dibuat: ${email}`);
    } else {
      console.log(`Akun Admin ${email} sudah ada; dilewati agar password tidak tertimpa.`);
    }
  } else {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD belum diatur di .env; pembuatan akun Admin dilewati.');
  }
}

seed()
  .catch((err: unknown) => {
    console.error('Seed gagal:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
