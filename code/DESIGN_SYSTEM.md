# DESIGN_SYSTEM.md

Spesifikasi sistem desain, palet warna terverifikasi WCAG AA, tipografi multi-skrip 100 bahasa, token Liquid Glass, 19 efek animasi & interaksi, serta implementasi Pure CSS `:focus-within` Search Bar untuk **Portal Materi & Kuis Semester 3**.

---

## 1. Arah Desain & Antislop Design Read

> **Design Read:** Reading this as an academic learning and quiz portal for Semester 3 computer science students, in a high-key daylight editorial-technical visual language, dial **ENERGY 2 / RHYTHM 3 / MOTION 3**.

- **Referensi inspirasi:** `https://superconscious-app.webflow.io/`, `https://www.webdesign-inspiration.com/`, serta tema terang *high-key* dengan bidang putih bersih, permukaan slate lembut, aksen biru langit dan biru es, radius lebar terukur, panel Liquid Glass selektif, serta hierarki kartu akademis yang tenang dan presisi.
- **Motif identitas:** Ruang baca terang ala catatan kuliah digital presisi (permukaan putih `#FFFFFF` di atas kanvas `#F8FAFC`), satu warna aksen terkendali (`#2563EB` dengan sorotan es `#38BDF8`), tombol aksi utama tegas (`#111827`), dan ritme antar-bagian yang bervariasi (hero asimetris, strip KPI, marquee topik, katalog spotlight, sticky stack 4 pilar, dan horizontal showcase).

### Alasan Satu Baris untuk Setiap Keputusan Utama (Anti-Slop R-31)
- **Mengapa tema terang *high-key* (`#FFFFFF` / `#F8FAFC`):** Portal digunakan untuk membaca materi teori panjang, rumus KaTeX, dan soal kuis yang membutuhkan keterbacaan tinggi tanpa kelelahan mata.
- **Mengapa biru kobalt (`#2563EB`) + biru es (`#38BDF8`) + tombol `#111827`:** Satu aksen biru menandai fokus akademik dan status aktif, biru es memberi kedalaman ringan pada elemen dekoratif/grafik, sementara `#111827` memastikan CTA utama selalu tegas dan kontras (17,74:1).
- **Mengapa `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono`:** `Plus Jakarta Sans` memberi karakter geometris modern untuk judul Indonesia/Inggris, `DM Sans` menjaga ritme baca paragraf panjang tetap ringan, dan `JetBrains Mono` dibatasi eksklusif untuk blok kode Shiki bernomor baris (bukan judul dekoratif).
- **Mengapa radius bertingkat (`8px`, `12px`, `16px-20px`, `24px-28px`) bukan semua pill:** Perbedaan radius membedakan peran elemen secara instan antara input, tombol, kartu materi, dan panel hero/unduhan.
- **Mengapa Liquid Glass dibatasi (dose cap maksimal 4 titik fungsional):** Kaca hanya berfungsi bila latar di belakangnya padat; membatasi blur pada Header, Hero Highlight Panel, Direct Download Card, dan 404 Panel menjaga hierarki tetap tajam.
- **Mengapa 19 animasi dikoreografikan dengan `MOTION 3`:** Setiap animasi memiliki fungsi UX spesifik (orientasi scroll, umpan balik klik, transisi filter `layoutId`, atau fokus baca) dan seluruhnya menghormati `prefers-reduced-motion: reduce`.

---

## 2. Palet Warna & Verifikasi Kontras WCAG AA

Seluruh rasio kontras di bawah ini dihitung secara matematis menggunakan formula luminansi relatif WCAG 2.x (target minimal: **4,5:1** teks normal, **3,0:1** teks besar >= 18px dan batas komponen interaktif).

### 2.1 Token Warna (`src/styles/tokens.css`)

```css
:root {
  /* Permukaan (High-Key Light) */
  --color-bg-base: #FFFFFF;
  --color-bg-subtle: #F8FAFC;
  --color-bg-muted: #F1F5F9;

  /* Teks */
  --color-text-primary: #0F172A;
  --color-text-body: #334155;
  --color-text-secondary: #475569;
  --color-text-muted: #64748B;

  /* Aksi & Aksen Terkendali */
  --color-action-primary: #111827;
  --color-action-primary-hover: #1E293B;
  --color-accent-blue: #2563EB;
  --color-accent-blue-strong: #1D4ED8;
  --color-accent-ice: #38BDF8;
  --color-accent-ice-surface: #E0F2FE;
  --color-accent-blue-surface: #EFF6FF;

  /* Garis & Batas */
  --color-border-divider: #E2E8F0;
  --color-border-card: #CBD5E1;
  --color-border-control: #64748B;

  /* Status Semantik (Selalu dipasangkan dengan teks/ikon, tidak warna saja) */
  --color-success-fg: #15803D;
  --color-success-bg: #F0FDF4;
  --color-warning-fg: #B45309;
  --color-warning-bg: #FFFBEB;
  --color-error-fg: #B91C1C;
  --color-error-bg: #FEF2F2;
  --color-info-fg: #0369A1;
  --color-info-bg: #E0F2FE;
}
```

### 2.2 Tabel Audit Kontras Terverifikasi

