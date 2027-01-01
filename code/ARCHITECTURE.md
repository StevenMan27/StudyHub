# ARCHITECTURE.md

Arsitektur teknis **Portal Materi & Kuis Semester 3** (100% Static Client-Side: TypeScript + React + Vite + Tailwind CSS), mencakup struktur folder modular, peta 10 halaman, kontrak data TypeScript, mesin kuis & persistensi lokal, direct download statis, lazy-load 100 bahasa, serta konfigurasi Dual Static Hosting (GitHub Pages & Microsoft Azure Static Web Apps).

---

## 1. Struktur Folder Proyek (Modular)

```text
Semester_3/
├── .github/
│   └── workflows/
│       └── deploy-gh-pages.yml          # CI/CD otomatis build & deploy GitHub Pages
├── docs/
│   └── wireframes/                      # Wireframe SVG lengkap (Tahap 3)
│       ├── 01-landing-home.svg
│       ├── 02-course-week-map.svg
│       ├── 03-module-reader.svg
│       ├── 04-quiz-arena-review.svg
│       ├── 05-progress-downloads.svg
│       ├── themes-palette-preview.svg   # Pratinjau 15 Tema Warna + Theme Switcher
│       ├── navbar-liquid-gooey-preview.svg # Pratinjau Floating Pill Desktop & Mobile Bottom Gooey Bar
│       ├── mobile/                      # 4 Wireframe khusus Mobile (390px)
│       │   ├── 01-mobile-home-menu.svg
│       │   ├── 02-mobile-course-week.svg
│       │   ├── 03-mobile-module-reader.svg
│       │   └── 04-mobile-quiz-progress.svg
│       └── states/                      # 5 Wireframe + Animasi SVG unik Error & Loading
│           ├── 01-error-404.svg
│           ├── 02-error-runtime-crash.svg
│           ├── 03-error-offline-chunk.svg
│           ├── 04-error-403-file-missing.svg
│           └── 05-loading-animations.svg
├── public/
│   ├── 404.html                         # SPA fallback khusus GitHub Pages
│   ├── staticwebapp.config.json         # Routing, exclude /modules/*, & MIME types Azure
│   ├── search-index.json                # Indeks pencarian Fuse.js hasil pre-build
│   ├── locales/                         # Kamus Top 100 bahasa (lazy-loaded)
│   │   ├── manifest.json                # Daftar 100 kode ISO, native name, direction (ltr/rtl)
│   │   ├── id.json                      # Bahasa Indonesia (default)
│   │   ├── en.json
│   │   └── ... (total 100 file bahasa)
│   └── modules/                         # File modul asli untuk direct download statis
│       └── <course-slug>/
│           └── week-01..16/
│               ├── teori/               # File PDF/DOCX/PPTX modul teori asli
│               └── praktikum/           # File panduan praktikum asli (termasuk sub-sesi)
├── scripts/
│   ├── ingest-materials.ts              # Validasi inventaris modul, kurasi public/modules, cek >50MB
│   ├── build-search-index.ts            # Pre-generate indeks pencarian Fuse.js saat build
│   └── verify-solo-git.sh               # Cek git log & config agar 0 Co-authored-by sebelum push
├── src/
│   ├── app/
│   │   ├── App.tsx                      # Root provider (Lenis + GSAP, i18n, Router, Reduced Motion)
│   │   ├── routes.tsx                   # Definisi seluruh 10 rute dengan React.lazy()
│   │   └── ErrorBoundary.tsx            # Fallback error state informatif
│   ├── styles/
│   │   ├── tokens.css                   # Variabel warna WCAG AA, tipografi multi-skrip, radius, Liquid Glass
│   │   ├── globals.css                  # Base styling, cursor: pointer, :focus-visible, reduced-motion
│   │   ├── search-bar.css               # Pure CSS :focus-within Search Bar (width 100%, 0.3s)
│   │   └── animations.css               # Keyframes marquee, spotlight vars, tilt helpers
│   ├── components/
│   │   ├── layout/                      # FloatingNavbar, MobileBottomGooeyBar, SettingsSheet, Footer, BackToTop, Breadcrumbs
│   │   ├── ui/                          # Button, Badge, Tabs, Card, Modal, Tooltip, EmptyState
│   │   ├── states/                      # Error404Svg, ErrorCrashSvg, ErrorOfflineSvg, ErrorMissingFileSvg, LoadingSvg
│   │   └── animations/                  # Komponen modular untuk 19 efek animasi
│   │       ├── ParallaxHero.tsx
│   │       ├── TextReveal.tsx
│   │       ├── MagneticButton.tsx
│   │       ├── SpotlightCard.tsx
│   │       ├── TiltCard.tsx
│   │       ├── ScrollReveal.tsx
│   │       ├── AnimatedCounter.tsx
│   │       ├── SparklineChart.tsx
│   │       ├── FilterChips.tsx
│   │       ├── SeamlessMarquee.tsx
│   │       ├── StickyStack.tsx
│   │       └── HorizontalShowcase.tsx
│   ├── features/
│   │   ├── courses/                     # Katalog matkul, kartu matkul, peta Week 1-16
│   │   ├── modules/                     # Reader Teori, Arahan Praktikum + Checklist, DirectDownloadBox
│   │   ├── quiz/
│   │   │   ├── engine/                  # normalizeAnswer(), strictGrader(), storagePersistence()
│   │   │   ├── components/              # CodeBlockShiki, ErrorTwoInputCard, FillBlankCodeCard, ReviewPanel
│   │   │   └── hooks/                   # useQuizSession() (auto-save localStorage/sessionStorage)
│   │   ├── search/                      # CssSearchBar (pure CSS :focus-within) + Fuse.js results
│   │   ├── theme/                       # ThemeProvider, ThemeSwitcher (15 tema), themes.registry.ts
│   │   ├── i18n/                        # i18next config, LanguageDropdown (100 bahasa), RTL sync
│   │   └── progress/                    # KPI aggregator, Sparkline history, Export/Import Backup JSON
│   ├── data/
│   │   ├── courses.registry.ts          # Metadata 8 mata kuliah Semester 3 (coding vs non-coding)
│   │   ├── modules/                     # Dynamic import per course (alstrudat.ts .. sbd.ts)
│   │   └── quizzes/                     # Dynamic import bank soal per course & ujian semester
│   ├── types/                           # Interface & discriminated union TypeScript ketat
│   └── utils/                           # downloadFileBlob.ts, baseUrl.ts, formatBytes.ts
├── tests/
│   └── e2e/                             # Suite Playwright + axe-core (desktop & mobile)
├── AGENTS.md
├── SCOPE.md
├── DESIGN_SYSTEM.md
├── ARCHITECTURE.md
├── TASKS.md
├── CHANGELOG.md
├── package.json
├── tsconfig.json
└── vite.config.ts
```

