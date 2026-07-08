'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

function useProgress(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const compute = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const total = Math.max(1, rect.height - window.innerHeight);
        const p = Math.max(0, Math.min(1, -rect.top / total));
        setProgress(p);
      });
    };
    compute();
    window.addEventListener('scroll', compute, { passive: true });
    window.addEventListener('resize', compute);
    return () => {
      window.removeEventListener('scroll', compute);
      window.removeEventListener('resize', compute);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
  return progress;
}

export function ParallaxStack() {
  const ref = useRef<HTMLElement>(null);
  const progress = useProgress(ref);

  const farY = -80 + progress * -180;
  const midY = -20 + progress * -340;
  const nearY = 40 + progress * -520;
  const overlayY = 80 + progress * -680;

  const reveal = Math.min(1, Math.max(0, (progress - 0.1) * 1.6));

  return (
    <section ref={ref} className="relative" style={{ height: '220vh' }}>
      <div className="sticky top-0 h-screen overflow-hidden scene-3d">
        <div
          className="absolute inset-0 depth-layer"
          style={{
            transform: `translate3d(0, ${farY}px, -600px) scale(2.2)`,
            opacity: 0.55,
          }}
        >
          <Image
            src="/generated/contour-plate.png"
            alt=""
            fill
            sizes="100vw"
            style={{ objectFit: 'cover', filter: 'brightness(0.55) contrast(1.1)' }}
          />
        </div>

        <div
          className="absolute inset-0 depth-layer"
          style={{
            transform: `translate3d(0, ${midY}px, -300px) scale(1.5)`,
            opacity: 0.7,
          }}
        >
          <Image
            src="/generated/aerial-vienna.png"
            alt=""
            fill
            sizes="100vw"
            style={{ objectFit: 'cover', filter: 'brightness(0.7) saturate(1.05)' }}
          />
        </div>

        <div
          className="absolute inset-0 depth-layer"
          style={{
            transform: `translate3d(0, ${nearY}px, -100px) scale(1.15)`,
            opacity: 0.85,
          }}
        >
          <Image
            src="/generated/hero-street.png"
            alt="Vienna 1010 cobblestone street at night"
            fill
            sizes="100vw"
            style={{ objectFit: 'cover', filter: 'brightness(0.78) contrast(1.05)' }}
          />
        </div>

        <div
          className="absolute inset-y-0 right-0 w-[55%] md:w-[42%] lg:w-[38%] depth-layer"
          style={{
            transform: `translate3d(0, ${overlayY * 0.3}px, 0px)`,
            opacity: 0.92,
          }}
        >
          <Image
            src="/generated/woman-walking.png"
            alt="Woman walking confident through European old-town street at night"
            fill
            sizes="(max-width: 768px) 55vw, 38vw"
            style={{ objectFit: 'cover', objectPosition: 'center' }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, oklch(0.13 0.018 50) 0%, oklch(0.13 0.018 50 / 0.4) 30%, transparent 70%)',
            }}
          />
        </div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(1200px 700px at 22% 50%, transparent 0%, oklch(0.13 0.018 50 / 0.55) 60%, oklch(0.13 0.018 50 / 0.92) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, oklch(0.13 0.018 50 / 0.55) 0%, transparent 25%, transparent 75%, oklch(0.13 0.018 50 / 0.85) 100%)',
          }}
        />

        <div className="relative z-10 h-full grid lg:grid-cols-[1fr_0.9fr] gap-10 px-6 lg:px-12 py-20 max-w-[1600px] mx-auto items-center">
          <div
            className="max-w-xl"
            style={{
              opacity: 0.15 + reveal * 0.85,
              transform: `translateY(${(1 - reveal) * 40}px)`,
              transition: 'opacity 200ms linear, transform 200ms linear',
            }}
          >
            <p className="font-mono text-[11px] tracking-[0.32em] uppercase text-[var(--color-dawn)] mb-7">
              Made for the walk · Vienna 1010
            </p>
            <h2 className="font-display font-light leading-[0.95] tracking-[-0.025em] text-[clamp(2.6rem,6.5vw,6rem)] text-balance text-[var(--color-paper)]">
              The street looks the same. <br />
              <span className="italic text-[var(--color-dawn)]">She doesn&rsquo;t walk it the same.</span>
            </h2>
            <p className="mt-7 max-w-md text-base md:text-lg text-[var(--color-paper-mute)] leading-relaxed">
              SafeWalk reads the city the way she does — lit windows, open
              squares, the corner that looked safer last week.
              <span className="text-[var(--color-paper)]"> Maps don&rsquo;t. We do.</span>
            </p>
            <ul className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--color-paper-faint)]">
              <li className="flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-dawn)]" />
                <span>Lit-street ratio</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-rust)]" />
                <span>Hotspot avoidance</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-moss)]" />
                <span>200 m police halo</span>
              </li>
            </ul>
          </div>
          <div />
        </div>
      </div>
    </section>
  );
}