| Pasangan (Foreground / Background) | Rasio Terukur | Teks Normal (4,5:1) | Teks Besar / Non-Teks (3,0:1) | Aturan Penggunaan |
|---|---:|---|---|---|
| `#0F172A` pada `#FFFFFF` | **17,85:1** | PASS | PASS | Judul utama, teks konten utama |
| `#0F172A` pada `#F8FAFC` | **17,06:1** | PASS | PASS | Teks utama di permukaan slate lembut |
| `#FFFFFF` pada `#111827` | **17,74:1** | PASS | PASS | Tombol CTA utama (`MagneticButton`) |
| `#334155` pada `#FFFFFF` | **10,35:1** | PASS | PASS | Paragraf bacaan panjang (Teori/Praktikum) |
| `#0F172A` pada `#38BDF8` | **8,33:1** | PASS | PASS | Teks gelap di atas aksen biru es (dilarang teks putih di `#38BDF8`) |
| `#475569` pada `#FFFFFF` | **7,58:1** | PASS | PASS | Subjudul, metadata kartu, deskripsi |
| `#475569` pada `#F8FAFC` | **7,24:1** | PASS | PASS | Teks sekunder di atas latar `#F8FAFC` |
| `#475569` pada `#F1F5F9` | **6,92:1** | PASS | PASS | Teks pada chip tidak aktif / tab sekunder |
| `#1D4ED8` pada `#EFF6FF` | **6,16:1** | PASS | PASS | Badge status Coding / Info / Link aktif |
| `#B91C1C` pada `#FEF2F2` | **5,91:1** | PASS | PASS | Umpan balik jawaban SALAH & error state |
| `#FFFFFF` pada `#2563EB` | **5,17:1** | PASS | PASS | Chip filter aktif, tombol aksen biru |
| `#2563EB` pada `#FFFFFF` | **5,17:1** | PASS | PASS | Tautan teks, fokus aktif |
| `#0369A1` pada `#E0F2FE` | **5,17:1** | PASS | PASS | Badge biru es (Praktikum / Sesi) |
| `#2563EB` pada `#F8FAFC` | **4,94:1** | PASS | PASS | Tautan teks di atas slate-50 |
| `#B45309` pada `#FFFBEB` | **4,84:1** | PASS | PASS | Peringatan (misal Catatan Koreksi / file > 50 MB) |
| `#15803D` pada `#F0FDF4` | **4,79:1** | PASS | PASS | Status Selesai / Jawaban BENAR |
| `#64748B` pada `#FFFFFF` | **4,76:1** | PASS | PASS | Batas input form, ikon kontrol, label bantuan |
| `#64748B` pada `#F8FAFC` | **4,55:1** | PASS | PASS | Keterangan sekunder minimal pada slate-50 |

> **Aturan Keras Kontras:**
> - **Dilarang** menempatkan teks putih `#FFFFFF` langsung di atas `#38BDF8` (gagal WCAG AA).
> - **Dilarang** menggunakan `#94A3B8` (2,56:1) sebagai batas input form atau cincin fokus; gunakan `--color-border-control` (`#64748B`, 4,76:1) dan cincin `:focus-visible` (`2px solid #2563EB` dengan `outline-offset: 2px`).

---

## 3. Tipografi & Fallback Multi-Skrip (Top 100 Bahasa + RTL)

```css
:root {
  --font-display: "Plus Jakarta Sans", "Noto Sans", "Noto Sans Arabic",
    "Noto Sans Devanagari", "Noto Sans SC", "Noto Sans JP", "Noto Sans KR",
    "Noto Sans Thai", "Noto Sans Hebrew", system-ui, -apple-system, sans-serif;

  --font-body: "DM Sans", "Noto Sans", "Noto Sans Arabic",
    "Noto Sans Devanagari", "Noto Sans SC", "Noto Sans JP", "Noto Sans KR",
    "Noto Sans Thai", "Noto Sans Hebrew", system-ui, -apple-system, sans-serif;

  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  /* Skala Fluida (mendukung zoom 200% & reflow mobile) */
  --text-hero: clamp(2.125rem, 4.5vw, 3.75rem);
  --text-h1: clamp(1.75rem, 3vw, 2.5rem);
  --text-h2: clamp(1.375rem, 2.2vw, 1.875rem);
  --text-h3: clamp(1.125rem, 1.5vw, 1.375rem);
  --text-body: clamp(0.95rem, 0.35vw + 0.875rem, 1.0625rem);
  --text-sm: 0.875rem;
  --text-xs: 0.75rem;
}
```

### Aturan Tipografi & RTL
- `font-display` hanya dipakai untuk judul (`h1`-`h3`) dan angka KPI (`font-variant-numeric: tabular-nums`).
- `font-mono` hanya dipakai untuk kode program (Shiki), input jawaban kode, nama file modul, dan nilai teknis (IP/subnet/SQL). Dilarang dipakai sebagai judul dekoratif bergaya terminal palsu.
- Seluruh arah tata letak menggunakan **CSS Logical Properties** (`margin-inline`, `padding-inline`, `inset-inline-start`, `inset-inline-end`, `text-align: start`, `border-inline-start`) sehingga saat `<html dir="rtl">` aktif (Arab, Urdu, Persia, Ibrani, Pashto, Sindhi, dll.), header, search bar, sidebar TOC, breadcrumb, dan kartu modul otomatis bercermin rapi tanpa melanggar layout.
- Blok kode Shiki dan rumus KaTeX selalu mempertahankan `dir="ltr"` dan `unicode-bidi: isolate` agar sintaks pemrograman tidak terbalik pada mode RTL.

---

## 4. Radius, Elevasi & Token Liquid Glass (Dose-Capped)