> **Catatan Folder Materi Asli:** 8 folder mata kuliah asli di root (`ALSTRUDAT - ...` hingga `SBD - ...`) tidak diubah. Skrip `scripts/ingest-materials.ts` membaca dari folder sumber secara *read-only* dan menyalin berkas terkurasi ke `public/modules/` (serta menolak nested `.git` dan file > 50 MB).

---

## 2. Peta 10 Halaman (Sitemap) & Strategi Code-Splitting

Seluruh rute dibungkus dengan `React.lazy()` di `src/app/routes.tsx` dan `BrowserRouter` dengan `basename={import.meta.env.BASE_URL}` (menangani sub-path `/Semester_3/` di GitHub Pages dan `/` di Azure Static Web Apps secara identik).

| # | Rute | Halaman | Chunk Lazy | Data Dinamis yang Dimuat |
|---|---|---|---|---|
| 1 | `/` | Beranda / Landing Page | `HomePage` | `courses.registry.ts` + state progres lokal |
| 2 | `/courses` | Katalog Mata Kuliah | `CoursesPage` | `courses.registry.ts` + progres per matkul |
| 3 | `/courses/:courseSlug` | Detail Matkul & Peta Week 1-16 | `CourseDetailPage` | `import(\`../data/modules/${slug}.ts\`)` |
| 4 | `/courses/:courseSlug/week/:weekNumber/:type` | Pembaca Modul Teori & Praktikum | `ModuleReaderPage` | `import(\`../data/modules/${slug}.ts\`)` + Shiki/KaTeX |
| 5 | `/quiz` | Pusat Kuis (Quiz Hub) | `QuizHubPage` | `courses.registry.ts` + indeks sesi aktif `localStorage` |
| 6 | `/quiz/play/:sessionId` | Arena Pengerjaan Kuis | `QuizPlayPage` | `import(\`../data/quizzes/${slug}.ts\`)` + Shiki |
| 7 | `/quiz/review/:sessionId` | Evaluasi & Pembahasan Lengkap | `QuizReviewPage` | Sesi tersimpan (`localStorage`/`sessionStorage`) + bank soal terkait |
| 8 | `/progress` | Dashboard Progres & Riwayat | `ProgressPage` | `localStorage` aggregator + `Recharts` Sparkline |
| 9 | `/downloads` | Pusat Unduhan Modul | `DownloadsPage` | Manifest unduhan statis (`public/modules/` + tautan Drive APK) |
| 10 | `/404` & `*` | Halaman 404 & Fallback | `NotFoundPage` | Shell global + `CssSearchBar` |

