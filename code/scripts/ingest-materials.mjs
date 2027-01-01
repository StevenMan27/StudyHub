import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const CODE_ROOT = path.resolve(SCRIPT_DIR, '..');
const STUDYHUB_ROOT = path.resolve(CODE_ROOT, '..');
const COURSE_ROOT = path.join(STUDYHUB_ROOT, 'Semester 3');
const OUT_MODULES = path.join(CODE_ROOT, 'apps', 'web', 'public', 'modules');
const OUT_MANIFEST = path.join(CODE_ROOT, 'apps', 'web', 'src', 'data', 'downloads.manifest.json');

const DRIVE_APK_URL =
  'https://drive.google.com/file/d/1vcuCa-9WqsTKMQDl0VUojEc-RLl_j1L4/view?usp=drivesdk';

const COURSE_FOLDERS = [
  { folder: 'ALSTRUDAT - Algoritma dan Struktur Data', slug: 'alstrudat' },
  { folder: 'CERTAN - Pengenalan Kecerdasan Buatan', slug: 'certan' },
  { folder: 'ING II - Bahasa Inggris II', slug: 'ing-ii' },
  { folder: 'JARKOM - Jaringan Komputer', slug: 'jarkom' },
  { folder: 'LOGIN - Logika Informatika', slug: 'login' },
  { folder: 'PAP - Perancangan Antarmuka Pengguna', slug: 'pap' },
  { folder: 'PBO - Pemrograman Berorientasi Objek', slug: 'pbo' },
  { folder: 'SBD - Sistem Basis Data', slug: 'sbd' },
];

const NESTED_REPO_NAMES = new Set(['30-days-of-python', 'CCNA-1-Lab-v7', 'pbo-trpl-2026']);

function cleanFileName(name) {
  return name
    .normalize('NFKD')
    .replace(/[^\w.\-() ]+/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const buf = fs.readFileSync(filePath);
  hash.update(buf);
  return hash.digest('hex');
}

function walkFiles(dir, out = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.git' || NESTED_REPO_NAMES.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function countExtInDir(dir, ext) {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && path.extname(e.name).toLowerCase() === ext).length;
  } catch {
    return 0;
  }
}

fs.rmSync(OUT_MODULES, { recursive: true, force: true });
fs.mkdirSync(OUT_MODULES, { recursive: true });

const seenHashes = new Set();
const manifest = [];
const perCourseStats = {};
let totalBytes = 0;
let skippedDups = 0;
let skippedCanva = 0;
let skippedRedundantPptx = 0;
let over50Mb = [];