```css
:root {
  /* Skala Radius Terukur (tidak semua pill) */
  --radius-sm: 8px;     /* Input ketik kuis, select, tag kecil */
  --radius-md: 12px;    /* Tombol standar, blok kode Shiki, item dropdown */
  --radius-lg: 18px;    /* Kartu mata kuliah, kartu week, kartu soal */
  --radius-xl: 26px;    /* Panel Liquid Glass (Hero highlight, Download CTA, 404) */
  --radius-pill: 9999px;/* Khusus filter chip, search bar, badge status ringkas */

  /* Elevasi Selektif (mayoritas kartu tetap datar dengan border tipis) */
  --shadow-subtle: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-elevated: 0 12px 32px -12px rgba(15, 23, 42, 0.12), 0 4px 12px -4px rgba(15, 23, 42, 0.06);
  --shadow-glass: 0 16px 40px -16px rgba(37, 99, 235, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.85);

  /* Token Liquid Glass Lebih Transparan (Dose Cap: Header, Hero Panel, Popover Tema, Download CTA, Error/404) */
  --glass-bg-light: rgba(255, 255, 255, 0.56);
  --glass-bg-light-header: rgba(255, 255, 255, 0.64);
  --glass-bg-dark: rgba(15, 23, 42, 0.50);
  --glass-bg-dark-header: rgba(15, 23, 42, 0.60);
  --glass-specular: rgba(255, 255, 255, 0.68);
  --glass-highlight: rgba(255, 255, 255, 0.85);
  --glass-ring: rgba(37, 99, 235, 0.18);
  --glass-blur: blur(22px) saturate(180%);
  --glass-blur-mobile: blur(16px) saturate(165%);
}
```

**Batas Pakai Liquid Glass (R-10):**
1. **Sticky Header** (saat halaman di-scroll > 16px).
2. **Hero Highlight Panel** di Beranda.
3. **Kartu Direct Download Modul** di zona paling bawah Pembaca Modul.
4. **Panel Utama Halaman 404**.
Seluruh kartu katalog, kartu soal kuis, tabel riwayat, dan panel pembaca materi menggunakan permukaan solid (`#FFFFFF` atau `#F8FAFC`) dengan border 1px `--color-border-divider`.

---

## 5. Tata Letak Responsif, Aksesibilitas & Copywriting

### 5.1 Breakpoint Berbasis Konten (3+ Negara Tata Letak)
- **Mobile (`< 640px`):** 1 kolom, padding vertikal section `48px-56px`, navigasi utama masuk ke laci mobile dengan tombol berlabel teks **"Menu"** (bukan ikon hamburger tanpa label), seluruh target sentuh `>= 44x44px` dengan jarak minimal `8px`, tabel dan blok kode bergulir horizontal di dalam kontainernya sendiri (`overflow-x: auto`) agar halaman memiliki `0px` horizontal overflow.
- **Tablet & Laptop Kecil (`640px - 1024px`):** Grid 2 kolom untuk katalog mata kuliah & week, panel TOC Pembaca Modul beralih menjadi akordeon ringkas di atas konten.
- **Desktop (`> 1024px`):** Kontainer maksimum `1280px` (area baca artikel dibatasi `68ch-74ch` untuk kenyamanan membaca), grid katalog 3-4 kolom, TOC Pembaca Modul menempel (*sticky*) di samping.

### 5.2 Aksesibilitas Wajib (R-32, R-39)
- Base CSS layer menetapkan `cursor: pointer` pada seluruh kontrol interaktif aktif (`a[href], button:not(:disabled), summary, select, label[for], [role="button"], [role="tab"]`) dan `cursor: not-allowed` pada kontrol nonaktif.
- Fokus keyboard tidak pernah disembunyikan: `:focus-visible { outline: 2px solid var(--color-accent-blue); outline-offset: 2px; }`.
- Tersedia tautan *"Loncat ke konten utama"* (*Skip to main content*) di awal DOM.
- Semua tombol ikon (tombol salin kode, tombol kembali ke atas, tombol cari) wajib memiliki `aria-label` yang terlokalisasi dan ikon diberi `aria-hidden="true"`.

### 5.3 Aturan Copywriting Portal
- Bahasa lugas, spesifik, dan bebas buzzword kosong (dilarang: *Revolutionary, Next Generation, Seamless, Cutting Edge, AI Powered*).
- **Nol em dash (`—`)** di seluruh teks antarmuka; gunakan koma, titik, titik dua, atau tanda kurung.
- **Nol emoji dekoratif** di heading, badge, dan tombol.
- CTA harus eksplisit menjelaskan aksi: *"Jelajahi 8 Mata Kuliah"*, *"Mulai Kuis Sekarang"*, *"Unduh Modul Asli (PDF)"*, *"Buka Pembahasan Lengkap"*.
- Seluruh state kosong, memuat, dan galat menjelaskan penyebab dan tindakan lanjutan (contoh: *"Materi Week 8 belum tersedia karena dijadwalkan untuk UTS. Pilih minggu lain atau kerjakan kuis latihan Week 1-7."*).

---

## 6. Spesifikasi 19 Efek Animasi & Interaksi Wajib

