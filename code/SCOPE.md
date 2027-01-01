# SCOPE.md

Dokumen ruang lingkup fungsional, inventaris materi Semester 3 terverifikasi, pemisahan konten Teori dan Praktikum, spesifikasi kuis ketat, strategi multi-bahasa, serta daftar keputusan yang menunggu konfirmasi pemilik proyek.

---

## 1. Visi Produk & Batasan

**Portal Materi & Kuis Semester 3** adalah aplikasi web 100% statis (*client-side only*) berbasis TypeScript, React, Vite, dan Tailwind CSS untuk mempelajari seluruh materi perkuliahan Semester 3 (8 mata kuliah), mengerjakan panduan praktikum terstruktur, mengunduh file modul asli secara langsung, serta berlatih melalui sistem kuis 5 tingkat kesulitan dengan evaluasi menyeluruh.

### Dalam Ruang Lingkup (In-Scope)
- 10 halaman terstruktur (Beranda, Katalog Mata Kuliah, Detail Matkul & Peta Week 1-16, Pembaca Modul Teori & Praktikum, Pusat Kuis, Arena Kuis, Evaluasi & Pembahasan Akhir, Dashboard Progres, Pusat Unduhan, dan Halaman 404).
- Kompatibilitas penuh **Dual Static Hosting**: GitHub Pages (`https://StevenMan27.github.io/Semester_3/`) dan Microsoft Azure Static Web Apps (`/`).
- Direct download file modul asli dari direktori statis `public/modules/` menggunakan mekanisme `fetch -> Blob -> ObjectURL` (serta tautan Google Drive langsung untuk aset besar `generasi-sehat.apk`).
- Sistem kuis 5 level, 3 cakupan (Per Modul, Per Week, Per Semester), validasi ketik strict *case-insensitive* tanpa toleransi typo, dan persistensi jawaban lokal (`localStorage` + `sessionStorage`) hingga halaman Evaluasi & Pembahasan Akhir.
- Dukungan **Top 100 Bahasa Dunia** (*lazy-loaded JSON*, default Bahasa Indonesia `id`, deteksi & perubahan `dir="rtl|ltr"` otomatis).
- Pencarian lokal cepat (*fuzzy search*) menggunakan `Fuse.js` yang dipadukan dengan Search Bar Pure CSS `:focus-within`.
- Export dan Import cadangan progres belajar serta riwayat kuis dalam format `.json`.

### Di Luar Ruang Lingkup (Out-of-Scope)
- Backend server, database eksternal, autentikasi akun/login, atau sinkronisasi cloud otomatis.
- Penilaian otomatis berbasis AI/LLM saat runtime atau *fuzzy grading* (Levenshtein distance) pada jawaban ketik kuis.
- Mengarang materi kuliah untuk minggu yang tidak memiliki sumber asli di disk.

---

## 2. Inventaris Materi Lokal Semester 3 (Terverifikasi)

Pemindaian penuh terhadap `a:\Semester 3` (setelah migrasi 6 salinan `generasi-sehat.apk` ke tautan Google Drive) menghasilkan **8 mata kuliah** dengan total **1.700 file non-`.git`**. Ekstraksi awal dilakukan menggunakan `markitdown` dan audit dokumen penuh (0 error baca pada 220 PDF unik, 44 PPTX unik, 5 DOCX, 3 IPYNB, 19 ZIP, dan 419 slide Canva PNG via OCR).

### 2.1 Ringkasan 8 Mata Kuliah

