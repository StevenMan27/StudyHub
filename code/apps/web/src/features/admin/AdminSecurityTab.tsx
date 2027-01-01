import { useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import type { SecurityLogItem } from '../../types';
import { apiFetch } from '../api/apiClient';
import { FilterChips } from '../../components/animations/FilterChips';
import { Badge, Button } from '../../components/ui/Primitives';

type SeverityFilter = 'all' | 'info' | 'warn' | 'critical';

export function AdminSecurityTab() {
  const [severity, setSeverity] = useState<SeverityFilter>('all');
  const [logs, setLogs] = useState<SecurityLogItem[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const q = severity === 'all' ? '' : `?severity=${severity}`;
      const res = await apiFetch<{ logs: SecurityLogItem[] }>(`/api/admin/security-logs${q}`);
      setLogs(res.logs);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [severity]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips<SeverityFilter>
          layoutGroupId="admin-security-severity"
          ariaLabel="Filter tingkat keparahan log keamanan"
          value={severity}
          onChange={setSeverity}
          options={[
            { id: 'all', label: 'Semua' },
            { id: 'info', label: 'Info' },
            { id: 'warn', label: 'Warn' },
            { id: 'critical', label: 'Critical' },
          ]}
        />
        <Button variant="secondary" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw size={14} aria-hidden="true" />
          <span>Muat Ulang</span>
        </Button>
      </div>

      <div className="space-y-2">
        {logs.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Tidak ada catatan keamanan pada filter ini.
          </p>
        ) : (
          logs.map((log) => (
            <article
              key={log.id}
              className="solid-card flex flex-col justify-between gap-2 rounded-2xl p-4 sm:flex-row sm:items-start"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      log.severity === 'critical'
                        ? 'error'
                        : log.severity === 'warn'
                          ? 'warning'
                          : 'info'
                    }
                  >
                    {log.severity}
                  </Badge>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                    {log.severity === 'critical' && <ShieldAlert size={13} aria-hidden="true" />}
                    {log.eventType}
                  </span>
                </div>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Akun/Percobaan: <span className="font-mono">{log.emailAttempt ?? '-'}</span> · IP: <span className="font-mono">{log.ipAddress}</span>
                </p>
                {log.details && Object.keys(log.details).length > 0 && (
                  <p className="mt-1 truncate font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {JSON.stringify(log.details)}
                  </p>
                )}
              </div>
              <span className="shrink-0 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {new Date(log.createdAt).toLocaleString('id-ID')}
              </span>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