Seluruh animasi mematuhi prinsip *Emil Kowalski*: kurva kustom `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, durasi kontrol UI `< 300ms`, tekan tombol `:active { transform: scale(0.97) }`, tidak ada elemen masuk dari `scale(0)` (minimal `scale(0.95)` + `opacity: 0`), properti animasi fokus pada GPU (`transform`, `opacity`), dan efek hover dibatasi dalam `@media (hover: hover) and (pointer: fine)`.

| # | Efek / Interaksi | Komponen | Teknologi | Spesifikasi Presisi & Tujuan UX | Fallback `prefers-reduced-motion` |
|---|---|---|---|---|---|
| 1 | **Parallax Pembuka** | `ParallaxHero.tsx` | GSAP `ScrollTrigger` | Lapisan latar belakang & ilustrasi bergeser `0.35x` kecepatan teks hero saat scroll; memberi kedalaman awal tanpa menutupi keterbacaan. | Parallax dimatikan (`y: 0`), posisi statis. |
| 2 | **Text Reveal kata demi kata** | `TextReveal.tsx` | Motion / GSAP | Judul hero terungkap per kata (`translateY(14px) -> 0`, `opacity 0 -> 1`, stagger `35ms`, ease `--ease-out`); mengarahkan fokus ke pesan inti. | Tampil langsung (`opacity: 1`, tanpa translasi). |
| 3 | **Liquid Glass** | `.glass-surface` | CSS `backdrop-filter` | `blur(18px) saturate(160%)`, latar `rgba(255,255,255,0.72)`, border putih tipis + bayangan biru lembut; terbatas pada 4 titik fungsional (dose cap). | Tetap memakai permukaan semi-solid bersih `rgba(255,255,255,0.95)`. |
| 4 | **Floating Pill Liquid Glass Navbar & Bottom Gooey Bar** | `FloatingNavbar.tsx` + `LiquidGooeyNav.tsx` | CSS `position: fixed/sticky` + SVG Metaball Filter + Motion Spring | **Desktop:** Floating Pill melayang di tengah atas (`top: 14px`, `border-radius: 9999px`) dengan animasi **Gooey Liquid Droplet** (tetesan kaca melesat turun keluar pil, terlepas di puncak, lalu menyatu kembali ke atas). **Mobile:** Top Bar ringkas (Logo `S3`, Pure CSS Search, 1 tombol Pengaturan Tema & Bahasa) + **Bottom Floating Pill** (5 menu: `Beranda`, `Matkul`, `Kuis`, `Unduhan`, `Progres`) dengan animasi **Gooey Liquid Droplet** naik (leher cairan *metaball* `feGaussianBlur` + `feColorMatrix`, pinch-off di puncak, titik aktif bergeser, lalu turun menyatu mulus). Warna 100% mengikuti 15 tema aktif. | Efek droplet & stretch *metaball* dimatikan; perpindahan indikator titik & sorotan aktif berlangsung via fade halus `150ms`. |
| 5 | **Dropdown Menu** | `DropdownMenu.tsx` | Radix / shadcn + CSS | Muncul dari `transform-origin` pemicu (`scale(0.96) -> 1`, `opacity 0 -> 1`, `180ms var(--ease-out)`), tutup dengan `Escape` & klik luar. | Buka/tutup fade `100ms` tanpa scale. |
| 6 | **Pure CSS `:focus-within` Search Bar** | `CssSearchBar.tsx` + `search-bar.css` | **100% Pure CSS** | Ikon diklik -> fokus `<input>` -> membesar ke `width: 100%` (`transition: 0.3s var(--ease-out)`) -> klik luar menutup otomatis tanpa JS listener. | Durasi transisi `0.01ms` (tetap mengembang fungsional). |
| 7 | **Magnetic Button** | `MagneticButton.tsx` | Motion `useSpring` | Tarikan magnetik halus maks `±6px` (`stiffness: 220, damping: 18`) pada CTA utama desktop (`pointer: fine`); `:active` `scale(0.97)`. | Tarikan magnetik dimatikan; tekan `:active` tetap aktif. |
| 8 | **Spotlight Card** | `SpotlightCard.tsx` | CSS radial gradient + pointer coords | Cahaya radial biru sangat halus (`rgba(37,99,235,0.08)`, radius `280px`) mengikuti kursor pada kartu matkul & keunggulan di desktop. | Spotlight dimatikan; border highlight statis saat hover/fokus. |
| 9 | **3D Tilt Card** | `TiltCard.tsx` | Motion `useSpring` (`rotateX/Y`) | Kemiringan perspektif halus maks `±5deg` (`perspective: 900px`) pada kartu ilustrasi/menu desktop (`pointer: fine`). | Kemiringan 3D dimatikan (`0deg`). |
| 10 | **Scroll Reveal** | `ScrollReveal.tsx` | Motion `useInView` / GSAP | Seksi masuk viewport sekali (`once: true`, `translateY(16px) -> 0`, `opacity 0 -> 1`, `280ms var(--ease-out)`). | Fade singkat `120ms` tanpa translasi Y. |
| 11 | **Hover Effect** | Global & UI tokens | CSS (`@media (hover: hover)`) | Elevasi mikro `translateY(-2px)` + perubahan warna border (`180ms ease`) pada kartu interaktif & tautan; selalu punya ekuivalen `:active` di sentuh. | Hanya perubahan warna/border tanpa geser posisi. |
| 12 | **Smooth Scroll Lenis + GSAP** | `App.tsx` | `lenis` + `gsap.ticker` | Lenis disinkronkan dengan `ScrollTrigger.update` dan `gsap.ticker.add`; memberikan inersia scroll presisi tanpa scroll-jacking kaku. | Lenis dinonaktifkan; kembali ke native browser scroll. |
| 13 | **Back to Top Button** | `BackToTop.tsx` | SVG progress ring + Lenis | Tombol mengambang di pojok kanan bawah (`inset-inline-end: 24px`) dengan cincin SVG progres scroll; klik mengembalikan ke atas halus. | `window.scrollTo({ top: 0, behavior: "auto" })`. |
| 14 | **Animated KPI Counter** | `AnimatedCounter.tsx` | Motion / RAF | Menghitung angka nyata (jumlah matkul, modul selesai, skor kuis) saat masuk viewport (`600ms ease-out`, `tabular-nums`). | Langsung menampilkan angka akhir. |
| 15 | **Interactive Sparkline Tooltip** | `SparklineChart.tsx` | `Recharts` | Grafik tren skor & aktivitas lokal dengan garis `#2563EB`, area lembut `#E0F2FE`, dan tooltip interaktif (hover + fokus keyboard). | Animasi gambar garis `isAnimationActive={false}`. |
| 16 | **Filter Chip Transition** | `FilterChips.tsx` | Motion `layoutId` | Indikator pil aktif meluncur mulus antar-chip (`spring`, `duration: 0.28, bounce: 0.12`) pada Katalog, Detail Matkul, Quiz Hub, Review, dan Downloads. | Perubahan kelas aktif langsung tanpa translasi layout. |
| 17 | **Seamless Marquee** | `SeamlessMarquee.tsx` | CSS `@keyframes` (`translateX`) | 2 baris tag mata kuliah & topik Semester 3 bergerak berlawanan arah secara kontinu (`linear`), otomatis **pause saat hover/fokus**, disertai **tombol Jeda/Putar** (wajib aksesibilitas > 5 detik). | Otomatis dijeda menjadi daftar wrap rapi yang mudah dibaca. |
| 18 | **Sticky Stack** | `StickyStack.tsx` | CSS `position: sticky` + GSAP | 4 kartu pilar portal menumpuk bertahap di desktop (`top` bertingkat + skala lembut `0.97-1.0`); di mobile menjadi tumpukan vertikal bersih. | Daftar kartu vertikal biasa tanpa efek tumpuk/skala. |
| 19 | **Horizontal Scroll Section** | `HorizontalShowcase.tsx` | GSAP `ScrollTrigger` pin (desktop) | Sorotan modul unggulan Semester 3 bergeser horizontal mengikuti scroll vertikal di desktop; di mobile (`< 768px`) berubah menjadi scroll/swipe horizontal alami (`scroll-snap-type: x mandatory`). | Container scroll horizontal biasa dengan tombol panah kiri/kanan. |

