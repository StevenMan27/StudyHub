import { useEffect, useState } from 'react';
import { LockOpen, ShieldAlert, UserCheck, UserX } from 'lucide-react';
import type { AdminQuizSubmissionItem, AdminUserItem } from '../../types';
import { apiFetch } from '../api/apiClient';
import { FilterChips } from '../../components/animations/FilterChips';
import { Badge, Button } from '../../components/ui/Primitives';

type SubTab = 'users' | 'quizzes';

export function AdminUsersTab() {
  const [tab, setTab] = useState<SubTab>('users');
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [logs, setLogs] = useState<AdminQuizSubmissionItem[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const [uRes, qRes] = await Promise.all([
      apiFetch<{ users: AdminUserItem[] }>('/api/admin/users'),
      apiFetch<{ logs: AdminQuizSubmissionItem[] }>('/api/admin/quiz-logs'),
    ]);
    setUsers(uRes.users);
    setLogs(qRes.logs);
  };

  useEffect(() => {
    void load().catch(() => {});
  }, []);

  const updateUserStatus = async (u: AdminUserItem, status: 'active' | 'suspended', unlock = false) => {
    try {
      await apiFetch(`/api/admin/users/${u.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, unlock }),
      });
      setMsg(`Status ${u.email} diperbarui menjadi ${status}${unlock ? ' (kunci brute-force dibuka)' : ''}.`);
      window.setTimeout(() => setMsg(null), 3000);
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Gagal memperbarui status pengguna.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips<SubTab>
          layoutGroupId="admin-users-subtab"
          ariaLabel="Sub-menu pengguna dan kuis"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'users', label: 'Daftar Pengguna', count: users.length },
            { id: 'quizzes', label: 'Log Submit Kuis', count: logs.length },
          ]}
        />
      </div>

      {msg && (
        <p
          role="status"
          className="rounded-xl px-4 py-2.5 text-xs font-semibold"
          style={{ background: 'var(--info-bg)', color: 'var(--info-fg)' }}
        >
          {msg}
        </p>
      )}

      {tab === 'users' ? (
        <div className="space-y-2.5">
          {users.map((u) => {
            const isLocked = Boolean(u.lockedUntil && new Date(u.lockedUntil).getTime() > Date.now());
            return (
              <div
                key={u.id}
                className="solid-card flex flex-col justify-between gap-3 rounded-2xl p-4 md:flex-row md:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={u.role === 'admin' ? 'warning' : 'neutral'}>{u.role}</Badge>
                    <Badge variant={u.status === 'active' ? 'success' : 'error'}>{u.status}</Badge>
                    {isLocked && <Badge variant="error">Terkunci</Badge>}
                  </div>
                  <p className="mt-1.5 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {u.fullName}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {u.email} · {u.completedModulesCount} modul selesai · {u.submittedQuizzesCount} kuis submit
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(isLocked || u.failedAttempts > 0) && (
                    <Button variant="secondary" size="sm" onClick={() => void updateUserStatus(u, 'active', true)}>
                      <LockOpen size={13} aria-hidden="true" />
                      <span>Buka Kunci</span>
                    </Button>
                  )}
                  {u.status === 'active' ? (
                    <Button variant="danger" size="sm" onClick={() => void updateUserStatus(u, 'suspended')}>
                      <UserX size={13} aria-hidden="true" />
                      <span>Tangguhkan</span>
                    </Button>
                  ) : (
                    <Button variant="primary" size="sm" onClick={() => void updateUserStatus(u, 'active', true)}>
                      <UserCheck size={13} aria-hidden="true" />
                      <span>Aktifkan</span>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">
          {logs.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Belum ada log pengerjaan kuis yang masuk ke server.
            </p>
          ) : (
            logs.map((row) => (
              <div
                key={row.sessionId}
                className="solid-card flex flex-col justify-between gap-3 rounded-2xl p-4 md:flex-row md:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={row.status === 'submitted' ? 'success' : 'warning'}>
                      {row.status === 'submitted' ? `Skor ${row.scorePercent ?? 0}%` : 'Berlangsung'}
                    </Badge>
                    <Badge variant="neutral">{row.difficulty.replace('_', ' ')}</Badge>
                    {row.focusLossCount > 0 && (
                      <Badge variant="error">
                        <span className="inline-flex items-center gap-1">
                          <ShieldAlert size={12} aria-hidden="true" />
                          Fokus hilang {row.focusLossCount}x
                        </span>
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1.5 truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {row.title}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {row.userName} ({row.userEmail ?? 'anon'}) · {row.correctCount}/{row.totalCount} benar
                  </p>
                </div>
                <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {new Date(row.submittedAt ?? row.startedAt).toLocaleString('id-ID')}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
