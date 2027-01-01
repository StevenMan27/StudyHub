import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { BookOpen, Download, HelpCircle, Home, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface NavItemDef {
  id: string;
  to: string;
  labelKey: string;
  shortLabelKey?: string;
  icon: 'home' | 'courses' | 'quiz' | 'downloads' | 'progress';
  matchPrefix: string;
}

const NAV_ITEMS: NavItemDef[] = [
  { id: 'home', to: '/', labelKey: 'nav.home', icon: 'home', matchPrefix: '/' },
  { id: 'courses', to: '/courses', labelKey: 'nav.courses', shortLabelKey: 'nav.coursesShort', icon: 'courses', matchPrefix: '/courses' },
  { id: 'quiz', to: '/quiz', labelKey: 'nav.quiz', icon: 'quiz', matchPrefix: '/quiz' },
  { id: 'downloads', to: '/downloads', labelKey: 'nav.downloads', icon: 'downloads', matchPrefix: '/downloads' },
  { id: 'progress', to: '/progress', labelKey: 'nav.progress', icon: 'progress', matchPrefix: '/progress' },
];

function renderNavIcon(kind: NavItemDef['icon'], size: number) {
  switch (kind) {
    case 'home':
      return <Home size={size} strokeWidth={2} aria-hidden="true" />;
    case 'courses':
      return <BookOpen size={size} strokeWidth={2} aria-hidden="true" />;
    case 'quiz':
      return <HelpCircle size={size} strokeWidth={2} aria-hidden="true" />;
    case 'downloads':
      return <Download size={size} strokeWidth={2} aria-hidden="true" />;
    case 'progress':
      return <TrendingUp size={size} strokeWidth={2} aria-hidden="true" />;
  }
}

function getActiveIndex(pathname: string): number {
  if (pathname === '/') return 0;
  for (let i = 1; i < NAV_ITEMS.length; i++) {
    const item = NAV_ITEMS[i];
    if (item && pathname.startsWith(item.matchPrefix)) return i;
  }
  return 0;
}

// Analytical geometry constants for the 360x154 mobile bottom pill SVG canvas
const VB_W = 360;
const PILL_TOP = 84;
const PILL_BOTTOM = 152;
const PILL_R = 34;
const INNER_PAD = 12;
const SLOT_W = (VB_W - INNER_PAD * 2) / NAV_ITEMS.length;
const REST_CREST_H = 14;

function slotCenterX(idx: number): number {
  return INNER_PAD + (idx + 0.5) * SLOT_W;
}

function slotPercent(idx: number): string {
  const pct = (slotCenterX(idx) / VB_W) * 100;
  return `${pct}%`;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function buildPillPath(
  cx: number,
  crestH: number,
  neckH: number,
  neckHalfW: number,
  bottomDip: number,
): string {
  const leftCap = PILL_R;
  const rightCap = VB_W - PILL_R;
  const shoulderW = 36;
  const sl = Math.max(leftCap, cx - shoulderW);
  const sr = Math.min(rightCap, cx + shoulderW);
  const spanL = cx - sl;
  const spanR = sr - cx;

  let topFeature = '';

  if (neckH > 0.5) {
    // Stretching metaball vertical neck pulling smoothly out of the pill top edge
    const tipY = PILL_TOP - neckH;
    const nwL = Math.min(neckHalfW, spanL * 0.45);
    const nwR = Math.min(neckHalfW, spanR * 0.45);
    topFeature = [
      `L ${sl.toFixed(1)},${PILL_TOP}`,
      `C ${(sl + spanL * 0.58).toFixed(1)},${PILL_TOP} ${(cx - nwL * 1.15).toFixed(1)},${(PILL_TOP - neckH * 0.28).toFixed(1)} ${(cx - nwL).toFixed(1)},${(PILL_TOP - neckH * 0.62).toFixed(1)}`,
      `C ${(cx - nwL * 0.92).toFixed(1)},${(PILL_TOP - neckH * 0.88).toFixed(1)} ${(cx - nwL * 1.35).toFixed(1)},${tipY.toFixed(1)} ${cx.toFixed(1)},${tipY.toFixed(1)}`,
      `C ${(cx + nwR * 1.35).toFixed(1)},${tipY.toFixed(1)} ${(cx + nwR * 0.92).toFixed(1)},${(PILL_TOP - neckH * 0.88).toFixed(1)} ${(cx + nwR).toFixed(1)},${(PILL_TOP - neckH * 0.62).toFixed(1)}`,
      `C ${(cx + nwR * 1.15).toFixed(1)},${(PILL_TOP - neckH * 0.28).toFixed(1)} ${(sr - spanR * 0.58).toFixed(1)},${PILL_TOP} ${sr.toFixed(1)},${PILL_TOP}`,
    ].join(' ');
  } else if (Math.abs(crestH) > 0.2) {
    // Smooth dome crest (at rest or brief meniscus recoil after pinch-off)
    const peakY = PILL_TOP - crestH;
    topFeature = [
      `L ${sl.toFixed(1)},${PILL_TOP}`,
      `C ${(sl + spanL * 0.44).toFixed(1)},${PILL_TOP} ${(cx - spanL * 0.48).toFixed(1)},${peakY.toFixed(1)} ${cx.toFixed(1)},${peakY.toFixed(1)}`,
      `C ${(cx + spanR * 0.48).toFixed(1)},${peakY.toFixed(1)} ${(sr - spanR * 0.44).toFixed(1)},${PILL_TOP} ${sr.toFixed(1)},${PILL_TOP}`,
    ].join(' ');
  } else {
    topFeature = `L ${sr.toFixed(1)},${PILL_TOP}`;
  }

  const bottomSegment =
    Math.abs(bottomDip) > 0.2
      ? `L ${sr.toFixed(1)},${PILL_BOTTOM} Q ${cx.toFixed(1)},${(PILL_BOTTOM + bottomDip).toFixed(1)} ${sl.toFixed(1)},${PILL_BOTTOM}`
      : `L ${leftCap},${PILL_BOTTOM}`;

  return [
    `M ${leftCap},${PILL_TOP}`,
    topFeature,
    `L ${rightCap},${PILL_TOP}`,
    `A ${PILL_R},${PILL_R} 0 0 1 ${rightCap},${PILL_BOTTOM}`,
    bottomSegment,
    `L ${leftCap},${PILL_BOTTOM}`,
    `A ${PILL_R},${PILL_R} 0 0 1 ${leftCap},${PILL_TOP}`,
    'Z',
  ].join(' ');
}

/**
 * Navigation bar implementing:
 * - Mobile bottom floating pill: Safari iOS-safe analytical SVG Bezier metaball
 *   droplet launch (stretch -> pinch-off -> detached apex -> shoulder merge -> settle crest).
 * - Desktop top floating pill: sleek spring active capsule + sliding indicator dot.
 */
export function LiquidGooeyNav({
  variant,
}: {
  variant: 'desktop-top' | 'mobile-bottom';
}) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();

  const activeIndex = useMemo(() => getActiveIndex(pathname), [pathname]);
  const isMobileBottom = variant === 'mobile-bottom';

  // Refs for 60fps mobile SVG path morphing (zero per-frame React re-render)
  const pillPathRef = useRef<SVGPathElement>(null);
  const dropletCircleRef = useRef<SVGCircleElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const prevIndexRef = useRef(activeIndex);
  const mountedRef = useRef(false);

  const [isAirborne, setIsAirborne] = useState(false);
  const [airborneIndex, setAirborneIndex] = useState(activeIndex);

  const applyRestState = useCallback((idx: number) => {
    const cx = slotCenterX(idx);
    if (pillPathRef.current) {
      pillPathRef.current.setAttribute('d', buildPillPath(cx, REST_CREST_H, 0, 0, 0));
    }
    if (dropletCircleRef.current) {
      dropletCircleRef.current.setAttribute('opacity', '0');
    }
    if (riderRef.current) {
      riderRef.current.style.opacity = '0';
      riderRef.current.style.transform = 'translate(-50%, 0px) scale(0.8)';
    }
  }, []);

  const launchDroplet = useCallback(
    (targetIdx: number) => {
      if (!isMobileBottom) return;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      if (reduced) {
        setIsAirborne(false);
        setAirborneIndex(targetIdx);
        applyRestState(targetIdx);
        return;
      }

      const cx = slotCenterX(targetIdx);
      const start = performance.now();
      const duration = 760;

      setAirborneIndex(targetIdx);
      setIsAirborne(true);

      const frame = (now: number) => {
        const raw = (now - start) / duration;
        const p = Math.min(1, Math.max(0, raw));

        let crestH = 0;
        let neckH = 0;
        let neckHalfW = 10;
        let bottomDip = 0;
        let dropY = PILL_TOP + 12;
        let dropR = 23;
        let dropOpacity = 1;
        let riderOffsetPx = 0;

        if (p < 0.22) {
          // Phase 1: Stretch upward — thick vertical metaball neck pulls droplet up
          const u = easeOutCubic(p / 0.22);
          neckH = 14 + u * 36;
          neckHalfW = 17 - u * 8.5;
          dropY = PILL_TOP - 8 - u * 32;
          dropR = 19 + u * 5.5;
          riderOffsetPx = dropY - 94;
          bottomDip = u * 1.4;
        } else if (p < 0.34) {
          // Phase 2: Pinch-off — neck snaps back while droplet separates free
          const u = easeInOutQuad((p - 0.22) / 0.12);
          neckH = (1 - u) * 50 * (u < 0.5 ? 1 : 0);
          neckHalfW = 8.5 * (1 - u);
          crestH = u >= 0.5 ? Math.sin((u - 0.5) * Math.PI * 2) * -3.5 : 0;
          dropY = PILL_TOP - 40 - u * 17;
          dropR = 24.5;
          riderOffsetPx = dropY - 94;
          bottomDip = 1.4 * (1 - u);
        } else if (p < 0.56) {
          // Phase 3: Detached apex hover — clean floating liquid circle above bar
          const u = (p - 0.34) / 0.22;
          crestH = Math.sin(u * Math.PI) * 2.5;
          dropY = PILL_TOP - 57 - Math.sin(u * Math.PI) * 4.5;
          dropR = 24.5 + Math.sin(u * Math.PI) * 0.8;
          riderOffsetPx = dropY - 94;
        } else if (p < 0.78) {
          // Phase 4: Return & concave metaball shoulder merge
          const u = easeInOutQuad((p - 0.56) / 0.22);
          dropY = PILL_TOP - 57 + u * 45;
          dropR = 24.5 - u * 2.5;
          neckH = u < 0.25 ? u * 4 * 26 : 26 + (1 - u) * 24;
          neckHalfW = 9.5 + u * 11;
          riderOffsetPx = dropY - 94;
          bottomDip = Math.sin(u * Math.PI) * 2.8;
        } else {
          // Phase 5: Squish settle into gentle permanent dome crest over active icon
          const u = (p - 0.78) / 0.22;
          const damped = Math.sin(u * Math.PI * 1.5) * (1 - u);
          crestH = REST_CREST_H + damped * 7.5;
          neckH = 0;
          dropOpacity = Math.max(0, 1 - u * 2.4);
          dropY = PILL_TOP - 10 + u * 16;
          dropR = 22 - u * 4;
          riderOffsetPx = -10 + u * 10;
          bottomDip = damped * 2.2;
        }

        if (pillPathRef.current) {
          pillPathRef.current.setAttribute('d', buildPillPath(cx, crestH, neckH, neckHalfW, bottomDip));
        }
        if (dropletCircleRef.current) {
          dropletCircleRef.current.setAttribute('cx', cx.toFixed(1));
          dropletCircleRef.current.setAttribute('cy', dropY.toFixed(1));
          dropletCircleRef.current.setAttribute('r', dropR.toFixed(1));
          dropletCircleRef.current.setAttribute('opacity', dropOpacity.toFixed(2));
        }
        if (riderRef.current) {
          riderRef.current.style.left = slotPercent(targetIdx);
          riderRef.current.style.opacity = dropOpacity.toFixed(2);
          riderRef.current.style.transform = `translate(-50%, ${riderOffsetPx.toFixed(1)}px) scale(${p < 0.78 ? 1.05 : 1})`;
        }

        if (p < 1) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          rafRef.current = null;
          setIsAirborne(false);
          applyRestState(targetIdx);
        }
      };

      rafRef.current = requestAnimationFrame(frame);
    },
    [isMobileBottom, reduced, applyRestState],
  );

  // Sync SVG shape on mount & route change without cancelling an active tap animation
  useEffect(() => {
    if (!isMobileBottom) return;
    if (!mountedRef.current) {
      mountedRef.current = true;
      prevIndexRef.current = activeIndex;
      applyRestState(activeIndex);
      return;
    }
    if (activeIndex !== prevIndexRef.current) {
      prevIndexRef.current = activeIndex;
      launchDroplet(activeIndex);
    }
  }, [activeIndex, isMobileBottom, launchDroplet, applyRestState]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const activeItem = NAV_ITEMS[airborneIndex] ?? NAV_ITEMS[0]!;

  // ==================== DESKTOP TOP PILL ====================
  if (!isMobileBottom) {
    return (
      <nav aria-label="Navigasi utama" className="relative flex items-center">
        <div className="relative z-20 grid grid-cols-5 items-center gap-0.5">
          {NAV_ITEMS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <Link
                key={item.id}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className="btn-press relative flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold"
                style={{
                  color: isActive ? 'var(--accent-strong)' : 'var(--text-secondary)',
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId={reduced ? undefined : 'desktop-nav-pill'}
                    transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.65 }}
                    className="absolute inset-0 -z-10 rounded-full"
                    style={{
                      background: 'var(--accent-soft-bg)',
                      border: '1px solid var(--glass-specular)',
                    }}
                    aria-hidden="true"
                  />
                )}
                <span className={isActive ? 'font-bold' : ''}>{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    );
  }

  // ==================== MOBILE BOTTOM GOOEY PILL (Safari iOS-safe) ====================
  return (
    <nav
      aria-label="Navigasi utama bawah"
      className="relative mx-auto w-full max-w-[366px] select-none"
      style={{ height: '68px' }}
    >
      {/* Unified SVG Organic Liquid Pill + Stretching Neck + Detached Droplet */}
      <svg
        viewBox={`0 0 ${VB_W} 154`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[154px] w-full overflow-visible"
        aria-hidden="true"
        style={{
          filter: 'drop-shadow(0 12px 24px rgba(15, 23, 42, 0.24))',
        }}
      >
        <path
          ref={pillPathRef}
          d={buildPillPath(slotCenterX(activeIndex), REST_CREST_H, 0, 0, 0)}
          fill="var(--glass-goo-bg)"
          stroke="var(--glass-specular)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle
          ref={dropletCircleRef}
          cx={slotCenterX(activeIndex)}
          cy={PILL_TOP - 57}
          r="24.5"
          fill="var(--glass-goo-bg)"
          stroke="var(--glass-specular)"
          strokeWidth="1.2"
          opacity="0"
        />
      </svg>

      {/* Active icon riding inside the detached liquid droplet (zero duplicate icon inside bar!) */}
      <div
        ref={riderRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12px] z-30 flex h-[44px] w-[44px] items-center justify-center rounded-full"
        style={{
          left: slotPercent(airborneIndex),
          opacity: 0,
          color: 'var(--accent-strong)',
          transform: 'translate(-50%, 0px) scale(0.8)',
          willChange: 'transform, opacity',
        }}
      >
        {renderNavIcon(activeItem.icon, 21)}
      </div>

      {/* Interactive 5-item grid */}
      <div
        className="relative z-20 grid h-[68px] grid-cols-5 items-center"
        style={{ paddingInline: `${(INNER_PAD / VB_W) * 100}%` }}
      >
        {NAV_ITEMS.map((item, idx) => {
          const isActive = idx === activeIndex;
          const hideSlotIcon = isAirborne && idx === airborneIndex;
          const label = item.shortLabelKey ? t(item.shortLabelKey) : t(item.labelKey);

          return (
            <Link
              key={item.id}
              to={item.to}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                prevIndexRef.current = idx;
                launchDroplet(idx);
              }}
              className="btn-press relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-semibold"
              style={{
                color: isActive ? 'var(--accent-strong)' : 'var(--text-secondary)',
              }}
            >
              <span
                className="transition-all duration-200"
                style={{
                  opacity: hideSlotIcon ? 0 : 1,
                  transform: isActive ? 'translateY(-11px) scale(1.12)' : 'translateY(0px)',
                }}
              >
                {renderNavIcon(item.icon, 19)}
              </span>
              <span className={isActive ? 'font-bold -translate-y-0.5' : ''}>{label}</span>
            </Link>
          );
        })}

        {/* Sliding active indicator dot beneath label */}
        <motion.span
          layout={false}
          animate={{ left: slotPercent(activeIndex) }}
          transition={
            reduced
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 360, damping: 28, mass: 0.65 }
          }
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[6px] -translate-x-1/2 rounded-full"
          style={{
            width: '5px',
            height: '5px',
            background: 'var(--accent)',
          }}
        />
      </div>
    </nav>
  );
}
