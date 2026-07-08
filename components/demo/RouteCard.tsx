import type { ScoredRoute } from '@/lib/types';

const LABEL_COPY = { safest: 'Safest route', fastest: 'Fastest route' } as const;

/**
 * SafeWalk · /demo — RouteCard
 * Pink-themed, glass card with score + ETA + lit-ratio + hotspot pill.
 * Safest = pink accent (the brand pick), Fastest = soft white (the trade-off).
 */
export function RouteCard({
  route,
  fastestSeconds,
}: {
  route: ScoredRoute;
  fastestSeconds?: number;
}) {
  const minutes = Math.round(route.durationSeconds / 60);
  const lit = Math.round(route.score.litRatio * 100);
  const score = Math.round(route.score.combined * 100);
  const km = (route.distanceMeters / 1000).toFixed(2);
  const isSafest = route.label === 'safest';

  // Brand: safest is the hero (pink), fastest is the muted trade-off (warm white)
  const accent = isSafest ? 'var(--pink)' : 'rgba(255,255,255,0.55)';
  const glow = isSafest
    ? '0 0 0 1px rgba(255,95,168,0.35), 0 18px 60px -20px rgba(255,95,168,0.7), 0 0 80px -10px rgba(255,95,168,0.25)'
    : '0 0 0 1px rgba(255,255,255,0.08), 0 12px 40px -20px rgba(0,0,0,0.5)';
  const eyebrow = isSafest ? '◆ Pick this' : '★ Quickest';
  const hotspots = route.score.hotspotsHit.length;

  const delta =
    !isSafest || fastestSeconds === undefined
      ? null
      : Math.round((route.durationSeconds - fastestSeconds) / 60);

  return (
    <article
      className="relative isolate flex flex-col rounded-2xl p-6 overflow-hidden transition-all hover:-translate-y-0.5"
      style={{
        background: isSafest
          ? 'linear-gradient(180deg, rgba(255,95,168,0.08) 0%, rgba(20,8,32,0.85) 100%)'
          : 'rgba(20,8,32,0.75)',
        backdropFilter: 'blur(14px)',
        border: '1px solid var(--landing-line)',
        boxShadow: glow,
      }}
    >
      {/* top hairline accent */}
      <div
        aria-hidden
        className="absolute top-0 left-0 h-px w-full"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
      />
      {/* left vertical accent */}
      <div
        aria-hidden
        className="absolute top-0 left-0 h-full w-[3px]"
        style={{ background: `linear-gradient(180deg, ${accent} 0%, transparent 80%)` }}
      />

      <header className="flex items-start justify-between gap-4">
        <div>
          <p
            className="font-mono text-[10px] tracking-[0.28em] uppercase"
            style={{ color: accent }}
          >
            {eyebrow}
          </p>
          <h3
            className="mt-2 font-display text-[1.6rem] leading-tight tracking-[-0.01em] font-light"
            style={{ color: 'var(--landing-paper)' }}
          >
            {LABEL_COPY[route.label]}
          </h3>
        </div>
        <div className="text-right">
          <div
            className="font-mono text-[10px] tracking-[0.22em] uppercase"
            style={{ color: 'var(--landing-faint)' }}
          >
            Score
          </div>
          <div
            className="font-display text-4xl leading-none font-light tabular mt-1"
            style={{
              color: accent,
              textShadow: isSafest ? '0 0 24px rgba(255,95,168,0.4)' : 'none',
            }}
          >
            {score}
          </div>
        </div>
      </header>

      <dl
        className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 pt-5"
        style={{ borderTop: '1px solid var(--landing-line)' }}
      >
        <div>
          <dt
            className="font-mono text-[10px] tracking-[0.22em] uppercase"
            style={{ color: 'var(--landing-faint)' }}
          >
            ETA
          </dt>
          <dd className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
            <span
              className="font-display text-[1.7rem] leading-none font-light tabular"
              style={{ color: 'var(--landing-paper)' }}
            >
              {minutes}
            </span>
            <span
              className="font-mono text-[11px]"
              style={{ color: 'var(--landing-faint)' }}
            >
              min
            </span>
            {delta !== null && delta > 0 && (
              <span
                className="ml-1 font-mono text-[10px] tracking-[0.18em] uppercase"
                style={{ color: 'var(--landing-mute)' }}
              >
                +{delta}m vs fastest
              </span>
            )}
          </dd>
        </div>

        <div>
          <dt
            className="font-mono text-[10px] tracking-[0.22em] uppercase"
            style={{ color: 'var(--landing-faint)' }}
          >
            Distance
          </dt>
          <dd className="mt-1.5 flex items-baseline gap-1.5">
            <span
              className="font-display text-[1.7rem] leading-none font-light tabular"
              style={{ color: 'var(--landing-paper)' }}
            >
              {km}
            </span>
            <span
              className="font-mono text-[11px]"
              style={{ color: 'var(--landing-faint)' }}
            >
              km
            </span>
          </dd>
        </div>
      </dl>

      <div
        className="mt-5 pt-4"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div className="flex items-center justify-between gap-3">
          <span
            className="font-mono text-[10px] tracking-[0.22em] uppercase"
            style={{ color: 'var(--landing-faint)' }}
          >
            Lit-street ratio
          </span>
          <span
            className="font-display text-[1.05rem] leading-none font-light tabular"
            style={{ color: accent }}
          >
            {lit}%
          </span>
        </div>
        <div
          className="mt-2 h-1.5 rounded-full overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.06)' }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-700 ease-out"
            style={{
              width: `${lit}%`,
              background: accent,
              boxShadow: `0 0 14px ${accent}`,
            }}
          />
        </div>
      </div>

      <div
        className="mt-5 pt-4 flex items-start justify-between gap-3"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        {hotspots > 0 ? (
          <>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] uppercase shrink-0"
              style={{
                border: '1px solid var(--landing-alert)',
                background: 'rgba(255,89,89,0.12)',
                color: 'var(--landing-alert)',
              }}
            >
              ⚠ {hotspots} zone{hotspots > 1 ? 's' : ''}
            </span>
            <span
              className="text-[11px] leading-relaxed text-right break-words"
              style={{ color: 'var(--landing-mute)' }}
            >
              {route.score.hotspotsHit.map((h) => h.label).join(' · ')}
            </span>
          </>
        ) : (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] uppercase"
            style={{
              border: '1px solid var(--pink)',
              background: 'rgba(255,95,168,0.1)',
              color: 'var(--pink-soft)',
            }}
          >
            ✓ no hotspots
          </span>
        )}
      </div>
    </article>
  );
}
