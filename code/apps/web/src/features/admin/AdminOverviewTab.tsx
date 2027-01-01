import { AlertTriangle, BookOpen, Download, ShieldAlert, TrendingUp, Users } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AdminOverviewData } from '../../types';
import { AnimatedCounter } from '../../components/animations/AnimatedCounter';
import { Badge } from '../../components/ui/Primitives';

export function AdminOverviewTab({ data }: { data: AdminOverviewData }) {
  const { kpis } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-3 xl:grid-cols-6">
        <div className="solid-card glass-shine panel-enter rounded-[20px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>Total Pengguna</span>
            <Users size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={kpis.totalUsers} />
          </p>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {kpis.activeUsers} aktif
          </p>
        </div>

        <div className="solid-card glass-shine panel-enter-d1 rounded-[20px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>Mata Kuliah</span>
            <BookOpen size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={kpis.totalCourses} />
          </p>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {kpis.totalQuestions} butir soal
          </p>
        </div>

        <div className="solid-card glass-shine panel-enter-d1 rounded-[20px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>Kuis Selesai</span>
            <TrendingUp size={15} style={{ color: 'var(--success-fg)' }} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={kpis.submittedQuizzes} />
          </p>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Submit resmi
          </p>
        </div>

        <div className="solid-card glass-shine panel-enter-d2 rounded-[20px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>Rata-rata Skor</span>
            <TrendingUp size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={kpis.avgQuizScore} suffix="%" />
          </p>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Penilaian server
          </p>
        </div>

        <div className="solid-card glass-shine panel-enter-d2 rounded-[20px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>Total Unduhan</span>
            <Download size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={kpis.totalDownloadHits} />
          </p>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {kpis.totalDownloads} file terdaftar
          </p>
        </div>

        <div className="solid-card glass-shine panel-enter-d2 rounded-[20px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>Alert 24 Jam</span>
            <ShieldAlert
              size={15}
              style={{ color: kpis.securityWarnings24h > 0 ? 'var(--error-fg)' : 'var(--success-fg)' }}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={kpis.securityWarnings24h} />
          </p>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Warn & critical
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="glass-surface rounded-[24px] p-5 xl:col-span-7">
          <h3 className="mb-1 text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Tren Aktivitas 7 Hari Terakhir
          </h3>
          <p className="mb-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Perbandingan submit kuis, unduhan modul, dan login pengguna.
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.activitySeries} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-divider)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 12,
                    color: 'var(--text-primary)',
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="quizzes" name="Kuis" stroke="var(--accent)" fill="var(--accent-soft-bg)" strokeWidth={2} />
                <Area type="monotone" dataKey="downloads" name="Unduhan" stroke="var(--success-fg)" fill="var(--success-bg)" strokeWidth={2} />
                <Area type="monotone" dataKey="logins" name="Login" stroke="var(--warning-fg)" fill="var(--warning-bg)" strokeWidth={1.8} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-surface rounded-[24px] p-5 xl:col-span-5">
          <h3 className="mb-1 text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Rata-rata Skor per Matkul
          </h3>
          <p className="mb-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Berdasarkan seluruh sesi kuis yang sudah dikumpulkan.
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.courseScores} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-divider)" />
                <XAxis dataKey="acronym" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 12,
                    color: 'var(--text-primary)',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="avgScore" name="Skor (%)" fill="var(--accent)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="solid-card rounded-[24px] p-5">
          <h3 className="mb-3 text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Modul Paling Sering Diunduh
          </h3>
          <div className="space-y-2.5">
            {data.topDownloads.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border p-3"
                style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-divider)' }}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {item.displayName}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {item.courseSlug.toUpperCase()} · Week {item.weekNumber}
                  </p>
                </div>
                <Badge variant="accent">{item.downloadCount}x</Badge>
              </div>
            ))}
          </div>
        </section>

        <section className="solid-card rounded-[24px] p-5">
          <h3 className="mb-3 text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Log Keamanan Terkini
          </h3>
          <div className="space-y-2.5">
            {data.recentAlerts.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Belum ada kejadian keamanan tercatat.
              </p>
            ) : (
              data.recentAlerts.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 rounded-xl border p-3"
                  style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-divider)' }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {log.severity !== 'info' && (
                        <AlertTriangle
                          size={13}
                          style={{ color: log.severity === 'critical' ? 'var(--error-fg)' : 'var(--warning-fg)' }}
                          aria-hidden="true"
                        />
                      )}
                      <p className="truncate font-mono text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        {log.eventType}
                      </p>
                    </div>
                    <p className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {log.emailAttempt ?? 'anon'} · {log.ipAddress}
                    </p>
                  </div>
                  <Badge
                    variant={
                      log.severity === 'critical'
                        ? 'error'
                        : log.severity === 'warn'
                          ? 'warning'
                          : 'neutral'
                    }
                  >
                    {log.severity}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