---

## 7. Spesifikasi & Kode Referensi Pure CSS `:focus-within` Search Bar

Search Bar di Sticky Header bekerja **100% menggunakan CSS `:focus-within`** untuk mekanisme buka-tutup (klik ikon -> fokus input -> melebar ke `width: 100%` dalam `0.3s` -> klik di luar mana pun di halaman melepaskan fokus input sehingga bar otomatis menutup tanpa `document.addEventListener("click")` atau state React untuk toggle open/close). JavaScript hanya digunakan oleh `Fuse.js` untuk memfilter hasil berdasarkan nilai input.

### Struktur Markup (`src/features/search/CssSearchBar.tsx`)
```html
<div class="css-search" role="search">
  <label for="portal-global-search" class="css-search__trigger" aria-label="Cari materi, modul, atau kuis">
    <!-- Ikon pencarian dengan aria-hidden="true" -->
  </label>
  <input
    id="portal-global-search"
    type="search"
    class="css-search__input"
    placeholder="Cari mata kuliah, week, atau topik..."
    autocomplete="off"
  />
  <div class="css-search__results" role="region" aria-live="polite">
    <!-- Daftar hasil Fuse.js saat query tidak kosong -->
  </div>
</div>
```

### Kode Produksi (`src/styles/search-bar.css`)
```css
.css-search {
  position: relative;
  display: flex;
  align-items: center;
  width: 44px;
  max-width: 100%;
  height: 44px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border-control);
  background: var(--color-bg-base);
  transition:
    width 0.3s cubic-bezier(0.23, 1, 0.32, 1),
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.css-search:focus-within {
  width: 100%;
  border-color: var(--color-accent-blue);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
}

.css-search__trigger {
  position: absolute;
  inset-inline-start: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--color-text-secondary);
  cursor: pointer;
  flex-shrink: 0;
}

.css-search__input {
  width: 100%;
  height: 100%;
  border: 0;
  background: transparent;
  padding-inline-start: 44px;
  padding-inline-end: 0;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--color-text-primary);
  opacity: 0;
  cursor: pointer;
  transition: opacity 0.2s ease, padding-inline-end 0.3s cubic-bezier(0.23, 1, 0.32, 1);
}

.css-search:focus-within .css-search__input {
  opacity: 1;
  padding-inline-end: 16px;
  cursor: text;
}

.css-search__input:focus {
  outline: none;
}

.css-search__results {
  position: absolute;
  top: calc(100% + 8px);
  inset-inline-start: 0;
  inset-inline-end: 0;
  background: var(--color-bg-base);
  border: 1px solid var(--color-border-divider);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-elevated);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(-6px);
  transition:
    opacity 0.2s var(--ease-out),
    transform 0.2s var(--ease-out),
    visibility 0.2s;
  z-index: 50;
}

.css-search:focus-within .css-search__results {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .css-search,
  .css-search__input,
  .css-search__results {
    transition-duration: 0.01ms;
  }
}
```

---

## 8. Color Grading & Sistem 15 Tema Warna (2 Dasar + 13 Tema Baru)