---

## 3. Kontrak Data TypeScript (`src/types/`)

### 3.1 Mata Kuliah, Modul & Aset Unduhan (`src/types/course.ts`)
```ts
export type CourseCategory = 'coding' | 'non-coding';
export type CodingIntensity = 'full' | 'light' | 'none';
export type ModuleType = 'teori' | 'praktikum';

export interface CourseMetadata {
  slug: string; // 'alstrudat' | 'certan' | 'ing-ii' | 'jarkom' | 'login' | 'pap' | 'pbo' | 'sbd'
  acronym: string;
  code: string; // kode numerik resmi (4142106, 1032101, 4142104, 4142103) atau akronim (ALSTRUDAT, ING II, LOGIN, PAP)
  title: string;
  category: CourseCategory;
  codingIntensity: CodingIntensity; // LOGIN = 'light'; ALSTRUDAT/CERTAN/PBO/SBD = 'full'; ING II/JARKOM/PAP = 'none'
  programmingLanguages: string[];
  activeWeeks: number[];
  totalWeeks: 16;
  summary: string;
  topics: string[];
}

export type DownloadAsset =
  | {
      kind: 'local_static';
      id: string;
      displayName: string;
      relativeModulePath: string; // contoh: "sbd/week-01/teori/Teori_SBD_Week1_1.pdf"
      extension: string;
      sizeBytes: number;
      sessionLabel?: string;
    }
  | {
      kind: 'external_drive';
      id: string;
      displayName: string;
      url: string;
      extension: string;
      sizeBytes: number;
      note: string;
      sessionLabel?: string;
    };

export interface WorkedExample {
  id: string;
  question: string;
  codeSnippet?: { language: string; code: string };
  mathFormula?: string;
  steps: string[];
  finalAnswer: string;
  explanation: string;
}

export interface TheoryModuleData {
  weekNumber: number;
  title: string;
  learningObjectives: string[];
  summary: string;
  sections: Array<{
    id: string;
    heading: string;
    bodyMarkdown: string;
    analogy?: string;
    codeBlock?: { language: string; filename?: string; code: string };
    katexBlocks?: string[];
    svgDiagramId?: string;
  }>;
  workedExamples: WorkedExample[]; // Seksi wajib: Pengerjaan Soal & Pembahasan Materi
  downloads: DownloadAsset[];
}

export interface PracticeSession {
  sessionId: string; // contoh: "sesi-1", "sesi-2", "sesi-3"
  label: string;
  title: string;
  objectives: string[];
  prerequisites: string[];
  steps: Array<{
    stepNumber: number;
    instruction: string;
    commandOrCode?: { language: string; code: string };
    expectedOutput?: string;
  }>;
  checklistItems: Array<{ id: string; label: string }>;
  downloads: DownloadAsset[];
}

export interface PracticeModuleData {
  weekNumber: number;
  title: string;
  sessions: PracticeSession[];
}
```

