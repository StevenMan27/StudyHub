import { useId, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { ThemeId, ThemeMood } from '../../types';
import { useTheme } from '../theme/ThemeProvider';

export type MoodValue = ThemeMood;

const MOODS: Array<{ id: MoodValue; label: string }> = [
  { id: 'light', label: 'Siang (Terang)' },
  { id: 'sunset', label: 'Senja (Hangat)' },
  { id: 'dark', label: 'Malam (Gelap)' },
];

export function MoodToggle() {
  const { themeId, theme, setTheme } = useTheme();
  const reduced = useReducedMotion();
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastLightRef = useRef<ThemeId>(theme.mood === 'light' ? themeId : 'glacier-light');
  const lastSunsetRef = useRef<ThemeId>(theme.mood === 'sunset' ? themeId : 'amber-sunlight');
  const lastDarkRef = useRef<ThemeId>(theme.mood === 'dark' ? themeId : 'midnight-azure');

  if (theme.mood === 'light') lastLightRef.current = themeId;
  else if (theme.mood === 'sunset') lastSunsetRef.current = themeId;
  else lastDarkRef.current = themeId;

  const mood: MoodValue = theme.mood;
  const activeIndex = mood === 'light' ? 0 : mood === 'sunset' ? 1 : 2;
  const knobOffsetX = activeIndex * 46;

  const selectMood = (next: MoodValue, moveFocus = false) => {
    if (next === 'light') {
      setTheme(lastLightRef.current);
    } else if (next === 'sunset') {
      setTheme(lastSunsetRef.current);
    } else {
      setTheme(lastDarkRef.current);
    }
    if (moveFocus) {
      const idx = MOODS.findIndex((m) => m.id === next);
      buttonRefs.current[idx]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: activeIndex + 1,
      ArrowDown: activeIndex + 1,
      ArrowLeft: activeIndex - 1,
      ArrowUp: activeIndex - 1,
      Home: 0,
      End: MOODS.length - 1,
    };
    const rawNext = map[e.key];
    if (rawNext === undefined) return;
    e.preventDefault();
    const wrapped = (rawNext + MOODS.length) % MOODS.length;
    const target = MOODS[wrapped];
    if (target) selectMood(target.id, true);
  };

  const trackBg =
    mood === 'light'
      ? 'linear-gradient(125deg, #ECEEF8 0%, #E2DEFD 52%, #C8BCFB 100%)'
      : mood === 'sunset'
        ? 'linear-gradient(115deg, #534974 0%, #875C7D 34%, #CD7D6D 68%, #EEAA7A 100%)'
        : 'linear-gradient(120deg, #282834 0%, #3B3357 52%, #694EA2 100%)';

  const trackBorder =
    mood === 'light'
      ? 'rgba(184, 188, 226, 0.9)'
      : mood === 'sunset'
        ? 'rgba(252, 217, 182, 0.65)'
        : 'rgba(154, 130, 204, 0.55)';

  const knobBg =
    mood === 'light'
      ? 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #F8FAFF 72%, #E9ECF6 100%)'
      : mood === 'sunset'
        ? 'radial-gradient(circle at 50% 62%, #6B3734 0%, #352030 48%, #191627 100%)'
        : 'radial-gradient(circle at 36% 28%, #221E33 0%, #14131E 56%, #0D0C14 100%)';

  const knobBorder =
    mood === 'light'
      ? 'rgba(255, 255, 255, 0.95)'
      : mood === 'sunset'
        ? 'rgba(253, 227, 200, 0.62)'
        : 'rgba(165, 180, 252, 0.34)';

  const knobShadow =
    mood === 'light'
      ? '0 4px 10px rgba(100, 116, 139, 0.28), 0 1px 2px rgba(15, 23, 42, 0.12)'
      : '0 6px 14px rgba(9, 7, 20, 0.56)';

  const inactiveColor =
    mood === 'light'
      ? 'rgba(99, 102, 133, 0.78)'
      : mood === 'sunset'
        ? 'rgba(255, 243, 224, 0.92)'
        : 'rgba(196, 199, 218, 0.76)';

  return (
    <div
      role="radiogroup"
      aria-label="Mode suasana warna"
      onKeyDown={handleKeyDown}
      data-mood={mood}
      className="relative inline-flex h-[46px] w-[142px] shrink-0 items-center rounded-full p-[4px] select-none"
      style={{
        background: trackBg,
        border: `1.5px solid ${trackBorder}`,
        boxShadow:
          mood === 'light'
            ? 'inset 0 2px 6px rgba(15, 23, 42, 0.10), 0 4px 12px rgba(99, 102, 241, 0.12)'
            : 'inset 0 2px 8px rgba(9, 7, 20, 0.38), 0 4px 14px rgba(15, 23, 42, 0.28)',
        transition: reduced ? 'none' : 'background 360ms ease, border-color 360ms ease, box-shadow 360ms ease',
      }}
    >
      {/* Shared SVG gradient defs */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <radialGradient id={`sun-core-${uid}`} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="58%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#EA8A1A" />
          </radialGradient>
          <radialGradient id={`sun-halo-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.68" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`sunset-dome-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF3CE" />
            <stop offset="48%" stopColor="#FDBA74" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
          <radialGradient id={`sunset-halo-${uid}`} cx="50%" cy="62%" r="50%">
            <stop offset="0%" stopColor="#FDBA74" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#EA580C" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`moon-halo-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E0E7FF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/* Sliding Celestial Knob (true 36x36 circle centered inside 46px track) */}
      <motion.span
        aria-hidden="true"
        animate={{ x: knobOffsetX }}
        transition={
          reduced
            ? { duration: 0.01 }
            : { type: 'spring', stiffness: 360, damping: 28, mass: 0.7 }
        }
        className="pointer-events-none absolute top-[4px] left-[4px] z-10 flex h-[36px] w-[36px] items-center justify-center rounded-full"
        style={{
          background: knobBg,
          border: `1.2px solid ${knobBorder}`,
          boxShadow: knobShadow,
        }}
      >
        {mood === 'light' && (
          <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
            <circle cx="20" cy="20" r="16" fill={`url(#sun-halo-${uid})`} />
            <motion.g
              animate={reduced ? undefined : { rotate: 360 }}
              transition={
                reduced ? undefined : { repeat: Infinity, duration: 18, ease: 'linear' }
              }
              style={{ originX: '20px', originY: '20px' }}
              stroke="#E89423"
              strokeWidth="2.3"
              strokeLinecap="round"
            >
              <line x1="20" y1="6.5" x2="20" y2="10" />
              <line x1="20" y1="30" x2="20" y2="33.5" />
              <line x1="6.5" y1="20" x2="10" y2="20" />
              <line x1="30" y1="20" x2="33.5" y2="20" />
              <line x1="10.5" y1="10.5" x2="13" y2="13" />
              <line x1="27" y1="27" x2="29.5" y2="29.5" />
              <line x1="29.5" y1="10.5" x2="27" y2="13" />
              <line x1="13" y1="27" x2="10.5" y2="29.5" />
            </motion.g>
            <circle cx="20" cy="20" r="6.8" fill={`url(#sun-core-${uid})`} />
          </svg>
        )}

        {mood === 'sunset' && (
          <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
            <circle cx="20" cy="23" r="16" fill={`url(#sunset-halo-${uid})`} />
            <path d="M11 21.5a9 9 0 0 1 18 0Z" fill={`url(#sunset-dome-${uid})`} />
            <line x1="6.5" y1="22.5" x2="33.5" y2="22.5" stroke="#FFEDD5" strokeWidth="1.9" strokeLinecap="round" />
            <motion.line
              x1="10.5"
              y1="26"
              x2="29.5"
              y2="26"
              stroke="#FDBA74"
              strokeWidth="1.5"
              strokeLinecap="round"
              animate={reduced ? undefined : { opacity: [0.55, 0.95, 0.55] }}
              transition={reduced ? undefined : { repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
            />
            <motion.line
              x1="14.5"
              y1="29.2"
              x2="25.5"
              y2="29.2"
              stroke="#FB923C"
              strokeWidth="1.4"
              strokeLinecap="round"
              animate={reduced ? undefined : { opacity: [0.35, 0.78, 0.35] }}
              transition={reduced ? undefined : { repeat: Infinity, duration: 2.4, delay: 0.3, ease: 'easeInOut' }}
            />
            <line x1="17.5" y1="32" x2="22.5" y2="32" stroke="#EA580C" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        )}

        {mood === 'dark' && (
          <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
            <circle cx="20" cy="20" r="14" fill={`url(#moon-halo-${uid})`} />
            <path d="M19.2 10.6A9.5 9.5 0 1 0 27.6 26.2A7.1 7.1 0 0 1 19.2 10.6Z" fill="#F8FAFC" />
            <motion.path
              d="M27.4 10.4 C27.7 12.6 28.2 13.1 30.4 13.4 C28.2 13.7 27.7 14.2 27.4 16.4 C27.1 14.2 26.6 13.7 24.4 13.4 C26.6 13.1 27.1 12.6 27.4 10.4 Z"
              fill="#F8FAFC"
              animate={reduced ? undefined : { opacity: [0.45, 1, 0.45], scale: [0.9, 1.08, 0.9] }}
              transition={reduced ? undefined : { repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              style={{ originX: '27.4px', originY: '13.4px' }}
            />
            <motion.circle
              cx="30.2"
              cy="19"
              r="1.05"
              fill="#E2E8F0"
              animate={reduced ? undefined : { opacity: [0.35, 0.95, 0.35] }}
              transition={reduced ? undefined : { repeat: Infinity, duration: 2.8, delay: 0.7, ease: 'easeInOut' }}
            />
            <circle cx="21.5" cy="20.2" r="0.85" fill="#CBD5E1" opacity="0.8" />
          </svg>
        )}
      </motion.span>

      {/* 3 Interactive Stop Buttons */}
      {MOODS.map((item, idx) => {
        const selected = item.id === mood;
        return (
          <button
            key={item.id}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={item.label}
            tabIndex={selected ? 0 : -1}
            data-testid={`mood-toggle-${item.id}`}
            onClick={() => selectMood(item.id)}
            className="relative z-20 flex h-[38px] flex-1 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1"
            style={{ color: selected ? 'transparent' : inactiveColor }}
          >
            {item.id === 'light' && !selected && (
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
              </svg>
            )}
            {item.id === 'sunset' && !selected && (
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                <path d="M4 15h16M7 18h10M10 20.5h4" />
                <path d="M7.5 15a4.5 4.5 0 0 1 9 0" />
                <path d="M12 5.5v2.2M6.2 9l1.5 1.4M17.8 9l-1.5 1.4" />
              </svg>
            )}
            {item.id === 'dark' && !selected && (
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                <path d="M14.5 4.5a7.5 7.5 0 1 0 6.2 11.7 5.8 5.8 0 0 1-6.2-11.7Z" />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
}