### 8.1 Prinsip Color Grading (Liquid Glass Berdimensi, Nol Neo-Brutalism)
Agar antarmuka tidak terasa terlalu polos tanpa kehilangan keanggunan *Liquid Glass*:
- **Atmospheric Mesh Gradient (opacity lembut 8%-16%):** Dua hingga tiga titik cahaya radial halus pada lapisan kanvas latar (`--mesh-1`, `--mesh-2`, `--mesh-3`) yang selaras dengan hue tema aktif. Tidak pernah membentuk pola neon mencolok atau menurunkan kontras teks.
- **Tinted Soft Shadows:** Bayangan elevasi tidak memakai hitam mati (`rgba(0,0,0,0.4)`), melainkan bayangan lembut bertinta sesuai hue tema (`--shadow-tinted`, `--shadow-glass`) agar permukaan terasa menyatu secara optik.
- **Specular Glass Edge `1px` & Transparansi Tinggi Terkendali:** Elemen *Liquid Glass* (Sticky Header, Hero Highlight Panel, Kartu Direct Download, Panel Error/404, dan Popover Theme Switcher) menggunakan latar lebih transparan (`alpha 0.56` pada panel terang / `0.50` pada panel gelap, serta `0.64`/`0.60` pada Sticky Header agar teks tetap tajam saat melewati konten), dipadukan `backdrop-filter: blur(22px) saturate(180%)` (`blur(16px)` di mobile untuk performa 60fps), tepian spekular `1px solid var(--glass-specular)`, dan `inset 0 1px 0 var(--glass-highlight)`.
- **Adaptive Radial Spotlight:** Efek `SpotlightCard` menarik warna langsung dari `--spotlight-color` milik tema aktif.
- **LARANGAN TEGAS ANTI-NEO-BRUTALISM:** Dilarang keras menerapkan border tebal hitam (`>= 2px solid #000`), hard offset shadow (`4px 4px 0`), sudut kaku kasar tanpa kurva, warna primer bertabrakan tajam, atau gaya neon AI-slop.

### 8.2 Daftar Lengkap 15 Tema Terverifikasi WCAG AA (`[data-theme="..."]`)

Seluruh 15 tema (10 Terang, 5 Gelap) telah dihitung secara matematis dengan formula luminansi WCAG 2.x (135/135 pasangan PASS: teks utama `>= 14,4:1`, teks sekunder `>= 6,9:1`, aksen & badge `>= 4,9:1`, batas kontrol `>= 3,3:1`).

| # | ID `data-theme` | Nama Tema | Mode | Canvas (`--bg-base`) | Surface (`--bg-surface`) | Teks Utama / Sekunder | Aksen (`--accent`) & Teks Aksen | CTA Utama | Border Kontrol | Shiki Sync | Mesh Hue (8-16%) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `glacier-light` | **Glacier Light** *(Default)* | Terang | `#F8FAFC` | `#FFFFFF` | `#0F172A` / `#475569` | `#2563EB` (`#FFFFFF`) | `#111827` (`#FFFFFF`) | `#64748B` (4,76:1) | `github-light` | `#38BDF8` (12%), `#2563EB` (8%) |
| 2 | `midnight-azure` | **Midnight Azure** *(Base Gelap)* | Gelap | `#070D19` | `#0F172A` | `#F8FAFC` / `#CBD5E1` | `#60A5FA` (`#070D19`) | `#38BDF8` (`#070D19`) | `#64748B` (3,75:1) | `github-dark-dimmed` | `#2563EB` (16%), `#38BDF8` (10%) |
| 3 | `alabaster-pure` | **Alabaster Pure** *(Crystal Glass)* | Terang | `#F7F7F8` | `#FFFFFF` | `#111113` / `#52525B` | `#27272A` (`#FFFFFF`) | `#111113` (`#FFFFFF`) | `#71717A` (4,83:1) | `github-light` | `#A1A1AA` (12%), `#E4E4E7` (16%) |
| 4 | `obsidian-noir` | **Obsidian Noir** *(Smoked Glass)* | Gelap | `#09090B` | `#141417` | `#FAFAFA` / `#D4D4D8` | `#E4E4E7` (`#09090B`) | `#FAFAFA` (`#09090B`) | `#71717A` (3,80:1) | `github-dark-dimmed` | `#A1A1AA` (12%), `#52525B` (14%) |
| 5 | `emerald-botanical` | **Emerald Botanical** | Terang | `#F4FBF7` | `#FFFFFF` | `#06281E` / `#2F5B4C` | `#047857` (`#FFFFFF`) | `#064E3B` (`#FFFFFF`) | `#4B7A69` (4,90:1) | `github-light` | `#34D399` (13%), `#10B981` (8%) |
| 6 | `deep-forest` | **Deep Forest** | Gelap | `#06140F` | `#0D211A` | `#ECFDF5` / `#A7F3D0` | `#34D399` (`#052E16`) | `#34D399` (`#052E16`) | `#4D8B74` (4,21:1) | `github-dark-dimmed` | `#10B981` (15%), `#059669` (10%) |
| 7 | `amber-sunlight` | **Amber Sunlight** | Terang | `#FFFDF7` | `#FFFFFF` | `#291B07` / `#6B4E23` | `#B45309` (`#FFFFFF`) | `#451A03` (`#FFFFFF`) | `#8A6D3B` (4,85:1) | `github-light` | `#FBBF24` (14%), `#F59E0B` (9%) |
| 8 | `terracotta-clay` | **Terracotta Clay** | Terang | `#FDF8F5` | `#FFFFFF` | `#2C160F` / `#6E4335` | `#C2410C` (`#FFFFFF`) | `#431407` (`#FFFFFF`) | `#8C5D4D` (5,54:1) | `github-light` | `#FB923C` (13%), `#EA580C` (8%) |
| 9 | `rose-quartz` | **Rose Quartz** | Terang | `#FFF8FA` | `#FFFFFF` | `#2E101B` / `#6F3F52` | `#BE123C` (`#FFFFFF`) | `#4C0519` (`#FFFFFF`) | `#8D5B6E` (5,45:1) | `github-light` | `#FB7185` (13%), `#F43F5E` (8%) |
| 10 | `crimson-velvet` | **Crimson Velvet** | Gelap | `#14070B` | `#220D14` | `#FFF1F2` / `#FECDD3` | `#FB7185` (`#2E050E`) | `#FDA4AF` (`#2E050E`) | `#9F5468` (3,47:1) | `github-dark-dimmed` | `#E11D48` (16%), `#FB7185` (10%) |
| 11 | `teal-ocean` | **Teal Ocean** | Terang | `#F3FBFC` | `#FFFFFF` | `#082930` / `#335C66` | `#0F766E` (`#FFFFFF`) | `#083344` (`#FFFFFF`) | `#4D7C85` (4,63:1) | `github-light` | `#2DD4BF` (13%), `#14B8A6` (9%) |
| 12 | `indigo-dusk` | **Indigo Dusk** | Gelap | `#0B0D1F` | `#141833` | `#EEF2FF` / `#C7D2FE` | `#818CF8` (`#0B0D1F`) | `#A5B4FC` (`#0B0D1F`) | `#6366A8` (3,31:1) | `github-dark-dimmed` | `#6366F1` (16%), `#818CF8` (10%) |
| 13 | `lavender-mist` | **Lavender Mist** | Terang | `#FAF8FF` | `#FFFFFF` | `#1E1336` / `#58447A` | `#6D28D9` (`#FFFFFF`) | `#2E1065` (`#FFFFFF`) | `#766099` (5,38:1) | `github-light` | `#A78BFA` (14%), `#8B5CF6` (8%) |
| 14 | `nordic-slate` | **Nordic Slate** | Terang | `#F5F7FA` | `#FFFFFF` | `#141D29` / `#475569` | `#334155` (`#FFFFFF`) | `#0F172A` (`#FFFFFF`) | `#64748B` (4,76:1) | `github-light` | `#94A3B8` (14%), `#64748B` (8%) |
| 15 | `matcha-cream` | **Matcha Cream** | Terang | `#F9FAF2` | `#FFFFFF` | `#1F2916` / `#4B593B` | `#4D7C0F` (`#FFFFFF`) | `#273A12` (`#FFFFFF`) | `#677854` (4,78:1) | `github-light` | `#A3E635` (12%), `#84CC16` (8%) |