### 3.2 Bank Soal Kuis & Persistensi Statis (`src/types/quiz.ts`)
```ts
export type QuizDifficulty = 'mudah' | 'sedang' | 'susah' | 'extra_susah' | 'super_susah';
export type QuizScope = 'module' | 'week' | 'semester';

interface BaseQuestion {
  id: string;
  courseSlug: string;
  weekNumber: number | null;
  moduleType: ModuleType | 'mixed';
  difficulty: QuizDifficulty;
  prompt: string;
  explanationWhyCorrect: string;
  explanationWhyWrong: string;
}

export interface McqConceptQuestion extends BaseQuestion {
  kind: 'mcq_concept';
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
}

export interface CodeErrorTwoInputQuestion extends BaseQuestion {
  kind: 'code_error_2input';
  language: string;
  code: string; // dirender dengan Shiki bernomor baris
  correctLineNumber: number;
  acceptedErrorReasons: string[]; // exact match setelah normalizeAnswer()
  canonicalErrorReason: string;
  fixedLineCode: string;
}

export interface CodeFillBlankQuestion extends BaseQuestion {
  kind: 'code_fill_blank';
  language: string;
  codeWithBlank: string; // memuat penanda ___BLANK___ pada baris target
  blankLineNumber: number;
  acceptedAnswers: string[]; // exact match setelah normalizeAnswer()
  canonicalAnswer: string;
}

export interface CodeTraceQuestion extends BaseQuestion {
  kind: 'code_trace';
  language: string;
  code: string;
  inputMode: 'mcq' | 'typed';
  options?: Array<{ id: string; text: string }>;
  correctOptionId?: string;
  acceptedAnswers?: string[];
  canonicalAnswer: string;
}

export type QuizQuestion =
  | McqConceptQuestion
  | CodeErrorTwoInputQuestion
  | CodeFillBlankQuestion
  | CodeTraceQuestion;

export type UserAnswerPayload =
  | { kind: 'mcq'; selectedOptionId: string }
  | { kind: 'two_input'; lineNumberInput: string; reasonInput: string }
  | { kind: 'typed'; textInput: string };

export interface SavedQuizSession {
  schemaVersion: 1;
  sessionId: string;
  storageKey: string; // sem3_quiz_state_v1::<scope>::<id>::<level>
  scope: QuizScope;
  targetId: string;
  difficulty: QuizDifficulty;
  questionIds: string[];
  answers: Record<string, UserAnswerPayload>;
  status: 'in_progress' | 'submitted';
  scorePercent: number | null;
  startedAt: string;
  updatedAt: string;
  submittedAt: string | null;
}
```

---

## 4. Mesin Kuis Ketat & Persistensi Statis (`src/features/quiz/engine/`)

### 4.1 Normalisasi & Penilaian Tanpa Toleransi Typo
```ts
export function normalizeAnswer(raw: string): string {
  return raw.trim().toLowerCase();
}
```
- **Case-insensitive, strict spelling:** `"NullPointerException"`, `"nullpointerexception"`, dan `"  NULLPOINTEREXCEPTION  "` semua menghasilkan `"nullpointerexception"` -> **BENAR**.
- **Tanpa toleransi typo:** `"nullpointerexeption"` (kurang huruf `c`) -> **SALAH**. Tidak ada *Levenshtein distance* atau *fuzzy score*.
- **Penilaian `code_error_2input`:** Jawaban dinilai **BENAR** hanya jika **kedua** input cocok persis:
  1. `normalizeAnswer(lineNumberInput) === String(question.correctLineNumber)`
  2. `question.acceptedErrorReasons.some((ans) => normalizeAnswer(ans) === normalizeAnswer(reasonInput))`
  Pada halaman Review, status per-input (Input Baris & Input Alasan Error) ditampilkan terpisah agar pengguna tahu persis bagian mana yang meleset.

### 4.2 Persistensi Ganda (`localStorage` + `sessionStorage`)
- Kunci penyimpanan sesi mengikuti format wajib:
  `sem3_quiz_state_v1::<scope>::<id>::<level>`
- Setiap perubahan input menuliskan snapshot JSON (`schemaVersion: 1`) ke `localStorage` dan `sessionStorage` secara sinkron (dibungkus `try/catch` untuk *quota exceeded* atau mode privat browser).
- Indeks ringkas `sem3_quiz_index_v1` menyimpan daftar `sessionId -> storageKey` sehingga `/quiz/play/:sessionId` dan `/quiz/review/:sessionId` tetap dapat dirender penuh setelah refresh (`F5`) atau saat tombol **"Buka Pembahasan Lagi"** diklik dari `/progress`.
- Kunci jawaban (`correctOptionId`, `acceptedAnswers`, `explanationWhyCorrect`, `explanationWhyWrong`) hanya dibaca oleh `ReviewPanel` ketika `session.status === 'submitted'`.

---

## 5. Mekanisme Direct Download Statis (`src/utils/downloadFileBlob.ts`)

