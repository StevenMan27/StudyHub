import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, transform: 'translateY(16px)' }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, transform: 'translateY(0px)' }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: reduced ? 0.01 : 0.34,
        delay: reduced ? 0 : delay,
        ease: [0.23, 1, 0.32, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
