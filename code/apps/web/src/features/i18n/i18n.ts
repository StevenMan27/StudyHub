import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resolveStaticUrl } from '../../utils/baseUrl';

export const LANG_STORAGE_KEY = 'sem3_lang_v1';

const FALLBACK_ID = {
  brand: { name: 'StudyHub', short: 'StudyHub', tagline: 'Materi Kuliah & Kuis Terpadu' },
  nav: {
    home: 'Beranda',
    courses: 'Mata Kuliah',
    coursesShort: 'Matkul',
    quiz: 'Kuis',
    downloads: 'Unduhan',
    progress: 'Progres',
    settings: 'Atur',
    settingsTitle: 'Pengaturan Tema & Bahasa',
    skipToContent: 'Loncat ke konten utama',
    backToTop: 'Kembali ke atas',
  },
  search: {
    label: 'Cari mata kuliah, week, atau topik',
    placeholder: 'Cari mata kuliah, week, atau topik...',
    empty: 'Tidak ditemukan hasil untuk kata kunci tersebut.',
    loading: 'Memuat indeks pencarian...',
    hint: 'Klik di luar untuk menutup otomatis.',
  },
  settings: {
    subtitle: 'Satu panel untuk 24 tema warna Liquid Glass (10 Terang, 4 Senja, 10 Gelap) dan Top 100 bahasa dunia.',
    themesHeading: 'Tema Warna (24 Tema)',
    lightMode: 'Terang (10)',
    sunsetMode: 'Senja (4)',
    darkMode: 'Gelap (10)',
    quickToggle: 'Ganti Mode Terang / Senja / Gelap',
    languageHeading: 'Bahasa Portal (Top 100)',
    languageSearchPlaceholder: 'Cari nama bahasa atau kode ISO...',
    noLanguageMatch: 'Bahasa tidak ditemukan.',
  },
  hero: {
    titleLine: 'Portal Materi & Kuis Semester 3',
    description: 'Akses terstruktur 8 mata kuliah Semester 3 (105 minggu aktif), pemisahan tegas Teori dan Praktikum, unduhan file modul asli satu klik, kuis 5 level tanpa toleransi typo, dan 24 tema Liquid Glass.',
    ctaCourses: 'Jelajahi 8 Mata Kuliah',
    ctaQuiz: 'Mulai Kuis Sekarang',
    panelTitle: 'Ringkasan Arsip Semester 3',
    panelSubtitle: 'Data terverifikasi dari repositori lokal (100% statis)',
  },
  kpi: {
    totalCourses: 'Total Mata Kuliah',
    modulesDone: 'Modul Dipelajari',
    quizzesDone: 'Kuis Diselesaikan',
    avgScore: 'Rata-rata Skor Kuis',
    sparklineTitle: 'Tren Skor Kuis per Sesi',
    sparklineEmpty: 'Belum ada riwayat kuis tersimpan. Selesaikan satu sesi kuis untuk melihat tren.',
  },
  filters: {
    all: 'Semua',
    coding: 'Coding',
    codingLight: 'Coding Ringan',
    nonCoding: 'Non-Coding',
    incomplete: 'Belum Selesai',
    inProgress: 'Sedang Dipelajari',
    done: 'Selesai',
    allWeeks: 'Semua Week',
    hasTheory: 'Ada Teori',
    hasPractice: 'Ada Praktikum',
    unread: 'Belum Dibaca',
    correct: 'Benar',
    wrong: 'Salah',
  },
  actions: {
    openMaterial: 'Buka Materi',
    courseQuiz: 'Kuis Matkul',
    weekQuiz: 'Kuis Week Ini',
    moduleQuiz: 'Kuis Modul Ini',
    readTheory: 'Baca Modul Teori',
    openPractice: 'Buka Arahan Praktikum',
    markComplete: 'Tandai Sudah Dipelajari',
    completed: 'Sudah Dipelajari',
    downloadModule: 'Unduh Modul Asli',
    openDriveLink: 'Unduh via Google Drive',
    startQuiz: 'Mulai Kuis Sekarang',
    resumeQuiz: 'Lanjutkan Sesi',
    openReview: 'Buka Pembahasan Lagi',
    retakeQuiz: 'Ulangi Kuis',
    prevWeek: 'Week Sebelumnya',
    nextWeek: 'Week Berikutnya',
    backHome: 'Kembali ke Beranda',
    openCatalog: 'Buka Katalog Matkul',
    openDownloads: 'Buka Pusat Unduhan',
    exportJson: 'Export Backup (.json)',
    importJson: 'Import Backup (.json)',
    resetData: 'Reset Data',
    copyCode: 'Salin',
    copied: 'Tersalin',
  },
  reader: {
    theoryTab: 'Teori',
    practiceTab: 'Praktikum',
    workedExamples: 'Pengerjaan Soal & Pembahasan Materi',
    objectives: 'Tujuan Pembelajaran',
    analogy: 'Analogi Nyata',
    prerequisites: 'Prasyarat & Tools',
    labSteps: 'Arahan Langkah Kerja Praktikum',
    expectedOutput: 'Ekspektasi Output',
    checklist: 'Checklist Pengerjaan Interaktif',
    downloadZoneTitle: 'Direct Download Modul Asli',
    downloadZoneSubtitle: 'File asli diunduh langsung ke perangkat Anda melalui Fetch-Blob.',
    toc: 'Daftar Isi',
  },
  quiz: {
    hubTitle: 'Pusat Kuis Semester 3',
    hubSubtitle: 'Pilih cakupan ujian, target mata kuliah atau minggu, dan 5 tingkat kesulitan.',
    stepScope: 'Langkah 1: Pilih Cakupan Mode',
    stepTarget: 'Langkah 2: Pilih Target',
    stepLevel: 'Langkah 3: Pilih 5 Level Kesulitan',
    scopeModule: 'Per Modul',
    scopeWeek: 'Per Week',
    scopeSemester: 'Per Semester',
    strictRule: 'Validasi ketik bersifat case-insensitive tanpa toleransi typo (1 karakter salah dinilai salah). Kunci jawaban dan pembahasan hanya dibuka setelah seluruh soal disubmit.',
    savedLocal: 'Jawaban tersimpan otomatis di localStorage dan sessionStorage',
    lineInputLabel: 'Input 1: Pada baris ke-berapa error terjadi?',
    reasonInputLabel: 'Input 2: Apa yang salah pada baris tersebut?',
    fillBlankLabel: 'Ketik potongan kode yang tepat untuk baris kosong:',
    reviewTitle: 'Evaluasi & Pembahasan Lengkap',
    userAnswer: 'Jawaban Asli Pengguna',
    answerKey: 'Kunci Jawaban Baku',
    whyCorrect: 'Mengapa Kunci Jawaban Benar',
    whyWrong: 'Mengapa Jawaban Pengguna Salah',
  },
  footer: {
    copyright: '© 2026 Christian Steven Manurung (StevenMan27). Seluruh hak cipta dilindungi.',
    quickNav: 'Mata Kuliah',
    quizModes: 'Mode Kuis',
  },
};

i18n.use(initReactI18next).init({
  lng: 'id',
  fallbackLng: 'id',
  interpolation: { escapeValue: false },
  resources: {
    id: { translation: FALLBACK_ID },
  },
});

const loadedCodes = new Set<string>(['id']);

export async function loadLocaleBundle(code: string): Promise<void> {
  if (loadedCodes.has(code)) return;
  const response = await fetch(resolveStaticUrl(`locales/${code}.json`));
  if (!response.ok) return;
  const data = (await response.json()) as Record<string, unknown>;
  i18n.addResourceBundle(code, 'translation', data, true, true);
  loadedCodes.add(code);
}

export default i18n;
