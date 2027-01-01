# CHANGELOG.md

Catatan perubahan proyek **Portal Materi & Kuis Semester 3** mengikuti format [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan [Semantic Versioning](https://semver.org/).

---

## [1.0.0] - 2026-12-30

### Added
- Implementasi penuh aplikasi **Portal Materi & Kuis Semester 3** (React 19, TypeScript strict, Vite 7, Tailwind CSS v4, 100% statis client-side).
- Seluruh 10 halaman lazy-loaded (`HomePage`, `CoursesPage`, `CourseDetailPage`, `ModuleReaderPage`, `QuizHubPage`, `QuizPlayPage`, `QuizReviewPage`, `ProgressPage`, `DownloadsPage`, `NotFoundPage`).
- Sistem 15 tema warna Liquid Glass transparan dengan inline script zero-FOUC, atmospheric mesh 8-16%, bayangan bertinta, specular rim 1px, dan sinkronisasi Shiki/Sparkline/SVG Error & Loading.
- Navbar Floating Pill Desktop dan Floating Bottom Pill Mobile (5 menu dengan animasi Gooey Liquid Droplet berbasis SVG metaball), plus Pure CSS `:focus-within` Search Bar (`Fuse.js` lazy-loaded 301 entri).
- Mesin kuis 5 level (`Mudah`..`Super Susah`), 3 cakupan (`Per Modul`, `Per Week`, `Per Semester`), validasi ketik strict *case-insensitive* tanpa toleransi typo, soal debugging 2-input (`code_error_2input`) dan `code_fill_blank`, persistensi `localStorage` + `sessionStorage`, serta halaman Evaluasi & Pembahasan Akhir.
- Dukungan Top 100 bahasa (`public/locales/manifest.json` + 100 JSON lazy-load, default `id`, deteksi otomatis `dir="rtl"`).
- Ingesti materi terkurasi 338,46 MB (363 entri unduhan di `public/modules/` termasuk 6 tautan Google Drive APK, 0 file > 50 MB) dan helper Direct Download Fetch-Blob.
- Suite Playwright + axe-core (`tests/e2e/01..07`) lulus pada Desktop (1440px) dan Mobile (390px), termasuk sweep kontras `axe-core` lintas 5 tema gelap dan 4 tema terang.
- Konfigurasi Dual Static Hosting: workflow `.github/workflows/deploy-gh-pages.yml` (`VITE_BASE_PATH=/Semester_3/`), `public/404.html`, dan `public/staticwebapp.config.json` (`VITE_BASE_PATH=/`).
- Aset branding resmi: logo S3 Liquid Glass (`public/images/logo-s3-primary.jpg`) dan Open Graph card (`public/images/og-image.jpg`).

### Fixed
- Aksesibilitas `CssSearchBar` (memindahkan label ke `<span className="sr-only">` agar tidak memicu `aria-prohibited-attr`).
- Kontras WCAG AA pada badge hitung `FilterChips` aktif (menghapus `opacity-85` yang menurunkan rasio ke 4,19:1).
- Responsivitas posisi tombol `BackToTop` pada resize desktop/mobile via class Tailwind.

### Security
- `semgrep` (`p/typescript`, `p/react`, 74 aturan, 73 file): 0 temuan.
- `gitleaks` (`src/`, `scripts/`, `tests/`, `docs/`): 0 kebocoran secret.
- Verifikasi solo authorship (`verify-solo-git.mjs`): 0 trailer `Co-authored-by`.

---

## [0.1.0] - 2026-12-29

### Added
- Menambahkan spesifikasi Color Grading Liquid Glass (atmospheric mesh 8-16%, bayangan bertinta, specular edge 1px, anti-Neo-Brutalism) dan **15 Tema Warna** terverifikasi WCAG AA (`Glacier Light`, `Midnight Azure`, `Alabaster Pure`, `Obsidian Noir`, `Emerald Botanical`, `Deep Forest`, `Amber Sunlight`, `Terracotta Clay`, `Rose Quartz`, `Crimson Velvet`, `Teal Ocean`, `Indigo Dusk`, `Lavender Mist`, `Nordic Slate`, `Matcha Cream`) lengkap dengan zero-FOUC & Theme Switcher.
- Menyusun pratinjau visual `docs/wireframes/themes-palette-preview.svg`, 4 wireframe khusus Mobile 390px di `docs/wireframes/mobile/`, dan 5 wireframe beranimasi SVG unik untuk halaman Error (404, Runtime Crash, Offline/Chunk, 403/File Missing) dan Loading di `docs/wireframes/states/`.
- Menyusun 5 wireframe visual SVG lengkap (Desktop 1440px + Mobile 390px) di `docs/wireframes/`: `01-landing-home.svg`, `02-course-week-map.svg`, `03-module-reader.svg`, `04-quiz-arena-review.svg`, dan `05-progress-downloads.svg`.
- Menyiapkan lingkungan pengembangan lokal (47 repositori referensi & utilitas, `markitdown`, serta konfigurasi MCP lokal).
- Menyelesaikan inventarisasi menyeluruh seluruh materi kuliah Semester 3 lintas 8 mata kuliah (`ALSTRUDAT`, `CERTAN`, `ING II`, `JARKOM`, `LOGIN`, `PAP`, `PBO`, `SBD`) mencakup 1.700 file non-`.git`, audit ukuran file (> 50 MB / > 100 MB), duplikat SHA-256, dan ketidaksesuaian antar dokumen sumber.
- Menyusun 6 dokumen fondasi proyek di root repositori:
  - `AGENTS.md`: panduan pengembangan, konvensi kode, aturan anti-slop, dan kebijakan solo authorship mutlak.
  - `SCOPE.md`: ruang lingkup produk, inventaris terverifikasi 8 mata kuliah Week 1-16, pemisahan Teori vs Praktikum, sistem kuis 5 level strict, dan strategi Top 100 bahasa.
  - `DESIGN_SYSTEM.md`: arah desain terang *high-key*, palet warna terverifikasi kontras WCAG AA, tipografi multi-skrip RTL/LTR, token Liquid Glass, spesifikasi 19 efek animasi, dan CSS Pure `:focus-within` Search Bar.
  - `ARCHITECTURE.md`: struktur folder modular, peta 10 halaman, kontrak data TypeScript, persistensi kuis statis, mekanisme Fetch-Blob direct download, lazy-load 100 bahasa, dan konfigurasi Dual Static Hosting (GitHub Pages & Microsoft Azure Static Web Apps).
  - `TASKS.md`: pemecahan milestone bertahap, *Definition of Done*, dan rencana pengujian E2E Playwright + axe-core.
  - `CHANGELOG.md`: catatan rilis awal `v0.1.0`.

### Changed
- Mengganti 6 salinan berkas besar `generasi-sehat.apk` (61,81 MB per salinan, total 370,85 MB) di `PAP - Perancangan Antarmuka Pengguna` (`Week 2-4`, `Praktikum Sesi 2-3`) menjadi tautan `.url` Google Drive agar ukuran repositori tetap di bawah batas GitHub.
