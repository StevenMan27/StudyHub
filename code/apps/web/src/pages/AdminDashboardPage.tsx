import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  FileCode2,
  FileUp,
  LayoutDashboard,
  LogOut,
  Shield,
  Users,
} from 'lucide-react';
import type { AdminOverviewData } from '../types';
import { useAuth } from '../features/auth/AuthContext';
import { apiFetch } from '../features/api/apiClient';
import { AdminOverviewTab } from '../features/admin/AdminOverviewTab';
import { AdminQuestionsTab } from '../features/admin/AdminQuestionsTab';
import { AdminCatalogTab } from '../features/admin/AdminCatalogTab';
import { AdminDownloadsTab } from '../features/admin/AdminDownloadsTab';
import { AdminUsersTab } from '../features/admin/AdminUsersTab';
import { AdminSecurityTab } from '../features/admin/AdminSecurityTab';
import { Badge, Button } from '../components/ui/Primitives';

type AdminTab = 'overview' | 'questions' | 'catalog' | 'downloads' | 'users' | 'security';

const TABS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'questions', label: 'Bank Soal', icon: FileCode2 },
  { id: 'catalog', label: 'Semester & Matkul', icon: BookOpen },
  { id: 'downloads', label: 'File Modul', icon: FileUp },
  { id: 'users', label: 'Pengguna & Kuis', icon: Users },
  { id: 'security', label: 'Log Keamanan', icon: Shield },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { adminUser, logoutAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      const data = await apiFetch<AdminOverviewData>('/api/admin/overview');
      setOverview(data);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat ringkasan admin.');
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleLogoutAdmin = async () => {
    await logoutAdmin();
    navigate('/');
  };

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <header className="glass-surface panel-enter mb-6 flex flex-col justify-between gap-4 rounded-[28px] p-5 md:flex-row md:items-center md:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="warning">Admin RBAC Aktif</Badge>
            <Badge variant="success">
              <span className="inline-flex items-center gap-1.5">
                <span className="status-dot-live inline-block h-1.5 w-1.5 rounded-full" style={{ background: 'currentColor' }} />
                PostgreSQL 17
              </span>
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
            Konsol Administrator
          </h1>
          <p className="text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
            Masuk sebagai {adminUser?.fullName} ({adminUser?.email}). Setiap aksi sensitif tercatat di audit log keamanan.
          </p>
        </div>

        <Button variant="danger" onClick={() => void handleLogoutAdmin()}>
          <LogOut size={15} aria-hidden="true" />
          <span>Keluar Sesi Admin</span>
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <nav
            aria-label="Navigasi panel admin"
            className="glass-surface sticky top-24 space-y-1.5 rounded-[24px] p-3"
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className="btn-press flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3.5 text-sm font-semibold transition-colors"
                  style={{
                    background: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--accent-fg)' : 'var(--text-primary)',
                  }}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Scrollable Tab Strip */}
        <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden" role="tablist" aria-label="Menu admin">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className="btn-press inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold"
                style={{
                  background: active ? 'var(--accent)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-fg)' : 'var(--text-primary)',
                  borderColor: active ? 'transparent' : 'var(--border-card)',
                }}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Admin Content */}
        <section className="min-w-0 lg:col-span-9">
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-2xl px-4 py-3 text-xs font-semibold"
              style={{ background: 'var(--error-bg)', color: 'var(--error-fg)' }}
            >
              {errorMsg}
            </div>
          )}

          {activeTab === 'overview' && overview && <AdminOverviewTab data={overview} />}
          {activeTab === 'questions' && <AdminQuestionsTab onChanged={() => void loadOverview()} />}
          {activeTab === 'catalog' && <AdminCatalogTab />}
          {activeTab === 'downloads' && <AdminDownloadsTab onChanged={() => void loadOverview()} />}
          {activeTab === 'users' && <AdminUsersTab />}
          {activeTab === 'security' && <AdminSecurityTab />}
        </section>
      </div>
    </div>
  );
}
