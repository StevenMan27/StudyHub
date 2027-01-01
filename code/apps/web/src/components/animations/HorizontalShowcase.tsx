import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Badge } from '../ui/Primitives';

gsap.registerPlugin(ScrollTrigger);

export interface ShowcaseSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  meta: string;
  to: string;
  ctaLabel: string;
}

export function HorizontalShowcase({
  heading,
  subheading,
  slides,
}: {
  heading: string;
  subheading: string;
  slides: ShowcaseSlide[];
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (prefersReduced || !isDesktop || !sectionRef.current || !trackRef.current) return;

    const section = sectionRef.current;
    const track = trackRef.current;

    const ctx = gsap.context(() => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
      if (getScrollAmount() <= 40) return;

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 96px',
          end: () => `+=${getScrollAmount()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${Math.max(0.08, self.progress)})`;
            }
          },
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="overflow-x-clip py-12 md:py-16">
      <div className="portal-container mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
            {heading}
          </h2>
          <p className="mt-1.5 text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
            {subheading}
          </p>
        </div>
      </div>

      <div className="portal-container overflow-x-auto lg:overflow-hidden">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-4 pb-3 lg:w-max lg:snap-none lg:pb-0"
        >
          {slides.map((slide) => (
            <article
              key={slide.id}
              className="solid-card hover-lift flex w-[84vw] max-w-[390px] shrink-0 snap-start flex-col justify-between rounded-[22px] p-6 lg:w-[390px]"
            >
              <div>
                <Badge variant="accent">{slide.badge}</Badge>
                <h3 className="mt-4 text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {slide.title}
                </h3>
                <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {slide.description}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--border-divider)' }}>
                <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                  {slide.meta}
                </span>
                <Link
                  to={slide.to}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-bold"
                  style={{ color: 'var(--accent)' }}
                >
                  {slide.ctaLabel}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-5 hidden h-1.5 w-full overflow-hidden rounded-full lg:block" style={{ background: 'var(--bg-muted)' }}>
          <div
            ref={progressRef}
            className="h-full origin-left rounded-full"
            style={{ background: 'var(--accent)', transform: 'scaleX(0.22)' }}
          />
        </div>
      </div>
    </section>
  );
}
