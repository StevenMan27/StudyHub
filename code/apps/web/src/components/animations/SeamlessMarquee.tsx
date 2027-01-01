import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function SeamlessMarquee({
  rowOne,
  rowTwo,
  pauseLabel = 'Jeda Marquee',
  playLabel = 'Putar Marquee',
}: {
  rowOne: string[];
  rowTwo: string[];
  pauseLabel?: string;
  playLabel?: string;
}) {
  const [paused, setPaused] = useState(false);

  return (
    <div className="solid-card rounded-[20px] py-5">
      <div className="portal-container mb-3 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          Topik Inti Semester 3 (Berjalan Berlawanan Arah, Arahkan Kursor untuk Jeda)
        </p>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="btn-press inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
          style={{
            borderColor: 'var(--border-control)',
            background: 'var(--bg-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
          {paused ? playLabel : pauseLabel}
        </button>
      </div>

      <div className="marquee-viewport overflow-hidden" data-paused={paused ? 'true' : 'false'}>
        <div className="marquee-track marquee-track--left mb-2.5 flex gap-2.5 ps-2.5">
          {[...rowOne, ...rowOne].map((item, idx) => (
            <span
              key={`r1-${idx}-${item}`}
              className="whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold"
              style={{
                background: idx % 2 === 0 ? 'var(--accent-soft-bg)' : 'var(--bg-subtle)',
                color: idx % 2 === 0 ? 'var(--accent-soft-fg)' : 'var(--text-body)',
                borderColor: 'var(--border-divider)',
              }}
            >
              {item}
            </span>
          ))}
        </div>

        <div className="marquee-track marquee-track--right flex gap-2.5 ps-2.5">
          {[...rowTwo, ...rowTwo].map((item, idx) => (
            <span
              key={`r2-${idx}-${item}`}
              className="whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold"
              style={{
                background: idx % 2 === 0 ? 'var(--bg-surface)' : 'var(--info-bg)',
                color: idx % 2 === 0 ? 'var(--text-body)' : 'var(--info-fg)',
                borderColor: 'var(--border-divider)',
              }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