| # | Slug | Nama Mata Kuliah | Kode MK | Total File (non-`.git`) | Ukuran (MB) | Minggu Aktif (dari W1-16) | File Teori | File Praktikum | Klasifikasi Kuis |
|---|---|---|---|---:|---:|---|---:|---:|---|
| 1 | `alstrudat` | Algoritma dan Struktur Data (`ALSTRUDAT`) | `ALSTRUDAT` *(akronim)* | 36 | 21,95 | 13 (`W1-6, W9-15`) | 12 | 24 (`Sesi 2, 3`) | **Coding** (C W1-6, Python W9-15) |
| 2 | `certan` | Pengenalan Kecerdasan Buatan (`CERTAN`) | `4142106` | 471 *(440 di `30-days-of-python`)* | 86,95 | 14 (`W1-7, W9-15`) | 452 | 19 (`Sesi 2, 3`) | **Coding** (Python AI/ML, Perceptron, Backprop) |
| 3 | `ing-ii` | Bahasa Inggris II (`ING II`) | `ING II` *(akronim)* | 38 *(14 PDF dup eksak)* | 25,42 | 14 (`W1-7, W9-15`) | 15 | 23 (`Sesi 2, 3`) | **Non-Coding** (Academic Writing, IMRaD) |
| 4 | `jarkom` | Jaringan Komputer (`JARKOM`) | `1032101` | 47 *(18 ZIP, 6 `.pka`)* | 157,75 | 14 (`W1-7, W9-15`) | 21 | 26 (`Sesi 1, 2, 3`) | **Non-Coding** (Terkonfirmasi: Jaringan & VLSM non-coding) |
| 5 | `login` | Logika Informatika (`LOGIN`) | `LOGIN` *(akronim)* | 14 | 16,25 | 9 (`W1-5, W9-12`) | 9 | 4 + 1 `.docx` root (`Sesi 2, 3`) | **Coding Ringan** (Terkonfirmasi: dominan logika formal + sedikit soal Python logika) |
| 6 | `pap` | Perancangan Antarmuka Pengguna (`PAP`) | `PAP` *(akronim)* | 800 *(346 PNG + 346 SVG + 6 `.url`)* | 732,09 | 14 (`W1-7, W9-15`) | 34 | 766 (`Sesi 2, 3`) | **Non-Coding** (UI/UX, Heuristic Eval, Prototipe) |
| 7 | `pbo` | Pemrograman Berorientasi Objek (`PBO`) | `4142104` | 198 *(73 PNG + 73 SVG)* | 92,20 | 13 (`W1-5, W7, W9-15`) | 170 | 28 (`Sesi 2, 3`) | **Coding** (Java OOP, JUnit 5, JDBC, DAO, MVC, Spring Boot) |
| 8 | `sbd` | Sistem Basis Data (`SBD`) | `4142103` | 96 | 18,24 | 14 (`W1-7, W9-15`) | 42 | 54 (`Sesi 2, 3`) | **Coding** (PostgreSQL, PL/pgSQL, Index, MVCC, RLS, JSONB) |

### 2.2 Peta Ketersediaan Minggu (Week 1-16)
Setiap mata kuliah menampilkan peta penuh **Week 1 sampai Week 16**. Minggu tanpa berkas (terutama **Week 8 / UTS**, **Week 16 / UAS**, `PBO Week 6`, `LOGIN Week 6-7 & 13-15`, serta slot Teori atau Praktikum kosong seperti `ALSTRUDAT W9 Teori`, `CERTAN W7/W9 Prak` & `W11/W15 Teori`, `JARKOM W1-2/W4-7/W11 Prak`, `PBO W15 Teori`, `LOGIN W2/W4/W10-12 Prak`) **wajib dirender dengan Empty State yang jujur**, bukan diisi materi karangan.

### 2.3 Audit Ukuran File (> 50 MB / Batas 100 MB GitHub) & Kebersihan Aset

