export function LoadingRouteSvg({ label = 'Memuat halaman portal...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[55vh] w-full flex-col items-center justify-center px-6 py-16 text-center"
    >
      <div className="glass-surface flex flex-col items-center gap-4 rounded-[26px] px-10 py-9">
        <svg viewBox="0 0 140 140" width="108" height="108" aria-hidden="true">
          <g className="anim-spin-ease">
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke="var(--svg-primary)"
              strokeWidth="4.5"
              strokeDasharray="105 220"
              strokeLinecap="round"
            />
          </g>
          <g className="anim-orbit-ccw">
            <circle
              cx="70"
              cy="70"
              r="36"
              fill="none"
              stroke="var(--svg-secondary)"
              strokeOpacity="0.72"
              strokeWidth="3.5"
              strokeDasharray="68 160"
              strokeLinecap="round"
            />
          </g>
          <g className="anim-prism">
            <circle cx="70" cy="70" r="18" fill="var(--svg-soft)" stroke="var(--svg-primary)" strokeOpacity="0.4" strokeWidth="1.5" />
            <text
              x="70"
              y="75"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontSize="12"
              fontWeight="800"
              fill="var(--svg-primary)"
            >
              S3
            </text>
          </g>
        </svg>
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {label}
        </p>
      </div>
    </div>
  );
}

export function LoadingModuleSkeleton({ label = 'Memuat materi modul...' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="portal-container py-10">
      <div className="mb-6 flex items-center gap-3">
        <svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true">
          <g className="anim-spin-fast">
            <circle cx="20" cy="20" r="14" fill="none" stroke="var(--border-divider)" strokeWidth="3.5" />
            <circle cx="20" cy="20" r="14" fill="none" stroke="var(--svg-primary)" strokeWidth="3.5" strokeDasharray="36 60" strokeLinecap="round" />
          </g>
        </svg>
        <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </span>
      </div>
      <div className="anim-shimmer solid-card space-y-4 rounded-[20px] p-6 md:p-8">
        <div className="h-6 w-36 rounded-full" style={{ background: 'var(--accent-soft-bg)' }} />
        <div className="h-9 w-3/4 rounded-xl" style={{ background: 'var(--bg-muted)' }} />
        <div className="h-4 w-full rounded-lg" style={{ background: 'var(--bg-subtle)' }} />
        <div className="h-4 w-11/12 rounded-lg" style={{ background: 'var(--bg-subtle)' }} />
        <div className="h-4 w-4/5 rounded-lg" style={{ background: 'var(--bg-subtle)' }} />
        <div className="mt-4 h-36 w-full rounded-2xl" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-divider)' }} />
        <div className="mt-4 h-16 w-full rounded-2xl" style={{ background: 'var(--accent-soft-bg)' }} />
      </div>
    </div>
  );
}

export function LoadingDownloadRing({ percent }: { percent: number }) {
  const r = 10;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(8, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true" className="shrink-0">
      <circle cx="14" cy="14" r={r} fill="none" stroke="currentColor" strokeOpacity="0.24" strokeWidth="2.6" />
      <circle
        cx="14"
        cy="14"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 14 14)"
      />
      <g className="anim-drop-glide">
        <path d="M14 9v7m0 0-3-3m3 3 3-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