1. **Resolusi Base URL (`src/utils/baseUrl.ts`):**
   ```ts
   export function resolveStaticUrl(relativePath: string): string {
     const base = import.meta.env.BASE_URL.endsWith('/')
       ? import.meta.env.BASE_URL
       : `${import.meta.env.BASE_URL}/`;
     return `${base}${relativePath.replace(/^\/+/, '')}`;
   }
   ```
2. **Alur Direct Download Fetch-Blob:**
   - Memanggil `fetch(resolveStaticUrl('modules/' + asset.relativeModulePath))`.
   - Memverifikasi `response.ok` dan `Content-Type` (menolak fallback HTML bila berkas hilang agar pengguna tidak mengunduh file HTML rusak berkedok `.pdf`).
   - Mengonversi ke `Blob` -> `URL.createObjectURL(blob)` -> membuat elemen `<a download={asset.displayName}>` -> `.click()` -> membersihkan DOM dan `URL.revokeObjectURL(objectUrl)`.
   - Jika `fetch` gagal karena pembatasan khusus browser lokal, menyediakan fallback `<a href={url} download={asset.displayName}>`.
3. **Aset Eksternal Google Drive (`kind: 'external_drive'`):**
   - Membuka tautan resmi Google Drive untuk `generasi-sehat.apk` dengan label transparan dan informasi ukuran berkas.

---

## 6. Sistem Multi-Bahasa Top 100 & Pencarian Lokal (`Fuse.js`)

### 6.1 Lazy-Load Top 100 Bahasa Penuh (`src/features/i18n/`)
- `public/locales/manifest.json` menyimpan metadata 100 bahasa (`code`, `englishName`, `nativeName`, `dir: 'ltr' | 'rtl'`).
- Saat startup, hanya `manifest.json` dan locale UI aktif (`public/locales/{code}.json`, default `id`) yang dimuat.
- Untuk mendukung perubahan bahasa pada **seluruh konten statis** (teori, praktikum, checklist, dan soal kuis) tanpa membebani bundle awal, konten terjemahan dipecah per mata kuliah pada `public/locales/{code}/content/{courseSlug}.json` (dimuat lazy saat mata kuliah/kuis dibuka dan di-cache di memori sesi).
- Pemilihan bahasa baru melakukan `fetch(resolveStaticUrl(\`locales/${code}.json\`))`, memuat bundle ke `i18next.addResourceBundle()`, memuat ulang chunk konten aktif bila diperlukan, menyimpan preferensi `sem3_lang_v1`, dan menyinkronkan:
  ```ts
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir; // 'ltr' atau 'rtl'
  ```
- Blok kode program (C, Python, Java, SQL) dan rumus matematika KaTeX selalu terisolasi dengan `dir="ltr"` agar sintaks tetap presisi di semua bahasa.

### 6.2 Indeks Pencarian Pre-Built (`scripts/build-search-index.ts`)
- Pada saat `npm run build`, skrip menghasilkan `public/search-index.json` yang berisi seluruh entri terstruktur (8 mata kuliah, seluruh week aktif Teori & Praktikum, sub-sesi, topik utama, dan judul paket kuis).
- `CssSearchBar` memuat `search-index.json` secara *lazy* pada interaksi fokus pertama dan menjalankan `Fuse.js` 100% di sisi klien dengan latensi < 15ms.

---

## 7. Konfigurasi Dual Static Hosting

### 7.1 GitHub Pages (`https://StevenMan27.github.io/Semester_3/`)
- **`vite.config.ts`:**
  ```ts
  export default defineConfig({
    base: process.env.VITE_BASE_PATH || '/',
    // build.rollupOptions.output.manualChunks untuk vendor: react, motion, gsap, shiki, recharts, katex
  });
  ```
- **SPA Fallback (`public/404.html` + `index.html`):** Mengkodekan path yang tidak ditemukan ke query string dan mengarahkan kembali ke `BASE_URL` sehingga deep link seperti `/Semester_3/courses/sbd/week/3/teori` bekerja normal saat refresh.
- **Workflow CI/CD (`.github/workflows/deploy-gh-pages.yml`):** Menjalankan `npm ci`, `npm run build:gh-pages` (`VITE_BASE_PATH=/Semester_3/`), dan deploy `dist/` via `actions/upload-pages-artifact` + `actions/deploy-pages`.

