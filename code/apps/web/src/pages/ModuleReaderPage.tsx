import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, ListChecks } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { COURSE_MAP } from '../data/courses.registry';
import { loadCourseDetail } from '../data/modules/loader';
import type { CourseDetailData } from '../types';
import {
  loadProgress,
  makeModuleKey,
  toggleChecklistItem,
  toggleModuleCompleted,
} from '../features/progress/progressStore';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { CodeBlockShiki } from '../features/quiz/components/CodeBlockShiki';
import { MathBlock } from '../components/ui/MathBlock';
import { DirectDownloadBox } from '../features/modules/DirectDownloadBox';
import { LoadingModuleSkeleton } from '../components/states/LoadingSvgs';
import { ErrorPanel } from '../components/states/ErrorPanel';
import { Badge, EmptyState } from '../components/ui/Primitives';

export default function ModuleReaderPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { courseSlug = '', weekNumber = '1', type = 'teori' } = useParams();
  const weekNum = Number(weekNumber) || 1;
  const activeType = type === 'praktikum' ? 'praktikum' : 'teori';
  const course = COURSE_MAP[courseSlug];

  const [detail, setDetail] = useState<CourseDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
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

  const week = useMemo(
    () => detail?.weeks.find((w) => w.weekNumber === weekNum) ?? null,
    [detail, weekNum],
  );

  const sessions = week?.practice?.sessions ?? [];
  useEffect(() => {
    if (sessions.length > 0 && !sessions.some((s) => s.sessionId === selectedSessionId)) {
      setSelectedSessionId(sessions[0]!.sessionId);
    }
  }, [sessions, selectedSessionId]);

  const activeSession = sessions.find((s) => s.sessionId === selectedSessionId) ?? sessions[0] ?? null;

  if (!course) {
    return (
      <div className="pt-24 lg:pt-28">
        <ErrorPanel
          variant="missing_file"
          badge="MATA KULIAH TIDAK DITEMUKAN"
          title="Modul Tidak Dapat Dibuka"
          description="Mata kuliah yang Anda tuju tidak terdaftar pada kurikulum Semester 3."
          primaryAction={{ label: t('actions.openCatalog'), to: '/courses' }}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="pt-24 lg:pt-28">
        <LoadingModuleSkeleton label={`Memuat ${course.acronym} Week ${weekNum}...`} />
      </div>
    );
  }

  if (!week || week.status !== 'active') {
    return (
      <div className="portal-container pt-24 lg:pt-28">
        <Breadcrumbs
          items={[
            { label: t('nav.home'), to: '/' },
            { label: course.acronym, to: `/courses/${course.slug}` },
            { label: `Week ${weekNum}` },
          ]}
        />
        <EmptyState
          badge={`WEEK ${String(weekNum).padStart(2, '0')}`}
          title={week?.title || `Week ${weekNum} belum memiliki materi`}
          description={week?.summary || 'Tidak ada file modul asli pada arsip lokal minggu ini.'}
          actionLabel="Kembali ke Peta Week"
          actionTo={`/courses/${course.slug}`}
        />
      </div>
    );
  }

  const moduleKey = makeModuleKey(course.slug, weekNum, activeType);
  const isDone = Boolean(progress.completedModules[moduleKey]);

  const prevActiveWeek = [...course.activeWeeks].reverse().find((w) => w < weekNum);
  const nextActiveWeek = course.activeWeeks.find((w) => w > weekNum);

  const checklistDone = activeSession
    ? activeSession.checklistItems.filter((item) => progress.practiceChecklist[item.id]).length
    : 0;
  const checklistPct = activeSession && activeSession.checklistItems.length > 0
    ? Math.round((checklistDone / activeSession.checklistItems.length) * 100)
    : 0;

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <Breadcrumbs
        items={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.courses'), to: '/courses' },
          { label: course.acronym, to: `/courses/${course.slug}` },
          { label: `Week ${weekNum}` },
          { label: activeType === 'teori' ? t('reader.theoryTab') : t('reader.practiceTab') },
        ]}
      />

      {/* Top Controls: Switch Tab Teori <-> Praktikum + Mark Complete */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex rounded-full border p-1"
          style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-card)' }}
          role="tablist"
          aria-label="Mode pembaca modul"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeType === 'teori'}
            onClick={() => navigate(`/courses/${course.slug}/week/${weekNum}/teori`)}
            className="btn-press min-h-[40px] rounded-full px-5 text-xs font-bold md:text-sm"
            style={{
              background: activeType === 'teori' ? 'var(--accent)' : 'transparent',
              color: activeType === 'teori' ? 'var(--accent-fg)' : 'var(--text-secondary)',
            }}
          >
            {t('reader.theoryTab')}
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeType === 'praktikum'}
            onClick={() => navigate(`/courses/${course.slug}/week/${weekNum}/praktikum`)}
            className="btn-press min-h-[40px] rounded-full px-5 text-xs font-bold md:text-sm"
            style={{
              background: activeType === 'praktikum' ? 'var(--cta-bg)' : 'transparent',
              color: activeType === 'praktikum' ? 'var(--cta-fg)' : 'var(--text-secondary)',
            }}
          >
            {t('reader.practiceTab')}
          </button>
        </div>

        <button
          type="button"
          onClick={() => toggleModuleCompleted(course.slug, weekNum, activeType)}
          aria-pressed={isDone}
          className="btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-xs font-bold md:text-sm"
          style={{
            background: isDone ? 'var(--success-bg)' : 'var(--bg-surface)',
            color: isDone ? 'var(--success-fg)' : 'var(--text-primary)',
            borderColor: isDone ? 'var(--success-fg)' : 'var(--border-control)',
          }}
        >
          <Check size={16} aria-hidden="true" />
          {isDone ? t('actions.completed') : t('actions.markComplete')}
        </button>
      </div>

      {/* MODE TEORI */}
      {activeType === 'teori' &&
        (week.theory ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <article className="solid-card space-y-6 rounded-[24px] p-6 md:p-8 lg:col-span-9">
              <header>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">{course.code}</Badge>
                  <Badge variant="info">WEEK {String(weekNum).padStart(2, '0')} · TEORI</Badge>
                </div>
                <h1 className="mt-3 text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
                  {week.theory.title}
                </h1>
                <p className="mt-2 max-w-[70ch] text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
                  {week.theory.summary}
                </p>
              </header>

              {/* Objectives */}
              <section id="sec-objectives" className="scroll-mt-24 rounded-2xl border p-5" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-divider)' }}>
                <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('reader.objectives')}
                </h2>
                <ul className="mt-2.5 list-disc space-y-1.5 ps-5 text-sm" style={{ color: 'var(--text-body)' }}>
                  {week.theory.learningObjectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </section>

              {/* Concept Sections */}
              {week.theory.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
                  <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {section.heading}
                  </h2>
                  {section.bodyParagraphs.map((para, i) => (
                    <p key={i} className="max-w-[72ch] text-sm leading-relaxed md:text-base" style={{ color: 'var(--text-body)' }}>
                      {para}
                    </p>
                  ))}

                  {section.analogy && (
                    <div className="rounded-2xl p-4 md:p-5" style={{ background: 'var(--accent-soft-bg)' }}>
                      <p className="text-xs font-bold" style={{ color: 'var(--accent-soft-fg)' }}>
                        {t('reader.analogy')}
                      </p>
                      <p className="mt-1.5 text-sm" style={{ color: 'var(--text-primary)' }}>
                        {section.analogy}
                      </p>
                    </div>
                  )}

                  {section.katexBlocks?.map((tex, idx) => (
                    <MathBlock key={idx} tex={tex} />
                  ))}

                  {section.codeBlock && (
                    <CodeBlockShiki
                      code={section.codeBlock.code}
                      language={section.codeBlock.language}
                      filename={section.codeBlock.filename}
                    />
                  )}
                </section>
              ))}

              {/* Dedicated Worked Examples Section */}
              <section
                id="sec-worked"
                className="scroll-mt-24 space-y-4 rounded-[20px] border p-5 md:p-6"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-card)' }}
              >
                <div className="inline-flex items-center rounded-full px-3 py-1 font-mono text-xs font-bold" style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}>
                  {t('reader.workedExamples')}
                </div>

                {week.theory.workedExamples.map((ex, idx) => (
                  <div key={ex.id} className="space-y-3">
                    <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      Soal {idx + 1}: {ex.question}
                    </h3>
                    <ol className="list-decimal space-y-1.5 ps-5 text-sm" style={{ color: 'var(--text-body)' }}>
                      {ex.steps.map((step, sIdx) => (
                        <li key={sIdx}>{step}</li>
                      ))}
                    </ol>
                    <div className="rounded-xl border p-4" style={{ background: 'var(--success-bg)', borderColor: 'var(--success-fg)' }}>
                      <p className="text-sm font-bold" style={{ color: 'var(--success-fg)' }}>
                        Jawaban Akhir: {ex.finalAnswer}
                      </p>
                      <p className="mt-1 text-xs md:text-sm" style={{ color: 'var(--text-primary)' }}>
                        {ex.explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </section>
            </article>

            {/* Sticky TOC (Desktop) */}
            <aside className="hidden lg:col-span-3 lg:block">
              <div className="solid-card sticky top-28 rounded-[20px] p-5">
                <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('reader.toc')}
                </p>
                <ul className="mt-3 space-y-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  <li>
                    <a href="#sec-objectives" className="hover:underline">
                      1. {t('reader.objectives')}
                    </a>
                  </li>
                  {week.theory.sections.map((s, idx) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="hover:underline">
                        {idx + 2}. {s.heading}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="#sec-worked" className="hover:underline">
                      {week.theory.sections.length + 2}. {t('reader.workedExamples')}
                    </a>
                  </li>
                  <li>
                    <a href="#download-zone" className="hover:underline">
                      {week.theory.sections.length + 3}. {t('reader.downloadZoneTitle')}
                    </a>
                  </li>
                </ul>
                <Link
                  to={`/quiz?course=${course.slug}&scope=week&week=${weekNum}`}
                  className="btn-press mt-5 inline-flex min-h-[42px] w-full items-center justify-center rounded-xl text-xs font-bold"
                  style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
                >
                  {t('actions.moduleQuiz')}
                </Link>
              </div>
            </aside>
          </div>
        ) : (
          <EmptyState
            badge="TEORI KOSONG"
            title={`Modul Teori Week ${weekNum} belum tersedia`}
            description="Arsip lokal minggu ini hanya memuat berkas praktikum. Beralih ke tab Praktikum untuk melihat instruksi kerja."
            actionLabel="Buka Tab Praktikum"
            actionTo={`/courses/${course.slug}/week/${weekNum}/praktikum`}
          />
        ))}

      {/* MODE PRAKTIKUM */}
      {activeType === 'praktikum' &&
        (week.practice && activeSession ? (
          <div className="space-y-5">
            {sessions.length > 1 && (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sub-tab sesi praktikum">
                {sessions.map((s) => {
                  const active = s.sessionId === activeSession.sessionId;
                  return (
                    <button
                      key={s.sessionId}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setSelectedSessionId(s.sessionId)}
                      className="btn-press min-h-[42px] rounded-xl border px-4 text-xs font-bold"
                      style={{
                        background: active ? 'var(--accent)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                        borderColor: active ? 'var(--accent)' : 'var(--border-card)',
                      }}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="solid-card space-y-6 rounded-[24px] p-6 md:p-8 lg:col-span-8">
                <div>
                  <Badge variant="info">ARAHAN PRAKTIKUM · {activeSession.label}</Badge>
                  <h1 className="mt-3 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {activeSession.title}
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <strong>{t('reader.prerequisites')}:</strong> {activeSession.prerequisites.join(' · ')}
                  </p>
                </div>

                <div>
                  <h2 className="mb-4 text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                    {t('reader.labSteps')}
                  </h2>
                  <div className="space-y-4">
                    {activeSession.steps.map((step) => (
                      <div
                        key={step.stepNumber}
                        className="flex gap-3.5 rounded-2xl border p-4"
                        style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-divider)' }}
                      >
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold"
                          style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
                        >
                          {String(step.stepNumber).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1 space-y-2">
                          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                            {step.title}
                          </h3>
                          <p className="text-xs md:text-sm" style={{ color: 'var(--text-body)' }}>
                            {step.instruction}
                          </p>
                          {step.commandOrCode && (
                            <CodeBlockShiki
                              code={step.commandOrCode.code}
                              language={step.commandOrCode.language}
                            />
                          )}
                          {step.expectedOutput && (
                            <p className="font-mono text-[11px]" style={{ color: 'var(--success-fg)' }}>
                              Output diharapkan: {step.expectedOutput}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border p-5" style={{ background: 'var(--success-bg)', borderColor: 'var(--success-fg)' }}>
                  <h2 className="text-xs font-bold" style={{ color: 'var(--success-fg)' }}>
                    {t('reader.expectedOutput')}
                  </h2>
                  <ul className="mt-2 list-disc space-y-1 ps-5 text-sm" style={{ color: 'var(--text-primary)' }}>
                    {activeSession.expectedOutcome.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Interactive Checklist */}
              <aside className="lg:col-span-4">
                <div className="solid-card sticky top-28 rounded-[22px] p-5 md:p-6">
                  <div className="flex items-center gap-2">
                    <ListChecks size={18} aria-hidden="true" style={{ color: 'var(--accent)' }} />
                    <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {t('reader.checklist')}
                    </h2>
                  </div>
                  <p className="mt-1 font-mono text-xs" style={{ color: 'var(--success-fg)' }}>
                    {checklistDone}/{activeSession.checklistItems.length} selesai ({checklistPct}%)
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full" style={{ background: 'var(--bg-muted)' }}>
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: `${checklistPct}%`, background: 'var(--success-fg)' }} />
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {activeSession.checklistItems.map((item) => {
                      const checked = Boolean(progress.practiceChecklist[item.id]);
                      return (
                        <li key={item.id}>
                          <label
                            className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs font-medium md:text-sm"
                            style={{
                              background: checked ? 'var(--success-bg)' : 'var(--bg-surface)',
                              borderColor: checked ? 'var(--success-fg)' : 'var(--border-card)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleChecklistItem(item.id)}
                              className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                            />
                            <span className={checked ? 'line-through opacity-80' : ''}>{item.label}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </aside>
            </div>
          </div>
        ) : (
          <EmptyState
            badge="PRAKTIKUM KOSONG"
            title={`Panduan Praktikum Week ${weekNum} belum tersedia`}
            description="Arsip lokal minggu ini hanya memuat modul Teori. Beralih ke tab Teori untuk membaca konsep dan pembahasan soal."
            actionLabel="Buka Tab Teori"
            actionTo={`/courses/${course.slug}/week/${weekNum}/teori`}
          />
        ))}

      {/* Bottom Prev / Quiz / Next navigation */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        {prevActiveWeek ? (
          <Link
            to={`/courses/${course.slug}/week/${prevActiveWeek}/${activeType}`}
            className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 text-xs font-bold"
            style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-control)' }}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Week {prevActiveWeek}
          </Link>
        ) : (
          <span />
        )}

        <Link
          to={`/quiz?course=${course.slug}&scope=week&week=${weekNum}`}
          className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 text-xs font-bold"
          style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
        >
          {t('actions.moduleQuiz')}
        </Link>

        {nextActiveWeek ? (
          <Link
            to={`/courses/${course.slug}/week/${nextActiveWeek}/${activeType}`}
            className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 text-xs font-bold"
            style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-control)' }}
          >
            Week {nextActiveWeek}
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <span />
        )}
      </div>

      {/* MANDATORY BOTTOM ZONE: Direct Download Liquid Glass Card */}
      <div id="download-zone" className="scroll-mt-24">
        <DirectDownloadBox
          assets={
            activeType === 'teori'
              ? week.theory?.downloads ?? []
              : activeSession?.downloads ?? []
          }
        />
      </div>
    </div>
  );
}