### 8.3 Theme Switcher Popover & Zero-FOUC
- **Penempatan:** Berada di Sticky Header berdampingan dengan pemilih bahasa (`100 Bahasa`) dan Pure CSS Search Bar.
- **Kontrol cepat:** Tombol toggle instan Terang/Gelap (`Glacier Light` <-> `Midnight Azure` atau pasangan terang/gelap terakhir) di puncak popover, diikuti daftar 15 tema dengan **pratinjau 3 titik swatch warna** (`surface`, `accent`, `cta`) dan tanda aktif yang dapat dinavigasi dengan keyboard (`ArrowUp/Down`, `Enter`, `Escape`).
- **Sinkronisasi penuh:** Mengubah `data-theme` pada `<html>` langsung menyelaraskan kanvas, mesh gradient, Liquid Glass, Spotlight Card, garis & area Recharts Sparkline, tema blok kode Shiki (terang/gelap), serta seluruh warna ilustrasi SVG Error dan Loading (`--svg-primary`, `--svg-secondary`, `--svg-surface`, `--svg-glow`).
- **Zero-FOUC:** Pilihan disimpan di `localStorage` (`sem3_theme_v1`) dan diterapkan oleh inline `<script>` sinkron di `<head>` `index.html` sebelum stylesheet selesai dirender.

---

## 9. Spesifikasi Navigasi Floating Pill, Mobile (`390px`) & Animasi Gooey Liquid Droplet

Wireframe rinci terdokumentasi di `docs/wireframes/navbar-liquid-gooey-preview.svg` dan `docs/wireframes/mobile/` (`01-mobile-home-menu.svg` hingga `04-mobile-quiz-progress.svg`):

### 9.1 Arsitektur Navigasi Desktop & Mobile
- **Desktop (`> 1024px`) Floating Pill Navbar:** Pil Liquid Glass transparan melayang di tengah atas (`top: 14px`, `border-radius: 9999px`, `max-width: 1160px`) berisi Logo `S3`, 5 menu utama (`Beranda`, `Mata Kuliah`, `Kuis`, `Unduhan`, `Progres`) beranimasi **Gooey Liquid Droplet**, **Pure CSS `:focus-within` Search Bar**, serta kontrol **Pengaturan (15 Tema & Top 100 Bahasa)**.
- **Mobile (`390px`) Top Compact Floating Bar (`54px`):** Hanya memuat **Logo `S3`**, **Pure CSS `:focus-within` Search Bar** (bebas melebar 100% tanpa sesak), dan **1 tombol Pengaturan (`44x44px`)** yang membuka Bottom Sheet berisi pemilih **15 Tema Warna** (toggle cepat Terang/Gelap + swatch 3 titik) dan pemilih **Top 100 Bahasa** (tanpa duplikasi kontrol).
- **Mobile (`390px`) Bottom Floating Pill Bar (5 Menu Utama):** Melayang di tengah bawah (`bottom: calc(12px + env(safe-area-inset-bottom))`, `border-radius: 28px`) memuat tepat 5 tujuan utama: **Beranda**, **Matkul**, **Kuis**, **Unduhan**, **Progres**.
  - Otomatis **disembunyikan** di halaman Arena Kuis (`/quiz/play/:sessionId`) agar fokus mengerjakan soal dan tidak bentrok dengan keyboard layar.
  - Seluruh halaman lain memiliki `padding-bottom: calc(96px + env(safe-area-inset-bottom))` sehingga Kartu Direct Download di bagian paling bawah tidak pernah tertutup Bottom Bar.