| Status | Ukuran | Lokasi Relatif di Workspace | Catatan & Tindakan yang Diusulkan |
|---|---:|---|---|
| **MELEBIHI 100 MB (Blocker Push)** | **117,30 MB** | `JARKOM - Jaringan Komputer\Week 3\Praktikum\Sesi 1\CCNA-1-Lab-v7\.git\objects\pack\pack-1c8c8ea5cf5b518a4dbab55c638813f9553fffd0.pack` | Packfile nested `.git` milik repo pihak ketiga (`CCNA-1-Lab-v7`). **Wajib dikecualikan dari `public/modules/` dan dari commit GitHub** (lihat Klarifikasi #2). |
| **Perhatian (20-50 MB)** | 45,17 MB | `CERTAN - Pengenalan Kecerdasan Buatan\Week 1\Teori\30-days-of-python\data\HN_posts_year_to_Sep_26_2016.csv` | Aman per file (< 50 MB), tetapi cukup besar jika digandakan ke `public/modules/`. |
| **Perhatian (Nested `.git`)** | 29,15 MB | `CERTAN - Pengenalan Kecerdasan Buatan\Week 1\Teori\30-days-of-python\.git\objects\pack\pack-73224810e20ef8bb2804b482465a86055bb89562.pack` | Packfile nested `.git` kedua (bersama `pbo-trpl-2026\.git`). Wajib dikecualikan dari git push dan `public/modules/`. |
| **Perhatian (20-50 MB)** | 25,15 MB | `PAP - Perancangan Antarmuka Pengguna\Week 2\Praktikum\Sesi 3\PAP_W02S03_Learnability.pptx` | Aman secara individu; salin bersih ke `public/modules/pap/week-02/praktikum/`. |
| **Perhatian (20-50 MB)** | 24,82 MB | `PAP - Perancangan Antarmuka Pengguna\Week 3\Praktikum\Sesi 3\PAP_W03S03_Efficiency.pptx` | Aman secara individu; salin bersih ke `public/modules/pap/week-03/praktikum/`. |
| **Perhatian (20-50 MB)** | 24,67 MB | `JARKOM - Jaringan Komputer\Week 3\Praktikum\Sesi 1\CCNA-1-Lab-v7\Chapter 7 Lab Configuring IPv6 Addressing.zip` | Aman secara individu; dapat ditautkan atau dikemas sesuai keputusan kurasi. |
| **Perhatian (20-50 MB)** | 22,19 MB | `JARKOM - Jaringan Komputer\Week 3\Praktikum\Sesi 1\CCNA-1-Lab-v7\packet-tracer-master.zip` | Aman secara individu. |
| **Sudah Dimigrasi (0 MB lokal)** | 6x `.url` | `PAP\Week {2,3,4}\Praktikum\Sesi {2,3}\generasi-sehat.apk.url` | 6 salinan `.apk` (total 370,85 MB) sudah diganti tautan Google Drive: `https://drive.google.com/file/d/1vcuCa-9WqsTKMQDl0VUojEc-RLl_j1L4/view?usp=drivesdk`. |

### 2.4 Catatan Aset Redundan, Biner Terenkripsi & Anomali Materi Asli
1. **Redundansi ekspor Canva (~438 MB):** `PAP` memiliki 346 PNG + 346 SVG dan `PBO` memiliki 73 PNG + 73 SVG yang 100% duplikat visual dari 21 file PDF/PPTX Canva yang sudah ada (terverifikasi paritas 21/21 dek).
2. **Duplikat PDF eksak:** Terdapat 14 PDF duplikat eksak di `ING II`, 3 di `PAP`, 2 di `JARKOM`, dan 1 di `PBO` (total 22 grup duplikat SHA-256).
3. **File biner terenkripsi (6 file `.pka`):** Terdapat pada `JARKOM` Week 9, 10, 12, 13, 14, 15 (Praktikum Sesi 2). File ini tidak dapat diekstrak menjadi teks tanpa Cisco Packet Tracer, tetapi tetap disediakan untuk **direct download** di zona unduhan modul.
4. **Tautan mati/hilang di dokumen sumber:** `PBO Week 10` tautan Canva 404 (`DAHalE52L5A`), `CERTAN W1/W5` placeholder teks tanpa URL, `CERTAN W10` Google Colab eksternal tanpa `.ipynb` lokal. Portal wajib menampilkan catatan transparan bila sumber asli tidak tersedia.
5. **Kesalahan substansi terverifikasi pada slide/dokumen asli:** Antara lain `JARKOM W15_2` (label E & F tertukar antara topologi dan tabel VLSM), `LOGIN W4` (kolom `¬q` identik dengan `q`), `CERTAN W10` (variabel bebas `z` pada rumus FOL), `ALSTRUDAT W12` (`endwhile` quicksort salah posisi), `PBO` (`Parent.java` deklarasi `public class Main`, slide Canva `72/2=3`), dan konflik 30 NIM antara daftar mahasiswa `PAP W12S2` dan `SBD W13_3` (tidak dipublikasikan demi privasi PII).

---

## 3. Spesifikasi Konten Akademik: Pemisahan Tegas Teori vs Praktikum

### 3.1 Mode Teori (`/courses/:courseSlug/week/:weekNumber/teori`)
- **Fokus:** Pemahaman konseptual mendalam berdasarkan dokumen Teori asli di minggu terkait.
- **Komponen wajib:**
  1. Tujuan pembelajaran & ringkasan inti minggu tersebut.
  2. Penjelasan konsep mendalam dilengkapi analogi nyata, diagram SVG (arsitektur, struktur data, topologi jaringan, gerbang logika, ERD), rumus matematika **KaTeX** (logika proposisional, VLSM, backprop/perceptron, kompleksitas Big-O), serta blok kode **Shiki** bernomor baris + tombol Salin.
  3. **Seksi Khusus: Pengerjaan Soal & Pembahasan Materi** (contoh soal terstruktur lengkap dengan langkah penyelesaian bertahap dan pembahasan jawaban).
  4. **Zona Paling Bawah (Wajib):** Kartu **Direct Download Modul Asli** untuk seluruh dokumen Teori minggu tersebut.

### 3.2 Mode Praktikum (`/courses/:courseSlug/week/:weekNumber/praktikum`)
- **Fokus:** Arahan kerja operasional praktikum, **bukan** uraian teori panjang.
- **Komponen wajib:**
  1. Pemisahan sub-tab per sesi bila satu minggu memiliki lebih dari satu sesi (`Sesi 1`, `Sesi 2`, `Sesi 3`) sesuai struktur folder asli.
  2. Tujuan praktikum & daftar prasyarat/tools (misal GCC/Python, PostgreSQL 18, Java/Maven/Spring Boot, Cisco Packet Tracer, Figma).
  3. **Langkah Pengerjaan Terurut** (instruksi eksekusi langkah demi langkah, perintah/kode yang dijalankan, dan ekspektasi output yang harus tercapai).
  4. **Checklist Pengerjaan Interaktif** yang tersimpan otomatis di `localStorage` per sesi praktikum.
  5. **Zona Paling Bawah (Wajib):** Kartu **Direct Download Modul Praktikum Asli** (termasuk `.pdf`, `.docx`, `.pptx`, `.ipynb`, `.zip`, `.pka`, `.java`, `.h`, `.py`, serta tautan eksternal Google Drive untuk `generasi-sehat.apk` pada `PAP` Week 2-4).

---

## 4. Spesifikasi Direct Download Statis

1. Seluruh file modul unduhan disalin ke:
   `public/modules/<course-slug>/week-<nn>/<teori|praktikum>/<clean-filename>`
   sehingga otomatis masuk ke hasil build `dist/modules/...`.
2. URL unduhan dibangun secara dinamis menggunakan `${import.meta.env.BASE_URL}modules/...` agar tetap valid pada GitHub Pages (`/Semester_3/modules/...`) maupun Azure Static Web Apps (`/modules/...`).
3. Klik tombol **Unduh Modul** memicu alur `fetch(url) -> response.blob() -> URL.createObjectURL(blob) -> <a download="Nama_Modul_Asli"> -> .click() -> URL.revokeObjectURL(url)` dengan fallback `<a href={url} download>` agar file langsung terunduh (bukan hanya terbuka di tab browser).
4. Untuk aset eksternal Google Drive (`generasi-sehat.apk` di `PAP` Week 2-4), tombol menampilkan label transparan **"Unduh APK via Google Drive (61,8 MB)"** yang membuka tautan resmi Google Drive pada tab baru dengan `rel="noopener noreferrer"`.

---

## 5. Spesifikasi Sistem Kuis Komprehensif

### 5.1 Tingkat Kesulitan & Cakupan
- **5 Level Kesulitan:** `Mudah` -> `Sedang` -> `Susah` -> `Extra Susah` -> `Super Susah`.
- **3 Mode Cakupan:**
  1. **Per Modul:** Menguji 1 modul Teori atau Praktikum pada 1 minggu di 1 mata kuliah.
  2. **Per Week:** Gabungan Teori + Praktikum seluruh sesi pada 1 minggu di 1 mata kuliah.
  3. **Per Semester:** Ujian komprehensif lintas minggu (1 mata kuliah penuh atau gabungan seluruh Semester 3).

### 5.2 Karakteristik Soal per Kategori Mata Kuliah
- **Mata Kuliah Non-Coding:** Soal pilihan ganda pemahaman konseptual yang secara sengaja menggunakan **parafrase, persamaan bahasa, dan sinonim konseptual** untuk menghindari hafalan kata mentah.
- **Mata Kuliah Coding:** Mencakup seluruh tipe pemahaman konseptual berparafrase **ditambah** 3 tipe soal pemrograman berbasis blok kode **Shiki bernomor baris**:
  1. **Tebak Code Error (`code_error_2input`, wajib 2 input terpisah):**
     - Input 1: Mengetik nomor baris tempat error terjadi (misal `7`).
     - Input 2: Mengetik apa yang salah pada baris tersebut (dicocokkan ketat terhadap daftar `acceptedAnswers: string[]` baku).
  2. **Isi Baris Code Kosong (`code_fill_blank`):** Mengetik langsung potongan kode yang hilang pada baris kosong.
  3. **Menentukan Code / Tracing Output / Perbaikan Logika (`code_trace`):** Menentukan hasil eksekusi, kompleksitas, atau baris perbaikan yang benar.

### 5.3 Aturan Validasi Jawaban Ketik (Case-Insensitive, Strict Spelling)
- Fungsi normalisasi wajib: `normalizeAnswer(str: string) => str.trim().toLowerCase()`.
- Perbedaan huruf besar/CapsLock dan huruf kecil diabaikan sepenuhnya.
- **Tanpa toleransi typo:** Dilarang menggunakan *fuzzy matching*, *Levenshtein distance*, atau jarak kemiripan karakter. Salah ketik 1 karakter langsung dinilai **SALAH**.
- Pada input 2 soal `code_error_2input` ("apa yang salah"), bank soal menyediakan daftar padanan istilah baku (`acceptedAnswers: string[]`) yang semuanya dinilai melalui **exact match** setelah `normalizeAnswer()`.

### 5.4 Persistensi Jawaban 100% Statis & Evaluasi Akhir
- Setiap jawaban yang dipilih atau diketik disimpan seketika ke **`localStorage` dan `sessionStorage`** dengan kunci:
  `sem3_quiz_state_v1::<scope>::<id>::<level>`
- Jawaban tahan terhadap perpindahan nomor soal, berpindah halaman, dan muat ulang browser (`F5`).
- **Kunci jawaban dan pembahasan tidak pernah ditampilkan sebelum seluruh soal diselesaikan dan disubmit.**
- Setelah submit, pengguna diarahkan ke `/quiz/review/:sessionId` yang menampilkan per nomor soal:
  - Blok kode Shiki (dengan sorotan baris error & baris perbaikan untuk soal coding),
  - **Jawaban Asli Pengguna** (dibaca dari state tersimpan) vs **Kunci Jawaban**,
  - **Penjelasan Lengkap Mengapa Benar**, dan
  - **Penjelasan Lengkap Mengapa Salah**.

---

## 6. Strategi Multi-Bahasa (Top 100 Bahasa Dunia - Cakupan Penuh)

- **Bahasa default:** Bahasa Indonesia (`id`).
- **Cakupan terjemahan penuh (terkonfirmasi):** Seluruh teks antarmuka **dan** seluruh konten statis (metadata mata kuliah, judul & ringkasan modul, uraian Teori, langkah Praktikum, checklist, serta teks soal/opsi/pembahasan kuis) dapat berubah ke seluruh 100 bahasa secara statis via bundle JSON lazy-loaded. Hanya sintaks blok kode program (C, Python, Java, SQL) dan notasi rumus matematika KaTeX yang dipertahankan tetap baku (`dir="ltr"`).
- **Penyimpanan & pemuatan:** Kamus UI berada di `public/locales/{code}.json` dan bundel terjemahan konten per mata kuliah berada di `public/locales/{code}/courses/{courseSlug}.json` (dimuat lazy on-demand saat bahasa & mata kuliah dibuka, sehingga bundle awal tetap ringan), disertai indeks `public/locales/manifest.json` (`code`, `englishName`, `nativeName`, `dir: "ltr" | "rtl"`).
- **Aksesibilitas RTL/LTR:** Perubahan bahasa otomatis menyinkronkan `<html lang="{code}" dir="{ltr|rtl}">` untuk seluruh bahasa RTL dalam Top 100 (Arab `ar`, Urdu `ur`, Persia `fa`, Ibrani `he`, Pashto `ps`, Sindhi `sd`, Uyghur `ug`, Kurdi Sorani `ckb`, Yiddish `yi`, Dhivehi `dv`).
- **UI Pemilih Bahasa:** Dropdown di Sticky Header dilengkapi kolom pencarian bahasa cepat (mencari nama native, nama Inggris, atau kode ISO).

---

## 7. Keputusan Klarifikasi Terkonfirmasi (Hasil HARD STOP #1)

1. **Klasifikasi Coding vs Non-Coding:** `JARKOM` ditetapkan **Non-Coding**; `LOGIN` ditetapkan **Coding Ringan** (mayoritas soal logika formal berparafrase ditambah porsi kecil soal kode Python logika dari BAB 1).
2. **Penanganan File Besar & Nested `.git`:**
   - File `117,30 MB` di `CCNA-1-Lab-v7\.git\objects\pack\` adalah metadata riwayat git repo pihak ketiga (bukan materi kuliah), dan GitHub menolak mutlak file tunggal > 100 MB walaupun di-push terpisah per commit.
   - Seluruh **100% file materi asli** masing-masing < 50 MB dan aman di-push secara bertahap per mata kuliah (incremental commit & push) selama 3 folder metadata nested `.git` tidak ikut di-commit.
   - Untuk kompatibilitas batas ukuran deployment (Azure Static Web Apps Free Tier 250 MB & GitHub Pages 1 GB), direktori `public/modules/` menyimpan berkas sumber terkurasi tanpa menggandakan folder ekspor Canva PNG/SVG (~438 MB) dan PDF duplikat eksak, sementara arsip ekstra besar dapat ditautkan melalui GitHub Releases bila diperlukan.
3. **Cakupan Terjemahan Top 100 Bahasa:** **Seluruh teks portal dan materi statis** diterjemahkan secara penuh via JSON lazy-loaded per bahasa & per mata kuliah (kecuali sintaks kode & simbol KaTeX).
4. **Perlakuan atas Kesalahan Slide Asli:** Tidak menampilkan box catatan koreksi terpisah; seluruh rumus, kode, tabel, dan pembahasan langsung disajikan dalam **versi yang sudah diperbaiki dan akurat**.
5. **Kode Mata Kuliah:** Mata kuliah tanpa kode numerik di folder lokal (`ALSTRUDAT`, `ING II`, `LOGIN`, `PAP`) ditampilkan menggunakan **akronim resmi** mata kuliah tersebut.
