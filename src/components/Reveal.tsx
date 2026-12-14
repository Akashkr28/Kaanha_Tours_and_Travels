import type { ReactNode } from 'react';
import { m } from 'framer-motion';

/**
 * Small fade-up entrance animation. Reduced-motion users get a plain fade
 * (MotionConfig reducedMotion="user" in main.tsx disables the movement).
 */
export default function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'section' | 'article';
}) {
  const Comp = m[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, ease: 'easeOut', delay }}
    >
      {children}
    </Comp>
  );
}
