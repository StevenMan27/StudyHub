import { motion, useReducedMotion } from 'motion/react';

export interface FilterChipOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  layoutGroupId,
  ariaLabel,
  className = '',
}: {
  options: FilterChipOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutGroupId: string;
  ariaLabel: string;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center gap-2 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className="btn-press relative inline-flex min-h-[42px] items-center justify-center rounded-full border px-4 text-xs font-semibold md:text-sm"
            style={{
              borderColor: active ? 'var(--accent)' : 'var(--border-card)',
              background: active ? 'transparent' : 'var(--bg-surface)',
              color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
            }}
          >
            {active && (
              <motion.span
                layoutId={reduced ? undefined : layoutGroupId}
                transition={{ type: 'spring', duration: 0.32, bounce: 0.14 }}
                className="absolute inset-0 -z-0 rounded-full"
                style={{ background: 'var(--accent)' }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
              {opt.label}
              {typeof opt.count === 'number' && (
                <span className="tabular-nums">({opt.count})</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
