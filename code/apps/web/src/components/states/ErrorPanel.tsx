import { Link } from 'react-router-dom';
import { ErrorCrashSvg, ErrorMissingFileSvg, ErrorOfflineSvg } from './ErrorSvgs';

export function ErrorPanel({
  variant,
  title,
  description,
  badge,
  detailText,
  primaryAction,
  secondaryAction,
}: {
  variant: 'crash' | 'offline' | 'missing_file';
  title: string;
  description: string;
  badge: string;
  detailText?: string;
  primaryAction: { label: string; onClick?: () => void; to?: string };
  secondaryAction?: { label: string; onClick?: () => void; to?: string };
}) {
  return (
    <div className="portal-container flex min-h-[62vh] items-center justify-center py-10">
      <section className="glass-surface w-full max-w-2xl rounded-[28px] p-6 text-center md:p-10">
        {variant === 'crash' && <ErrorCrashSvg />}
        {variant === 'offline' && <ErrorOfflineSvg />}
        {variant === 'missing_file' && <ErrorMissingFileSvg />}

        <div className="mt-4 inline-flex items-center rounded-full px-3.5 py-1 font-mono text-xs font-semibold" style={{ background: variant === 'crash' ? 'var(--error-bg)' : variant === 'offline' ? 'var(--warning-bg)' : 'var(--accent-soft-bg)', color: variant === 'crash' ? 'var(--error-fg)' : variant === 'offline' ? 'var(--warning-fg)' : 'var(--accent-soft-fg)' }}>
          {badge}
        </div>
        <h1 className="mt-4 text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {primaryAction.to ? (
            <Link
              to={primaryAction.to}
              className="btn-press inline-flex min-h-[46px] items-center justify-center rounded-xl px-6 text-sm font-bold"
              style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
            >
              {primaryAction.label}
            </Link>
          ) : (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="btn-press inline-flex min-h-[46px] items-center justify-center rounded-xl px-6 text-sm font-bold"
              style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
            >
              {primaryAction.label}
            </button>
          )}
          {secondaryAction &&
            (secondaryAction.to ? (
              <Link
                to={secondaryAction.to}
                className="btn-press inline-flex min-h-[46px] items-center justify-center rounded-xl border px-6 text-sm font-semibold"
                style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-control)' }}
              >
                {secondaryAction.label}
              </Link>
            ) : (
              <button
                type="button"
                onClick={secondaryAction.onClick}
                className="btn-press inline-flex min-h-[46px] items-center justify-center rounded-xl border px-6 text-sm font-semibold"
                style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-control)' }}
              >
                {secondaryAction.label}
              </button>
            ))}
        </div>

        {detailText && (
          <details className="mt-6 rounded-2xl border p-4 text-start" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}>
            <summary className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Detail teknis (opsional)
            </summary>
            <pre className="mt-2 overflow-x-auto font-mono text-xs" style={{ color: 'var(--error-fg)' }}>
              {detailText}
            </pre>
          </details>
        )}
      </section>
    </div>
  );
}
