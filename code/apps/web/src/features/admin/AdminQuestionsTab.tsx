import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { QuizDifficulty, QuizQuestion } from '../../types';
import { apiFetch } from '../api/apiClient';
import { COURSES } from '../../data/courses.registry';
import { CodeBlockShiki } from '../quiz/components/CodeBlockShiki';
import { Badge, Button, ConfirmModal } from '../../components/ui/Primitives';

const DIFFICULTIES: QuizDifficulty[] = ['mudah', 'sedang', 'susah', 'extra_susah', 'super_susah'];

interface FormState {
  id: string;
  courseSlug: string;
  weekNumber: string;
  moduleType: 'teori' | 'praktikum' | 'mixed';
  difficulty: QuizDifficulty;
  kind: QuizQuestion['kind'];
  prompt: string;
  explanationWhyCorrect: string;
  explanationWhyWrong: string;
  // mcq
  optionsText: string;
  correctOptionId: string;
  // coding
  language: string;
  code: string;
  correctLineNumber: string;
  acceptedText: string;
  canonicalText: string;
  fixedLineCode: string;
  inputMode: 'mcq' | 'typed';
}

const EMPTY_FORM: FormState = {
  id: '',
  courseSlug: 'alstrudat',
  weekNumber: '1',
  moduleType: 'teori',
  difficulty: 'mudah',
  kind: 'mcq_concept',
  prompt: '',
  explanationWhyCorrect: '',
  explanationWhyWrong: '',
  optionsText: 'a|Pilihan pertama\nb|Pilihan kedua\nc|Pilihan ketiga\nd|Pilihan keempat',
  correctOptionId: 'a',
  language: 'python',
  code: 'def contoh(x):\n    return x * 2',
  correctLineNumber: '2',
  acceptedText: 'tipe data tidak sesuai',
  canonicalText: 'tipe data tidak sesuai',
  fixedLineCode: '    return int(x) * 2',
  inputMode: 'typed',
};

function questionToForm(q: QuizQuestion): FormState {
  const base: FormState = {
    ...EMPTY_FORM,
    id: q.id,
    courseSlug: q.courseSlug,
    weekNumber: q.weekNumber ? String(q.weekNumber) : '',
    moduleType: q.moduleType,
    difficulty: q.difficulty,
    kind: q.kind,
    prompt: q.prompt,
    explanationWhyCorrect: q.explanationWhyCorrect,
    explanationWhyWrong: q.explanationWhyWrong,
  };
  if (q.kind === 'mcq_concept') {
    base.optionsText = q.options.map((o) => `${o.id}|${o.text}`).join('\n');
    base.correctOptionId = q.correctOptionId;
  } else if (q.kind === 'code_error_2input') {
    base.language = q.language;
    base.code = q.code;
    base.correctLineNumber = String(q.correctLineNumber);
    base.acceptedText = q.acceptedErrorReasons.join('\n');
    base.canonicalText = q.canonicalErrorReason;
    base.fixedLineCode = q.fixedLineCode;
  } else if (q.kind === 'code_fill_blank') {
    base.language = q.language;
    base.code = q.codeWithBlank;
    base.correctLineNumber = String(q.blankLineNumber);
    base.acceptedText = q.acceptedAnswers.join('\n');
    base.canonicalText = q.canonicalAnswer;
  } else {
    base.language = q.language;
    base.code = q.code;
    base.inputMode = q.inputMode;
    base.canonicalText = q.canonicalAnswer;
    if (q.options) base.optionsText = q.options.map((o) => `${o.id}|${o.text}`).join('\n');
    if (q.correctOptionId) base.correctOptionId = q.correctOptionId;
    if (q.acceptedAnswers) base.acceptedText = q.acceptedAnswers.join('\n');
  }
  return base;
}

