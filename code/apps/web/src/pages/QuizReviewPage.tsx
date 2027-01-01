import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { SavedQuizSession, ServerQuizReviewItem } from '../types';
import { getQuestionsByIds, QUIZ_LEVELS, selectQuizQuestions } from '../data/quizzes/quizBank';
import { gradeQuestion } from '../features/quiz/engine/strictGrader';
import {
  buildQuizStorageKey,
  loadQuizIndex,
  loadQuizSessionById,
  saveQuizSession,
} from '../features/quiz/engine/storagePersistence';
import { apiFetch } from '../features/api/apiClient';
import { CodeBlockShiki } from '../features/quiz/components/CodeBlockShiki';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { FilterChips } from '../components/animations/FilterChips';
import { SparklineChart } from '../components/animations/SparklineChart';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ErrorPanel } from '../components/states/ErrorPanel';
import { LoadingRouteSvg } from '../components/states/LoadingSvgs';
import { Badge, Button } from '../components/ui/Primitives';

type ReviewFilter = 'all' | 'wrong' | 'correct' | 'coding';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function QuizReviewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sessionId = '' } = useParams();
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const isServerSession = UUID_RE.test(sessionId);

  const [serverData, setServerData] = useState<{
    session: {
      sessionId: string;
      title: string;
      difficulty: SavedQuizSession['difficulty'];
      scope: SavedQuizSession['scope'];
      courseSlug: string;
      scorePercent: number | null;
      correctCount: number;
      totalCount: number;
      submittedAt: string | null;
    };
    items: ServerQuizReviewItem[];
  } | null>(null);
  const [loadingServer, setLoadingServer] = useState(isServerSession);

  useEffect(() => {
    if (!isServerSession) {
      setLoadingServer(false);
      return;
    }
    let alive = true;
    setLoadingServer(true);
    apiFetch<NonNullable<typeof serverData>>(`/api/quiz/sessions/${sessionId}/review`)
      .then((res) => {
        if (alive) setServerData(res);
      })
      .catch(() => {
        if (alive) setServerData(null);
      })
      .finally(() => {
        if (alive) setLoadingServer(false);
      });
    return () => {
      alive = false;
    };
  }, [sessionId, isServerSession]);

  const localSession = useMemo(
    () => (!isServerSession && sessionId ? loadQuizSessionById(sessionId) : null),
    [sessionId, isServerSession],
  );

  const session: SavedQuizSession | null = useMemo(() => {
    if (isServerSession && serverData) {
      return {
        schemaVersion: 1,
        sessionId: serverData.session.sessionId,
        storageKey: `server::${serverData.session.sessionId}`,
        scope: serverData.session.scope,
        targetId: serverData.session.courseSlug,
        courseSlug: serverData.session.courseSlug,
        weekNumber: null,
        moduleType: 'mixed',
        title: serverData.session.title,
        difficulty: serverData.session.difficulty,
        questionIds: serverData.items.map((it) => it.question.id),
        answers: {},
        status: 'submitted',
        scorePercent: serverData.session.scorePercent,
        correctCount: serverData.session.correctCount,
        totalCount: serverData.session.totalCount,
        startedAt: serverData.session.submittedAt ?? new Date().toISOString(),
        updatedAt: serverData.session.submittedAt ?? new Date().toISOString(),
        submittedAt: serverData.session.submittedAt,
      };
    }
    return localSession;
  }, [isServerSession, serverData, localSession]);

  const gradedRows = useMemo(() => {
    if (isServerSession && serverData) {
      return serverData.items.map((item, idx) => ({
        index: idx + 1,
        question: item.question,
        grade: item.grade,
      }));
    }
    if (!localSession) return [];
    const questions = getQuestionsByIds(localSession.questionIds);
    return questions.map((question, idx) => ({
      index: idx + 1,
      question,
      grade: gradeQuestion(question, localSession.answers[question.id]),
    }));
  }, [isServerSession, serverData, localSession]);

  const sparklineData = useMemo(() => {
    const submitted = loadQuizIndex()
      .filter((entry) => entry.status === 'submitted' && entry.scorePercent !== null)
      .reverse();
    return submitted.map((entry, idx) => ({
      label: `S${idx + 1}`,
      score: entry.scorePercent ?? 0,
      detail: entry.title,
    }));
  }, []);

  if (loadingServer) {
    return <LoadingRouteSvg />;
  }

  if (!session) {
    return (
      <div className="pt-20">
        <ErrorPanel
          variant="missing_file"
          badge="DATA PEMBAHASAN TIDAK DITEMUKAN"
          title="Riwayat Kuis Tidak Tersedia"
          description="Sesi pembahasan ini tidak ada pada penyimpanan lokal browser. Mulai sesi kuis baru atau pulihkan dari backup JSON di halaman Progres."
          primaryAction={{ label: 'Buka Pusat Kuis', to: '/quiz' }}
          secondaryAction={{ label: 'Buka Progres', to: '/progress' }}
        />
      </div>
    );
  }

  if (session.status !== 'submitted') {
    return (
      <div className="portal-container pt-28">
        <div className="glass-surface mx-auto max-w-xl rounded-[26px] p-8 text-center">
          <Badge variant="warning">Belum Disubmit</Badge>
          <h1 className="mt-3 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Pembahasan Terkunci Sebelum Submit
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Selesaikan dan kumpulkan seluruh soal pada sesi ini terlebih dahulu untuk membuka kunci jawaban dan penjelasan lengkap.
          </p>
          <Link
            to={`/quiz/play/${session.sessionId}`}
            className="btn-press mt-6 inline-flex min-h-[46px] items-center rounded-xl px-6 text-sm font-bold"
            style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            {t('actions.resumeQuiz')}
          </Link>
        </div>
      </div>
    );
  }

  const filteredRows = gradedRows.filter((row) => {
    if (filter === 'wrong') return !row.grade.isCorrect;
    if (filter === 'correct') return row.grade.isCorrect;
    if (filter === 'coding') return row.question.kind !== 'mcq_concept';
    return true;
  });

  const wrongCount = gradedRows.filter((r) => !r.grade.isCorrect).length;
  const correctCount = gradedRows.filter((r) => r.grade.isCorrect).length;
  const codingCount = gradedRows.filter((r) => r.question.kind !== 'mcq_concept').length;
  const levelLabel = QUIZ_LEVELS.find((l) => l.id === session.difficulty)?.label ?? session.difficulty;

  const handleRetake = () => {
    const newQuestions = selectQuizQuestions(
      session.scope,
      session.courseSlug,
      session.weekNumber,
      session.difficulty,
    );
    const now = new Date().toISOString();
    const newId = `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const next: SavedQuizSession = {
      schemaVersion: 1,
      sessionId: newId,
      storageKey: buildQuizStorageKey(session.scope, session.targetId, session.difficulty),
      scope: session.scope,
      targetId: session.targetId,
      courseSlug: session.courseSlug,
      weekNumber: session.weekNumber,
      moduleType: session.moduleType,
      title: session.title,
      difficulty: session.difficulty,
      questionIds: newQuestions.map((q) => q.id),
      answers: {},
      status: 'in_progress',
      scorePercent: null,
      correctCount: 0,
      totalCount: newQuestions.length,
      startedAt: now,
      updatedAt: now,
      submittedAt: null,
    };
    saveQuizSession(next);
    navigate(`/quiz/play/${newId}`);
  };

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <Breadcrumbs
        items={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.quiz'), to: '/quiz' },
          { label: t('quiz.reviewTitle') },
        ]}
      />

      {/* Summary Banner */}
      <section className="glass-surface mb-8 rounded-[28px] p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge variant="accent">{levelLabel}</Badge>
            <h1 className="mt-2 text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
              {session.title}
            </h1>
            <p className="mt-1 text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t('quiz.reviewTitle')} membaca jawaban asli tersimpan dari localStorage / sessionStorage.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={handleRetake}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>{t('actions.retakeQuiz')}</span>
            </Button>
            <Link
              to="/progress"
              className="btn-press inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-bold"
              style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
            >
              Dashboard Progres
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-2xl border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Skor Akhir</p>
            <p className="mt-1 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              <AnimatedCounter value={session.scorePercent ?? 0} suffix="%" />
            </p>
          </div>
          <div className="rounded-2xl border p-4" style={{ background: 'var(--success-bg)', borderColor: 'transparent' }}>
            <p className="text-xs font-semibold" style={{ color: 'var(--success-fg)' }}>Benar</p>
            <p className="mt-1 text-3xl font-extrabold" style={{ color: 'var(--success-fg)' }}>
              <AnimatedCounter value={correctCount} />
            </p>
          </div>
          <div className="rounded-2xl border p-4" style={{ background: 'var(--error-bg)', borderColor: 'transparent' }}>
            <p className="text-xs font-semibold" style={{ color: 'var(--error-fg)' }}>Salah</p>
            <p className="mt-1 text-3xl font-extrabold" style={{ color: 'var(--error-fg)' }}>
              <AnimatedCounter value={wrongCount} />
            </p>
          </div>
          <div className="rounded-2xl border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Total Soal</p>
            <p className="mt-1 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              <AnimatedCounter value={gradedRows.length} />
            </p>
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t('kpi.sparklineTitle')}
          </p>
          <SparklineChart data={sparklineData} height={92} emptyLabel={t('kpi.sparklineEmpty')} />
        </div>
      </section>

      <div className="mb-6">
        <FilterChips<ReviewFilter>
          layoutGroupId="review-filter-chips"
          ariaLabel="Filter pembahasan kuis"
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'all', label: t('filters.all'), count: gradedRows.length },
            { id: 'wrong', label: t('filters.wrong'), count: wrongCount },
            { id: 'correct', label: t('filters.correct'), count: correctCount },
            { id: 'coding', label: t('filters.coding'), count: codingCount },
          ]}
        />
      </div>

      {/* Detailed Question Review Cards */}
      <div className="space-y-6">
        {filteredRows.map(({ index, question, grade }) => (
          <article
            key={question.id}
            data-testid={`review-card-${question.id}`}
            className="solid-card rounded-[24px] p-5 md:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  SOAL #{index}
                </span>
                <Badge variant={grade.isCorrect ? 'success' : 'error'}>
                  {grade.isCorrect ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 size={13} aria-hidden="true" /> Benar
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <XCircle size={13} aria-hidden="true" /> Salah
                    </span>
                  )}
                </Badge>
              </div>
              {question.kind === 'code_error_2input' && (
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={grade.lineCorrect ? 'success' : 'error'}>
                    Baris: {grade.lineCorrect ? 'Benar' : 'Salah'}
                  </Badge>
                  <Badge variant={grade.reasonCorrect ? 'success' : 'error'}>
                    Alasan: {grade.reasonCorrect ? 'Benar' : 'Salah'}
                  </Badge>
                </div>
              )}
            </div>

            <h2 className="mt-3 text-base font-bold md:text-lg" style={{ color: 'var(--text-primary)' }}>
              {question.prompt}
            </h2>

            {question.kind === 'code_error_2input' && (
              <div className="mt-4 space-y-3">
                <CodeBlockShiki
                  code={question.code}
                  language={question.language}
                  filename={`Kode_Soal_Baris_${question.correctLineNumber}_Error`}
                  highlightErrorLine={question.correctLineNumber}
                />
                <CodeBlockShiki
                  code={question.fixedLineCode}
                  language={question.language}
                  filename="Perbaikan_Baku"
                />
              </div>
            )}

            {question.kind === 'code_fill_blank' && (
              <div className="mt-4">
                <CodeBlockShiki
                  code={question.codeWithBlank}
                  language={question.language}
                  highlightBlankLine={question.blankLineNumber}
                />
              </div>
            )}

            {question.kind === 'code_trace' && (
              <div className="mt-4">
                <CodeBlockShiki code={question.code} language={question.language} />
              </div>
            )}

            {/* User Answer vs Answer Key */}
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div
                className="rounded-2xl border p-4"
                style={{
                  background: grade.isCorrect ? 'var(--success-bg)' : 'var(--error-bg)',
                  borderColor: 'transparent',
                }}
              >
                <p
                  className="text-xs font-bold"
                  style={{ color: grade.isCorrect ? 'var(--success-fg)' : 'var(--error-fg)' }}
                >
                  {t('quiz.userAnswer')}
                </p>
                <p
                  className="mt-1 font-mono text-sm font-semibold break-words"
                  style={{ color: grade.isCorrect ? 'var(--success-fg)' : 'var(--error-fg)' }}
                >
                  {grade.userDisplay}
                </p>
              </div>

              <div
                className="rounded-2xl border p-4"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-divider)' }}
              >
                <p className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {t('quiz.answerKey')}
                </p>
                <p
                  className="mt-1 font-mono text-sm font-semibold break-words"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {grade.keyDisplay}
                </p>
              </div>
            </div>

            {/* Explanations */}
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-divider)', background: 'var(--bg-canvas)' }}>
                <p className="text-xs font-bold" style={{ color: 'var(--success-fg)' }}>
                  {t('quiz.whyCorrect')}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {question.explanationWhyCorrect}
                </p>
              </div>
              <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-divider)', background: 'var(--bg-canvas)' }}>
                <p className="text-xs font-bold" style={{ color: 'var(--error-fg)' }}>
                  {t('quiz.whyWrong')}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {question.explanationWhyWrong}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
