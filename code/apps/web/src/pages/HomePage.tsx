import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckSquare, Download, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { COURSES, TOTAL_ACTIVE_WEEKS } from '../data/courses.registry';
import { loadProgress, countCompletedWeeksForCourse } from '../features/progress/progressStore';
import { loadQuizIndex } from '../features/quiz/engine/storagePersistence';
import { ParallaxHero } from '../components/animations/ParallaxHero';
import { TextReveal } from '../components/animations/TextReveal';
import { MagneticButton } from '../components/animations/MagneticButton';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { SparklineChart } from '../components/animations/SparklineChart';
import { SeamlessMarquee } from '../components/animations/SeamlessMarquee';
import { FilterChips } from '../components/animations/FilterChips';
import { SpotlightCard } from '../components/animations/SpotlightCard';
import { TiltCard } from '../components/animations/TiltCard';
import { ScrollReveal } from '../components/animations/ScrollReveal';
import { StickyStack } from '../components/animations/StickyStack';
import { HorizontalShowcase } from '../components/animations/HorizontalShowcase';
import { Badge } from '../components/ui/Primitives';

type HomeFilter = 'all' | 'coding' | 'non-coding' | 'incomplete';

export default function HomePage() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<HomeFilter>('all');
  const [progress, setProgress] = useState(() => loadProgress());
  const [quizIndex, setQuizIndex] = useState(() => loadQuizIndex());

  useEffect(() => {
    const sync = () => {
      setProgress(loadProgress());
      setQuizIndex(loadQuizIndex());
    };
    window.addEventListener('sem3-progress-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('sem3-progress-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const submittedQuizzes = useMemo(
    () => quizIndex.filter((item) => item.status === 'submitted' && typeof item.scorePercent === 'number'),
    [quizIndex],
  );

  const totalCompletedModules = useMemo(
    () => Object.values(progress.completedModules).filter(Boolean).length,
    [progress],
  );

  const avgScore = useMemo(() => {
    if (submittedQuizzes.length === 0) return 0;
    const sum = submittedQuizzes.reduce((acc, q) => acc + (q.scorePercent ?? 0), 0);
    return Math.round(sum / submittedQuizzes.length);
  }, [submittedQuizzes]);

  const sparklineData = useMemo(
    () =>
      submittedQuizzes
        .slice(0, 12)
        .reverse()
        .map((q, i) => ({
          label: `Sesi ${i + 1}`,
          score: q.scorePercent ?? 0,
        })),
    [submittedQuizzes],
  );

  const filteredCourses = useMemo(() => {
    return COURSES.filter((course) => {
      if (filter === 'coding') return course.category === 'coding';
      if (filter === 'non-coding') return course.category === 'non-coding';
      if (filter === 'incomplete') {
        return countCompletedWeeksForCourse(progress, course.slug) < course.activeWeeks.length;
      }
      return true;
    });
  }, [filter, progress]);

  const codingCount = COURSES.filter((c) => c.category === 'coding').length;
  const nonCodingCount = COURSES.filter((c) => c.category === 'non-coding').length;

  return (
    <div className="pt-20 lg:pt-28">
      {/* 1. Parallax Hero + Word-by-Word Text Reveal + Transparent Liquid Glass Highlight Panel */}
      <ParallaxHero className="py-8 md:py-14">
        <div className="portal-container">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <h1
                className="font-extrabold tracking-tight"
                style={{ fontSize: 'var(--text-hero)', lineHeight: 1.08 }}
              >
                <TextReveal text={t('hero.titleLine')} highlightWords={2} />
              </h1>
              <p
                className="mt-5 max-w-2xl text-sm leading-relaxed md:text-base"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('hero.description')}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <MagneticButton to="/courses" variant="primary">
                  {t('hero.ctaCourses')}
                </MagneticButton>
                <MagneticButton to="/quiz" variant="secondary">
                  {t('hero.ctaQuiz')}
                </MagneticButton>
              </div>
            </div>

            <div className="lg:col-span-5">
              <TiltCard maxTilt={4}>
                <div className="glass-surface rounded-[26px] p-6 md:p-7">
                  <h2 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {t('hero.panelTitle')}
                  </h2>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {t('hero.panelSubtitle')}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}>
                      <p className="text-2xl font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                        {COURSES.length}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        Mata Kuliah
                      </p>
                    </div>
                    <div className="rounded-2xl border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}>
                      <p className="text-2xl font-extrabold tabular-nums" style={{ color: 'var(--accent)' }}>
                        {TOTAL_ACTIVE_WEEKS}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        Minggu Aktif
                      </p>
                    </div>
                    <div className="rounded-2xl border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}>
                      <p className="text-2xl font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                        15
                      </p>
                      <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        Tema Warna
                      </p>
                    </div>
                    <div className="rounded-2xl border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}>
                      <p className="text-2xl font-extrabold tabular-nums" style={{ color: 'var(--info-fg)' }}>
                        100
                      </p>
                      <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        Bahasa LTR/RTL
                      </p>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>
        </div>
      </ParallaxHero>

      {/* 2. KPI Counter Strip + Recharts Sparkline Tooltip */}
      <ScrollReveal className="portal-container mt-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-12 lg:gap-4">
          <div className="solid-card rounded-[18px] p-5 lg:col-span-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {t('kpi.totalCourses')}
            </p>
            <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              <AnimatedCounter value={COURSES.length} />
            </p>
          </div>

          <div className="solid-card rounded-[18px] p-5 lg:col-span-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {t('kpi.modulesDone')}
            </p>
            <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--accent)' }}>
              <AnimatedCounter value={totalCompletedModules} />
            </p>
          </div>

          <div className="solid-card rounded-[18px] p-5 lg:col-span-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {t('kpi.quizzesDone')}
            </p>
            <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              <AnimatedCounter value={submittedQuizzes.length} />
            </p>
          </div>

          <div className="solid-card rounded-[18px] p-5 lg:col-span-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {t('kpi.avgScore')}
            </p>
            <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--success-fg)' }}>
              {submittedQuizzes.length > 0 ? <AnimatedCounter value={avgScore} suffix="%" /> : '--'}
            </p>
          </div>

          <div className="solid-card col-span-2 rounded-[18px] p-5 lg:col-span-4">
            <p className="mb-2 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('kpi.sparklineTitle')}
            </p>
            <SparklineChart
              data={sparklineData}
              height={74}
              emptyLabel={t('kpi.sparklineEmpty')}
            />
          </div>
        </div>
      </ScrollReveal>

      {/* 3. Seamless Marquee (2 Opposing Rows + Accessible Pause Button) */}
      <ScrollReveal className="portal-container mt-10">
        <SeamlessMarquee
          rowOne={[
            'ALSTRUDAT: Pointer & ADT',
            'SBD: PostgreSQL & MVCC',
            'PBO: Java OOP & Spring Boot',
            'CERTAN: A* & Backpropagation',
            'JARKOM: IPv4/IPv6 & VLSM',
            'PAP: Heuristic & Prototipe',
            'LOGIN: Proposisi & Kuantor',
          ]}
          rowTwo={[
            'ING II: Academic IMRaD',
            'JDBC PreparedStatement & JUnit 5',
            'B-Tree Index & JSONB GIN',
            'Quicksort & Graph BFS/DFS',
            'Perceptron Bipolar Threshold',
            'Cisco Packet Tracer (.pka)',
            'De Morgan & Gerbang Logika',
          ]}
        />
      </ScrollReveal>

      {/* 4. Quick Course Catalog (Filter Chip layoutId + Spotlight Card + 3D Tilt) */}
      <section className="portal-container mt-14">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Katalog Cepat 8 Mata Kuliah
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Pilih mata kuliah untuk masuk ke peta Week 1-16 atau langsung uji pemahaman.
            </p>
          </div>
          <FilterChips<HomeFilter>
            layoutGroupId="home-course-filter"
            ariaLabel="Filter katalog cepat mata kuliah"
            value={filter}
            onChange={setFilter}
            options={[
              { id: 'all', label: t('filters.all'), count: COURSES.length },
              { id: 'coding', label: t('filters.coding'), count: codingCount },
              { id: 'non-coding', label: t('filters.nonCoding'), count: nonCodingCount },
              { id: 'incomplete', label: t('filters.incomplete') },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredCourses.map((course, idx) => {
            const doneWeeks = countCompletedWeeksForCourse(progress, course.slug);
            const pct = Math.round((doneWeeks / course.activeWeeks.length) * 100);
            const badgeLabel =
              course.codingIntensity === 'light'
                ? t('filters.codingLight')
                : course.category === 'coding'
                  ? t('filters.coding')
                  : t('filters.nonCoding');

            return (
              <ScrollReveal key={course.slug} delay={Math.min(0.24, idx * 0.04)}>
                <TiltCard maxTilt={4} className="h-full">
                  <SpotlightCard className="flex h-full flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={course.codingIntensity === 'full' ? 'accent' : course.codingIntensity === 'light' ? 'info' : 'neutral'}>
                          {badgeLabel}
                        </Badge>
                        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          {course.code}
                        </span>
                      </div>
                      <h3 className="mt-3.5 text-base font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {course.title}
                      </h3>
                      <p className="mt-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {course.activeWeeks.length}/16 minggu aktif
                        {course.programmingLanguages.length > 0 ? ` · ${course.programmingLanguages.join(', ')}` : ''}
                      </p>

                      <div className="mt-4">
                        <div className="mb-1 flex justify-between text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                          <span>Progres lokal</span>
                          <span className="tabular-nums">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--bg-muted)' }}>
                          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <Link
                        to={`/courses/${course.slug}`}
                        className="btn-press inline-flex min-h-[42px] items-center justify-center rounded-xl text-xs font-bold"
                        style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
                      >
                        {t('actions.openMaterial')}
                      </Link>
                      <Link
                        to={`/quiz?course=${course.slug}`}
                        className="btn-press inline-flex min-h-[42px] items-center justify-center rounded-xl border text-xs font-semibold"
                        style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-control)' }}
                      >
                        {t('actions.courseQuiz')}
                      </Link>
                    </div>
                  </SpotlightCard>
                </TiltCard>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* 5. Sticky Stack Section (4 Portal Pillars) */}
      <StickyStack
        heading="4 Pilar Portal Semester 3"
        subheading="Setiap mata kuliah dirancang mengikuti alur belajar menyeluruh tanpa menumpuk teori dan praktikum dalam satu dinding teks."
        items={[
          {
            id: 'pillar-theory',
            eyebrow: '01 / TEORI & PEMBAHASAN',
            title: 'Konsep mendalam dengan Pengerjaan Soal terstruktur',
            description: 'Penjelasan konsep dilengkapi analogi nyata, rumus KaTeX, diagram bersih, dan blok kode Shiki bernomor baris yang langsung menampilkan versi akurat.',
            detail: 'Tersedia tombol Salin kode dan sinkronisasi tema terang/gelap otomatis.',
            icon: <BookOpen size={19} aria-hidden="true" />,
          },
          {
            id: 'pillar-practice',
            eyebrow: '02 / ARAHAN PRAKTIKUM',
            title: 'Langkah kerja operasional per Sesi + Checklist lokal',
            description: 'Bukan teori ulang panjang, melainkan tujuan praktikum, prasyarat tools, urutan instruksi kerja, ekspektasi output, serta checklist interaktif.',
            detail: 'Sub-tab Sesi 1, Sesi 2, dan Sesi 3 terpisah rapi sesuai struktur perkuliahan.',
            icon: <CheckSquare size={19} aria-hidden="true" />,
          },
          {
            id: 'pillar-quiz',
            eyebrow: '03 / KUIS 5 LEVEL STRICT',
            title: 'Uji ketelitian tanpa toleransi typo dan Review Akhir lengkap',
            description: 'Lima tingkat kesulitan dari Mudah hingga Super Susah. Soal coding mencakup Tebak Code Error (2 input terpisah: baris dan alasan) serta Fill-in-the-Blank.',
            detail: 'Jawaban otomatis tersimpan di localStorage dan sessionStorage agar aman saat refresh.',
            icon: <ShieldCheck size={19} aria-hidden="true" />,
          },
          {
            id: 'pillar-download',
            eyebrow: '04 / DIRECT DOWNLOAD',
            title: 'Unduh berkas modul asli langsung dari hosting statis',
            description: 'Seluruh PDF, PPTX, DOCX, IPYNB, ZIP, dan PKA unik tersedia melalui Fetch-Blob direct download serta tautan Google Drive resmi untuk aset besar APK.',
            detail: 'Kompatibel penuh di GitHub Pages (/Semester_3/) dan Azure Static Web Apps (/).',
            icon: <Download size={19} aria-hidden="true" />,
          },
        ]}
      />

      {/* 6. Horizontal Scroll Showcase */}
      <HorizontalShowcase
        heading="Sorotan Modul Unggulan Semester 3"
        subheading="Gulir untuk menelusuri modul kunci lintas mata kuliah (geser horizontal di mobile)."
        slides={[
          {
            id: 'sh-sbd-w9',
            badge: 'SBD · Week 9',
            title: 'Transaksi, MVCC, Locking & Deadlock',
            description: 'Cara PostgreSQL 18 menjaga pembaca tidak memblokir penulis beserta pencegahan circular wait.',
            meta: 'PostgreSQL 18',
            to: '/courses/sbd/week/9/teori',
            ctaLabel: 'Baca Teori',
          },
          {
            id: 'sh-pbo-w12',
            badge: 'PBO · Week 12',
            title: 'JDBC PreparedStatement & Keamanan Query',
            description: 'Pola try-with-resources dan pencegahan SQL Injection dengan placeholder parameter.',
            meta: 'Java + SQL',
            to: '/courses/pbo/week/12/teori',
            ctaLabel: 'Baca Teori',
          },
          {
            id: 'sh-alstrudat-w12',
            badge: 'ALSTRUDAT · Week 12',
            title: 'Divide and Conquer & Quicksort',
            description: 'Implementasi partisi pivot presisi dan penelusuran langkah demi langkah.',
            meta: 'Python',
            to: '/courses/alstrudat/week/12/teori',
            ctaLabel: 'Baca Teori',
          },
          {
            id: 'sh-certan-w13',
            badge: 'CERTAN · Week 13',
            title: 'Perceptron & Ambang Batas Simetris',
            description: 'Fungsi aktivasi bipolar (-theta hingga +theta) beserta kode Python siap uji.',
            meta: 'Python ML',
            to: '/courses/certan/week/13/teori',
            ctaLabel: 'Baca Teori',
          },
          {
            id: 'sh-jarkom-w15',
            badge: 'JARKOM · Week 15',
            title: 'Subnetting VLSM & Studi Kasus Presisi',
            description: 'Perhitungan prefix /27 dan /28 tanpa tumpang tindih lengkap dengan latihan Packet Tracer.',
            meta: 'Networking',
            to: '/courses/jarkom/week/15/teori',
            ctaLabel: 'Baca Teori',
          },
        ]}
      />

      {/* 7. Quick Quiz Banner */}
      <ScrollReveal className="portal-container mt-8">
        <div
          className="flex flex-col items-start justify-between gap-5 rounded-[26px] p-7 md:flex-row md:items-center md:p-9"
          style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
        >
          <div className="max-w-xl">
            <h2 className="text-xl font-extrabold md:text-2xl" style={{ color: 'var(--cta-fg)' }}>
              Siap Menguji Seluruh Materi Semester 3?
            </h2>
            <p className="mt-2 text-sm opacity-90">
              Coba mode Ujian Gabungan Per Semester dari level Mudah sampai Super Susah dengan evaluasi lengkap per nomor soal.
            </p>
          </div>
          <MagneticButton
            to="/quiz?scope=semester"
            variant="secondary"
            className="shrink-0"
          >
            Mulai Ujian Semester
          </MagneticButton>
        </div>
      </ScrollReveal>
    </div>
  );
}
