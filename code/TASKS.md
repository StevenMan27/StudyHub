# TASKS.md

Rencana kerja bertahap berbasis milestone dengan *Definition of Done (DoD)* terukur dan rencana pengujian otomatis Playwright + axe-core untuk **Portal Materi & Kuis Semester 3**.

---

## Status Tahapan Besar

- [x] **Tahap 1:** Instalasi 47 repo pendukung, `markitdown`, konfigurasi MCP lokal, migrasi 6x `generasi-sehat.apk` ke tautan Google Drive, dan inventarisasi penuh 8 mata kuliah Semester 3.
- [x] **Tahap 2:** Pembuatan 6 dokumen fondasi (`AGENTS.md`, `SCOPE.md`, `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `TASKS.md`, `CHANGELOG.md`) -> Disetujui bersama 5 keputusan klarifikasi.
- [x] **Tahap 3:** Pembuatan wireframe SVG lengkap di `docs/wireframes/` (5 Desktop/Mobile utama + `themes-palette-preview.svg` 15 tema + `navbar-liquid-gooey-preview.svg` + 4 wireframe `mobile/` 390px + 5 wireframe animasi SVG unik `states/` Error & Loading).
- [x] **Tahap 4:** Implementasi kode modular, QA Playwright + axe-core, audit Semgrep + Gitleaks, verifikasi dual build, audit solo-git, dan persiapan push ke `https://github.com/StevenMan27/Semester_3.git`.

---

## Tahap 3: Wireframe Visual SVG (5 File)

- [x] `docs/wireframes/01-landing-home.svg`: Tata letak Beranda (Sticky Liquid Glass Header + CSS Search + 100 Language Dropdown, Parallax Hero + Text Reveal + Magnetic CTA, KPI + Sparkline Strip, Marquee 2 baris, Katalog Cepat Filter Chips + Spotlight/Tilt Cards, Sticky Stack 4 Pilar, Horizontal Showcase, Quick Quiz Banner, Footer).
- [x] `docs/wireframes/02-course-week-map.svg`: Tata letak Katalog Mata Kuliah (`/courses`) & Detail Mata Kuliah Peta Week 1-16 (`/courses/:courseSlug`) lengkap dengan status Teori, Praktikum sub-sesi, tombol Kuis, dan Empty State jujur.
- [x] `docs/wireframes/03-module-reader.svg`: Tata letak Pembaca Modul Teori & Praktikum (`/courses/:courseSlug/week/:weekNumber/:type`) lengkap dengan tab Teori/Praktikum + sub-sesi, Sticky TOC, blok Shiki/KaTeX, seksi Pengerjaan Soal & Pembahasan (Teori), Checklist interaktif (Praktikum), dan Zona Direct Download Liquid Glass di bagian paling bawah.
- [x] `docs/wireframes/04-quiz-arena-review.svg`: Tata letak Pusat Kuis (3 langkah + 5 level), Arena Kuis (soal 2-input Tebak Code Error & Fill-in-the-Blank Shiki + indikator auto-save lokal), serta Halaman Evaluasi & Pembahasan Akhir (User Answer vs Kunci + Mengapa Benar + Mengapa Salah).
- [x] `docs/wireframes/05-progress-downloads.svg`: Tata letak Dashboard Progres (`/progress` dengan KPI Counter, Sparkline Tooltip, Riwayat Sesi + Export/Import JSON), Pusat Unduhan (`/downloads`), dan Halaman 404.
- [x] `docs/wireframes/themes-palette-preview.svg`: Pratinjau visual seluruh **15 Tema Warna & Color Grading** (2 dasar biru + 13 tema baru termasuk monokrom putih/hitam) lengkap dengan Atmospheric Mesh, Specular Liquid Glass 1px, dan Popover Theme Switcher di header.
- [x] `docs/wireframes/navbar-liquid-gooey-preview.svg`: Pratinjau beranimasi SVG hidup (*metaball* `feGaussianBlur` + `feColorMatrix`) untuk **Desktop Floating Pill Navbar** dan **Mobile Bottom Floating Pill Bar (5 menu)** dengan animasi **Gooey Liquid Droplet** adaptif 15 tema, plus Mobile Top Compact Bar (Logo `S3`, Pure CSS Search, 1 tombol Pengaturan Tema & Bahasa).
- [x] `docs/wireframes/mobile/` (4 file khusus Mobile 390px): `01-mobile-home-menu.svg`, `02-mobile-course-week.svg`, `03-mobile-module-reader.svg`, `04-mobile-quiz-progress.svg`.
- [x] `docs/wireframes/states/` (5 file beranimasi SVG unik + `prefers-reduced-motion`): `01-error-404.svg`, `02-error-runtime-crash.svg`, `03-error-offline-chunk.svg`, `04-error-403-file-missing.svg`, `05-loading-animations.svg`.

**DoD Tahap 3:** Seluruh 15 file SVG valid XML/SVG, bebas Neo-Brutalism, menampilkan color grading Liquid Glass 15 tema, reflow Mobile 390px, serta animasi SVG unik Error & Loading, kemudian berhenti di **HARD STOP #2**.

---

## Tahap 4: Implementasi, Pengujian & Publikasi

> Eksekusi hanya setelah **HARD STOP #2** disetujui pemilik proyek.

### Milestone 4.1: Scaffold Proyek, TypeScript Strict & Dual Static Hosting
- [x] Inisialisasi `package.json` (author pribadi `Christian Steven Manurung`, tanpa kredit AI), `tsconfig.json` (`strict: true`), `vite.config.ts` (dynamic `VITE_BASE_PATH`), Tailwind CSS v4, dan `.gitignore` (mengecualikan 3 nested `.git` dan arsip mentah 1,15 GB).
- [x] Buat `public/404.html` + handler SPA di `index.html`, `public/staticwebapp.config.json`, dan `.github/workflows/deploy-gh-pages.yml`.
- [x] Buat `src/types/`, `src/utils/` (`baseUrl.ts`, `downloadFileBlob.ts`, `formatBytes.ts`), `src/app/App.tsx`, `src/app/routes.tsx` (`React.lazy()`), dan `src/app/ErrorBoundary.tsx`.
- [x] Buat `scripts/verify-solo-git.sh` dan `scripts/verify-solo-git.mjs` untuk memvalidasi identitas Git dan 0 trailer co-author.
- **DoD:** `VITE_BASE_PATH=/Semester_3/ npm run build:gh-pages` dan `VITE_BASE_PATH=/ npm run build:azure` lulus tanpa error TypeScript maupun bundling.

### Milestone 4.2: Design System 15 Tema, Pure CSS Search Bar, States SVG & 19 Efek Animasi
- [x] Implementasikan `src/styles/tokens.css` (seluruh 15 blok `[data-theme="..."]` + atmospheric mesh 8-16% + tinted shadows + specular glass 1px + variabel SVG), `globals.css`, `search-bar.css` (100% Pure CSS `:focus-within`), dan `animations.css`.
- [x] Implementasikan `src/features/theme/` (`ThemeProvider.tsx`, `themes.registry.ts`) dan inline script zero-FOUC di `index.html`.
- [x] Implementasikan komponen state error & loading beranimasi SVG di `src/components/states/` (`Error404Svg`, `ErrorCrashSvg`, `ErrorOfflineSvg`, `ErrorMissingFileSvg`, `LoadingRouteSvg`, `LoadingModuleSkeleton`, `LoadingDownloadRing`).
- [x] Bangun komponen UI dasar (`src/components/ui/`: Primitives, MathBlock) dan Layout Shell (`FloatingNavbar` Desktop + Mobile Bottom Gooey Bar 5 menu dengan SVG metaball adaptif 15 tema + `SettingsSheet` Tema & Bahasa + Footer, BackToTop, Breadcrumbs).
- [x] Bangun seluruh 12 modul animasi di `src/components/animations/` yang mewujudkan 19 efek wajib lengkap dengan dukungan `prefers-reduced-motion`.

### Milestone 4.3: Ingesti Materi 8 Mata Kuliah & `public/modules/`
- [x] Jalankan `scripts/ingest-materials.mjs` untuk menyalin 338,46 MB berkas terkurasi (363 entri manifest termasuk 6 tautan Drive `generasi-sehat.apk`, 0 file > 50 MB) ke `public/modules/`.
- [x] Bangun `src/data/courses.registry.ts`, `src/data/downloads.manifest.json`, dan 8 modul data dinamis (`src/data/modules/alstrudat.ts` hingga `sbd.ts`).
- [x] Jalankan `scripts/build-search-index.mjs` yang menghasilkan `public/search-index.json` (301 entri pencarian).

### Milestone 4.4: Halaman Beranda, Katalog & Detail Mata Kuliah (Pages 1-3)
- [x] Implementasikan Page 1 (`HomePage.tsx`), Page 2 (`CoursesPage.tsx`), dan Page 3 (`CourseDetailPage.tsx`).

### Milestone 4.5: Pembaca Modul Teori & Praktikum + Direct Download (Page 4)
- [x] Implementasikan Page 4 (`ModuleReaderPage.tsx`) dan `DirectDownloadBox.tsx` (Fetch-Blob, sub-tab sesi praktikum, checklist persisten, seksi Pengerjaan Soal & Pembahasan pada Teori).

### Milestone 4.6: Mesin Kuis 5 Level, Strict Grading, Persistensi & Review (Pages 5-7)
- [x] Bangun `src/features/quiz/engine/` (`strictGrader.ts`, `storagePersistence.ts`), `CodeBlockShiki.tsx`, dan `src/data/quizzes/quizBank.ts` (40 soal lintas 8 mata kuliah x 5 level).
- [x] Implementasikan Page 5 (`QuizHubPage.tsx`), Page 6 (`QuizPlayPage.tsx`), dan Page 7 (`QuizReviewPage.tsx`).

### Milestone 4.7: Multi-Bahasa Top 100 (`i18next`) + RTL & Pencarian `Fuse.js`
- [x] Hasilkan `public/locales/manifest.json` dan 100 file `public/locales/{code}.json` (default `id`, dukungan otomatis `dir="rtl"`).
- [x] Implementasikan `LanguageContext.tsx`, `SettingsSheet.tsx`, dan `CssSearchBar.tsx` (lazy-load `search-index.json` + Fuse.js).

### Milestone 4.8: Dashboard Progres, Pusat Unduhan & 404 (Pages 8-10)
- [x] Implementasikan Page 8 (`ProgressPage.tsx` dengan Export/Import JSON tervalidasi skema + Reset Modal), Page 9 (`DownloadsPage.tsx`), dan Page 10 (`NotFoundPage.tsx`).

### Milestone 4.9: Pengujian Otomatis Playwright + axe-core
- [x] `01-navigation-and-a11y.spec.ts` (desktop & mobile: 0 error console, 0 overflow, 0 pelanggaran WCAG AA).
- [x] `02-css-search-bar.spec.ts` (Pure CSS `:focus-within` expand/search/collapse).
- [x] `03-animations-and-reduced-motion.spec.ts` (marquee toggle, liquid gooey nav, reduced motion).
- [x] `04-module-reader-and-download.spec.ts` (Teori vs Praktikum, checklist reload, real binary download).
- [x] `05-quiz-strict-persistence-review.spec.ts` (2-input CAPS benar, 1-char typo salah, kunci tersembunyi, reload persist, pembahasan lengkap).
- [x] `06-i18n-rtl-and-backup.spec.ts` (`id -> en -> ar` RTL otomatis, Export -> Reset -> Import JSON).
- [x] `07-themes-mobile-and-states.spec.ts` (15 tema zero-FOUC, mobile bottom bar 5 menu, 404 SVG, sweep kontras `axe-core` pada 5 tema gelap + 4 tema terang).

### Milestone 4.10: Audit Keamanan, Dual Build, Solo-Git Audit & Push GitHub
- [x] Jalankan pemindaian keamanan `semgrep` (`p/typescript`, `p/react`: 74 aturan, 73 file, 0 temuan) & `gitleaks` (`src/`, `scripts/`, `tests/`, `docs/`: 0 kebocoran).
- [x] Verifikasi kedua build produksi (GitHub Pages `/Semester_3/` dan Azure `/`).
- [x] Verifikasi identitas Git (`Christian Steven Manurung` / `stevenman727@gmail.com`) dan `node scripts/verify-solo-git.mjs` (`PASS`).
- [x] Push bertahap ke `https://github.com/StevenMan27/Semester_3.git`.
