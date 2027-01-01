import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Trash2, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ProgressBackupPayload } from '../types';
import {
  clearProgress,
  loadProgress,
  saveProgress,
} from '../features/progress/progressStore';
import {
  clearAllQuizData,
  loadAllQuizSessions,
  loadQuizIndex,
  restoreQuizSessions,
} from '../features/quiz/engine/storagePersistence';
import { useTheme } from '../features/theme/ThemeProvider';
import { isValidThemeId } from '../features/theme/themes.registry';
import { useLanguage } from '../features/i18n/LanguageContext';
import { useAuth } from '../features/auth/AuthContext';
import { TOTAL_ACTIVE_WEEKS } from '../data/courses.registry';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { SparklineChart } from '../components/animations/SparklineChart';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { Badge, Button, ConfirmModal, EmptyState } from '../components/ui/Primitives';

export default function ProgressPage() {
  const { t } = useTranslation();
  const { themeId, setTheme } = useTheme();
  const { currentCode, setLanguage } = useLanguage();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [progress, setProgress] = useState(() => loadProgress());
  const [quizIndex, setQuizIndex] = useState(() => loadQuizIndex());
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const sync = () => {
    setProgress(loadProgress());
    setQuizIndex(loadQuizIndex());
  };

  useEffect(() => {
    window.addEventListener('sem3-progress-updated', sync);
    return () => window.removeEventListener('sem3-progress-updated', sync);
  }, []);

  const completedModulesCount = useMemo(
    () => Object.values(progress.completedModules).filter(Boolean).length,
    [progress],
  );

  const completedChecklistCount = useMemo(
    () => Object.values(progress.practiceChecklist).filter(Boolean).length,
    [progress],
  );

  const submittedSessions = useMemo(
    () => quizIndex.filter((s) => s.status === 'submitted' && s.scorePercent !== null),
    [quizIndex],
  );

  const avgScore = useMemo(() => {
    if (submittedSessions.length === 0) return 0;
    const sum = submittedSessions.reduce((acc, s) => acc + (s.scorePercent ?? 0), 0);
    return Math.round(sum / submittedSessions.length);
  }, [submittedSessions]);

  const sparklineData = useMemo(
    () =>
      [...submittedSessions].reverse().map((s, idx) => ({
        label: `S${idx + 1}`,
        score: s.scorePercent ?? 0,
        detail: s.title,
      })),
    [submittedSessions],
  );

  const handleExport = () => {
    const payload: ProgressBackupPayload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      app: 'portal-semester-3',
      themeId,
      languageCode: currentCode,
      progress: loadProgress(),
      quizIndex: loadQuizIndex(),
      quizSessions: loadAllQuizSessions(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portal-semester-3-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    setStatusMsg({ kind: 'ok', text: 'Backup JSON berhasil diunduh ke perangkat Anda.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ProgressBackupPayload>;
      if (
        parsed.schemaVersion !== 1 ||
        parsed.app !== 'portal-semester-3' ||
        !parsed.progress ||
        !Array.isArray(parsed.quizIndex) ||
        !parsed.quizSessions ||
        typeof parsed.quizSessions !== 'object'
      ) {
        setStatusMsg({ kind: 'err', text: 'Format file backup tidak valid atau schemaVersion tidak sesuai.' });
        return;
      }

      saveProgress(parsed.progress);
      restoreQuizSessions(parsed.quizIndex, parsed.quizSessions);
      if (typeof parsed.themeId === 'string' && isValidThemeId(parsed.themeId)) {
        setTheme(parsed.themeId);
      }
      if (typeof parsed.languageCode === 'string' && parsed.languageCode.trim().length >= 2) {
        void setLanguage(parsed.languageCode);
      }
      sync();
      window.dispatchEvent(new CustomEvent('sem3-progress-updated'));
      setStatusMsg({
        kind: 'ok',
        text: `Backup dipulihkan: ${Object.values(parsed.progress.completedModules).filter(Boolean).length} modul dan ${parsed.quizIndex.length} riwayat sesi kuis.`,
      });
    } catch {
      setStatusMsg({ kind: 'err', text: 'Gagal membaca file JSON backup. Pastikan berkas tidak rusak.' });
    }
  };

  const handleReset = () => {
    clearProgress();
    clearAllQuizData();
    setResetOpen(false);
    sync();
    setStatusMsg({ kind: 'ok', text: 'Seluruh progres lokal dan riwayat kuis telah dihapus.' });
  };

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('nav.progress') }]} />

      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-extrabold md:text-4xl" style={{ color: 'var(--text-primary)' }}>
            Dashboard Progres & Riwayat
          </h1>
          <p className="mt-2 max-w-2xl text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
            Pantau capaian belajar lokal dari {TOTAL_ACTIVE_WEEKS} minggu aktif, tinjau ulang pembahasan kuis, serta kelola backup JSON Anda.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={handleExport} data-testid="export-json-btn">
            <Download size={15} aria-hidden="true" />
            <span>{t('actions.exportJson')}</span>
          </Button>
          <Button
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            data-testid="import-json-btn"
          >
            <Upload size={15} aria-hidden="true" />
            <span>{t('actions.importJson')}</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => void handleImportFile(e)}
            data-testid="import-json-input"
          />
          <Button variant="danger" onClick={() => setResetOpen(true)} data-testid="reset-data-btn">
            <Trash2 size={15} aria-hidden="true" />
            <span>{t('actions.resetData')}</span>
          </Button>
        </div>
      </div>

      {statusMsg && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 rounded-2xl border px-4 py-3 text-sm font-semibold"
          style={{
            background: statusMsg.kind === 'ok' ? 'var(--success-bg)' : 'var(--error-bg)',
            color: statusMsg.kind === 'ok' ? 'var(--success-fg)' : 'var(--error-fg)',
            borderColor: 'transparent',
          }}
        >
          {statusMsg.text}
        </div>
      )}

      <div
        className="glass-surface mb-6 flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
      >
        <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
          {user
            ? `Masuk sebagai ${user.fullName}. Aktivitas baru juga disinkronkan ke PostgreSQL.`
            : 'Saat ini memakai penyimpanan lokal browser. Masuk akun untuk menyinkronkan aktivitas ke PostgreSQL.'}
        </p>
        <Link
          to={user ? '/account' : '/login'}
          className="btn-press inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl px-4 text-xs font-bold"
          style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
        >
          {user ? 'Lihat Linimasa Akun' : 'Masuk Akun'}
        </Link>
      </div>

      {/* KPI Cards */}
      <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="solid-card rounded-[20px] p-5">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t('kpi.modulesDone')}
          </p>
          <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={completedModulesCount} />
          </p>
        </div>
        <div className="solid-card rounded-[20px] p-5">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Checklist Praktikum Selesai
          </p>
          <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={completedChecklistCount} />
          </p>
        </div>
        <div className="solid-card rounded-[20px] p-5">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t('kpi.quizzesDone')}
          </p>
          <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={submittedSessions.length} />
          </p>
        </div>
        <div className="solid-card rounded-[20px] p-5">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t('kpi.avgScore')}
          </p>
          <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={avgScore} suffix="%" />
          </p>
        </div>
      </section>

      {/* Sparkline Card */}
      <section className="glass-surface mb-8 rounded-[24px] p-5 md:p-6">
        <h2 className="mb-3 text-base font-extrabold md:text-lg" style={{ color: 'var(--text-primary)' }}>
          {t('kpi.sparklineTitle')}
        </h2>
        <SparklineChart data={sparklineData} height={150} emptyLabel={t('kpi.sparklineEmpty')} />
      </section>

      {/* Quiz History */}
      <section className="solid-card rounded-[24px] p-5 md:p-6">
        <h2 className="mb-4 text-base font-extrabold md:text-lg" style={{ color: 'var(--text-primary)' }}>
          Riwayat Sesi Kuis ({quizIndex.length})
        </h2>

        {quizIndex.length === 0 ? (
          <EmptyState
            badge="Belum Ada Sesi"
            title="Riwayat kuis masih kosong"
            description="Selesaikan satu sesi kuis dari Pusat Kuis agar skor dan pembahasan lengkap tersimpan secara otomatis di browser ini."
            actionLabel="Mulai Kuis Pertama"
            actionTo="/quiz"
          />
        ) : (
          <div className="space-y-3">
            {quizIndex.map((entry) => (
              <div
                key={entry.sessionId}
                className="flex flex-col justify-between gap-3 rounded-2xl border p-4 md:flex-row md:items-center"
                style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-divider)' }}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={entry.status === 'submitted' ? 'success' : 'warning'}>
                      {entry.status === 'submitted' ? `Skor ${entry.scorePercent ?? 0}%` : 'Berlangsung'}
                    </Badge>
                    <Badge variant="neutral">{entry.difficulty.replace('_', ' ')}</Badge>
                    <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {new Date(entry.updatedAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {entry.title}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {entry.status === 'submitted'
                      ? `${entry.correctCount} benar dari ${entry.totalCount} soal`
                      : `${entry.totalCount} soal menunggu disubmit`}
                  </p>
                </div>

                <Link
                  to={
                    entry.status === 'submitted'
                      ? `/quiz/review/${entry.sessionId}`
                      : `/quiz/play/${entry.sessionId}`
                  }
                  className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold"
                  style={{
                    background: entry.status === 'submitted' ? 'var(--accent)' : 'var(--cta-bg)',
                    color: entry.status === 'submitted' ? 'var(--accent-fg)' : 'var(--cta-fg)',
                  }}
                >
                  <span>
                    {entry.status === 'submitted' ? t('actions.openReview') : t('actions.resumeQuiz')}
                  </span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={resetOpen}
        title="Hapus Seluruh Progres Lokal?"
        description="Tindakan ini menghapus penanda modul selesai, checklist praktikum, dan seluruh riwayat pembahasan kuis dari localStorage serta sessionStorage. Unduh backup JSON terlebih dahulu bila diperlukan."
        confirmLabel="Ya, Reset Semua"
        cancelLabel="Batal"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
