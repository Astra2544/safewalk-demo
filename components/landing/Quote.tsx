import Link from 'next/link';

export function Quote() {
  return (
    <section className="relative px-6 lg:px-10 py-[200px] text-center">
      <blockquote
        className="font-display font-light mx-auto"
        style={{
          fontSize: 'clamp(2.4rem, 6vw, 5rem)',
          lineHeight: 1.05,
          letterSpacing: '-0.03em',
          maxWidth: '22ch',
        }}
      >
        Your safety is{' '}
        <em className="italic" style={{ color: 'var(--pink)' }}>
          our priority
        </em>
        .
      </blockquote>
      <div className="mt-14">
        <Link href="/demo" className="btn-pink">
          Open the demo <span className="arrow">→</span>
        </Link>
      </div>
    </section>
  );
}
