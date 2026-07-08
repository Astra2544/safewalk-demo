const STEPS = [
  {
    n: '01',
    eyebrow: 'Tell us where',
    title: 'Type a start and a destination — anywhere inside the 1st.',
    body: 'Places autocomplete is bounded to Vienna 1010, so there\'s no way to fat-finger a route across town. Two clicks, you\'re ready.',
    accent: 'fast' as const,
  },
  {
    n: '02',
    eyebrow: 'We pull two paths',
    title: 'Google gives us alternatives. We rebuild them as data.',
    body: 'Each polyline gets sampled every 50 metres. Around the bounding box we query OpenStreetMap for streets tagged lit=*, and overlay a curated set of concern zones (parks at 2 a.m., dim alleys, stretches with reported incidents).',
    accent: 'safe' as const,
  },
  {
    n: '03',
    eyebrow: 'We score every metre',
    title: 'Lit ratio plus hotspot penalty. One number you can trust.',
    body: 'Seventy percent weight on lighting coverage, thirty on concern-zone proximity. The walk that wins isn\'t the shortest — it\'s the one your gut would already pick if it had the data.',
    accent: 'fast' as const,
  },
  {
    n: '04',
    eyebrow: 'Pick your night',
    title: 'Two routes, side by side. Choose the one you can sleep with.',
    body: 'See ETA, distance, lit-street coverage, and the names of any concern zones the route brushes. Six minutes longer is sometimes the right answer.',
    accent: 'safe' as const,
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="px-6 py-32 md:py-40 max-w-7xl mx-auto">
      <header className="max-w-3xl">
        <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-fast)]">
          ◇ Method · 04 stages
        </p>
        <h2 className="mt-6 font-display text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[0.95] tracking-[-0.02em] font-light">
          From <span className="italic text-[var(--color-fast)]">two addresses</span>
          <br />
          to <span className="italic text-[var(--color-safe)]">a decision</span> you can defend.
        </h2>
        <p className="mt-8 text-lg text-[var(--color-muted)] max-w-2xl leading-relaxed">
          Every route runs through the same pipeline. No black box, no opinion — just street-level signals you can sanity-check on a map yourself.
        </p>
      </header>

      <ol className="mt-20 space-y-px border-y hairline">
        {STEPS.map((s, i) => (
          <li
            key={s.n}
            className="grid md:grid-cols-[140px_1fr_2fr] gap-6 md:gap-12 py-10 md:py-14 border-b hairline-soft last:border-b-0 group"
          >
            <div className="flex md:flex-col md:items-start items-baseline gap-4 md:gap-3">
              <span
                className={
                  s.accent === 'fast'
                    ? 'font-mono text-xs tracking-[0.3em] uppercase text-[var(--color-fast)]'
                    : 'font-mono text-xs tracking-[0.3em] uppercase text-[var(--color-safe)]'
                }
              >
                Stage {s.n}
              </span>
              <span className="font-display text-5xl md:text-6xl font-light tabular text-[var(--color-faint)] group-hover:text-[var(--color-fg)] transition-colors">
                .{i + 1}
              </span>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[var(--color-muted)] mb-3">
                {s.eyebrow}
              </p>
              <h3 className="font-display text-2xl md:text-3xl leading-tight tracking-[-0.01em] font-light">
                {s.title}
              </h3>
            </div>

            <div className="md:pt-2">
              <p className="text-base md:text-lg text-[var(--color-muted)] leading-relaxed">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
