import type { CourseDetailData, DownloadAsset, PracticeSession, WeekSlot } from '../../types';
import rawManifest from '../downloads.manifest.json';

const ALL_DOWNLOADS = rawManifest as DownloadAsset[];

export interface CuratedWeekSeed {
  weekNumber: number;
  title: string;
  summary: string;
  hasTheory: boolean;
  hasPractice: boolean;
  objectives: string[];
  analogy: string;
  conceptParagraphs: string[];
  codeBlock?: { language: string; filename?: string; code: string };
  katexBlocks?: string[];
  workedQuestion: string;
  workedSteps: string[];
  workedAnswer: string;
  workedExplanation: string;
  practicePrereqs?: string[];
  practiceSteps?: Array<{ title: string; instruction: string; command?: { language: string; code: string }; expectedOutput?: string }>;
  practiceOutcome?: string[];
  checklist?: string[];
}

export function getDownloadsForCourseWeek(
  courseSlug: string,
  weekNumber: number,
  moduleType: 'teori' | 'praktikum',
): DownloadAsset[] {
  return ALL_DOWNLOADS.filter(
    (item) =>
      item.courseSlug === courseSlug &&
      item.weekNumber === weekNumber &&
      item.moduleType === moduleType,
  );
}

export function getAllDownloads(): DownloadAsset[] {
  return ALL_DOWNLOADS;
}

