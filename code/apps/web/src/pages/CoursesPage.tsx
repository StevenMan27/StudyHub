import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { COURSES } from '../data/courses.registry';
import { countCompletedWeeksForCourse, loadProgress } from '../features/progress/progressStore';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { FilterChips } from '../components/animations/FilterChips';
import { SpotlightCard } from '../components/animations/SpotlightCard';
import { TiltCard } from '../components/animations/TiltCard';
import { Badge, EmptyState } from '../components/ui/Primitives';

type CatalogFilter = 'all' | 'coding' | 'non-coding' | 'in-progress' | 'done';
type SortMode = 'name-asc' | 'weeks-desc' | 'progress-desc';

export default function CoursesPage() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [sortBy, setSortBy] = useState<SortMode>('name-asc');
  const [progress, setProgress] = useState(() => loadProgress());

  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    window.addEventListener('sem3-progress-updated', sync);
    return () => window.removeEventListener('sem3-progress-updated', sync);
  }, []);

  const items = useMemo(() => {
    const list = COURSES.filter((course) => {
      const doneWeeks = countCompletedWeeksForCourse(progress, course.slug);
      if (filter === 'coding') return course.category === 'coding';
      if (filter === 'non-coding') return course.category === 'non-coding';
      if (filter === 'in-progress') return doneWeeks > 0 && doneWeeks < course.activeWeeks.length;
      if (filter === 'done') return doneWeeks >= course.activeWeeks.length && course.activeWeeks.length > 0;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'weeks-desc') return b.activeWeeks.length - a.activeWeeks.length;
      if (sortBy === 'progress-desc') {
        const pa = countCompletedWeeksForCourse(progress, a.slug) / a.activeWeeks.length;
        const pb = countCompletedWeeksForCourse(progress, b.slug) / b.activeWeeks.length;
        return pb - pa;
      }
      return a.title.localeCompare(b.title);
    });
  }, [filter, sortBy, progress]);

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('nav.courses') }]} />

      <div className="mb-7">
        <h1 className="text-3xl font-extrabold md:text-4xl" style={{ color: 'var(--text-primary)' }}>
          Katalog Mata Kuliah Semester 3
        </h1>
        <p className="mt-2 max-w-2xl text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
          Jelajahi seluruh 8 mata kuliah Semester 3 beserta peta Week 1-16, pemisahan Teori dan Praktikum, serta akses kuis langsung.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterChips<CatalogFilter>
          layoutGroupId="catalog-filter"
          ariaLabel="Filter mata kuliah"
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'all', label: t('filters.all'), count: COURSES.length },
            { id: 'coding', label: t('filters.coding'), count: COURSES.filter((c) => c.category === 'coding').length },
            { id: 'non-coding', label: t('filters.nonCoding'), count: COURSES.filter((c) => c.category === 'non-coding').length },
            { id: 'in-progress', label: t('filters.inProgress') },
            { id: 'done', label: t('filters.done') },
          ]}
        />

        <label className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          <span>Urutkan:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            className="min-h-[42px] rounded-xl border px-3 text-sm font-medium"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
          >
            <option value="name-asc">Nama A-Z</option>
            <option value="weeks-desc">Minggu Aktif Terbanyak</option>
            <option value="progress-desc">Progres Tertinggi</option>
          </select>
        </label>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Belum ada mata kuliah pada filter ini"
          description="Coba ubah filter ke Semua untuk menampilkan seluruh 8 mata kuliah Semester 3."
          actionLabel="Tampilkan Semua"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((course) => {
            const doneWeeks = countCompletedWeeksForCourse(progress, course.slug);
            const pct = Math.round((doneWeeks / course.activeWeeks.length) * 100);
            const badgeLabel =
              course.codingIntensity === 'light'
                ? t('filters.codingLight')
                : course.category === 'coding'
                  ? t('filters.coding')
                  : t('filters.nonCoding');

            return (
              <TiltCard key={course.slug} maxTilt={3.5} className="h-full">
                <SpotlightCard className="flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="accent">{course.code}</Badge>
                        <Badge variant={course.codingIntensity === 'full' ? 'info' : 'neutral'}>{badgeLabel}</Badge>
                      </div>
                      <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {course.activeWeeks.length}/16 Week
                      </span>
                    </div>

                    <h2 className="mt-4 text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      {course.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {course.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {course.topics.slice(0, 4).map((topic) => (
                        <span
                          key={topic}
                          className="rounded-lg px-2 py-1 text-[11px] font-medium"
                          style={{ background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
                        >
                          {topic}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5">
                      <div className="mb-1 flex justify-between text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                        <span>Progres: {doneWeeks}/{course.activeWeeks.length} minggu</span>
                        <span className="tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: 'var(--bg-muted)' }}>
                        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-2.5">
                    <Link
                      to={`/courses/${course.slug}`}
                      className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-xl text-xs font-bold"
                      style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
                    >
                      {t('actions.openMaterial')}
                    </Link>
                    <Link
                      to={`/quiz?course=${course.slug}`}
                      className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-xl border text-xs font-semibold"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-control)' }}
                    >
                      {t('actions.courseQuiz')}
                    </Link>
                  </div>
                </SpotlightCard>
              </TiltCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
