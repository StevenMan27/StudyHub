import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Download, FileUp, Trash2 } from 'lucide-react';
import type { AdminDownloadItem } from '../../types';
import { apiFetch, buildApiUrl } from '../api/apiClient';
import { COURSES } from '../../data/courses.registry';
import { formatBytes } from '../../utils/formatBytes';
import { Badge, Button, ConfirmModal } from '../../components/ui/Primitives';

export function AdminDownloadsTab({ onChanged }: { onChanged: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<AdminDownloadItem[]>([]);
  const [courseFilter, setCourseFilter] = useState('');
  const [courseSlug, setCourseSlug] = useState('alstrudat');
  const [weekNumber, setWeekNumber] = useState('1');
  const [moduleType, setModuleType] = useState<'teori' | 'praktikum'>('teori');
  const [sessionLabel, setSessionLabel] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminDownloadItem | null>(null);

  const load = async () => {
    const query = courseFilter ? `?course=${encodeURIComponent(courseFilter)}` : '';
    try {
      const res = await apiFetch<{ downloads: AdminDownloadItem[] }>(`/api/downloads${query}`);
      setItems(res.downloads);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    void load();
  }, [courseFilter]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setMsg({ kind: 'err', text: 'Pilih berkas modul terlebih dahulu.' });
      return;
    }
    setUploading(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append('courseSlug', courseSlug);
      fd.append('weekNumber', weekNumber);
      fd.append('moduleType', moduleType);
      if (sessionLabel.trim()) fd.append('sessionLabel', sessionLabel.trim());
      fd.append('file', selectedFile);

      const res = await apiFetch<{ displayName: string }>('/api/admin/downloads/upload', {
        method: 'POST',
        body: fd,
      });
      setSelectedFile(null);
      setSessionLabel('');
      if (fileRef.current) fileRef.current.value = '';
      setMsg({ kind: 'ok', text: `Berhasil mengunggah ${res.displayName}.` });
      await load();
      onChanged();
    } catch (err) {
      setMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Unggahan gagal.' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/admin/downloads/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      setMsg({ kind: 'ok', text: 'Entri file berhasil dihapus.' });
      await load();
      onChanged();
    } catch (err) {
      setMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Gagal menghapus file.' });
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={(e) => void handleUpload(e)} className="glass-surface rounded-[24px] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <FileUp size={18} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <h3 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Unggah File Modul Baru (Maks 45 MB)
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <select
            value={courseSlug}
            onChange={(e) => setCourseSlug(e.target.value)}
            aria-label="Mata kuliah unggahan"
            className="min-h-[42px] rounded-xl border px-3 text-xs font-semibold"
            style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
          >
            {COURSES.map((c) => (
              <option key={c.slug} value={c.slug}>{c.acronym}</option>
            ))}
          </select>

          <select
            value={weekNumber}
            onChange={(e) => setWeekNumber(e.target.value)}
            aria-label="Week unggahan"
            className="min-h-[42px] rounded-xl border px-3 text-xs font-semibold"
            style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
          >
            {Array.from({ length: 16 }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>Week {w}</option>
            ))}
          </select>

          <select
            value={moduleType}
            onChange={(e) => setModuleType(e.target.value as 'teori' | 'praktikum')}
            aria-label="Jenis modul"
            className="min-h-[42px] rounded-xl border px-3 text-xs font-semibold"
            style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
          >
            <option value="teori">Teori</option>
            <option value="praktikum">Praktikum</option>
          </select>

          <input
            value={sessionLabel}
            onChange={(e) => setSessionLabel(e.target.value)}
            placeholder="Sesi (opsional: Sesi 2)"
            className="min-h-[42px] rounded-xl border px-3 text-xs"
            style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            ref={fileRef}
            type="file"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            className="flex-1 rounded-xl border p-2 text-xs"
            style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
          />
          <Button type="submit" variant="primary" disabled={uploading}>
            <FileUp size={15} aria-hidden="true" />
            <span>{uploading ? 'Mengunggah...' : 'Unggah Aman'}</span>
          </Button>
        </div>

        <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          Validasi otomatis: whitelist ekstensi (.pdf, .docx, .pptx, .xlsx, .zip, .txt, .pka, .sql, .java, .py, .c, .h, gambar) dan pemeriksaan magic-bytes.
        </p>

        {msg && (
          <p
            role="status"
            className="rounded-xl px-3.5 py-2.5 text-xs font-semibold"
            style={{
              background: msg.kind === 'ok' ? 'var(--success-bg)' : 'var(--error-bg)',
              color: msg.kind === 'ok' ? 'var(--success-fg)' : 'var(--error-fg)',
            }}
          >
            {msg.text}
          </p>
        )}
      </form>

      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
          Indeks File Modul ({items.length})
        </h3>
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          aria-label="Filter daftar file"
          className="min-h-[40px] rounded-xl border px-3 text-xs font-semibold"
          style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
        >
          <option value="">Semua Matkul</option>
          {COURSES.map((c) => (
            <option key={c.slug} value={c.slug}>{c.acronym}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        {items.slice(0, 80).map((item) => (
          <div
            key={item.id}
            className="solid-card flex flex-col justify-between gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="accent">{item.courseSlug.toUpperCase()} W{item.weekNumber}</Badge>
                <Badge variant="neutral">{item.moduleType}</Badge>
                <Badge variant={item.kind === 'uploaded' ? 'success' : 'info'}>{item.kind}</Badge>
                <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {formatBytes(item.sizeBytes)} · {item.downloadCount}x unduh
                </span>
              </div>
              <p className="mt-1 truncate text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {item.displayName}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              {item.kind === 'uploaded' && (
                <a
                  href={buildApiUrl(`/api/downloads/${item.id}/file`)}
                  className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                >
                  <Download size={13} aria-hidden="true" />
                  <span>Unduh</span>
                </a>
              )}
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(item)}>
                <Trash2 size={13} aria-hidden="true" />
                <span>Hapus</span>
              </Button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus File Modul?"
        description={`"${deleteTarget?.displayName ?? ''}" akan dihapus dari indeks PostgreSQL.`}
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
