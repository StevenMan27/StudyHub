import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, PlayCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { QuizDifficulty, QuizScope, SavedQuizSession } from '../types';
import { COURSE_MAP, COURSES } from '../data/courses.registry';
import { QUIZ_LEVELS, selectQuizQuestions } from '../data/quizzes/quizBank';
import {
  buildQuizStorageKey,
  loadQuizIndex,
  saveQuizSession,
} from '../features/quiz/engine/storagePersistence';
import { useAuth } from '../features/auth/AuthContext';
import { apiFetch } from '../features/api/apiClient';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { FilterChips } from '../components/animations/FilterChips';
import { MagneticButton } from '../components/animations/MagneticButton';
import { Badge } from '../components/ui/Primitives';

function parseScope(raw: string | null): QuizScope {
  if (raw === 'module' || raw === 'week' || raw === 'semester') return raw;
  return 'module';
}

function parseDifficulty(raw: string | null): QuizDifficulty {
  if (
    raw === 'mudah' ||
    raw === 'sedang' ||
    raw === 'susah' ||
    raw === 'extra_susah' ||
    raw === 'super_susah'
  ) {
    return raw;
  }
  return 'mudah';
}

function generateSessionId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `q-${ts}-${rand}`;
}

export default function QuizHubPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, isBackendOnline } = useAuth();

  const initialCourse = params.get('course');
  const initialWeek = Number(params.get('week') || '0');

  const [scope, setScope] = useState<QuizScope>(() => parseScope(params.get('scope')));
  const [courseSlug, setCourseSlug] = useState<string>(() => {
    if (initialCourse && COURSE_MAP[initialCourse]) return initialCourse;
    if (parseScope(params.get('scope')) === 'semester') return 'all';
    return 'pbo';
  });
  const [weekNumber, setWeekNumber] = useState<number>(() => {
    const course = initialCourse ? COURSE_MAP[initialCourse] : COURSE_MAP.pbo;
    if (initialWeek > 0 && course?.activeWeeks.includes(initialWeek)) return initialWeek;
    return course?.activeWeeks[0] ?? 1;
  });
  const [difficulty, setDifficulty] = useState<QuizDifficulty>(() =>
    parseDifficulty(params.get('level')),
  );
  const [quizIndex, setQuizIndex] = useState(() => loadQuizIndex());

  useEffect(() => {
    setQuizIndex(loadQuizIndex());
  }, []);

  const selectedCourse = courseSlug !== 'all' ? COURSE_MAP[courseSlug] : undefined;

  useEffect(() => {
    if (scope === 'semester') return;
    if (courseSlug === 'all') {
      setCourseSlug('pbo');
      setWeekNumber(COURSE_MAP.pbo?.activeWeeks[0] ?? 1);
      return;
    }
    const course = COURSE_MAP[courseSlug];
    if (course && !course.activeWeeks.includes(weekNumber)) {
      setWeekNumber(course.activeWeeks[0] ?? 1);
    }
  }, [scope, courseSlug, weekNumber]);

  const activeSession = useMemo(
    () => quizIndex.find((entry) => entry.status === 'in_progress') ?? null,
    [quizIndex],
  );

  const previewQuestions = useMemo(() => {
    const targetCourse = scope === 'semester' ? courseSlug : courseSlug === 'all' ? 'pbo' : courseSlug;
    return selectQuizQuestions(
      scope,
      targetCourse,
      scope === 'week' ? weekNumber : null,
      difficulty,
    );
  }, [scope, courseSlug, weekNumber, difficulty]);

  const codingCount = useMemo(
    () => previewQuestions.filter((q) => q.kind !== 'mcq_concept').length,
    [previewQuestions],
  );

  const handleStart = async () => {
    const effectiveCourse = scope === 'semester' ? courseSlug : courseSlug === 'all' ? 'pbo' : courseSlug;
    const targetId =
      scope === 'semester'
        ? effectiveCourse
        : scope === 'week'
          ? `${effectiveCourse}-w${weekNumber}`
          : effectiveCourse;

    const courseMeta = effectiveCourse !== 'all' ? COURSE_MAP[effectiveCourse] : undefined;
    const levelLabel = QUIZ_LEVELS.find((l) => l.id === difficulty)?.label ?? difficulty;
    const title =
      scope === 'semester'
        ? effectiveCourse === 'all'
          ? `Ujian Semester Gabungan (${levelLabel})`
          : `Kuis Semester ${courseMeta?.acronym ?? effectiveCourse} (${levelLabel})`
        : scope === 'week'
          ? `Kuis ${courseMeta?.acronym ?? effectiveCourse} Week ${weekNumber} (${levelLabel})`
          : `Kuis Modul ${courseMeta?.acronym ?? effectiveCourse} (${levelLabel})`;

    // Server-backed session (answer keys NEVER sent to browser before submit!)
    if (user && isBackendOnline) {
      try {
        const res = await apiFetch<{ sessionId: string }>('/api/quiz/sessions', {
          method: 'POST',
          body: JSON.stringify({
            scope,
            courseSlug: effectiveCourse,
            weekNumber: scope === 'week' ? weekNumber : null,
            moduleType: 'mixed',
            difficulty,
            title,
          }),
        });
        navigate(`/quiz/play/${res.sessionId}`);
        return;
      } catch {
        // Fallback seamlessly to local mode if API fails
      }
    }

    const now = new Date().toISOString();
    const sessionId = generateSessionId();
    const session: SavedQuizSession = {
      schemaVersion: 1,
      sessionId,
      storageKey: buildQuizStorageKey(scope, targetId, difficulty),
      scope,
      targetId,
      courseSlug: effectiveCourse,
      weekNumber: scope === 'week' ? weekNumber : null,
      moduleType: 'mixed',
      title,
      difficulty,
      questionIds: previewQuestions.map((q) => q.id),
      answers: {},
      status: 'in_progress',
      scorePercent: null,
      correctCount: 0,
      totalCount: previewQuestions.length,
      startedAt: now,
      updatedAt: now,
      submittedAt: null,
    };

    saveQuizSession(session);
    navigate(`/quiz/play/${sessionId}`);
  };

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('nav.quiz') }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold md:text-4xl" style={{ color: 'var(--text-primary)' }}>
          {t('quiz.hubTitle')}
        </h1>
        <p className="mt-2 max-w-2xl text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
          {t('quiz.hubSubtitle')}
        </p>
      </div>

      {activeSession && (
        <section
          className="glass-surface mb-8 flex flex-col justify-between gap-4 rounded-[24px] p-5 md:flex-row md:items-center md:p-6"
          aria-label="Sesi kuis terakhir"
        >
          <div className="flex items-start gap-3">
            <span
              className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              style={{ background: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)' }}
            >
              <PlayCircle size={22} aria-hidden="true" />
            </span>
            <div>
              <Badge variant="warning">Sesi Tersimpan</Badge>
              <h2 className="mt-1.5 text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {activeSession.title}
              </h2>
              <p className="text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {activeSession.totalCount} soal siap dilanjutkan. Jawaban sebelumnya tersimpan lokal.
              </p>
            </div>
          </div>
          <Link
            to={`/quiz/play/${activeSession.sessionId}`}
            className="btn-press inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold"
            style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            <span>{t('actions.resumeQuiz')}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Step 1: Scope */}
          <section className="solid-card rounded-[22px] p-5 md:p-6">
            <h2 className="text-base font-extrabold md:text-lg" style={{ color: 'var(--text-primary)' }}>
              {t('quiz.stepScope')}
            </h2>
            <p className="mt-1 text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
              Tentukan rentang materi yang ingin diuji pada sesi ini.
            </p>
            <div className="mt-4">
              <FilterChips<QuizScope>
                layoutGroupId="quiz-scope-chips"
                ariaLabel="Cakupan kuis"
                value={scope}
                onChange={(next) => {
                  setScope(next);
                  if (next === 'semester') setCourseSlug('all');
                  else if (courseSlug === 'all') setCourseSlug('pbo');
                }}
                options={[
                  { id: 'module', label: t('quiz.scopeModule') },
                  { id: 'week', label: t('quiz.scopeWeek') },
                  { id: 'semester', label: t('quiz.scopeSemester') },
                ]}
              />
            </div>
          </section>

          {/* Step 2: Target */}
          <section className="solid-card rounded-[22px] p-5 md:p-6">
            <h2 className="text-base font-extrabold md:text-lg" style={{ color: 'var(--text-primary)' }}>
              {t('quiz.stepTarget')}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  Mata Kuliah
                </span>
                <select
                  value={courseSlug}
                  onChange={(e) => setCourseSlug(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border px-3 text-sm font-semibold"
                  style={{
                    background: 'var(--bg-canvas)',
                    borderColor: 'var(--border-control)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {scope === 'semester' && (
                    <option value="all">Semua 8 Mata Kuliah (Ujian Gabungan)</option>
                  )}
                  {COURSES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.acronym} - {c.title}
                    </option>
                  ))}
                </select>
              </label>

              {scope === 'week' && selectedCourse && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                    Pilih Minggu Aktif
                  </span>
                  <select
                    value={weekNumber}
                    onChange={(e) => setWeekNumber(Number(e.target.value))}
                    className="min-h-[46px] w-full rounded-xl border px-3 text-sm font-semibold"
                    style={{
                      background: 'var(--bg-canvas)',
                      borderColor: 'var(--border-control)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {selectedCourse.activeWeeks.map((w) => (
                      <option key={w} value={w}>
                        Week {String(w).padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </section>

          {/* Step 3: 5 Difficulty Levels */}
          <section className="solid-card rounded-[22px] p-5 md:p-6">
            <h2 className="text-base font-extrabold md:text-lg" style={{ color: 'var(--text-primary)' }}>
              {t('quiz.stepLevel')}
            </h2>
            <div className="mt-4">
              <FilterChips<QuizDifficulty>
                layoutGroupId="quiz-difficulty-chips"
                ariaLabel="Tingkat kesulitan kuis"
                value={difficulty}
                onChange={setDifficulty}
                options={QUIZ_LEVELS.map((lvl) => ({ id: lvl.id, label: lvl.label }))}
              />
            </div>
            <p className="mt-3 text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {QUIZ_LEVELS.find((lvl) => lvl.id === difficulty)?.description}
            </p>
          </section>
        </div>

        {/* Summary & Start Panel */}
        <aside className="lg:col-span-4">
          <div className="glass-surface sticky top-24 rounded-[26px] p-6">
            <p className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
              RINGKASAN SESI
            </p>
            <h2 className="mt-2 text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {QUIZ_LEVELS.find((l) => l.id === difficulty)?.label}
            </h2>

            <dl className="mt-4 space-y-2.5 border-y py-4 text-sm" style={{ borderColor: 'var(--border-divider)' }}>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-secondary)' }}>Cakupan</dt>
                <dd className="font-bold" style={{ color: 'var(--text-primary)' }}>
                  {scope === 'module'
                    ? t('quiz.scopeModule')
                    : scope === 'week'
                      ? `${t('quiz.scopeWeek')} ${weekNumber}`
                      : t('quiz.scopeSemester')}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-secondary)' }}>Target</dt>
                <dd className="text-end font-bold" style={{ color: 'var(--text-primary)' }}>
                  {courseSlug === 'all' ? '8 Mata Kuliah' : selectedCourse?.acronym}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-secondary)' }}>Jumlah Soal</dt>
                <dd className="font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {previewQuestions.length} soal
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-secondary)' }}>Soal Coding / Trace</dt>
                <dd className="font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {codingCount} soal
                </dd>
              </div>
            </dl>

            <div
              className="mt-4 flex items-start gap-2.5 rounded-2xl p-3.5 text-xs leading-relaxed"
              style={{ background: 'var(--warning-bg)', color: 'var(--warning-fg)' }}
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>{t('quiz.strictRule')}</p>
            </div>

            <div className="mt-5">
              <MagneticButton onClick={() => void handleStart()} className="w-full" variant="primary">
                <span>{t('actions.startQuiz')}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
