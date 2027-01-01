import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import type { SemesterItem, SemesterStatus } from '../../types';
import { apiFetch } from '../api/apiClient';
import { Badge, Button } from '../../components/ui/Primitives';

interface CourseRow {
  slug: string;
  semesterNumber: number;
  acronym: string;
  code: string;
  title: string;
  category: 'coding' | 'non-coding';
  activeWeeks: number[];
}

export function AdminCatalogTab() {
  const [semesters, setSemesters] = useState<SemesterItem[]>([]);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const [semRes, cRes] = await Promise.all([
      apiFetch<{ semesters: SemesterItem[] }>('/api/semesters'),
      apiFetch<{ courses: CourseRow[] }>('/api/courses'),
    ]);
    setSemesters(semRes.semesters);
    setCourses(cRes.courses);
  };

  useEffect(() => {
    void load().catch(() => {});
  }, []);

  const updateSemester = async (s: SemesterItem) => {
    await apiFetch(`/api/admin/semesters/${s.number}`, {
      method: 'PATCH',
      body: JSON.stringify({
        title: s.title,
        subtitle: s.subtitle,
        status: s.status,
        accentHue: s.accentHue,
      }),
    });
    setMsg(`Semester ${s.number} berhasil diperbarui.`);
    window.setTimeout(() => setMsg(null), 2800);
    await load();
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div
          role="status"
          className="rounded-xl px-4 py-2.5 text-xs font-semibold"
          style={{ background: 'var(--success-bg)', color: 'var(--success-fg)' }}
        >
          {msg}
        </div>
      )}

      <section>
        <h3 className="mb-3 text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
          Konfigurasi Semester 1 sampai 8
        </h3>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {semesters.map((s) => (
            <div key={s.number} className="solid-card rounded-[20px] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-extrabold"
                    style={{ background: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)' }}
                  >
                    S{s.number}
                  </span>
                  <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {s.title}
                  </span>
                </div>
                <Badge variant={s.status === 'active' ? 'success' : 'neutral'}>
                  {s.courseCount} matkul
                </Badge>
              </div>

              <input
                value={s.subtitle}
                onChange={(e) =>
                  setSemesters((prev) =>
                    prev.map((x) => (x.number === s.number ? { ...x, subtitle: e.target.value } : x)),
                  )
                }
                aria-label={`Subjudul Semester ${s.number}`}
                className="min-h-[40px] w-full rounded-xl border px-3 text-xs"
                style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
              />

              <div className="flex items-center gap-2">
                <select
                  value={s.status}
                  onChange={(e) =>
                    setSemesters((prev) =>
                      prev.map((x) =>
                        x.number === s.number ? { ...x, status: e.target.value as SemesterStatus } : x,
                      ),
                    )
                  }
                  aria-label={`Status Semester ${s.number}`}
                  className="min-h-[40px] flex-1 rounded-xl border px-3 text-xs font-semibold"
                  style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-control)', color: 'var(--text-primary)' }}
                >
                  <option value="active">Aktif</option>
                  <option value="upcoming">Segera Hadir</option>
                  <option value="archived">Arsip</option>
                </select>
                <Button variant="primary" onClick={() => void updateSemester(s)}>
                  <Save size={14} aria-hidden="true" />
                  <span>Simpan</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="solid-card rounded-[24px] p-5">
        <h3 className="mb-3 text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
          Daftar Mata Kuliah Terdaftar ({courses.length})
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {courses.map((c) => (
            <div
              key={c.slug}
              className="rounded-xl border p-3.5"
              style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-divider)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  {c.acronym}
                </span>
                <div className="flex gap-1.5">
                  <Badge variant={c.category === 'coding' ? 'accent' : 'neutral'}>{c.category}</Badge>
                  <Badge variant="info">S{c.semesterNumber}</Badge>
                </div>
              </div>
              <p className="mt-1 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {c.title}
              </p>
              <p className="mt-0.5 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {c.code} · {c.activeWeeks.length} minggu aktif
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
