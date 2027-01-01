import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User, WifiOff } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { ApiError } from '../features/api/apiClient';
import { FilterChips } from '../components/animations/FilterChips';
import { MagneticButton } from '../components/animations/MagneticButton';
import { BrandMark } from '../components/ui/BrandMark';
import { Badge } from '../components/ui/Primitives';

type AuthMode = 'login' | 'register';

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, isBackendOnline, loginUser, registerUser } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (user) {
    return (
      <div className="portal-container pt-28 lg:pt-32">
        <div className="glass-surface panel-enter mx-auto max-w-md rounded-[28px] p-8 text-center">
          <Badge variant="success">Sudah Masuk</Badge>
          <h1 className="mt-3 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Halo, {user.fullName}
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Aktivitas belajar, checklist praktikum, dan riwayat kuis Anda tersinkronisasi dengan PostgreSQL.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/account"
              className="btn-press inline-flex min-h-[46px] items-center rounded-xl px-6 text-sm font-bold"
              style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
            >
              Buka Profil & Aktivitas
            </Link>
            <Link
              to="/courses"
              className="btn-press inline-flex min-h-[46px] items-center rounded-xl border px-6 text-sm font-semibold"
              style={{
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-control)',
              }}
            >
              Jelajahi Matkul
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await loginUser(email, password);
      } else {
        await registerUser(fullName, email, password);
      }
      navigate('/account');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Terjadi kesalahan saat menghubungi server.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden pt-24 pb-12 lg:pt-32">
      {/* Ambient Liquid Glass Orbs */}
      <div
        aria-hidden="true"
        className="auth-orb-a pointer-events-none absolute -top-12 left-[8%] h-72 w-72 rounded-full blur-3xl"
        style={{ background: 'var(--mesh-1)', opacity: 0.75 }}
      />
      <div
        aria-hidden="true"
        className="auth-orb-b pointer-events-none absolute right-[6%] bottom-8 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'var(--mesh-2)', opacity: 0.75 }}
      />

      <div className="portal-container relative z-10">
        <div className="mx-auto max-w-[460px]">
          <div className="glass-surface glass-shine panel-enter rounded-[30px] p-6 sm:p-8">
            <div className="mb-6 flex flex-col items-center text-center">
              <BrandMark size={48} rounded="rounded-2xl" />
              <h1 className="mt-4 text-2xl font-extrabold sm:text-[26px]" style={{ color: 'var(--text-primary)' }}>
                {mode === 'login' ? 'Masuk ke StudyHub' : 'Daftar Akun StudyHub'}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                Simpan riwayat belajar, checklist praktikum, tema favorit, dan hasil kuis Anda secara permanen.
              </p>
            </div>

            {!isBackendOnline && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs leading-relaxed"
                style={{
                  background: 'var(--warning-bg)',
                  color: 'var(--warning-fg)',
                  borderColor: 'transparent',
                }}
              >
                <WifiOff size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <p>
                  Server API + PostgreSQL sedang offline (mode pratinjau statis). Anda tetap bisa membaca modul dan mengerjakan kuis lokal tanpa login.
                </p>
              </div>
            )}

            <div className="mb-5 flex justify-center">
              <FilterChips<AuthMode>
                layoutGroupId="auth-mode-switch"
                ariaLabel="Mode autentikasi"
                value={mode}
                onChange={(next) => {
                  setMode(next);
                  setErrorMsg(null);
                }}
                options={[
                  { id: 'login', label: 'Masuk' },
                  { id: 'register', label: 'Daftar Akun' },
                ]}
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 rounded-2xl px-4 py-3 text-xs font-semibold"
                style={{ background: 'var(--error-bg)', color: 'var(--error-fg)' }}
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {mode === 'register' && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                    Nama Lengkap
                  </span>
                  <div className="relative">
                    <User
                      size={16}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
                      style={{ color: 'var(--text-muted)' }}
                    />
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="min-h-[48px] w-full rounded-xl border pr-4 pl-10 text-sm"
                      style={{
                        background: 'var(--bg-canvas)',
                        borderColor: 'var(--border-control)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </label>
              )}

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  Alamat Email
                </span>
                <div className="relative">
                  <Mail
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@contoh.com"
                    className="min-h-[48px] w-full rounded-xl border pr-4 pl-10 text-sm"
                    style={{
                      background: 'var(--bg-canvas)',
                      borderColor: 'var(--border-control)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  Kata Sandi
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
                    minLength={mode === 'register' ? 8 : 1}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Minimal 8 karakter (huruf dan angka)' : 'Masukkan kata sandi'}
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

              <div className="pt-1">
                <MagneticButton
                  type="submit"
                  variant="primary"
                  className="w-full"
                  disabled={submitting || !isBackendOnline}
                >
                  {submitting
                    ? 'Memproses...'
                    : mode === 'login'
                      ? 'Masuk Sekarang'
                      : 'Buat Akun Baru'}
                </MagneticButton>
              </div>
            </form>

            <div
              className="mt-6 flex flex-col items-center justify-between gap-2 border-t pt-5 text-xs sm:flex-row"
              style={{ borderColor: 'var(--border-divider)', color: 'var(--text-secondary)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} aria-hidden="true" style={{ color: 'var(--success-fg)' }} />
                Cookie HttpOnly & Scrypt Hash
              </span>
              <Link
                to="/admin/login"
                className="font-bold underline-offset-2 hover:underline"
                style={{ color: 'var(--accent)' }}
              >
                Portal Administrator
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
