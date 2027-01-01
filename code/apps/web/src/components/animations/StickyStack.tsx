import type { ReactNode } from 'react';

export interface StickyStackItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
  icon: ReactNode;
}

export function StickyStack({
  heading,
  subheading,
  items,
}: {
  heading: string;
  subheading: string;
  items: StickyStackItem[];
}) {
  return (
    <section className="portal-container py-14 md:py-20">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
              {heading}
            </h2>
            <p className="mt-3 text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
              {subheading}
            </p>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-8">
          {items.map((item, index) => (
            <article
              key={item.id}
              className="solid-card rounded-[22px] p-6 md:p-7 lg:sticky"
              style={{
                top: `${104 + index * 18}px`,
                zIndex: index + 1,
                boxShadow: 'var(--shadow-elevated)',
              }}
            >
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ background: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)' }}
                >
                  {item.icon}
                </span>
                <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
                  {item.eyebrow}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {item.title}
              </h3>
              <p className="mt-2 text-sm md:text-base" style={{ color: 'var(--text-body)' }}>
                {item.description}
              </p>
              <p className="mt-3 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {item.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
