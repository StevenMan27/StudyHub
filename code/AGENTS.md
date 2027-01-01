# AGENTS.md

Panduan kerja proyek **Portal Materi & Kuis Semester 3** (`https://github.com/StevenMan27/Semester_3.git`). Setiap aturan di dokumen ini mengikat seluruh proses perancangan, penulisan kode, pengujian, dan publikasi.

---

## 1. Aturan Emas: Solo Authorship Mutlak (Tabu Co-Contributor)

1. **Kepemilikan tunggal 100%:** Repositori target `https://github.com/StevenMan27/Semester_3.git` dikerjakan dan dipublikasikan sepenuhnya atas nama pemilik repositori:
   - `git config user.name`: `Christian Steven Manurung`
   - `git config user.email`: `stevenman727@gmail.com`
   - Akun GitHub: `StevenMan27`
2. **Larangan mutlak (tabu):** Dilarang keras menambahkan trailer `Co-authored-by:`, `Signed-off-by:` bot/AI, tag kontributor tambahan, kredit asisten/agen, atau penyebutan AI apa pun di:
   - Pesan commit Git dan deskripsi Pull Request
   - `README.md`, `CHANGELOG.md`, dan dokumen publik
   - Komentar kode sumber (`src/`, `scripts/`, `tests/`)
   - Footer dan seluruh halaman website
   - Field `author` atau `contributors` pada `package.json`
3. **Gerbang verifikasi wajib sebelum commit pertama & sebelum `git push`:**
   - Pastikan `git config user.name` dan `git config user.email` sesuai pemilik repositori.
   - Jalankan `scripts/verify-solo-git.sh` dan audit `git log --format=fuller` untuk memastikan **0 trailer co-author** dan **0 atribusi pihak lain**.

---

## 2. Protokol Klarifikasi & Gerbang Eksekusi (Hard Stop)

