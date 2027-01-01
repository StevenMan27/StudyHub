import { useRef } from 'react';
import type { ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { Link } from 'react-router-dom';

interface MagneticBaseProps {
  children: ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'accent';
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  variant = 'primary',
  strength = 6,
  to,
  onClick,
  ariaLabel,
  type = 'button',
  disabled = false,
}: MagneticBaseProps & {
  to?: string;
  onClick?: () => void;
  ariaLabel?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 18, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 220, damping: 18, mass: 0.5 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || reduced || e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    x.set(Math.max(-strength, Math.min(strength, relX * strength)));
    y.set(Math.max(-strength, Math.min(strength, relY * strength)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  const style =
    variant === 'primary'
      ? { background: 'var(--cta-bg)', color: 'var(--cta-fg)', border: '1px solid transparent' }
      : variant === 'accent'
        ? { background: 'var(--accent)', color: 'var(--accent-fg)', border: '1px solid transparent' }
        : { background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-control)' };

  const sharedClass = `btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold disabled:opacity-55 ${className}`;
  const wrapperClass = className.includes('w-full') ? 'block w-full' : 'inline-block';

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={reduced ? undefined : { x: springX, y: springY }}
      className={wrapperClass}
    >
      {to ? (
        <Link to={to} aria-label={ariaLabel} className={sharedClass} style={style}>
          {children}
        </Link>
      ) : (
        <button
          type={type}
          onClick={onClick}
          aria-label={ariaLabel}
          disabled={disabled}
          className={sharedClass}
          style={style}
        >
          {children}
        </button>
      )}
    </motion.div>
  );
}
