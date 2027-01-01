import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Check, Globe, Palette, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { THEMES } from '../theme/themes.registry';
import { useTheme } from '../theme/ThemeProvider';
import { useLanguage } from '../i18n/LanguageContext';
import { MoodToggle } from './MoodToggle';

export function SettingsSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const { themeId, setTheme } = useTheme();
  const { languages, currentCode, currentMeta, setLanguage, isSwitching } = useLanguage();
  const [themeTab, setThemeTab] = useState<'all' | 'light' | 'sunset' | 'dark'>('all');
  const [mobileSection, setMobileSection] = useState<'themes' | 'languages'>('themes');
  const [langQuery, setLangQuery] = useState('');

  useEffect(() => {
    if (!open) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.dispatchEvent(new CustomEvent('sem3-scroll-lock', { detail: true }));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.dispatchEvent(new CustomEvent('sem3-scroll-lock', { detail: false }));
    };
  }, [open, onClose]);

  const filteredThemes = useMemo(() => {
    if (themeTab === 'all') return THEMES;
    return THEMES.filter((item) => item.mood === themeTab);
  }, [themeTab]);

  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter(
      (lang) =>
        lang.nativeName.toLowerCase().includes(q) ||
        lang.englishName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q),
    );
  }, [languages, langQuery]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.settingsTitle')}
          data-lenis-prevent
        >
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.18 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ background: 'rgba(15, 23, 42, 0.40)', backdropFilter: 'blur(5px)' }}
          />

          {/* Centered Modal: 1 col tabbed on mobile, 2 cols side-by-side on desktop (md+) */}
          <motion.div
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translateY(14px) scale(0.96)' }
            }
            animate={
              reduced
                ? { opacity: 1 }
                : { opacity: 1, transform: 'translateY(0px) scale(1)' }
            }
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translateY(10px) scale(0.96)' }
            }
            transition={{ duration: reduced ? 0.01 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="glass-surface relative z-10 flex max-h-[78dvh] w-full max-w-[400px] flex-col overflow-hidden rounded-[24px] md:h-[min(600px,82dvh)] md:max-h-[82dvh] md:max-w-[820px] md:rounded-[26px]"
            style={{ background: 'var(--bg-surface)' }}
            data-lenis-prevent
          >
            {/* Header */}
            <div
              className="flex shrink-0 items-start justify-between gap-3 border-b px-5 py-4"
              style={{ borderColor: 'var(--border-divider)' }}
            >
              <div>
                <h2 className="text-base font-extrabold md:text-lg" style={{ color: 'var(--text-primary)' }}>
                  {t('nav.settingsTitle')}
                </h2>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {t('settings.subtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pengaturan"
                className="btn-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  borderColor: 'var(--border-control)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Mobile Section Switcher (< md): gives all 15 themes generous breathing room */}
            <div
              className="grid shrink-0 grid-cols-2 gap-1.5 border-b px-4 py-2.5 md:hidden"
              style={{ borderColor: 'var(--border-divider)', background: 'var(--bg-subtle)' }}
              role="tablist"
              aria-label="Bagian pengaturan"
            >
              <button
                role="tab"
                type="button"
                aria-selected={mobileSection === 'themes'}
                onClick={() => setMobileSection('themes')}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors"
                style={{
                  background: mobileSection === 'themes' ? 'var(--bg-surface)' : 'transparent',
                  color: mobileSection === 'themes' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: mobileSection === 'themes' ? 'var(--shadow-subtle)' : 'none',
                }}
              >
                <Palette size={14} aria-hidden="true" />
                Tema ({THEMES.length})
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={mobileSection === 'languages'}
                onClick={() => setMobileSection('languages')}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors"
                style={{
                  background: mobileSection === 'languages' ? 'var(--bg-surface)' : 'transparent',
                  color: mobileSection === 'languages' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: mobileSection === 'languages' ? 'var(--shadow-subtle)' : 'none',
                }}
              >
                <Globe size={14} aria-hidden="true" />
                Bahasa (100)
              </button>
            </div>

            {/* Body: 2 Columns side-by-side on desktop (md+), single active tab on mobile */}
            <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12">
              {/* LEFT COLUMN: 15 Color Themes + 3-state Celestial Mood Toggle */}
              <section
                aria-labelledby="settings-themes-heading"
                className={`min-h-0 overflow-hidden flex-col border-b p-5 md:col-span-7 md:flex md:border-e md:border-b-0 ${
                  mobileSection === 'themes' ? 'flex' : 'hidden'
                }`}
                style={{ borderColor: 'var(--border-divider)' }}
              >
                <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
                  <h3
                    id="settings-themes-heading"
                    className="inline-flex items-center gap-2 text-sm font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Palette size={16} aria-hidden="true" />
                    {t('settings.themesHeading')}
                  </h3>
                  <MoodToggle />
                </div>

                {/* Filter mode tabs: All (24) | Light (10) | Sunset (4) | Dark (10) */}
                <div
                  className="mb-3 grid shrink-0 grid-cols-4 gap-1 rounded-xl p-1"
                  style={{ background: 'var(--bg-subtle)' }}
                >
                  {(
                    [
                      ['all', `Semua (${THEMES.length})`],
                      ['light', t('settings.lightMode')],
                      ['sunset', t('settings.sunsetMode')],
                      ['dark', t('settings.darkMode')],
                    ] as const
                  ).map(([id, label]) => {
                    const active = themeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setThemeTab(id)}
                        className="min-h-[36px] rounded-lg px-1.5 text-[11px] font-semibold transition-colors sm:text-xs"
                        style={{
                          background: active ? 'var(--bg-surface)' : 'transparent',
                          color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                          boxShadow: active ? 'var(--shadow-subtle)' : 'none',
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Independently scrollable theme grid */}
                <div
                  data-lenis-prevent
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain pe-1"
                  style={{ WebkitOverflowScrolling: 'touch' }}
                >
                  <div className="grid grid-cols-2 gap-2 pb-1">
                    {filteredThemes.map((item) => {
                      const active = item.id === themeId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTheme(item.id)}
                          aria-pressed={active}
                          className="btn-press flex min-h-[54px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start"
                          style={{
                            borderColor: active ? 'var(--accent)' : 'var(--border-divider)',
                            background: active ? 'var(--accent-soft-bg)' : 'var(--bg-surface)',
                            color: active ? 'var(--accent-soft-fg)' : 'var(--text-primary)',
                          }}
                        >
                          <span className="min-w-0">
                            <span className="mb-1 flex items-center gap-1.5">
                              {item.swatches.map((hex, i) => (
                                <span
                                  key={`${item.id}-sw-${i}`}
                                  className="inline-block h-3 w-3 rounded-full border"
                                  style={{ backgroundColor: hex, borderColor: 'rgba(100,116,139,0.45)' }}
                                  aria-hidden="true"
                                />
                              ))}
                            </span>
                            <span className="block truncate text-xs font-bold">{item.name}</span>
                          </span>
                          {active && <Check size={15} aria-hidden="true" className="shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* RIGHT COLUMN: Top 100 World Languages */}
              <section
                aria-labelledby="settings-lang-heading"
                className={`min-h-0 overflow-hidden flex-col p-5 md:col-span-5 md:flex ${
                  mobileSection === 'languages' ? 'flex' : 'hidden'
                }`}
              >
                <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
                  <h3
                    id="settings-lang-heading"
                    className="inline-flex items-center gap-2 text-sm font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Globe size={16} aria-hidden="true" />
                    {t('settings.languageHeading')}
                  </h3>
                  <span className="font-mono text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                    {isSwitching ? '...' : `${currentMeta.code.toUpperCase()} (${currentMeta.dir.toUpperCase()})`}
                  </span>
                </div>

                <label className="relative mb-3 block shrink-0">
                  <span className="sr-only">{t('settings.languageSearchPlaceholder')}</span>
                  <Search
                    size={15}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3.5"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    type="search"
                    value={langQuery}
                    onChange={(e) => setLangQuery(e.target.value)}
                    placeholder={t('settings.languageSearchPlaceholder')}
                    className="min-h-[44px] w-full rounded-xl border ps-10 pe-3 text-sm"
                    style={{
                      background: 'var(--bg-subtle)',
                      borderColor: 'var(--border-control)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </label>

                <div
                  data-lenis-prevent
                  className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain rounded-xl border p-1.5"
                  style={{
                    borderColor: 'var(--border-divider)',
                    background: 'var(--bg-subtle)',
                    WebkitOverflowScrolling: 'touch',
                  }}
                >
                  {filteredLanguages.length === 0 ? (
                    <p className="py-6 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {t('settings.noLanguageMatch')}
                    </p>
                  ) : (
                    filteredLanguages.map((lang) => {
                      const active = lang.code === currentCode;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            void setLanguage(lang.code);
                          }}
                          className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-start text-xs transition-colors"
                          style={{
                            background: active ? 'var(--accent-soft-bg)' : 'transparent',
                            color: active ? 'var(--accent-soft-fg)' : 'var(--text-primary)',
                          }}
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-bold">{lang.nativeName}</span>
                            <span className="block truncate opacity-80">
                              {lang.englishName} ({lang.code})
                            </span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px]">
                            {lang.dir === 'rtl' && (
                              <span
                                className="rounded px-1.5 py-0.5 font-bold"
                                style={{ background: 'var(--info-bg)', color: 'var(--info-fg)' }}
                              >
                                RTL
                              </span>
                            )}
                            {active && <Check size={14} aria-hidden="true" />}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
