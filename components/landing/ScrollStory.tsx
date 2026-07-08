'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { ParallaxStack } from './ParallaxStack';

function useSectionProgress(ref: RefObject<HTMLElement | null>) {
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
        const scrolled = -rect.top;
        const p = Math.max(0, Math.min(1, scrolled / total));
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

export function ScrollStory() {
  return (
    <>
      <ProblemScene />
      <ParallaxStack />
      <SignalsStack />
      <FormulaScene />
      <CTAScene />
    </>
  );
}

function ProblemScene() {
  const ref = useRef<HTMLElement>(null);
  const progress = useSectionProgress(ref);
  const ramp = Math.min(1, progress / 0.55);
  const value = Math.round(94 * ramp);
  return (
    <section ref={ref} className="relative" style={{ height: '200vh' }}>
      <div className="sticky top-0 h-screen flex items-center justify-center px-6 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(900px 600px at 50% 50%, oklch(0.7 0.21 25 / 0.18) 0%, transparent 65%)',
            opacity: 0.4 + ramp * 0.6,
            transition: 'opacity 200ms linear',
          }}
        />
        <div className="relative max-w-6xl w-full">
          <p
            className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--color-dawn)] mb-10 transition-opacity duration-700"
            style={{ opacity: ramp > 0.05 ? 1 : 0 }}
          >
            The problem · Survey · 47 women · 16–30 · European cities
          </p>
          <div className="flex items-baseline gap-6 flex-wrap">
            <span
              className="font-display font-light leading-[0.85] tabular tracking-[-0.04em] text-[clamp(8rem,22vw,22rem)] text-[var(--color-paper)]"
              style={{
                textShadow: `0 0 ${40 + ramp * 40}px oklch(0.7 0.21 25 / ${ramp * 0.4})`,
              }}
            >
              {value}
            </span>
            <span className="font-display font-light text-[clamp(4rem,10vw,10rem)] leading-none text-[var(--color-rust)]">
              %
            </span>
          </div>
          <h2
            className="mt-10 font-display font-light leading-[0.95] tracking-[-0.02em] text-[clamp(2.2rem,5vw,4.5rem)] text-balance max-w-4xl text-[var(--color-paper)] transition-all duration-700"
            style={{
              opacity: ramp > 0.25 ? 1 : 0,
              transform: ramp > 0.25 ? 'translateY(0)' : 'translateY(20px)',
            }}
          >
            avoid certain routes after dark. <span className="text-[var(--color-paper-mute)]">78% take a taxi or change plans for safety.</span>
          </h2>
          <p
            className="mt-7 max-w-2xl text-lg text-[var(--color-paper-mute)] transition-all duration-700"
            style={{
              opacity: ramp > 0.45 ? 1 : 0,
              transform: ramp > 0.45 ? 'translateY(0)' : 'translateY(20px)',
            }}
          >
            That&rsquo;s a <span className="text-[var(--color-rust)] font-medium">€20–40/month</span> safety-driven taxi spend Google Maps will never re-route around. SafeWalk does — for €2.99/mo.
          </p>
        </div>
      </div>
    </section>
  );
}

const SIGNALS = [
  {
    n: '01',
    label: 'Crime hotspots',
    stat: '12',
    statLabel: 'curated zones',
    body: 'Vienna 1010 incident clusters — parks at 2 a.m., dim alleys, stretches with reported assault.',
    accent: 'oklch(0.7 0.21 25)',
  },
  {
    n: '02',
    label: 'Street lighting',
    stat: '50 m',
    statLabel: 'sample interval',
    body: 'OpenStreetMap lit=* tag, sampled every 50 metres. Lit ratio = lit samples / known samples.',
    accent: 'oklch(0.7 0.17 38)',
  },
  {
    n: '03',
    label: 'Police stations',
    stat: '7',
    statLabel: 'stations · 1010',
    body: 'Every Polizeiinspektion in the 1st district. Routes within 200 m gain a quiet proximity bonus.',
    accent: 'oklch(0.8 0.13 158)',
  },
] as const;

