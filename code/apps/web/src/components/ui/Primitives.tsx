import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type BadgeVariant = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'error';

export function Badge({ children, variant = 'neutral', className = '' }: { children: ReactNode; variant?: BadgeVariant; className?: string }) {
  const styles: Record<BadgeVariant, { bg: string; fg: string }> = {
    neutral: { bg: 'var(--bg-subtle)', fg: 'var(--text-secondary)' },
    accent: { bg: 'var(--accent-soft-bg)', fg: 'var(--accent-soft-fg)' },
    info: { bg: 'var(--info-bg)', fg: 'var(--info-fg)' },
    success: { bg: 'var(--success-bg)', fg: 'var(--success-fg)' },
    warning: { bg: 'var(--warning-bg)', fg: 'var(--warning-fg)' },
    error: { bg: 'var(--error-bg)', fg: 'var(--error-fg)' },
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-none ${className}`}
      style={{ background: styles[variant].bg, color: styles[variant].fg }}
    >
      {children}
    </span>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ variant = 'primary', size = 'md', className = '', style, ...props }: ButtonProps) {
  const sizeClass =
    size === 'sm'
      ? 'min-h-[40px] px-3.5 text-xs rounded-lg'
      : size === 'lg'
        ? 'min-h-[50px] px-6 text-sm rounded-xl'
        : 'min-h-[44px] px-4.5 text-sm rounded-xl';

  const variantStyle =
    variant === 'primary'
      ? { background: 'var(--cta-bg)', color: 'var(--cta-fg)', border: '1px solid transparent' }
      : variant === 'accent'
        ? { background: 'var(--accent)', color: 'var(--accent-fg)', border: '1px solid transparent' }
        : variant === 'danger'
          ? { background: 'var(--error-bg)', color: 'var(--error-fg)', border: '1px solid var(--error-fg)' }
          : variant === 'ghost'
            ? { background: 'transparent', color: 'var(--text-primary)', border: '1px solid transparent' }
            : { background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-control)' };

  return (
    <button
      type={props.type ?? 'button'}
      className={`btn-press inline-flex items-center justify-center gap-2 font-semibold disabled:opacity-50 ${sizeClass} ${className}`}
      style={{ ...variantStyle, ...style }}
      {...props}
    />
  );
}

export function EmptyState({
  badge,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: {
  badge?: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-[18px] border border-dashed p-6"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-card)' }}
    >
      {badge && <Badge variant="warning">{badge}</Badge>}
      <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h3>
      <p className="max-w-xl text-sm" style={{ color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="btn-press mt-1 inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold"
          style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <Button size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'rgba(15, 23, 42, 0.48)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-[22px] border p-6"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-card)', boxShadow: 'var(--shadow-elevated)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-modal-title" className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h2>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
