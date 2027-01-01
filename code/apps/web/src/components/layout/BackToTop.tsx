import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

export function BackToTop({ onScrollTop }: { onScrollTop: () => void }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(ratio);
      setVisible(scrollTop > 280);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]);

  if (!visible) return null;

  const r = 20.5;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - progress);
  const bottomClass = pathname.startsWith('/quiz/play/')
    ? 'bottom-5 lg:bottom-6'
    : 'bottom-[calc(96px+env(safe-area-inset-bottom))] lg:bottom-6';

  return (
    <button
      type="button"
      onClick={onScrollTop}
      aria-label={t('nav.backToTop')}
      className={`btn-press fixed end-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border-0 p-0 lg:end-6 ${bottomClass}`}
      style={{
        background: 'var(--glass-bar-bg)',
        backdropFilter: 'var(--glass-blur)',
        WebkitBackdropFilter: 'var(--glass-blur)',
        boxShadow: 'var(--shadow-elevated)',
        color: 'var(--text-primary)',
      }}
    >
      <svg
        viewBox="0 0 48 48"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="var(--border-divider)"
          strokeWidth="2.5"
        />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.8"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 24 24)"
        />
      </svg>
      <ArrowUp size={18} strokeWidth={2.2} aria-hidden="true" />
    </button>
  );
}