export function buildCourseDetail(courseSlug: string, seeds: CuratedWeekSeed[]): CourseDetailData {
  const seedMap = new Map<number, CuratedWeekSeed>(seeds.map((s) => [s.weekNumber, s]));
  const weeks: WeekSlot[] = [];

  for (let w = 1; w <= 16; w++) {
    const seed = seedMap.get(w);
    const theoryDownloads = getDownloadsForCourseWeek(courseSlug, w, 'teori');
    const practiceDownloads = getDownloadsForCourseWeek(courseSlug, w, 'praktikum');

    if (w === 8 && !seed && theoryDownloads.length === 0 && practiceDownloads.length === 0) {
      weeks.push({
        weekNumber: w,
        title: 'Ujian Tengah Semester (UTS)',
        status: 'uts',
        theory: null,
        practice: null,
        summary: 'Pekan UTS tidak memiliki berkas modul baru. Gunakan minggu ini untuk meninjau ulang Week 1-7 dan mengerjakan kuis latihan.',
      });
      continue;
    }

    if (w === 16 && !seed && theoryDownloads.length === 0 && practiceDownloads.length === 0) {
      weeks.push({
        weekNumber: w,
        title: 'Ujian Akhir Semester (UAS)',
        status: 'uas',
        theory: null,
        practice: null,
        summary: 'Pekan UAS tidak memiliki berkas modul baru. Gunakan kuis cakupan Per Semester untuk persiapan akhir.',
      });
      continue;
    }

    if (!seed && theoryDownloads.length === 0 && practiceDownloads.length === 0) {
      weeks.push({
        weekNumber: w,
        title: `Week ${String(w).padStart(2, '0')} (Belum Tersedia)`,
        status: 'empty',
        theory: null,
        practice: null,
        summary: `Tidak ada file materi untuk Week ${w} pada arsip lokal mata kuliah ini.`,
      });
      continue;
    }

    const weekTitle = seed?.title ?? `Topik Perkuliahan Week ${w}`;
    const hasTheory = (seed?.hasTheory ?? false) || theoryDownloads.length > 0;
    const hasPractice = (seed?.hasPractice ?? false) || practiceDownloads.length > 0;

    // Group practice downloads by session label (e.g. Sesi 1, Sesi 2, Sesi 3)
    const sessionLabels = Array.from(
      new Set(
        practiceDownloads
          .map((d) => d.sessionLabel || 'Sesi 2')
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
      ),
    );
    const effectiveLabels = sessionLabels.length > 0 ? sessionLabels : ['Sesi 2'];

    const sessions: PracticeSession[] = effectiveLabels.map((label, sIdx) => {
      const sesiKey = label.toLowerCase().replace(/\s+/g, '-');
      const sessionFiles = practiceDownloads.filter((d) => (d.sessionLabel || 'Sesi 2') === label);
      const stepsSource = seed?.practiceSteps ?? [
        {
          title: 'Siapkan lingkungan dan berkas panduan',
          instruction: `Unduh seluruh file panduan ${label} pada bagian paling bawah halaman ini dan buka sesuai aplikasi pendukung mata kuliah.`,
        },
        {
          title: 'Jalankan instruksi kerja secara berurutan',
          instruction: `Ikuti setiap tahapan praktikum untuk topik ${weekTitle} dan dokumentasikan hasil pengamatan atau tangkapan layar eksekusi.`,
        },
        {
          title: 'Verifikasi output dan rapikan dokumentasi',
          instruction: 'Pastikan hasil akhir memenuhi kriteria ekspektasi output sebelum menandai seluruh item checklist selesai.',
        },
      ];

      return {
        sessionId: sesiKey,
        label,
        title: `${weekTitle} (${label})`,
        objectives: [
          `Menyelesaikan latihan operasional ${label} untuk topik ${weekTitle}.`,
          'Memverifikasi keluaran kerja sesuai standar praktikum Semester 3.',
        ],
        prerequisites: seed?.practicePrereqs ?? ['Perangkat laptop dengan perangkat lunak praktikum terpasang', 'File panduan modul asli pada zona unduhan'],
        steps: stepsSource.map((step, i) => ({
          stepNumber: i + 1,
          title: step.title,
          instruction: step.instruction,
          commandOrCode: step.command,
          expectedOutput: step.expectedOutput,
        })),
        checklistItems: (seed?.checklist ?? [
          `Unduh dan buka file panduan ${label}`,
          'Kerjakan seluruh langkah instruksi secara berurutan',
          'Verifikasi output sesuai ekspektasi praktikum',
          'Simpan bukti pengerjaan dan catatan evaluasi',
        ]).map((text, idx) => ({
          id: `${courseSlug}-w${w}-${sesiKey}-c${idx + 1}`,
          label: sIdx > 0 && idx === 0 ? `Unduh panduan lanjutan ${label}` : text,
        })),
        expectedOutcome: seed?.practiceOutcome ?? [
          `Seluruh langkah kerja ${label} berjalan tanpa kesalahan.`,
          'Hasil uji dan dokumentasi siap dipresentasikan atau dikumpulkan.',
        ],
        downloads: sessionFiles.length > 0 ? sessionFiles : sIdx === 0 ? practiceDownloads : [],
      };
    });

    weeks.push({
      weekNumber: w,
      title: weekTitle,
      status: 'active',
      summary: seed?.summary ?? `Materi terstruktur Week ${w} mencakup referensi asli dan latihan terarah.`,
      theory: hasTheory
        ? {
            weekNumber: w,
            title: weekTitle,
            learningObjectives: seed?.objectives ?? [`Memahami konsep utama ${weekTitle}.`, `Menerapkan konsep pada pengerjaan soal terstruktur Week ${w}.`],
            summary: seed?.summary ?? `Pembahasan konsep inti dan contoh pengerjaan soal Week ${w}.`,
            sections: [
              {
                id: `w${w}-konsep`,
                heading: 'Konsep Inti',
                bodyParagraphs: seed?.conceptParagraphs ?? [
                  `Modul ini merangkum inti pembahasan ${weekTitle} berdasarkan berkas kuliah asli Week ${w}.`,
                ],
                analogy: seed?.analogy,
                codeBlock: seed?.codeBlock,
                katexBlocks: seed?.katexBlocks,
              },
            ],
            workedExamples: [
              {
                id: `w${w}-ex-1`,
                question: seed?.workedQuestion ?? `Jelaskan alur penyelesaian utama pada topik ${weekTitle}.`,
                codeSnippet: seed?.codeBlock,
                mathFormula: seed?.katexBlocks?.[0],
                steps: seed?.workedSteps ?? [
                  'Identifikasi input, batasan masalah, dan prinsip dasar yang digunakan.',
                  'Terapkan rumus atau aturan secara sistematis langkah demi langkah.',
                  'Periksa kembali hasil terhadap kasus uji atau syarat awal.',
                ],
                finalAnswer: seed?.workedAnswer ?? `Hasil terverifikasi sesuai konsep baku ${weekTitle}.`,
                explanation: seed?.workedExplanation ?? 'Penyelesaian mengikuti definisi dan praktik terbaik yang sudah dikoreksi secara presisi.',
              },
            ],
            downloads: theoryDownloads,
          }
        : null,
      practice: hasPractice
        ? {
            weekNumber: w,
            title: weekTitle,
            sessions,
          }
        : null,
    });
  }

  return { courseSlug, weeks };
}
