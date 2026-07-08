'use client';
import { useEffect, useRef } from 'react';

export function Reveal({
  children,
  className = '',
  delay = 0,
  stagger = false,
  threshold = 0.18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  stagger?: boolean;
  threshold?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            if (delay > 0) el.style.transitionDelay = `${delay}ms`;
            el.classList.add('is-visible');
            io.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay, threshold]);
  return (
    <div
      ref={ref}
      className={`reveal ${stagger ? 'reveal-stagger' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
