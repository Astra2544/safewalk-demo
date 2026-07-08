import Link from 'next/link';

export function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col justify-center items-center text-center px-6 lg:px-10 pt-[140px] pb-[140px]">
      <div
        className="font-mono text-[11px] tracking-[0.32em] uppercase mb-8 inline-flex items-center gap-3 justify-center"
        style={{ color: 'var(--pink-soft)' }}
      >
        <span aria-hidden style={{ height: '1px', width: '32px', background: 'var(--pink-soft)' }} />
        94% of women avoid routes they feel unsafe on
        <span aria-hidden style={{ height: '1px', width: '32px', background: 'var(--pink-soft)' }} />
      </div>

      <h1
        className="font-display font-light text-balance"
        style={{
          fontSize: 'clamp(4rem, 12vw, 11rem)',
          lineHeight: 0.9,
          letterSpacing: '-0.04em',
        }}
      >
        <span className="block overflow-hidden">
          <span
            className="inline-block"
            style={{
              transform: 'translateY(110%)',
              animation: 'landing-rise 1.2s cubic-bezier(.2,.8,.2,1) 0.05s forwards',
            }}
          >
            Move
          </span>
        </span>
        <span className="block overflow-hidden">
          <span
            className="inline-block italic"
            style={{
              transform: 'translateY(110%)',
              color: 'var(--pink)',
              animation: 'landing-rise 1.2s cubic-bezier(.2,.8,.2,1) 0.25s forwards',
            }}
          >
            fearlessly.
          </span>
        </span>
      </h1>

      <p
        className="mt-7 text-lg md:text-xl font-light"
        style={{
          color: 'var(--landing-mute)',
          opacity: 0,
          animation: 'landing-fade-in 1s 0.7s forwards',
        }}
      >
        AI-powered safer routes · live circle · silent SOS
      </p>

      <div
        className="mt-12"
        style={{ opacity: 0, animation: 'landing-fade-in 1s 1s forwards' }}
      >
        <Link href="/demo" className="btn-pink">
          Try the live demo <span className="arrow">→</span>
        </Link>
      </div>

      <div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 scroll-hint-pink"
        style={{ opacity: 0, animation: 'landing-fade-in 1s 1.5s forwards' }}
      >
        Scroll to see how
      </div>
    </section>
  );
}