function SignalsStack() {
  const ref = useRef<HTMLElement>(null);
  const progress = useSectionProgress(ref);
  const idx = progress >= 0.66 ? 2 : progress >= 0.33 ? 1 : 0;
  const localProgress = (() => {
    const seg = 1 / 3;
    const start = idx * seg;
    return Math.max(0, Math.min(1, (progress - start) / seg));
  })();
  const active = SIGNALS[idx];

  return (
    <section ref={ref} className="relative" style={{ height: '320vh' }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <div
          className="absolute inset-0 transition-colors duration-700"
          style={{
            background: `radial-gradient(1100px 700px at 30% 40%, ${active.accent}24 0%, transparent 65%), radial-gradient(900px 600px at 80% 80%, ${active.accent}1a 0%, transparent 60%)`,
          }}
        />

        <div className="relative h-full grid lg:grid-cols-[1.1fr_0.9fr] gap-10 px-6 lg:px-12 py-20 max-w-[1600px] mx-auto">
          <div className="relative flex items-center justify-center">
            <SignalVisual idx={idx} progress={localProgress} />
          </div>

          <div className="flex flex-col justify-center">
            <p className="font-mono text-[11px] tracking-[0.32em] uppercase text-[var(--color-paper-mute)] mb-6">
              Signal · {active.n} of 03
            </p>
            <div className="overflow-hidden">
              <h2
                key={`label-${idx}`}
                className="font-display font-light leading-[0.92] tracking-[-0.025em] text-[clamp(3rem,8vw,7rem)] text-balance"
                style={{
                  animation: 'rise-in 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both',
                  color: active.accent,
                }}
              >
                {active.label}
              </h2>
            </div>

            <div className="mt-10 flex items-baseline gap-5">
              <span
                key={`stat-${idx}`}
                className="font-display font-light tabular text-[clamp(3.5rem,8vw,7rem)] leading-none"
                style={{
                  color: active.accent,
                  animation: 'rise-in 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s both',
                }}
              >
                {active.stat}
              </span>
              <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-paper-mute)]">
                {active.statLabel}
              </span>
            </div>

            <p
              key={`body-${idx}`}
              className="mt-10 max-w-md text-lg text-[var(--color-paper)] leading-relaxed text-pretty"
              style={{
                animation: 'rise-in 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s both',
              }}
            >
              {active.body}
            </p>

            <ol className="mt-14 flex items-center gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--color-paper-faint)]">
              {SIGNALS.map((s, i) => (
                <li key={s.n} className="flex items-center gap-2">
                  <span
                    className="inline-block h-px transition-all duration-500"
                    style={{
                      background: i === idx ? active.accent : 'var(--color-paper-faint)',
                      width: i === idx ? '64px' : '36px',
                    }}
                  />
                  <span style={{ color: i === idx ? 'var(--color-paper)' : undefined }}>
                    {s.n}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function SignalVisual({ idx, progress }: { idx: number; progress: number }) {
  return (
    <div className="relative w-full max-w-[640px] aspect-square">
      <div
        className="absolute inset-0 rounded-md border hairline overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, oklch(0.21 0.025 50) 0%, oklch(0.13 0.018 50) 75%)',
        }}
      >
        <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern id="signal-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="oklch(0.32 0.018 50 / 0.4)" strokeWidth="0.6" />
            </pattern>
            <radialGradient id="lit-gradient" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="oklch(0.7 0.17 38)" stopOpacity="0.6" />
              <stop offset="100%" stopColor="oklch(0.7 0.17 38)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="400" fill="url(#signal-grid)" />

          {idx === 0 && <CrimeLayer progress={progress} />}
          {idx === 1 && <LightingLayer progress={progress} />}
          {idx === 2 && <PoliceLayer progress={progress} />}
        </svg>
      </div>
    </div>
  );
}

function CrimeLayer({ progress }: { progress: number }) {
  const points: Array<[number, number, number]> = [
    [120, 130, 26],
    [240, 110, 32],
    [310, 200, 22],
    [180, 240, 30],
    [90, 290, 24],
    [280, 310, 28],
    [200, 180, 18],
  ];
  return (
    <g>
      {points.map(([cx, cy, r], i) => {
        const t = Math.max(0, Math.min(1, progress * points.length - i));
        return (
          <g key={i} style={{ opacity: t }}>
            <circle cx={cx} cy={cy} r={r * (0.6 + t * 0.6)} fill="oklch(0.7 0.21 25 / 0.16)" />
            <circle cx={cx} cy={cy} r={r * 0.45 * t} fill="oklch(0.7 0.21 25 / 0.32)" />
            <circle cx={cx} cy={cy} r={4} fill="oklch(0.7 0.21 25)" />
          </g>
        );
      })}
    </g>
  );
}

function LightingLayer({ progress }: { progress: number }) {
  const samples = 14;
  return (
    <g>
      <circle cx="200" cy="200" r={60 + progress * 130} fill="url(#lit-gradient)" style={{ opacity: progress }} />
      <path
        d="M 50 320 Q 130 280 200 240 T 350 100"
        fill="none"
        stroke="oklch(0.45 0.025 50 / 0.6)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      {Array.from({ length: samples }).map((_, i) => {
        const t = i / (samples - 1);
        const x = 50 + t * 300;
        const y = 320 - Math.sin(t * Math.PI) * 220;
        const lit = i % 4 !== 1;
        const visible = progress * samples > i;
        return (
          <g key={i} style={{ opacity: visible ? 1 : 0 }}>
            <circle
              cx={x}
              cy={y}
              r={lit ? 5 : 4}
              fill={lit ? 'oklch(0.7 0.17 38)' : 'oklch(0.32 0.018 50)'}
              stroke={lit ? 'oklch(0.97 0.012 80 / 0.4)' : 'oklch(0.45 0.025 50)'}
              strokeWidth="0.8"
            />
            {lit && <circle cx={x} cy={y} r="14" fill="oklch(0.7 0.17 38 / 0.18)" />}
          </g>
        );
      })}
    </g>
  );
}

