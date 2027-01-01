import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { COURSE_MAP } from '../data/courses.registry';
import { loadCourseDetail } from '../data/modules/loader';
import type { CourseDetailData } from '../types';
import { countCompletedWeeksForCourse, loadProgress, makeModuleKey } from '../features/progress/progressStore';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { FilterChips } from '../components/animations/FilterChips';
import { Badge, EmptyState } from '../components/ui/Primitives';
import { LoadingModuleSkeleton } from '../components/states/LoadingSvgs';
import { ErrorPanel } from '../components/states/ErrorPanel';

type WeekFilter = 'all' | 'teori' | 'praktikum' | 'done' | 'unread';

export default function CourseDetailPage() {
  const { t } = useTranslation();
  const { courseSlug = '' } = useParams();
  const course = COURSE_MAP[courseSlug];
  const [detail, setDetail] = useState<CourseDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<WeekFilter>('all');
  const [progress, setProgress] = useState(() => loadProgress());

  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    window.addEventListener('sem3-progress-updated', sync);
    return () => window.removeEventListener('sem3-progress-updated', sync);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadCourseDetail(courseSlug)
      .then((data) => {
        if (active) setDetail(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseSlug]);

  const completedCount = useMemo(
    () => (course ? countCompletedWeeksForCourse(progress, course.slug) : 0),
    [progress, course],
  );

  const visibleWeeks = useMemo(() => {
    if (!detail || !course) return [];
    return detail.weeks.filter((w) => {
      const theoryDone = Boolean(progress.completedModules[makeModuleKey(course.slug, w.weekNumber, 'teori')]);
      const practiceDone = Boolean(progress.completedModules[makeModuleKey(course.slug, w.weekNumber, 'praktikum')]);
      const anyDone = theoryDone || practiceDone;
      if (filter === 'teori') return Boolean(w.theory);
      if (filter === 'praktikum') return Boolean(w.practice);
      if (filter === 'done') return anyDone;
      if (filter === 'unread') return w.status === 'active' && !anyDone;
      return true;
    });
  }, [detail, course, filter, progress]);

  if (!course) {
    return (
      <div className="pt-24 lg:pt-28">
        <ErrorPanel
          variant="missing_file"
          badge="MATA KULIAH TIDAK DITEMUKAN"
          title="Kode Mata Kuliah Tidak Tersedia"
          description="Tautan mata kuliah tidak cocok dengan 8 mata kuliah Semester 3."
          primaryAction={{ label: t('actions.openCatalog'), to: '/courses' }}
          secondaryAction={{ label: t('actions.backHome'), to: '/' }}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="pt-24 lg:pt-28">
        <LoadingModuleSkeleton label={`Memuat peta Week 1-16 ${course.acronym}...`} />
      </div>
    );
  }

  const pct = Math.round((completedCount / course.activeWeeks.length) * 100);

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <Breadcrumbs
        items={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.courses'), to: '/courses' },
          { label: course.acronym },
        ]}
      />

      {/* Course Banner */}
      <section className="solid-card rounded-[24px] p-6 md:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{course.code}</Badge>
              <Badge variant={course.codingIntensity === 'full' ? 'info' : 'neutral'}>
                {course.codingIntensity === 'light'
                  ? t('filters.codingLight')
                  : course.category === 'coding'
                    ? `${t('filters.coding')}: ${course.programmingLanguages.join(', ')}`
                    : t('filters.nonCoding')}
              </Badge>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold md:text-4xl" style={{ color: 'var(--text-primary)' }}>
              {course.title}
            </h1>
            <p className="mt-2 text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
              {course.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border px-5 py-3 text-center" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-divider)' }}>
              <p className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                <AnimatedCounter value={course.activeWeeks.length} />/16
              </p>
              <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Minggu Aktif
              </p>
            </div>
            <div className="rounded-2xl border px-5 py-3 text-center" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-divider)' }}>
              <p className="text-2xl font-extrabold" style={{ color: 'var(--success-fg)' }}>
                <AnimatedCounter value={pct} suffix="%" />
              </p>
              <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Progres Lokal
              </p>
            </div>
            <Link
              to={`/quiz?course=${course.slug}&scope=semester`}
              className="btn-press inline-flex min-h-[48px] items-center justify-center rounded-xl px-5 text-sm font-bold"
              style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
            >
              {t('actions.courseQuiz')}
            </Link>
          </div>
        </div>

        {/* Quick Week 1-16 Jump Strip */}
        <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--border-divider)' }}>
          <p className="mb-2.5 font-mono text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
            NAVIGASI CEPAT WEEK 1-16:
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {detail?.weeks.map((w) => {
              const isEmpty = w.status !== 'active';
              const done =
                Boolean(progress.completedModules[makeModuleKey(course.slug, w.weekNumber, 'teori')]) ||
                Boolean(progress.completedModules[makeModuleKey(course.slug, w.weekNumber, 'praktikum')]);
              return (
                <a
                  key={w.weekNumber}
                  href={`#week-${w.weekNumber}`}
                  className="inline-flex min-h-[38px] min-w-[46px] shrink-0 items-center justify-center rounded-lg border px-2 font-mono text-xs font-bold"
                  style={{
                    background: done
                      ? 'var(--success-bg)'
                      : isEmpty
                        ? 'var(--bg-subtle)'
                        : 'var(--bg-surface)',
                    color: done
                      ? 'var(--success-fg)'
                      : isEmpty
                        ? 'var(--text-muted)'
                        : 'var(--text-primary)',
                    borderColor: done ? 'var(--success-fg)' : 'var(--border-card)',
                    borderStyle: isEmpty ? 'dashed' : 'solid',
                  }}
                >
                  W{w.weekNumber}
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="my-6">
        <FilterChips<WeekFilter>
          layoutGroupId={`week-filter-${course.slug}`}
          ariaLabel="Filter minggu perkuliahan"
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'all', label: t('filters.allWeeks'), count: 16 },
            { id: 'teori', label: t('filters.hasTheory') },
            { id: 'praktikum', label: t('filters.hasPractice') },
            { id: 'done', label: t('filters.done') },
            { id: 'unread', label: t('filters.unread') },
          ]}
        />
      </div>

      {/* Week Cards */}
      <div className="space-y-4">
        {visibleWeeks.map((week) => {
          if (week.status !== 'active') {
            return (
              <div key={week.weekNumber} id={`week-${week.weekNumber}`} className="scroll-mt-24">
                <EmptyState
                  badge={`Week ${String(week.weekNumber).padStart(2, '0')} · ${week.status === 'uts' ? 'UTS' : week.status === 'uas' ? 'UAS' : 'Kosong'}`}
                  title={week.title}
                  description={week.summary}
                  actionLabel="Latihan Kuis Mata Kuliah"
                  actionTo={`/quiz?course=${course.slug}`}
                />
              </div>
            );
          }

          const theoryDone = Boolean(progress.completedModules[makeModuleKey(course.slug, week.weekNumber, 'teori')]);
          const practiceDone = Boolean(progress.completedModules[makeModuleKey(course.slug, week.weekNumber, 'praktikum')]);

          return (
            <article
              key={week.weekNumber}
              id={`week-${week.weekNumber}`}
              className="solid-card scroll-mt-24 rounded-[20px] p-5 md:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">WEEK {String(week.weekNumber).padStart(2, '0')}</Badge>
                    {(theoryDone || practiceDone) && <Badge variant="success">{t('filters.done')}</Badge>}
                  </div>
                  <h2 className="mt-2.5 text-lg font-bold md:text-xl" style={{ color: 'var(--text-primary)' }}>
                    {week.title}
                  </h2>
                  <p className="mt-1 max-w-3xl text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {week.summary}
                  </p>
                </div>

                <Link
                  to={`/quiz?course=${course.slug}&scope=week&week=${week.weekNumber}`}
                  className="btn-press inline-flex min-h-[42px] items-center justify-center rounded-xl border px-4 text-xs font-bold"
                  style={{ borderColor: 'var(--border-control)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                >
                  {t('actions.weekQuiz')}
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
                {/* Teori Slot */}
                <div
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${week.theory ? '' : 'border-dashed'}`}
                  style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-divider)' }}
                >
                  {week.theory ? (
                    <>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="info">TEORI</Badge>
                          <Badge variant="success">Pengerjaan Soal &amp; Pembahasan</Badge>
                        </div>
                        <p className="mt-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {week.theory.downloads.length} file sumber asli tersedia untuk diunduh.
                        </p>
                      </div>
                      <Link
                        to={`/courses/${course.slug}/week/${week.weekNumber}/teori`}
                        className="btn-press mt-4 inline-flex min-h-[42px] w-fit items-center justify-center rounded-xl px-4 text-xs font-bold"
                        style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
                      >
                        {t('actions.readTheory')}
                      </Link>
                    </>
                  ) : (
                    <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Modul teori belum tersedia di arsip lokal untuk minggu ini.
                    </p>
                  )}
                </div>

                {/* Praktikum Slot */}
                <div
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${week.practice ? '' : 'border-dashed'}`}
                  style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-divider)' }}
                >
                  {week.practice ? (
                    <>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="accent">PRAKTIKUM</Badge>
                          {week.practice.sessions.map((s) => (
                            <Badge key={s.sessionId} variant="neutral">
                              {s.label}
                            </Badge>
                          ))}
                        </div>
                        <p className="mt-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          Arahan kerja terurut, ekspektasi output, dan checklist lokal.
                        </p>
                      </div>
                      <Link
                        to={`/courses/${course.slug}/week/${week.weekNumber}/praktikum`}
                        className="btn-press mt-4 inline-flex min-h-[42px] w-fit items-center justify-center rounded-xl px-4 text-xs font-bold"
                        style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
                      >
                        {t('actions.openPractice')}
                      </Link>
                    </>
                  ) : (
                    <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Panduan praktikum belum tersedia di arsip lokal untuk minggu ini.
                    </p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
