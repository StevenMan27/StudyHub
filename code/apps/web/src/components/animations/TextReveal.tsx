import { motion, useReducedMotion } from 'motion/react';

export function TextReveal({
  text,
  className = '',
  highlightWords = 0,
  delayOffset = 0,
}: {
  text: string;
  className?: string;
  highlightWords?: number;
  delayOffset?: number;
}) {
  const reduced = useReducedMotion();
  const words = text.split(' ').filter(Boolean);
  const highlightStart = highlightWords > 0 ? Math.max(0, words.length - highlightWords) : words.length;

  return (
    <span className={`inline ${className}`}>
      {words.map((word, index) => {
        const isHighlighted = index >= highlightStart;
        return (
          <motion.span
            key={`${word}-${index}`}
            initial={
              reduced
                ? { opacity: 1 }
                : { opacity: 0, transform: 'translateY(28px)', filter: 'blur(4px)' }
            }
            animate={
              reduced
                ? { opacity: 1 }
                : { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' }
            }
            transition={{
              duration: reduced ? 0.01 : 0.78,
              delay: reduced ? 0 : delayOffset + index * 0.095,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block me-[0.26em] will-change-[transform,opacity]"
            style={isHighlighted ? { color: 'var(--accent)' } : undefined}
          >
            {word}
          </motion.span>
        );
      })}
    </span>
  );
}
