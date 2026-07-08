export function Footer() {
  return (
    <footer
      className="relative px-6 lg:px-10 pt-20 pb-10 overflow-hidden"
      style={{ borderTop: '1px solid var(--landing-line)' }}
    >
      <div className="max-w-[1400px] mx-auto grid md:grid-cols-[1.4fr_1fr_1fr] gap-12">
        <div>
          <div
            className="flex items-center gap-3 font-mono uppercase"
            style={{
              fontSize: '11px',
              letterSpacing: '0.22em',
              color: 'var(--landing-mute)',
            }}
          >
            <span className="brand-pink-dot" />
            <span>SafeWalk</span>
          </div>
          <p
            className="font-display font-light mt-6 max-w-[22rem]"
            style={{ fontSize: '1.6rem', lineHeight: 1.2 }}
          >
            Empowering women to move{' '}
            <em className="italic" style={{ color: 'var(--pink)' }}>
              safely
            </em>{' '}
            and{' '}
            <em className="italic" style={{ color: 'var(--pink)' }}>
              freely
            </em>
            .
          </p>
        </div>

        <div>
          <h4
            className="font-mono uppercase mb-[18px]"
            style={{
              fontSize: '11px',
              letterSpacing: '0.28em',
              color: 'var(--landing-faint)',
              fontWeight: 400,
            }}
          >
            Roadmap
          </h4>
          <ul className="space-y-2.5">
            <li
              className="flex justify-between gap-3 text-sm"
              style={{ color: 'var(--landing-paper)' }}
            >
              <span style={{ color: 'var(--landing-mute)' }}>Y1 · Vienna</span>
              <span className="font-mono" style={{ color: 'var(--pink-soft)' }}>
                €0.25M
              </span>
            </li>
            <li
              className="flex justify-between gap-3 text-sm"
              style={{ color: 'var(--landing-paper)' }}
            >
              <span style={{ color: 'var(--landing-mute)' }}>Y2 · DACH</span>
              <span className="font-mono" style={{ color: 'var(--pink-soft)' }}>
                €2.5M
              </span>
            </li>
            <li
              className="flex justify-between gap-3 text-sm"
              style={{ color: 'var(--landing-paper)' }}
            >
              <span style={{ color: 'var(--landing-mute)' }}>Y3 · Europe</span>
              <span className="font-mono" style={{ color: 'var(--pink-soft)' }}>
                €10M+
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h4
            className="font-mono uppercase mb-[18px]"
            style={{
              fontSize: '11px',
              letterSpacing: '0.28em',
              color: 'var(--landing-faint)',
              fontWeight: 400,
            }}
          >
            The bundle · €2.99/mo
          </h4>
          <ul className="space-y-2.5">
            <li className="text-sm" style={{ color: 'var(--landing-paper)' }}>
              Safer route comparison
            </li>
            <li className="text-sm" style={{ color: 'var(--landing-paper)' }}>
              Live location sharing
            </li>
            <li className="text-sm" style={{ color: 'var(--landing-paper)' }}>
              Silent SOS
            </li>
            <li className="text-sm" style={{ color: 'var(--landing-mute)' }}>
              vs. €20–40/mo taxi spend
            </li>
          </ul>
        </div>
      </div>

      <div
        className="max-w-[1400px] mx-auto mt-14 pt-6 flex flex-wrap justify-between gap-4 font-mono uppercase"
        style={{
          borderTop: '1px solid var(--landing-line)',
          fontSize: '10px',
          letterSpacing: '0.22em',
          color: 'var(--landing-faint)',
        }}
      >
        <span>© 2026 · SafeWalk</span>
        <span>Vienna → DACH → Europe</span>
      </div>
    </footer>
  );
}