1. **Clarification-First (dilarang menebak):** Jika ada detail yang belum diputuskan pemilik proyek (klasifikasi mata kuliah coding vs non-coding, penanganan file > 50 MB / nested `.git`, deduplikasi aset unduhan, cakupan terjemahan 100 bahasa, atau perlakuan atas kesalahan slide asli), berhenti dan tanyakan secara eksplisit. Dilarang mengarang isi materi kuliah.
2. **Urutan tahapan bertahap:**
   - **Tahap 1 (Selesai):** Instalasi 47 repo pendukung, `markitdown`, konfigurasi MCP lokal, dan penggantian 6 salinan `generasi-sehat.apk` ke tautan Google Drive.
   - **Tahap 2 (Aktif):** Penyusunan 6 dokumen fondasi (`AGENTS.md`, `SCOPE.md`, `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `TASKS.md`, `CHANGELOG.md`), lalu **HARD STOP #1**.
   - **Tahap 3 (Tunggu persetujuan Tahap 2):** Penyusunan 5 wireframe SVG di `docs/wireframes/`, lalu **HARD STOP #2**.
   - **Tahap 4 (Tunggu persetujuan Tahap 3):** Implementasi kode bertahap sesuai `TASKS.md`, QA Playwright + axe-core, audit keamanan Semgrep + Gitleaks, verifikasi dual build (GitHub Pages & Azure Static Web Apps), audit solo-git, dan push ke GitHub.
3. **Larangan lintas tahap:** Dilarang menulis wireframe SVG sebelum Tahap 2 disetujui, dan dilarang menulis kode aplikasi (`package.json`, `src/`, `public/`, dll.) sebelum Tahap 3 disetujui.

---

## 3. Lingkungan, Repo, Skill & MCP Aktif (Hasil Tahap 1)

Jangan mengulang instalasi Tahap 1 kecuali diminta secara eksplisit. Seluruh komponen berikut telah terverifikasi siap pakai:

### 3.1 Repositori Referensi & Utilitas Lokal (`A:\Semester 3_tools\repos\`, 47/47 siap)
- **UI/UX, Animasi & Anti-Slop:** `impeccable`, `genjutsu`, `awesome-agent-skills`, `GSAP`, `lenis`, `motion`, `react-bits`, `motion-primitives`, `magicui`, `shadcn-ui`, `lucide`.
- **Coding, CodeGraph, Dokumentasi & Navigasi:** `CodeGraphContext`, `tree-sitter`, `context7`, `serena`, `repomix`, `graphify`.
- **Testing Browser, Aksesibilitas & Ekstraksi Materi:** `playwright`, `playwright-mcp`, `axe-core`, `image-search-mcp`, `mcp-image-downloader`, `markitdown` (CLI Python `markitdown[pdf,docx,pptx]` terpasang dan terverifikasi).
- **Search, Multi-Bahasa, Grafik & Konten Akademik:** `Fuse.js`, `i18next`, `react-i18next`, `recharts`, `shiki`, `KaTeX`.
- **Security & Code Audit:** `semgrep-mcp`, `gitleaks`, `trailofbits-skills`.
- **Workflow, Planning & Orchestration:** `BMAD-METHOD`, `superpowers`, `spec-kit`, `claude-task-master`, `mattpocock-skills`, `skills-antigravity-ide-lenz`.
- **Efisiensi Token & Utilitas MCP:** `caveman`, `caveman-micro`, `caveman-skill`, `metamcp`, `mcp-servers`, `mcp-compass`, `mcp-installer`, `interactive-feedback-mcp`, `litellm`.

### 3.2 MCP Server & Plugin Aktif
- **MCP dikonfigurasi mandiri (`C:\Users\Steven\.gemini\config\mcp_config.json`):** `playwright`, `memory`, `sequential-thinking`, `repomix`, `mcp-compass` (selain server bawaan yang sudah ada).
- **Plugin/MCP aktif langsung di IDE:** `context7`, `agy-fast`, `antislop` (mode `during`), `aiforui-emil`, `mobbin`, `conductor`, `ralph-loop`, `mattpocock-skills`, `codegraph`, `caveman`.
- **MCP yang membutuhkan API key lokal (opsional, belum diaktifkan otomatis):** `image-search-mcp`, `semgrep-mcp` (CLI `semgrep` lokal tetap dapat dijalankan tanpa token cloud jika tersedia), `litellm`, `claude-task-master`.

### 3.3 Aturan Pemakaian Tool Selama Tahap 3 & 4
- **Dokumentasi library terkini:** Selalu konsultasikan `context7` sebelum memakai API `GSAP`, `Lenis`, `motion`, `i18next`, `shiki`, `recharts`, `katex`, `Fuse.js`, atau `@playwright/test` agar bebas halusinasi versi.
- **Navigasi & edit efisien:** Gunakan `agy-fast` (`batch_search`, `quick_outline`, `apply_edits`, `run_checks`) serta `CodeGraphContext` / `serena` saat menelusuri relasi simbol dan melakukan refactor lintas file.
- **Ekstraksi materi kuliah:** Gunakan `markitdown` dan artefak audit terverifikasi sebagai sumber kebenaran konten. Jangan mengubah file asli di 8 folder mata kuliah.

---

## 4. Konvensi Kode & Arsitektur Modular

1. **Bahasa & Type Safety:**
   - TypeScript `strict: true`, `noUncheckedIndexedAccess: true`, tanpa `any` implisit.
   - Seluruh kontrak data disimpan terpusat di `src/types/` dengan *discriminated union* ketat untuk tipe soal kuis, modul teori/praktikum, dan skema penyimpanan lokal (`schemaVersion: 1`).
2. **Modularitas ketat (mengikuti `ARCHITECTURE.md`):**
   - Pisahkan `src/styles/`, `src/components/layout/`, `src/components/ui/`, `src/components/animations/`, `src/features/`, `src/data/`, `src/types/`, dan `src/utils/`.
   - Jangan mencampur data konten kuliah atau bank soal ke dalam komponen React UI.
3. **Code-Splitting & Lazy Loading:**
   - Seluruh 10 halaman menggunakan `React.lazy()` + `Suspense` di `src/app/routes.tsx`.
   - Data konten mata kuliah (`src/data/modules/<course>.ts`) dan bank soal (`src/data/quizzes/<course>.ts`) dimuat via *dynamic import* per mata kuliah.
   - Kamus Top 100 bahasa di `public/locales/{code}.json` dimuat on-demand via `fetch()`.
4. **Kompatibilitas Dual Static Hosting:**
   - Semua path aset statis (`modules/`, `locales/`, indeks pencarian) wajib memakai helper berbasis `import.meta.env.BASE_URL`, bukan path absolut hardcoded `/modules/...`.
   - Tidak boleh ada ketergantungan backend, server API, atau database eksternal.
5. **Larangan Patching via Skrip (Anti-Slop R-33):**
   - Dilarang memodifikasi kode sumber atau CSS menggunakan skrip eksternal *string-replace*. Semua perubahan gaya dan fitur ditulis langsung di file sumber yang semestinya.
6. **Hygiene Komentar Kode:**
   - Tulis komentar hanya untuk menjelaskan alasan non-trivial (*invariant*, *workaround* browser, aturan normalisasi kuis). Hindari komentar generik yang hanya mengulang nama fungsi.

---

## 5. Standar Anti-AI-Slop & Design Engineering

Seluruh pekerjaan UI/UX di Tahap 3 dan Tahap 4 wajib mematuhi `DESIGN_SYSTEM.md`, filter `antislop` (mode `during`), dan prinsip `aiforui-emil`:

1. **Tema & Hierarki Visual:**
   - Tema terang *high-key* (`#FFFFFF`, `#F8FAFC`, `#2563EB`, `#38BDF8`, `#0F172A`, `#111827`). Dilarang memakai gradien ungu-hitam neon, *background grid* tanpa tujuan, atau *nested boxes* bertumpuk.
   - Batasi efek **Liquid Glass** (dose cap) hanya pada elemen terpilih (Sticky Header, Hero Highlight Panel, Kartu Direct Download, Panel 404). Jangan menerapkan blur kaca pada seluruh kartu halaman.
2. **Copywriting & Kejujuran Data:**
   - Dilarang memakai karakter em dash (`—`) pada teks UI dan copy halaman (gunakan koma, titik, titik dua, atau tanda kurung).
   - Dilarang memakai emoji dekoratif pada heading, tombol, badge, atau daftar fitur.
   - Dilarang menampilkan angka statistik fiktif, testimoni palsu, atau tombol *placebo* yang hanya menampilkan toast tanpa menjalankan aksi nyata.
   - Minggu yang belum memiliki file materi (misalnya Week 8 UTS atau Week 16 UAS) wajib menampilkan *Empty State* yang jujur dan informatif.
3. **Aksesibilitas & Responsivitas:**
   - Seluruh pasangan warna teks memenuhi rasio kontras WCAG AA (`>= 4.5:1` teks normal, `>= 3:1` teks besar dan batas kontrol non-teks) terverifikasi secara matematis di `DESIGN_SYSTEM.md`.
   - Seluruh kontrol interaktif memiliki `cursor: pointer`, ukuran target sentuh minimal `44x44px` di mobile, dapat dioperasikan penuh via keyboard (`Tab`, `Enter`, `Space`, `Escape`), dan memiliki indikator `:focus-visible` yang kontras.
   - Mendukung penuh `prefers-reduced-motion: reduce` dan atribut `<html lang dir="ltr|rtl">`.
4. **Kualitas Animasi (Emil Kowalski):**
   - Gunakan kurva easing kustom (`cubic-bezier(0.23, 1, 0.32, 1)`), durasi kontrol UI `< 300ms`, umpan balik tekan `:active { transform: scale(0.97) }`, jangan mulai animasi dari `scale(0)`, dan bungkus efek hover dalam `@media (hover: hover) and (pointer: fine)`.
   - Search bar header wajib menerapkan **Pure CSS `:focus-within`** (`width: 100%`, transisi `0.3s`, menutup otomatis saat klik di luar tanpa JavaScript click-outside listener).
5. **Delivery Gate sebelum menyatakan selesai:**
   - Jalankan `npm run build` untuk kedua target (`VITE_BASE_PATH=/Semester_3/` dan `VITE_BASE_PATH=/`).
   - Jalankan pengujian Playwright + axe-core pada seluruh 10 halaman (desktop & mobile) serta audit console tanpa error.
   - Jalankan pemeriksaan keamanan (`semgrep` / `gitleaks`) dan audit solo-git (`scripts/verify-solo-git.sh`).