### 9.2 Koreografi 4 Fase Animasi Gooey Liquid Droplet (Desktop & Mobile)
Mengadaptasi persis efek *Liquid Glass Gooey Metaball* untuk menu bawah Mobile (melesat ke atas) dan cerminan simetrisnya pada Floating Pill Desktop (melesat ke bawah agar tidak terpotong tepi atas browser):
1. **Fase 1 - Stretch & Liquid Neck (`0-130ms`):** Bulatan kaca berisi ikon aktif (`48px`) melesat keluar dari tepi pil (`-64px` di Bottom Bar mobile, `+54px` di Top Pill desktop). Filter SVG *metaball* (`feGaussianBlur stdDeviation="8"` + `feColorMatrix alpha 20 -9`) menarik leher cairan mulus dari permukaan pil.
2. **Fase 2 - Pinch-Off di Puncak (`130-260ms`):** Leher cairan terlepas bersih di titik puncak; bulatan mengapung sesaat dengan kilau tepi spekular `1px`, sementara titik indikator aktif (`5px`) bergeser ke tab baru dengan *spring* Motion.
3. **Fase 3 - Gravity Return & Re-Merge (`260-520ms`):** Bulatan kembali menuju tepi pil dengan fisika *spring*, membentuk ulang jembatan cairan sebelum menyatu kembali ke badan pil.
4. **Fase 4 - Settle (`520-660ms`):** Gelombang permukaan pil mereda rata, ikon & label aktif tampil tegas, dan titik indikator menetap tepat di bawah menu aktif.
- **Adaptasi 15 Tema:** Warna pil kaca, bulatan *droplet*, tepi spekular, ikon, teks, dan titik indikator sepenuhnya mengikuti CSS Custom Properties tema aktif (`--glass-bar-bg`, `--glass-specular`, `--color-accent`, `--color-text-primary`).
- **Ergonomi & Kontainment Mobile:** Seluruh tombol `>= 44x44px`, blok kode Shiki/KaTeX/tabel tetap terkendali dengan **0px horizontal overflow**, dan input Arena Kuis selalu `scroll-into-view` di atas keyboard.

---

## 10. Spesifikasi 4 Halaman Error dengan Animasi SVG Unik

Seluruh halaman error memakai panel *Liquid Glass* adaptif terhadap 15 tema (via CSS Custom Properties) dan animasi SVG berbeda yang otomatis berhenti tenang pada `@media (prefers-reduced-motion: reduce)`:

| Halaman Error | File Wireframe SVG | Konsep Animasi SVG Unik | Aksi Pemulihan Nyata |
|---|---|---|---|
| **404 Not Found** | `docs/wireframes/states/01-error-404.svg` | Kompas akademis orbital dengan jarum memindai lembut & node rute putus yang melayang halus | Pure CSS Search Bar + *"Kembali ke Beranda"* + *"Katalog Mata Kuliah"* |
| **Runtime Crash (ErrorBoundary)** | `docs/wireframes/states/02-error-runtime-crash.svg` | Prisma sirkuit kristal dengan busur pemulihan berputar lembut & detak sinyal pelan | *"Muat Ulang Halaman"* + *"Pulihkan ke Beranda"* + panel rincian galat terlipat |
| **Offline / Chunk Load Failure** | `docs/wireframes/states/03-error-offline-chunk.svg` | Awan kaca cair transparan dengan 3 gelombang sinyal konsentris yang memudar bertahap | Deteksi otomatis `navigator.onLine` + *"Coba Muat Ulang Chunk"* + *"Akses Data Tersimpan"* |
| **403 / File Modul Hilang** | `docs/wireframes/states/04-error-403-file-missing.svg` | Lembar dokumen kaca buram dengan perisai/kunci melayang lembut dan garis bingkai berkas terputus | *"Buka Pusat Unduhan"* + *"Kembali ke Halaman Modul"* |

---

## 11. Sistem Animasi Loading SVG (`docs/wireframes/states/05-loading-animations.svg`)

Seluruh state loading menggunakan animasi SVG ringan berbasis GPU (`transform`, `opacity`, `stroke-dashoffset`), adaptif pada 15 tema, dan dilengkapi teks status bagi pembaca layar (`role="status"`, `aria-live="polite"`):
1. **Route Transition Orbital Loader (`Suspense`):** 2 cincin kaca cair konsentris berputar berlawanan arah dengan ujung spekular halus untuk transisi antar 10 rute `React.lazy()`.
2. **Module / Quiz Precision Loader + Atmospheric Skeleton:** Spinner dual-arc kompak disertai shimmer permukaan bertinta sesuai hue tema (bukan kotak abu-abu kaku), menjaga tinggi kontainer agar tidak terjadi *layout shift* (CLS = 0).
3. **Direct Download Progress Ring:** Cincin progres SVG melingkar pada tombol `Unduh Modul` yang menampilkan status nyata selama proses `fetch() -> Blob -> ObjectURL`.