for (const { folder, slug } of COURSE_FOLDERS) {
  const courseDir = path.join(COURSE_ROOT, folder);
  if (!fs.existsSync(courseDir)) continue;

  const files = walkFiles(courseDir);
  // Pre-collect PDF stems per directory so we avoid copying duplicate large Canva PPTX when PDF exists
  const pdfStemsByDir = new Map();
  for (const file of files) {
    if (path.extname(file).toLowerCase() === '.pdf') {
      const dir = path.dirname(file);
      const stem = path.basename(file, path.extname(file)).toLowerCase();
      if (!pdfStemsByDir.has(dir)) pdfStemsByDir.set(dir, new Set());
      pdfStemsByDir.get(dir).add(stem);
    }
  }

  let copiedCount = 0;
  let courseBytes = 0;

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const relFromCourse = path.relative(courseDir, file);
    const parts = relFromCourse.split(path.sep);
    const dir = path.dirname(file);
    const stem = path.basename(file, ext).toLowerCase();

    // Parse week number
    const weekPart = parts.find((p) => /^Week\s*\d+/i.test(p)) || '';
    const weekMatch = weekPart.match(/(\d+)/);
    const weekNumber = weekMatch ? Number(weekMatch[1]) : 1;
    const weekFolder = `week-${String(weekNumber).padStart(2, '0')}`;

    // Parse module type (teori vs praktikum)
    const lowerParts = parts.map((p) => p.toLowerCase());
    const moduleType = lowerParts.includes('praktikum') ? 'praktikum' : 'teori';

    // Parse session label if present
    const sesiPart = parts.find((p) => /^Sesi\s*\d+/i.test(p));
    const sessionLabel = sesiPart ? sesiPart : undefined;

    // Handle migrated APK Google Drive link shortcuts cleanly
    if (ext === '.url' && path.basename(file).toLowerCase().includes('generasi-sehat')) {
      const id = `${slug}-w${String(weekNumber).padStart(2, '0')}-${sessionLabel ? sessionLabel.replace(/\s+/g, '').toLowerCase() : 'main'}-apk`;
      manifest.push({
        kind: 'external_drive',
        id,
        displayName: 'generasi-sehat.apk',
        url: DRIVE_APK_URL,
        extension: '.apk',
        sizeBytes: 64809987,
        note: 'Dialihkan ke tautan Google Drive resmi agar lolos batas repositori GitHub dan hosting statis.',
        courseSlug: slug,
        weekNumber,
        moduleType,
        ...(sessionLabel ? { sessionLabel } : {}),
      });
      continue;
    }
    if (ext === '.url') continue;

    // Skip Canva PNG/SVG slide dumps (>=5 images in same folder in PAP/PBO)
    if ((slug === 'pap' || slug === 'pbo') && (ext === '.png' || ext === '.svg')) {
      if (countExtInDir(dir, ext) >= 5) {
        skippedCanva++;
        continue;
      }
    }

    // Skip duplicate .pptx when matching .pdf exists in same directory (only in PAP/PBO Canva pairs)
    if ((slug === 'pap' || slug === 'pbo') && ext === '.pptx') {
      const stems = pdfStemsByDir.get(dir);
      if (stems && stems.has(stem)) {
        skippedRedundantPptx++;
        continue;
      }
    }

    const stat = fs.statSync(file);
    if (stat.size > 50 * 1024 * 1024) {
      over50Mb.push({ file: relFromCourse, sizeMb: +(stat.size / 1048576).toFixed(2) });
      continue;
    }

    const hash = sha256File(file);
    if (seenHashes.has(hash)) {
      skippedDups++;
      continue;
    }
    seenHashes.add(hash);

    const cleaned = cleanFileName(path.basename(file));
    const destDir = path.join(OUT_MODULES, slug, weekFolder, moduleType);
    fs.mkdirSync(destDir, { recursive: true });
    let finalName = cleaned;
    let suffix = 2;
    while (fs.existsSync(path.join(destDir, finalName))) {
      const e = path.extname(cleaned);
      const b = path.basename(cleaned, e);
      finalName = `${b}_${suffix}${e}`;
      suffix++;
    }
    const destPath = path.join(destDir, finalName);
    fs.copyFileSync(file, destPath);

    const relativeModulePath = `${slug}/${weekFolder}/${moduleType}/${finalName}`;
    const id = `${slug}-w${String(weekNumber).padStart(2, '0')}-${moduleType}-${copiedCount + 1}`;
    manifest.push({
      kind: 'local_static',
      id,
      displayName: path.basename(file),
      relativeModulePath,
      extension: ext || '.bin',
      sizeBytes: stat.size,
      courseSlug: slug,
      weekNumber,
      moduleType,
      ...(sessionLabel ? { sessionLabel } : {}),
    });

    copiedCount++;
    courseBytes += stat.size;
    totalBytes += stat.size;
  }

  perCourseStats[slug] = {
    files: copiedCount,
    sizeMb: +(courseBytes / 1048576).toFixed(2),
  };
}

manifest.sort((a, b) => {
  if (a.courseSlug !== b.courseSlug) return a.courseSlug.localeCompare(b.courseSlug);
  if (a.weekNumber !== b.weekNumber) return a.weekNumber - b.weekNumber;
  if (a.moduleType !== b.moduleType) return a.moduleType.localeCompare(b.moduleType);
  return a.displayName.localeCompare(b.displayName);
});

fs.mkdirSync(path.dirname(OUT_MANIFEST), { recursive: true });
fs.writeFileSync(OUT_MANIFEST, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log('=== INGESTION COMPLETE ===');
for (const [slug, stats] of Object.entries(perCourseStats)) {
  console.log(`  ${slug.padEnd(10)} | ${String(stats.files).padStart(3)} files | ${String(stats.sizeMb).padStart(6)} MB`);
}
console.log(`TOTAL STATIC MODULES: ${(totalBytes / 1048576).toFixed(2)} MB (${manifest.length} manifest entries including Drive links)`);
console.log(`Skipped: duplicates=${skippedDups}, canva_images=${skippedCanva}, redundant_pptx_with_pdf=${skippedRedundantPptx}`);
console.log(`Files > 50 MB: ${over50Mb.length}`);