function PoliceLayer({ progress }: { progress: number }) {
  const stations: Array<[number, number, string]> = [
    [110, 110, 'Schottenring'],
    [240, 90, 'Deutschmeister'],
    [310, 220, 'Stubenring'],
    [180, 280, 'Goethegasse'],
    [90, 220, 'Minoritenplatz'],
    [270, 320, 'Laurenzerberg'],
    [200, 180, 'Brandstätte'],
  ];
  return (
    <g>
      {stations.map(([cx, cy, name], i) => {
        const t = Math.max(0, Math.min(1, progress * stations.length - i));
        return (
          <g key={i} style={{ opacity: t }}>
            <circle
              cx={cx}
              cy={cy}
              r={28 * t}
              fill="oklch(0.8 0.13 158 / 0.1)"
              stroke="oklch(0.8 0.13 158 / 0.4)"
              strokeWidth="0.6"
              strokeDasharray="2 3"
            />
            <rect
              x={cx - 6}
              y={cy - 6}
              width="12"
              height="12"
              fill="oklch(0.8 0.13 158 / 0.25)"
              stroke="oklch(0.8 0.13 158)"
              strokeWidth="1.4"
              transform={`rotate(45 ${cx} ${cy})`}
            />
            <text
              x={cx}
              y={cy + 22}
              textAnchor="middle"
              fontSize="8"
              fontFamily="var(--font-jetbrains-mono)"
              fill="oklch(0.97 0.012 80 / 0.7)"
              style={{ letterSpacing: '0.1em', textTransform: 'uppercase' }}
            >
              {name}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function FormulaScene() {
  const ref = useRef<HTMLElement>(null);
  const progress = useSectionProgress(ref);
  const litFill = Math.min(1, Math.max(0, progress * 2.4));
  const crimeFill = Math.min(1, Math.max(0, (progress - 0.25) * 2.4));
  const showResult = progress > 0.6;

  return (
    <section ref={ref} className="relative" style={{ height: '180vh' }}>
      <div className="sticky top-0 h-screen flex items-center justify-center px-6 overflow-hidden">
        <div className="max-w-6xl w-full">
          <p
            className="font-mono text-[11px] tracking-[0.32em] uppercase text-[var(--color-paper-mute)] mb-10 transition-opacity duration-700"
            style={{ opacity: progress > 0.05 ? 1 : 0 }}
          >
            The score · One number you can defend
          </p>

          <div className="space-y-14">
            <div
              className="grid md:grid-cols-[280px_1fr] gap-6 md:gap-12 items-end transition-all duration-700"
              style={{
                opacity: progress > 0.05 ? 1 : 0,
                transform: progress > 0.05 ? 'translateY(0)' : 'translateY(20px)',
              }}
            >
              <span className="font-display font-light text-[clamp(4rem,9vw,8rem)] leading-none text-[var(--color-rust)] tabular tracking-[-0.04em]">
                70%
              </span>
              <div className="max-w-2xl">
                <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-paper-mute)] mb-3">
                  Lit ratio · 70 % weight
                </div>
                <div className="h-2 rounded-full bg-[var(--color-ink-3)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-1000 ease-out"
                    style={{
                      width: `${litFill * 70}%`,
                      background: 'oklch(0.7 0.17 38)',
                      boxShadow: '0 0 22px oklch(0.7 0.17 38 / 0.55)',
                    }}
                  />
                </div>
              </div>
            </div>

            <div
              className="grid md:grid-cols-[280px_1fr] gap-6 md:gap-12 items-end transition-all duration-700"
              style={{
                opacity: progress > 0.18 ? 1 : 0,
                transform: progress > 0.18 ? 'translateY(0)' : 'translateY(20px)',
              }}
            >
              <span className="font-display font-light text-[clamp(4rem,9vw,8rem)] leading-none text-[var(--color-alert)] tabular tracking-[-0.04em]">
                30%
              </span>
              <div className="max-w-2xl">
                <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-paper-mute)] mb-3">
                  Crime penalty · 30 % weight (inverted)
                </div>
                <div className="h-2 rounded-full bg-[var(--color-ink-3)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-1000 ease-out"
                    style={{
                      width: `${crimeFill * 30}%`,
                      background: 'oklch(0.7 0.21 25)',
                      boxShadow: '0 0 22px oklch(0.7 0.21 25 / 0.55)',
                    }}
                  />
                </div>
              </div>
            </div>

            <div
              className="pt-10 mt-12 border-t hairline transition-all duration-1000"
              style={{
                opacity: showResult ? 1 : 0,
                transform: showResult ? 'translateY(0)' : 'translateY(40px)',
              }}
            >
              <div className="flex items-baseline gap-6 flex-wrap">
                <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-paper-mute)]">
                  Police proximity ·
                </span>
                <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-moss)]">
                  Tie-breaker bonus when within 200 m
                </span>
              </div>
              <h2 className="mt-6 font-display font-light leading-[0.92] tracking-[-0.025em] text-[clamp(2.5rem,6vw,5.5rem)] text-balance max-w-4xl text-[var(--color-paper)]">
                A walk you can <span className="italic text-[var(--color-dawn)]">sleep with</span>.
              </h2>
              <div className="mt-10 grid sm:grid-cols-3 gap-4 font-mono text-[10px] tracking-[0.28em] uppercase max-w-3xl">
                <div className="rounded-md border hairline px-4 py-3 bg-[var(--color-ink-2)]/40">
                  <div className="text-[var(--color-dawn)]">Safe Route</div>
                  <div className="mt-1 text-[var(--color-paper-faint)] normal-case tracking-normal">Compare two paths</div>
                </div>
                <div className="rounded-md border hairline px-4 py-3 bg-[var(--color-ink-2)]/40">
                  <div className="text-[var(--color-rust)]">Live Sharing</div>
                  <div className="mt-1 text-[var(--color-paper-faint)] normal-case tracking-normal">Friends watch in real time</div>
                </div>
                <div className="rounded-md border hairline px-4 py-3 bg-[var(--color-ink-2)]/40">
                  <div className="text-[var(--color-moss)]">Silent SOS</div>
                  <div className="mt-1 text-[var(--color-paper-faint)] normal-case tracking-normal">One discreet tap</div>
                </div>
              </div>
              <p className="mt-6 font-mono text-[11px] tracking-[0.22em] uppercase text-[var(--color-paper-faint)]">
                €2.99/mo bundle · vs €20–40/mo taxi-spend
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CTAScene() {
  return (
    <section className="relative px-6 py-32 md:py-44 overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(1000px 600px at 50% 50%, oklch(0.86 0.10 75 / 0.16) 0%, transparent 65%)',
        }}
      />
      <div className="relative max-w-5xl mx-auto text-center">
        <p className="font-mono text-[11px] tracking-[0.32em] uppercase text-[var(--color-dawn)]">
          Step into the demo · Vienna 1010
        </p>
        <h2 className="mt-8 font-display font-light leading-[0.9] tracking-[-0.03em] text-[clamp(3.5rem,11vw,11rem)] text-balance text-[var(--color-paper)]">
          Pick your <span className="italic text-[var(--color-dawn)]">night</span>.
        </h2>
        <p className="mt-8 max-w-xl mx-auto text-lg text-[var(--color-paper-mute)] leading-relaxed">
          Two addresses. Two routes. <span className="text-[var(--color-dawn)]">One you can sleep with.</span>
        </p>
        <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-5">
          <Link
            href="/demo"
            className="group inline-flex items-center gap-3 rounded-full bg-[var(--color-dawn)] px-10 py-5 text-lg font-medium text-[var(--color-ink-1)] transition-transform hover:-translate-y-0.5"
            style={{ boxShadow: 'var(--shadow-glow-dawn)' }}
          >
            Open the live demo
            <span className="inline-block transition-transform group-hover:translate-x-1.5">→</span>
          </Link>
          <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-paper-faint)]">
            Y1 · 7,000 paying users · €0.25M ARR
          </span>
        </div>
      </div>
    </section>
  );
}
