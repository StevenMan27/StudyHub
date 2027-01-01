import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldAlert, ShieldCheck, WifiOff } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { ApiError } from '../features/api/apiClient';
import { MagneticButton } from '../components/animations/MagneticButton';
import { Badge } from '../components/ui/Primitives';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { hasAdminSession, isBackendOnline, loginAdmin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (hasAdminSession) {
    return (
      <div className="portal-container pt-28">
        <div className="glass-surface panel-enter mx-auto max-w-md rounded-[28px] p-8 text-center">
          <Badge variant="success">Sesi Admin Aktif</Badge>
          <h1 className="mt-3 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Konsol Administrator Siap
          </h1>
          <Link
            to="/admin"
            className="btn-press mt-6 inline-flex min-h-[46px] items-center rounded-xl px-6 text-sm font-bold"
            style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            Masuk ke Dashboard Admin
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await loginAdmin(email, password);
      navigate('/admin');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Gagal menghubungi gerbang autentikasi administrator.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden pt-24 pb-12 lg:pt-32">
      <div
        aria-hidden="true"
        className="auth-orb-b pointer-events-none absolute -top-10 right-[10%] h-72 w-72 rounded-full blur-3xl"
        style={{ background: 'var(--mesh-3)', opacity: 0.7 }}
      />
      <div className="portal-container relative z-10">
        <div className="mx-auto max-w-[440px]">
          <Link
            to="/login"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Kembali ke login pengguna</span>
          </Link>

          <div className="glass-surface glass-shine panel-enter rounded-[30px] p-6 sm:p-8">
            <div className="mb-6 flex flex-col items-center text-center">
              <span
                className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border"
                style={{
                  background: 'var(--accent-soft-bg)',
                  color: 'var(--accent-soft-fg)',
                  borderColor: 'var(--glass-specular)',
                }}
              >
                <KeyRound size={26} aria-hidden="true" />
              </span>
              <Badge variant="warning" className="mt-4">
                Akses Terbatas RBAC
              </Badge>
              <h1 className="mt-2.5 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                Gerbang Administrator
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                Sesi admin terpisah penuh dari akun pengguna biasa dengan cookie Strict 4 jam dan audit log keamanan.
              </p>
            </div>

            {!isBackendOnline && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-2xl p-3.5 text-xs"
                style={{ background: 'var(--warning-bg)', color: 'var(--warning-fg)' }}
              >
                <WifiOff size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                <p>Server API belum aktif. Jalankan backend Node.js + PostgreSQL untuk mengakses Dashboard Admin.</p>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-2xl px-4 py-3 text-xs font-semibold"
                style={{ background: 'var(--error-bg)', color: 'var(--error-fg)' }}
              >
                <ShieldAlert size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  Email Administrator
                </span>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@semester.local"
                  className="min-h-[48px] w-full rounded-xl border px-4 text-sm"
                  style={{
                    background: 'var(--bg-canvas)',
                    borderColor: 'var(--border-control)',
                    color: 'var(--text-primary)',
                  }}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  Kata Sandi Administrator
                </span>
                <div className="relative">
                  <Lock
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan sandi admin"
                    className="min-h-[48px] w-full rounded-xl border pr-12 pl-10 text-sm"
                    style={{
                      background: 'var(--bg-canvas)',
                      borderColor: 'var(--border-control)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute top-1/2 right-1.5 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              <MagneticButton
                type="submit"
                variant="primary"
                className="w-full"
                disabled={submitting || !isBackendOnline}
              >
                {submitting ? 'Memverifikasi...' : 'Masuk Konsol Admin'}
              </MagneticButton>
            </form>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Badge variant="neutral">HttpOnly Strict</Badge>
              <Badge variant="neutral">Rate Limit 5/mnt</Badge>
              <Badge variant="neutral">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck size={12} aria-hidden="true" />
                  Audit Log
                </span>
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
