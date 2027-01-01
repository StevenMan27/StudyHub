import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Database,
  Download,
  LogOut,
  Shield,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { ActivityLogItem } from '../types';
import { useAuth } from '../features/auth/AuthContext';
import { apiFetch } from '../features/api/apiClient';
import { useTheme } from '../features/theme/ThemeProvider';
import { useLanguage } from '../features/i18n/LanguageContext';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { Badge, Button, EmptyState } from '../components/ui/Primitives';

interface ServerProgressResponse {
  completedModules: Record<string, boolean>;
  practiceChecklist: Record<string, boolean>;
  activities: ActivityLogItem[];
}

export default function AccountPage() {
  const navigate = useNavigate();
  const { user, hasAdminSession, isBackendOnline, logoutUser, syncPreferences } = useAuth();
  const { themeId } = useTheme();
  const { currentCode } = useLanguage();

  const [data, setData] = useState<ServerProgressResponse | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isBackendOnline) return;
    let active = true;
    apiFetch<ServerProgressResponse>('/api/progress')
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData(null);
      });
    return () => {
      active = false;
    };
  }, [user, isBackendOnline]);

  if (!user) {
    return (
      <div className="portal-container pt-28">
        <div className="glass-surface panel-enter mx-auto max-w-lg rounded-[28px] p-8 text-center">
          <Badge variant="warning">Belum Masuk</Badge>
          <h1 className="mt-3 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Akun & Riwayat Aktivitas
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Masuk terlebih dahulu untuk melihat sinkronisasi progres, tema pilihan, dan linimasa aktivitas Anda dari PostgreSQL.
          </p>
          <Link
            to="/login"
            className="btn-press mt-6 inline-flex min-h-[46px] items-center rounded-xl px-6 text-sm font-bold"
            style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            Masuk / Daftar Akun
          </Link>
        </div>
      </div>
    );
  }

  const completedMods = data ? Object.values(data.completedModules).filter(Boolean).length : 0;
  const completedChk = data ? Object.values(data.practiceChecklist).filter(Boolean).length : 0;

  const handleSyncPrefs = async () => {
    await syncPreferences({ themeId, languageCode: currentCode });
    setSyncNotice('Tema dan bahasa aktif berhasil disinkronkan ke server.');
    window.setTimeout(() => setSyncNotice(null), 3200);
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  const eventIcon = (type: ActivityLogItem['eventType']) => {
    if (type === 'download') return <Download size={15} aria-hidden="true" />;
    if (type === 'module_completed' || type === 'checklist_toggled') {
      return <CheckCircle2 size={15} aria-hidden="true" />;
    }
    if (type === 'quiz_submitted' || type === 'quiz_started') {
      return <Sparkles size={15} aria-hidden="true" />;
    }
    return <Activity size={15} aria-hidden="true" />;
  };

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Akun Saya' }]} />

      <section className="glass-surface panel-enter mb-6 rounded-[28px] p-6 md:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <span
              className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border"
              style={{
                background: 'var(--accent-soft-bg)',
                color: 'var(--accent-soft-fg)',
                borderColor: 'var(--glass-specular)',
              }}
            >
              <UserCheck size={26} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="status-dot-live inline-block h-1.5 w-1.5 rounded-full" style={{ background: 'currentColor' }} />
                    Tersinkron PostgreSQL
                  </span>
                </Badge>
                <Badge variant="neutral">{user.role === 'admin' ? 'Akun Admin' : 'Pengguna'}</Badge>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
                {user.fullName}
              </h1>
              <p className="text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {hasAdminSession && (
              <Link
                to="/admin"
                className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-bold"
                style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                <Shield size={15} aria-hidden="true" />
                <span>Dashboard Admin</span>
              </Link>
            )}
            <Button variant="secondary" onClick={() => void handleSyncPrefs()}>
              <Database size={15} aria-hidden="true" />
              <span>Simpan Tema & Bahasa</span>
            </Button>
            <Button variant="danger" onClick={() => void handleLogout()}>
              <LogOut size={15} aria-hidden="true" />
              <span>Keluar</span>
            </Button>
          </div>
        </div>

        {syncNotice && (
          <p
            role="status"
            className="mt-4 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
            style={{ background: 'var(--success-bg)', color: 'var(--success-fg)' }}
          >
            {syncNotice}
          </p>
        )}
      </section>

      <section className="panel-enter-d1 mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        <div className="solid-card rounded-[20px] p-5">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Modul Selesai (Server)
          </p>
          <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={completedMods} />
          </p>
        </div>
        <div className="solid-card rounded-[20px] p-5">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Checklist Praktikum
          </p>
          <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={completedChk} />
          </p>
        </div>
        <div className="solid-card col-span-2 rounded-[20px] p-5 md:col-span-1">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Aktivitas Tercatat
          </p>
          <p className="mt-2 text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={data?.activities.length ?? 0} />
          </p>
        </div>
      </section>

      <section className="solid-card panel-enter-d2 rounded-[24px] p-5 md:p-6">
        <h2 className="mb-4 text-base font-extrabold md:text-lg" style={{ color: 'var(--text-primary)' }}>
          Linimasa Aktivitas Terbaru
        </h2>

        {!data || data.activities.length === 0 ? (
          <EmptyState
            badge="Belum Ada Aktivitas"
            title="Riwayat aktivitas server masih kosong"
            description="Mulai baca modul teori, centang checklist praktikum, atau kerjakan kuis agar aktivitas Anda tercatat otomatis di database."
            actionLabel="Jelajahi Mata Kuliah"
            actionTo="/courses"
          />
        ) : (
          <ol className="space-y-2.5">
            {data.activities.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border p-3.5"
                style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-divider)' }}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)' }}
                  >
                    {eventIcon(item.eventType)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </p>
                    <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {new Date(item.createdAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
                <Badge variant="neutral">{item.eventType.replace('_', ' ')}</Badge>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
