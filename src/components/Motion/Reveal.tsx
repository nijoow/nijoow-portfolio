'use client';

import { REVEAL_TRANSITION } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { type ReactNode, useEffect, useRef } from 'react';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export default function Reveal({
  children,
  delay = 0,
  className,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (
      !node ||
      !window.IntersectionObserver ||
      node.getBoundingClientRect().top < innerHeight
    )
      return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        node.animate(
          [
            { opacity: 0.35, transform: 'translateY(16px)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: REVEAL_TRANSITION.duration * 1000,
            delay: delay * 1000,
            easing: `cubic-bezier(${REVEAL_TRANSITION.ease.join(',')})`,
            fill: 'backwards',
          },
        );
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [delay]);
  return (
    <div ref={ref} className={cn('w-full', className)}>
      {children}
    </div>
  );
}