### 7.2 Microsoft Azure Static Web Apps (Azure for Students)
- **`public/staticwebapp.config.json`:**
  ```json
  {
    "navigationFallback": {
      "rewrite": "/index.html",
      "exclude": ["/modules/*", "/assets/*", "/locales/*", "/search-index.json", "*.{css,js,svg,png,ico,json,woff2}"]
    },
    "mimeTypes": {
      ".pdf": "application/pdf",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ".zip": "application/zip",
      ".rar": "application/vnd.rar",
      ".txt": "text/plain; charset=utf-8",
      ".pka": "application/octet-stream",
      ".ipynb": "application/x-ipynb+json"
    },
    "globalHeaders": {
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
    }
  }
  ```

---

## 8. Arsitektur Pengujian, Keamanan & Solo-Git Audit

- **E2E & Aksesibilitas (`tests/e2e/`):** Playwright + `@axe-core/playwright` menguji 10 halaman (desktop `1440x900` & mobile `390x844`), 19 efek animasi (termasuk `prefers-reduced-motion`), Pure CSS `:focus-within` search bar tanpa JS click-outside listener, kuis coding 2-input & fill-in-the-blank (case-insensitive, 1 typo = salah, tahan reload `F5`, Review Akhir), direct download blob, switch bahasa LTR/RTL, dan Export/Import JSON.
- **Keamanan Statis:** Pemindaian `semgrep` (XSS, injection, unsafe HTML) dan `gitleaks` (0 secret/token/PII bocor).
- **Verifikasi Solo Authorship (`scripts/verify-solo-git.sh`):** Memeriksa `git config user.name`, `git config user.email`, dan seluruh commit pada `git log --format=fuller` terhadap pola terlarang (`Co-authored-by`, `Signed-off-by` bot/AI, dsb.), gagal dengan exit code non-zero jika ditemukan pelanggaran.

---

## 9. Arsitektur 15 Tema Warna (Zero-FOUC), State Error & Loading

### 9.1 Inisialisasi Tema Zero-FOUC (`index.html` + `src/features/theme/`)
- `index.html` memuat inline script sinkron mini sebelum bundle JS untuk membaca `localStorage.getItem('sem3_theme_v1')`, memvalidasi terhadap daftar 15 ID tema valid (default `glacier-light`), dan menyetel `document.documentElement.dataset.theme` + `document.documentElement.dataset.colorMode` (`light` atau `dark`) secara langsung sehingga tidak terjadi kedipan warna saat refresh (`F5`).
- `src/styles/tokens.css` mendeklarasikan blok `[data-theme="..."]` untuk seluruh 15 tema, mengendalikan variabel latar, permukaan, atmospheric mesh (`8%-16%`), bayangan bertinta, specular glass `1px`, Spotlight, Sparkline, dan warna SVG Error/Loading (`--svg-primary`, `--svg-secondary`, `--svg-surface`, `--svg-glow`).
- `ThemeProvider.tsx` menyediakan konteks `themeId`, `colorMode` (`light | dark`), `setTheme(id)`, dan `toggleLightDark()`, sehingga `CodeBlockShiki` otomatis menyinkronkan tema highlight (`github-light` untuk 10 tema terang, `github-dark-dimmed` untuk 5 tema gelap).

### 9.2 Penanganan 4 State Error & 3 State Loading (`src/components/states/`)
- **404 Not Found (`*` & `/404`):** Menampilkan panel Liquid Glass + `Error404Svg` + `CssSearchBar` + tautan kembali ke Beranda dan Katalog.
- **Runtime Crash (`src/app/ErrorBoundary.tsx`):** Menangkap exception React pada tree komponen, menampilkan `ErrorCrashSvg`, tombol muat ulang aman, dan stack trace ringkas yang dapat dibuka-tutup.
- **Offline / Chunk Load Failure:** Listener `vite:preloadError` serta status `window` `offline`/`online` mengarahkan kegagalan pemuatan chunk lazy ke panel `ErrorOfflineSvg` dengan tombol muat ulang chunk dan akses data tersimpan lokal.
- **403 / File Modul Hilang (`downloadFileBlob.ts`):** Jika fetch file modul mengembalikan HTTP 403/404 atau konten HTML fallback, aplikasi menampilkan panel `ErrorMissingFileSvg` tanpa mengunduh file rusak.
- **Loading States:** `React.lazy()` menggunakan `LoadingRouteSvg` (orbital liquid glass), pemuatan modul/kuis menggunakan `LoadingSkeleton` bertinta hue tema, dan tombol unduhan menggunakan `LoadingDownloadSvg` progress ring.
