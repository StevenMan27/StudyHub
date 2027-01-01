import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Save, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { PublicQuizQuestion, SavedQuizSession, UserAnswerPayload } from '../types';
import { getQuestionsByIds, QUIZ_LEVELS } from '../data/quizzes/quizBank';
import { gradeQuestion } from '../features/quiz/engine/strictGrader';
import { loadQuizSessionById, saveQuizSession } from '../features/quiz/engine/storagePersistence';
import { apiFetch } from '../features/api/apiClient';
import { CodeBlockShiki } from '../features/quiz/components/CodeBlockShiki';
import { ErrorPanel } from '../components/states/ErrorPanel';
import { Badge, Button, ConfirmModal } from '../components/ui/Primitives';
import { LoadingRouteSvg } from '../components/states/LoadingSvgs';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function hasAnswerValue(answer: UserAnswerPayload | undefined): boolean {
  if (!answer) return false;
  if (answer.kind === 'mcq') return answer.selectedOptionId.trim().length > 0;
  if (answer.kind === 'two_input') {
    return answer.lineNumberInput.trim().length > 0 && answer.reasonInput.trim().length > 0;
  }
  return answer.textInput.trim().length > 0;
}

export default function QuizPlayPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sessionId = '' } = useParams();

  const isServerSession = UUID_RE.test(sessionId);

  const [session, setSession] = useState<SavedQuizSession | null>(() =>
    !isServerSession && sessionId ? loadQuizSessionById(sessionId) : null,
  );
  const [serverQuestions, setServerQuestions] = useState<PublicQuizQuestion[] | null>(null);
  const [loadingServer, setLoadingServer] = useState(isServerSession);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const [focusLossCount, setFocusLossCount] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
    if (!isServerSession) {
      setLoadingServer(false);
      setServerQuestions(null);
      setSession(sessionId ? loadQuizSessionById(sessionId) : null);
      return;
    }

    let alive = true;
    setLoadingServer(true);
    apiFetch<{
      session: {
        sessionId: string;
        scope: SavedQuizSession['scope'];
        courseSlug: string;
        weekNumber: number | null;
        moduleType: SavedQuizSession['moduleType'];
        title: string;
        difficulty: SavedQuizSession['difficulty'];
        answers: Record<string, UserAnswerPayload>;
        status: SavedQuizSession['status'];
        scorePercent: number | null;
        correctCount: number;
        totalCount: number;
        focusLossCount: number;
        startedAt: string;
        updatedAt: string;
        submittedAt: string | null;
      };
      questions: PublicQuizQuestion[];
    }>(`/api/quiz/sessions/${sessionId}`)
      .then((res) => {
        if (!alive) return;
        setServerQuestions(res.questions);
        setFocusLossCount(res.session.focusLossCount ?? 0);
        setSession({
          schemaVersion: 1,
          sessionId: res.session.sessionId,
          storageKey: `server::${res.session.sessionId}`,
          scope: res.session.scope,
          targetId: res.session.courseSlug,
          courseSlug: res.session.courseSlug,
          weekNumber: res.session.weekNumber,
          moduleType: res.session.moduleType,
          title: res.session.title,
          difficulty: res.session.difficulty,
          questionIds: res.questions.map((q) => q.id),
          answers: res.session.answers ?? {},
          status: res.session.status,
          scorePercent: res.session.scorePercent,
          correctCount: res.session.correctCount,
          totalCount: res.session.totalCount,
          startedAt: res.session.startedAt,
          updatedAt: res.session.updatedAt,
          submittedAt: res.session.submittedAt,
          focusLossCount: res.session.focusLossCount,
        });
      })
      .catch(() => {
        if (alive) setSession(null);
      })
      .finally(() => {
        if (alive) setLoadingServer(false);
      });

    return () => {
      alive = false;
    };
  }, [sessionId, isServerSession]);

  useEffect(() => {
    const isEditable = (target: EventTarget | null) =>
      target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

    const triggerShield = () => {
      setShieldActive(true);
      setFocusLossCount((c) => c + 1);
      if (isServerSession && sessionId) {
        void apiFetch(`/api/quiz/sessions/${sessionId}/focus-loss`, {
          method: 'POST',
          body: JSON.stringify({ delta: 1 }),
        }).catch(() => {});
      }
    };

    const onVisibility = () => {
      if (document.hidden) triggerShield();
    };
    const onBlur = () => {
      triggerShield();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        navigator.clipboard?.writeText('').catch(() => {});
        triggerShield();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && ['p', 's', 'u'].includes(key)) {
        e.preventDefault();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && ['c', 'a', 'x'].includes(key) && !isEditable(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const questions: PublicQuizQuestion[] = useMemo(() => {
    if (isServerSession) return serverQuestions ?? [];
    return session ? getQuestionsByIds(session.questionIds) : [];
  }, [isServerSession, serverQuestions, session]);

  if (loadingServer) {
    return <LoadingRouteSvg />;
  }

  if (!session || questions.length === 0) {
    return (
      <div className="pt-20">
        <ErrorPanel
          variant="missing_file"
          badge="SESI KUIS TIDAK DITEMUKAN"
          title="Sesi Kuis Belum Tersedia"
          description="Sesi yang diminta tidak ditemukan pada penyimpanan lokal browser Anda. Silakan mulai sesi baru dari Pusat Kuis."
          primaryAction={{ label: 'Buka Pusat Kuis', to: '/quiz' }}
          secondaryAction={{ label: t('actions.backHome'), to: '/' }}
        />
      </div>
    );
  }

  if (session.status === 'submitted') {
    return (
      <div className="portal-container pt-28">
        <div className="glass-surface mx-auto max-w-xl rounded-[26px] p-8 text-center">
          <Badge variant="success">Sesi Sudah Dinilai</Badge>
          <h1 className="mt-3 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {session.title}
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Sesi ini sudah disubmit dengan skor {session.scorePercent ?? 0}%. Buka halaman Pembahasan Lengkap untuk meninjau setiap soal.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={`/quiz/review/${session.sessionId}`}
              className="btn-press inline-flex min-h-[46px] items-center rounded-xl px-6 text-sm font-bold"
              style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
            >
              {t('actions.openReview')}
            </Link>
            <Link
              to="/quiz"
              className="btn-press inline-flex min-h-[46px] items-center rounded-xl border px-6 text-sm font-semibold"
              style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-control)' }}
            >
              Buat Kuis Baru
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion: PublicQuizQuestion | undefined = questions[currentIndex] ?? questions[0];
  if (!currentQuestion) return null;

  const currentAnswer = session.answers[currentQuestion.id];
  const answeredCount = questions.filter((q) => hasAnswerValue(session.answers[q.id])).length;
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const levelLabel = QUIZ_LEVELS.find((l) => l.id === session.difficulty)?.label ?? session.difficulty;

  const updateAnswer = (qId: string, payload: UserAnswerPayload) => {
    setSession((prev) => {
      if (!prev) return prev;
      const updated: SavedQuizSession = {
        ...prev,
        answers: {
          ...prev.answers,
          [qId]: payload,
        },
        updatedAt: new Date().toISOString(),
      };
      if (isServerSession) {
        void apiFetch(`/api/quiz/sessions/${prev.sessionId}/answer`, {
          method: 'PATCH',
          body: JSON.stringify({ questionId: qId, answer: payload }),
        }).catch(() => {});
      } else {
        saveQuizSession(updated);
      }
      return updated;
    });
  };

  const finalizeSubmit = async () => {
    if (isServerSession) {
      await apiFetch(`/api/quiz/sessions/${session.sessionId}/submit`, {
        method: 'POST',
      });
      window.dispatchEvent(new CustomEvent('sem3-progress-updated'));
      navigate(`/quiz/review/${session.sessionId}`);
      return;
    }

    const fullQuestions = getQuestionsByIds(session.questionIds);
    const results = fullQuestions.map((q) => gradeQuestion(q, session.answers[q.id]));
    const correctCount = results.filter((r) => r.isCorrect).length;
    const scorePercent = Math.round((correctCount / fullQuestions.length) * 100);
    const now = new Date().toISOString();

    const finished: SavedQuizSession = {
      ...session,
      status: 'submitted',
      correctCount,
      totalCount: fullQuestions.length,
      scorePercent,
      updatedAt: now,
      submittedAt: now,
    };
    saveQuizSession(finished);
    window.dispatchEvent(new CustomEvent('sem3-progress-updated'));
    navigate(`/quiz/review/${finished.sessionId}`);
  };

  const handleSubmitClick = () => {
    if (answeredCount < questions.length) {
      setConfirmOpen(true);
      return;
    }
    void finalizeSubmit();
  };

  return (
    <div className="portal-container pt-24 lg:pt-28">
      {/* Focused Arena Header */}
      <header className="glass-surface mb-6 rounded-[24px] p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{levelLabel}</Badge>
              <Badge variant="neutral">{session.scope.toUpperCase()}</Badge>
            </div>
            <h1 className="mt-2 text-xl font-extrabold md:text-2xl" style={{ color: 'var(--text-primary)' }}>
              {session.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            {focusLossCount > 0 && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
                style={{ background: 'var(--warning-bg)', color: 'var(--warning-fg)' }}
              >
                <ShieldAlert size={13} aria-hidden="true" />
                Peringatan fokus: {focusLossCount}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--success-fg)' }}>
              <Save size={15} aria-hidden="true" />
              <span>{t('quiz.savedLocal')}</span>
            </span>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            <span>
              Soal {currentIndex + 1} dari {questions.length}
            </span>
            <span>
              {answeredCount} / {questions.length} terisi
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--bg-muted)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, background: 'var(--accent)' }}
            />
          </div>
        </div>

        {/* Question Navigator */}
        <nav aria-label="Navigasi nomor soal" className="mt-4 flex flex-wrap gap-2">
          {questions.map((q, idx) => {
            const active = idx === currentIndex;
            const filled = hasAnswerValue(session.answers[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-current={active ? 'step' : undefined}
                className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-xl border text-xs font-bold tabular-nums"
                style={{
                  borderColor: active ? 'var(--accent)' : filled ? 'var(--success-fg)' : 'var(--border-card)',
                  background: active ? 'var(--accent)' : filled ? 'var(--success-bg)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-fg)' : filled ? 'var(--success-fg)' : 'var(--text-primary)',
                }}
              >
                {idx + 1}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Active Question Card (NO answer key or explanation rendered here; protected against copy/print/blur) */}
      <section
        className="quiz-protected solid-card relative rounded-[24px] p-5 md:p-8"
        data-testid="quiz-question-card"
        data-nosnippet
        translate="no"
        onCopy={(e) => {
          if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
            e.preventDefault();
          }
        }}
        onCut={(e) => {
          if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
            e.preventDefault();
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        {shieldActive && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label="Mode Fokus Kuis"
            className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-[24px] p-6 text-center"
            style={{
              background: 'var(--bg-surface)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              opacity: 0.98,
            }}
          >
            <span
              className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl"
              style={{ background: 'var(--warning-bg)', color: 'var(--warning-fg)' }}
            >
              <ShieldAlert size={24} aria-hidden="true" />
            </span>
            <h3 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
              Mode Fokus Kuis Aktif
            </h3>
            <p className="mt-1.5 max-w-md text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
              Layar kuis disembunyikan sementara karena Anda berpindah tab, kehilangan fokus jendela, atau menekan tombol PrintScreen. Kerjakan dengan kemampuan sendiri untuk hasil belajar terbaik.
            </p>
            <Button variant="primary" className="mt-5" onClick={() => setShieldActive(false)}>
              Lanjutkan Kuis
            </Button>
          </div>
        )}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge variant="info">
            {currentQuestion.kind === 'mcq_concept'
              ? 'Pilihan Ganda Konsep'
              : currentQuestion.kind === 'code_error_2input'
                ? 'Tebak Code Error (2 Input Ketik)'
                : currentQuestion.kind === 'code_fill_blank'
                  ? 'Isi Baris Code Kosong'
                  : 'Tracing Output Kode'}
          </Badge>
          {currentQuestion.weekNumber && (
            <Badge variant="neutral">Week {currentQuestion.weekNumber}</Badge>
          )}
        </div>

        <h2 className="text-lg font-bold leading-snug md:text-xl" style={{ color: 'var(--text-primary)' }}>
          {currentQuestion.prompt}
        </h2>

        {/* MCQ Concept */}
        {currentQuestion.kind === 'mcq_concept' && (
          <div className="mt-6 space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
            {currentQuestion.options.map((opt) => {
              const selected =
                currentAnswer?.kind === 'mcq' && currentAnswer.selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    updateAnswer(currentQuestion.id, { kind: 'mcq', selectedOptionId: opt.id })
                  }
                  className="btn-press flex min-h-[54px] w-full items-start gap-3 rounded-2xl border p-4 text-start text-sm font-medium"
                  style={{
                    borderColor: selected ? 'var(--accent)' : 'var(--border-card)',
                    background: selected ? 'var(--accent-soft-bg)' : 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold uppercase"
                    style={{
                      background: selected ? 'var(--accent)' : 'var(--bg-muted)',
                      color: selected ? 'var(--accent-fg)' : 'var(--text-primary)',
                    }}
                  >
                    {opt.id}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{opt.text}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Code Error 2-Input (Mandatory separate Line + Reason inputs) */}
        {currentQuestion.kind === 'code_error_2input' && (
          <div className="mt-6 space-y-5">
            <CodeBlockShiki
              code={currentQuestion.code}
              language={currentQuestion.language}
              filename={`Soal_${currentIndex + 1}.${currentQuestion.language === 'java' ? 'java' : currentQuestion.language === 'python' ? 'py' : 'txt'}`}
              showCopy={false}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <label className="block md:col-span-4">
                <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('quiz.lineInputLabel')}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  data-testid="input-error-line"
                  value={currentAnswer?.kind === 'two_input' ? currentAnswer.lineNumberInput : ''}
                  onChange={(e) =>
                    updateAnswer(currentQuestion.id, {
                      kind: 'two_input',
                      lineNumberInput: e.target.value,
                      reasonInput:
                        currentAnswer?.kind === 'two_input' ? currentAnswer.reasonInput : '',
                    })
                  }
                  placeholder="Contoh: 2"
                  className="min-h-[48px] w-full rounded-xl border px-4 font-mono text-sm"
                  style={{
                    background: 'var(--bg-canvas)',
                    borderColor: 'var(--border-control)',
                    color: 'var(--text-primary)',
                  }}
                />
              </label>

              <label className="block md:col-span-8">
                <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('quiz.reasonInputLabel')}
                </span>
                <input
                  type="text"
                  data-testid="input-error-reason"
                  value={currentAnswer?.kind === 'two_input' ? currentAnswer.reasonInput : ''}
                  onChange={(e) =>
                    updateAnswer(currentQuestion.id, {
                      kind: 'two_input',
                      lineNumberInput:
                        currentAnswer?.kind === 'two_input' ? currentAnswer.lineNumberInput : '',
                      reasonInput: e.target.value,
                    })
                  }
                  placeholder="Ketik penyebab error (huruf besar/kecil bebas, ejaan harus tepat)"
                  spellCheck={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="min-h-[48px] w-full rounded-xl border px-4 text-sm"
                  style={{
                    background: 'var(--bg-canvas)',
                    borderColor: 'var(--border-control)',
                    color: 'var(--text-primary)',
                  }}
                />
              </label>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Catatan: Input divalidasi dengan strict matching (case-insensitive, tanpa toleransi salah ketik 1 karakter).
            </p>
          </div>
        )}

        {/* Code Fill in the Blank */}
        {currentQuestion.kind === 'code_fill_blank' && (
          <div className="mt-6 space-y-4">
            <CodeBlockShiki
              code={currentQuestion.codeWithBlank}
              language={currentQuestion.language}
              filename={`Baris_Kosong_${currentQuestion.blankLineNumber}.${currentQuestion.language === 'java' ? 'java' : currentQuestion.language === 'python' ? 'py' : currentQuestion.language === 'sql' ? 'sql' : 'c'}`}
              highlightBlankLine={currentQuestion.blankLineNumber}
              showCopy={false}
            />
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('quiz.fillBlankLabel')}
              </span>
              <input
                type="text"
                data-testid="input-fill-blank"
                value={currentAnswer?.kind === 'typed' ? currentAnswer.textInput : ''}
                onChange={(e) =>
                  updateAnswer(currentQuestion.id, { kind: 'typed', textInput: e.target.value })
                }
                placeholder="Ketik potongan kode pengganti ___BLANK___"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                className="min-h-[48px] w-full rounded-xl border px-4 font-mono text-sm"
                style={{
                  background: 'var(--bg-canvas)',
                  borderColor: 'var(--border-control)',
                  color: 'var(--text-primary)',
                }}
              />
            </label>
          </div>
        )}

        {/* Code Trace */}
        {currentQuestion.kind === 'code_trace' && (
          <div className="mt-6 space-y-4">
            <CodeBlockShiki
              code={currentQuestion.code}
              language={currentQuestion.language}
              filename={`Trace_${currentIndex + 1}.${currentQuestion.language === 'java' ? 'java' : currentQuestion.language === 'python' ? 'py' : 'sql'}`}
              showCopy={false}
            />
            {currentQuestion.inputMode === 'mcq' && currentQuestion.options ? (
              <div className="space-y-2.5" role="radiogroup" aria-label="Pilihan output">
                {currentQuestion.options.map((opt) => {
                  const selected =
                    currentAnswer?.kind === 'mcq' && currentAnswer.selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        updateAnswer(currentQuestion.id, { kind: 'mcq', selectedOptionId: opt.id })
                      }
                      className="btn-press flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-start font-mono text-sm"
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border-card)',
                        background: selected ? 'var(--accent-soft-bg)' : 'var(--bg-canvas)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <span className="font-bold uppercase">{opt.id}.</span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  Ketik hasil output eksak dari kode di atas:
                </span>
                <input
                  type="text"
                  data-testid="input-trace-output"
                  value={currentAnswer?.kind === 'typed' ? currentAnswer.textInput : ''}
                  onChange={(e) =>
                    updateAnswer(currentQuestion.id, { kind: 'typed', textInput: e.target.value })
                  }
                  placeholder="Contoh: 10"
                  spellCheck={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="min-h-[48px] w-full rounded-xl border px-4 font-mono text-sm"
                  style={{
                    background: 'var(--bg-canvas)',
                    borderColor: 'var(--border-control)',
                    color: 'var(--text-primary)',
                  }}
                />
              </label>
            )}
          </div>
        )}

        {/* Controls Footer */}
        <div
          className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-6"
          style={{ borderColor: 'var(--border-divider)' }}
        >
          <Button
            variant="secondary"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Sebelumnya</span>
          </Button>

          <div className="flex flex-wrap gap-2.5">
            {currentIndex < questions.length - 1 ? (
              <Button
                variant="accent"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              >
                <span>Soal Berikutnya</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            ) : null}

            <Button variant="primary" onClick={handleSubmitClick} data-testid="submit-quiz-btn">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Submit & Lihat Pembahasan</span>
            </Button>
          </div>
        </div>
      </section>

      <ConfirmModal
        open={confirmOpen}
        title="Masih Ada Soal yang Belum Terisi"
        description={`Anda telah mengisi ${answeredCount} dari ${questions.length} soal. Soal yang kosong akan dinilai salah saat pembahasan ditampilkan. Tetap kumpulkan sekarang?`}
        confirmLabel="Tetap Submit"
        cancelLabel="Kembali Mengisi"
        onConfirm={() => {
          setConfirmOpen(false);
          void finalizeSubmit();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
