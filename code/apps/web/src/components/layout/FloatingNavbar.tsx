import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Settings, Shield, UserCheck, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CssSearchBar } from '../../features/search/CssSearchBar';
import { SettingsSheet } from '../../features/settings/SettingsSheet';
import { useAuth } from '../../features/auth/AuthContext';
import { BrandMark } from '../ui/BrandMark';
import { LiquidGooeyNav } from './LiquidGooeyNav';

export function FloatingNavbar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { user, hasAdminSession } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const hideMobileBottomBar = pathname.startsWith('/quiz/play/');
  const accountTarget = user ? '/account' : hasAdminSession ? '/admin' : '/login';
  const accountLabel = user
    ? `Akun ${user.fullName}`
    : hasAdminSession
      ? 'Dashboard Admin'
      : 'Masuk Akun';

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t('nav.skipToContent')}
      </a>

      {/* Desktop Floating Pill Liquid Glass Navbar (centered at top) */}
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-50 hidden px-4 lg:block">
        <div
          className="glass-bar pointer-events-auto mx-auto flex h-[66px] max-w-[1180px] items-center justify-between gap-3 rounded-full px-3"
        >
          {/* Brand Logo */}
          <Link
            to="/"
            className="btn-press flex shrink-0 items-center gap-2.5 rounded-full pe-2"
          >
            <BrandMark size={40} rounded="rounded-full" />
            <span className="sr-only xl:not-sr-only xl:block">
              <span className="block text-sm font-extrabold leading-tight" style={{ color: 'var(--text-primary)' }}>
                {t('brand.short')}
              </span>
              <span className="block text-[11px] leading-tight" style={{ color: 'var(--text-secondary)' }}>
                {t('brand.tagline')}
              </span>
            </span>
          </Link>

          {/* Center 5-item Liquid Gooey Navigation */}
          <div className="shrink-0">
            <LiquidGooeyNav variant="desktop-top" />
          </div>

          {/* Right: Pure CSS :focus-within Search + Account/Admin + Unified Settings */}
          <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
            <CssSearchBar />
            {hasAdminSession && (
              <Link
                to="/admin"
                aria-label="Dashboard Admin"
                title="Dashboard Admin"
                className="btn-press inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border"
                style={{
                  background: 'var(--warning-bg)',
                  color: 'var(--warning-fg)',
                  borderColor: 'var(--glass-specular)',
                }}
              >
                <Shield size={18} aria-hidden="true" />
              </Link>
            )}
            <Link
              to={accountTarget}
              aria-label={accountLabel}
              title={accountLabel}
              className="btn-press inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border"
              style={{
                background: user ? 'var(--success-bg)' : 'var(--bg-surface)',
                color: user ? 'var(--success-fg)' : 'var(--text-primary)',
                borderColor: 'var(--glass-specular)',
              }}
            >
              {user ? <UserCheck size={18} aria-hidden="true" /> : <UserRound size={18} aria-hidden="true" />}
            </Link>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t('nav.settingsTitle')}
              title={t('nav.settingsTitle')}
              className="btn-press inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border transition-transform duration-300 hover:rotate-45"
              style={{
                background: 'var(--accent-soft-bg)',
                color: 'var(--accent-soft-fg)',
                borderColor: 'var(--glass-specular)',
              }}
            >
              <Settings size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Floating Top Bar (Logo + Pure CSS Search + Account + 1 Settings Button) */}
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 lg:hidden">
        <div className="glass-bar pointer-events-auto mx-auto flex h-[56px] w-full max-w-[560px] items-center gap-1.5 rounded-full px-2">
          <Link
            to="/"
            className="btn-press shrink-0 rounded-full"
            aria-label={`SH ${t('brand.name')}`}
          >
            <BrandMark size={38} rounded="rounded-full" />
          </Link>

          <CssSearchBar expandedDefault className="max-w-none flex-1" />

          <Link
            to={accountTarget}
            aria-label={accountLabel}
            title={accountLabel}
            className="btn-press inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border"
            style={{
              background: user ? 'var(--success-bg)' : 'var(--bg-surface)',
              color: user ? 'var(--success-fg)' : 'var(--text-primary)',
              borderColor: 'var(--glass-specular)',
            }}
          >
            {user ? <UserCheck size={17} aria-hidden="true" /> : <UserRound size={17} aria-hidden="true" />}
          </Link>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={t('nav.settingsTitle')}
            title={t('nav.settingsTitle')}
            className="btn-press inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border transition-transform duration-300 hover:rotate-45"
            style={{
              background: 'var(--accent-soft-bg)',
              color: 'var(--accent-soft-fg)',
              borderColor: 'var(--glass-specular)',
            }}
          >
            <Settings size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Floating Pill Bar (5 menu items with Gooey Liquid Droplet animation) */}
      {!hideMobileBottomBar && (
        <div
          className="pointer-events-none fixed inset-x-0 z-50 px-3 lg:hidden"
          style={{ bottom: 'calc(12px + env(safe-area-inset-bottom))' }}
        >
          <div className="pointer-events-auto">
            <LiquidGooeyNav variant="mobile-bottom" />
          </div>
        </div>
      )}

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