export function AdminQuestionsTab({ onChanged }: { onChanged: () => void }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [diffFilter, setDiffFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<QuizQuestion | null>(null);

  const load = async () => {
    const params = new URLSearchParams();
    if (courseFilter) params.set('course', courseFilter);
    if (diffFilter) params.set('difficulty', diffFilter);
    if (search.trim()) params.set('search', search.trim());
    try {
      const res = await apiFetch<{ questions: QuizQuestion[] }>(`/api/admin/questions?${params.toString()}`);
      setQuestions(res.questions);
    } catch {
      setQuestions([]);
    }
  };

  useEffect(() => {
    void load();
  }, [courseFilter, diffFilter]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const parseOptions = () =>
        form.optionsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const idx = line.indexOf('|');
            if (idx === -1) return { id: 'a', text: line };
            return { id: line.slice(0, idx).trim(), text: line.slice(idx + 1).trim() };
          });

      const acceptedList = form.acceptedText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const base = {
        ...(form.id.trim() ? { id: form.id.trim() } : {}),
        courseSlug: form.courseSlug,
        weekNumber: form.weekNumber.trim() ? Number(form.weekNumber) : null,
        moduleType: form.moduleType,
        difficulty: form.difficulty,
        prompt: form.prompt,
        explanationWhyCorrect: form.explanationWhyCorrect,
        explanationWhyWrong: form.explanationWhyWrong,
      };

      const body =
        form.kind === 'mcq_concept'
          ? { ...base, kind: 'mcq_concept', options: parseOptions(), correctOptionId: form.correctOptionId }
          : form.kind === 'code_error_2input'
            ? {
                ...base,
                kind: 'code_error_2input',
                language: form.language,
                code: form.code,
                correctLineNumber: Number(form.correctLineNumber || 1),
                acceptedErrorReasons: acceptedList,
                canonicalErrorReason: form.canonicalText,
                fixedLineCode: form.fixedLineCode,
              }
            : form.kind === 'code_fill_blank'
              ? {
                  ...base,
                  kind: 'code_fill_blank',
                  language: form.language,
                  codeWithBlank: form.code,
                  blankLineNumber: Number(form.correctLineNumber || 1),
                  acceptedAnswers: acceptedList,
                  canonicalAnswer: form.canonicalText,
                }
              : {
                  ...base,
                  kind: 'code_trace',
                  language: form.language,
                  code: form.code,
                  inputMode: form.inputMode,
                  ...(form.inputMode === 'mcq'
                    ? { options: parseOptions(), correctOptionId: form.correctOptionId }
                    : { acceptedAnswers: acceptedList }),
                  canonicalAnswer: form.canonicalText,
                };

      await apiFetch('/api/admin/questions', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setModalOpen(false);
      setMsg({ kind: 'ok', text: 'Soal berhasil disimpan ke bank soal PostgreSQL.' });
      await load();
      onChanged();
    } catch (err) {
      setMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Gagal menyimpan soal.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/admin/questions/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      setMsg({ kind: 'ok', text: 'Soal berhasil dihapus dari database.' });
      await load();
      onChanged();
    } catch (err) {
      setMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Gagal menghapus soal.' });
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-surface flex flex-col gap-3 rounded-[22px] p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void load();
              }}
              placeholder="Cari ID atau teks soal lalu Enter..."
              className="min-h-[42px] w-full rounded-xl border pr-3 pl-9 text-xs"
              style={{
                background: 'var(--bg-canvas)',
                borderColor: 'var(--border-control)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            aria-label="Filter mata kuliah"
            className="min-h-[42px] rounded-xl border px-3 text-xs font-semibold"
            style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
          >
            <option value="">Semua Matkul</option>
            {COURSES.map((c) => (
              <option key={c.slug} value={c.slug}>{c.acronym}</option>
            ))}
          </select>
          <select
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value)}
            aria-label="Filter level"
            className="min-h-[42px] rounded-xl border px-3 text-xs font-semibold"
            style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
          >
            <option value="">Semua Level</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>{d.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setForm(EMPTY_FORM);
            setModalOpen(true);
          }}
        >
          <Plus size={15} aria-hidden="true" />
          <span>Tambah Soal</span>
        </Button>
      </div>

      {msg && (
        <div
          role="status"
          className="rounded-xl px-4 py-2.5 text-xs font-semibold"
          style={{
            background: msg.kind === 'ok' ? 'var(--success-bg)' : 'var(--error-bg)',
            color: msg.kind === 'ok' ? 'var(--success-fg)' : 'var(--error-fg)',
          }}
        >
          {msg.text}
        </div>
      )}

      <div className="space-y-2.5">
        {questions.map((q) => (
          <article
            key={q.id}
            className="solid-card flex flex-col justify-between gap-3 rounded-[20px] p-4 md:flex-row md:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                  {q.id}
                </span>
                <Badge variant="accent">{q.courseSlug.toUpperCase()}</Badge>
                <Badge variant="neutral">{q.difficulty.replace('_', ' ')}</Badge>
                <Badge variant="info">{q.kind}</Badge>
              </div>
              <p className="mt-1.5 line-clamp-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {q.prompt}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setForm(questionToForm(q));
                  setModalOpen(true);
                }}
              >
                <Pencil size={14} aria-hidden="true" />
                <span>Edit</span>
              </Button>
              <Button variant="danger" onClick={() => setDeleteTarget(q)}>
                <Trash2 size={14} aria-hidden="true" />
                <span>Hapus</span>
              </Button>
            </div>
          </article>
        ))}
      </div>

      {/* CRUD Modal with Live Shiki Preview */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
          style={{ background: 'rgba(15, 23, 42, 0.56)', backdropFilter: 'blur(6px)' }}
          data-lenis-prevent
        >
          <div
            className="solid-card panel-enter max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-[28px] p-5 sm:p-7"
            role="dialog"
            aria-modal="true"
            aria-label="Form Bank Soal"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {form.id ? `Edit Soal ${form.id}` : 'Tambah Soal Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup form"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--border-card)', color: 'var(--text-primary)' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>ID (Opsional)</span>
                  <input
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    placeholder="Otomatis"
                    className="min-h-[42px] w-full rounded-xl border px-3 font-mono text-xs"
                    style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Matkul</span>
                  <select
                    value={form.courseSlug}
                    onChange={(e) => setForm({ ...form, courseSlug: e.target.value })}
                    className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                    style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                  >
                    {COURSES.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.acronym}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Level</span>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value as QuizDifficulty })}
                    className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                    style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>{d.replace('_', ' ')}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Tipe Soal</span>
                  <select
                    value={form.kind}
                    onChange={(e) => setForm({ ...form, kind: e.target.value as QuizQuestion['kind'] })}
                    className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                    style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                  >
                    <option value="mcq_concept">Pilihan Ganda</option>
                    <option value="code_error_2input">Code Error 2 Input</option>
                    <option value="code_fill_blank">Isi Baris Kosong</option>
                    <option value="code_trace">Tracing Output</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Pertanyaan</span>
                <textarea
                  required
                  rows={2}
                  value={form.prompt}
                  onChange={(e) => setForm({ ...form, prompt: e.target.value })}
                  className="w-full rounded-xl border p-3 text-sm"
                  style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                />
              </label>

              {form.kind === 'mcq_concept' ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <label className="block sm:col-span-9">
                    <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Opsi (format: id|teks per baris)</span>
                    <textarea
                      rows={4}
                      value={form.optionsText}
                      onChange={(e) => setForm({ ...form, optionsText: e.target.value })}
                      className="w-full rounded-xl border p-3 font-mono text-xs"
                      style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                    />
                  </label>
                  <label className="block sm:col-span-3">
                    <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>ID Benar</span>
                    <input
                      value={form.correctOptionId}
                      onChange={(e) => setForm({ ...form, correctOptionId: e.target.value })}
                      className="min-h-[42px] w-full rounded-xl border px-3 font-mono text-xs"
                      style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                    />
                  </label>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Bahasa Kode</span>
                      <input
                        value={form.language}
                        onChange={(e) => setForm({ ...form, language: e.target.value })}
                        className="min-h-[42px] w-full rounded-xl border px-3 font-mono text-xs"
                        style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Nomor Baris Target</span>
                      <input
                        type="number"
                        min={1}
                        value={form.correctLineNumber}
                        onChange={(e) => setForm({ ...form, correctLineNumber: e.target.value })}
                        className="min-h-[42px] w-full rounded-xl border px-3 font-mono text-xs"
                        style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                      />
                    </label>
                    {form.kind === 'code_trace' && (
                      <label className="block">
                        <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Mode Input</span>
                        <select
                          value={form.inputMode}
                          onChange={(e) => setForm({ ...form, inputMode: e.target.value as 'mcq' | 'typed' })}
                          className="min-h-[42px] w-full rounded-xl border px-3 text-xs"
                          style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                        >
                          <option value="typed">Ketik Eksak</option>
                          <option value="mcq">Pilihan Ganda</option>
                        </select>
                      </label>
                    )}
                  </div>

                  <label className="block">
                    <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Kode Program</span>
                    <textarea
                      rows={5}
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value })}
                      className="w-full rounded-xl border p-3 font-mono text-xs"
                      style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                    />
                  </label>

                  <div>
                    <p className="mb-1 text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>Pratinjau Shiki Langsung</p>
                    <CodeBlockShiki
                      code={form.code}
                      language={form.language}
                      highlightErrorLine={form.kind === 'code_error_2input' ? Number(form.correctLineNumber || 1) : undefined}
                      highlightBlankLine={form.kind === 'code_fill_blank' ? Number(form.correctLineNumber || 1) : undefined}
                      showCopy={false}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Jawaban Diterima (1 per baris, strict case-insensitive)</span>
                      <textarea
                        rows={2}
                        value={form.acceptedText}
                        onChange={(e) => setForm({ ...form, acceptedText: e.target.value })}
                        className="w-full rounded-xl border p-2.5 font-mono text-xs"
                        style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Jawaban Baku / Kanonik</span>
                      <input
                        value={form.canonicalText}
                        onChange={(e) => setForm({ ...form, canonicalText: e.target.value })}
                        className="min-h-[42px] w-full rounded-xl border px-3 font-mono text-xs"
                        style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                      />
                    </label>
                  </div>

                  {form.kind === 'code_error_2input' && (
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Kode Baris Perbaikan</span>
                      <input
                        value={form.fixedLineCode}
                        onChange={(e) => setForm({ ...form, fixedLineCode: e.target.value })}
                        className="min-h-[42px] w-full rounded-xl border px-3 font-mono text-xs"
                        style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                      />
                    </label>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--success-fg)' }}>Penjelasan Mengapa Benar</span>
                  <textarea
                    required
                    rows={2}
                    value={form.explanationWhyCorrect}
                    onChange={(e) => setForm({ ...form, explanationWhyCorrect: e.target.value })}
                    className="w-full rounded-xl border p-2.5 text-xs"
                    style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold" style={{ color: 'var(--error-fg)' }}>Penjelasan Mengapa Salah</span>
                  <textarea
                    required
                    rows={2}
                    value={form.explanationWhyWrong}
                    onChange={(e) => setForm({ ...form, explanationWhyWrong: e.target.value })}
                    className="w-full rounded-xl border p-2.5 text-xs"
                    style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Batal</Button>
                <Button variant="primary" type="submit" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Soal'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Soal dari Database?"
        description={`Soal "${deleteTarget?.id ?? ''}" akan dihapus permanen dari PostgreSQL.`}
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
