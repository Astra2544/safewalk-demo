import Link from 'next/link';

export function ProblemSection() {
  return (
    <section className="relative px-6 py-32 md:py-44 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-12 lg:gap-24 items-start">
        <div className="lg:sticky lg:top-24">
          <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-warn)]">
            ✦ The problem
          </p>
          <p className="mt-6 font-mono text-xs tracking-[0.18em] uppercase text-[var(--color-muted)]">
            Vienna · 1010 · After 22:00
          </p>
        </div>

        <div className="space-y-12">
          <p className="font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] tracking-[-0.015em] font-light">
            Walking apps optimize for{' '}
            <span className="italic text-[var(--color-fast)]">minutes saved</span>.
            <br />
            People walking home alone optimize for{' '}
            <span className="italic text-[var(--color-safe)]">stories not lived</span>.
          </p>

          <div className="grid sm:grid-cols-2 gap-8 pt-8 border-t hairline">
            <Stat value="63%" label="Of women in Vienna report changing route at night for safety reasons" />
            <Stat value="12 min" label="Median detour they're willing to take to avoid one dim alley" />
            <Stat value="0" label="Mainstream walking apps that score routes on lighting" />
            <Stat value="2 routes" label="What SafeWalk gives back: fastest and safest, side by side" />
          </div>

          <blockquote className="border-l-2 border-[var(--color-fast)] pl-6 py-2 text-lg md:text-xl text-[var(--color-fg)] leading-relaxed font-light italic">
            &ldquo;I&rsquo;d rather walk twelve more minutes through a lit street than save four through a park I can&rsquo;t see across.&rdquo;
            <footer className="mt-4 not-italic font-mono text-[11px] tracking-[0.18em] uppercase text-[var(--color-muted)]">
              — User research, Vienna 1st, March 2026
            </footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-4xl md:text-5xl font-light tracking-tight tabular text-[var(--color-fg)]">
        {value}
      </div>
      <p className="mt-3 text-sm text-[var(--color-muted)] leading-relaxed max-w-[28ch]">{label}</p>
    </div>
  );
}

const SIGNALS = [
  {
    code: 'G/01',
    name: 'Google Directions',
    role: 'Walking alternatives',
    body: 'We ask Google for up to three walking variants — the fastest plus credible alternatives. They become the candidate set, never the final ranking.',
    accent: 'fast' as const,
  },
  {
    code: 'OSM/02',
    name: 'OpenStreetMap · lit=*',
    role: 'Street lighting truth',
    body: 'For every metre of every candidate, we ask OSM whether the underlying way is tagged as lit. That gives us a coverage ratio between 0 and 1.',
    accent: 'safe' as const,
  },
  {
    code: 'CUR/03',
    name: 'Curated concern zones',
    role: 'Local knowledge',
    body: 'Hand-curated points for the 1st district — dim parks, reported incidents, low-foot-traffic underpasses. Each route gets a penalty per zone within 100m.',
    accent: 'warn' as const,
  },
];

export function SignalsSection() {
  return (
    <section id="signals" className="relative px-6 py-32 md:py-40 border-t hairline">
      <div className="max-w-7xl mx-auto">
        <header className="grid md:grid-cols-[1fr_1.4fr] gap-8 md:gap-16 items-end mb-20">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-safe)]">
              ◆ The signals
            </p>
            <h2 className="mt-6 font-display text-[clamp(2.5rem,5vw,4rem)] leading-[0.95] tracking-[-0.02em] font-light">
              Three sources.
              <br />
              <span className="italic text-[var(--color-muted)]">No ML in the loop.</span>
            </h2>
          </div>
          <p className="text-lg text-[var(--color-muted)] leading-relaxed max-w-xl md:justify-self-end">
            Every input is auditable. We don&rsquo;t hide behind a model — if a route scores 87, you can point to the lit ratio and the concern zones that got it there.
          </p>
        </header>

        <div className="grid md:grid-cols-3 gap-px bg-[var(--color-line)] border hairline">
          {SIGNALS.map((s) => (
            <article
              key={s.code}
              className="bg-[var(--color-bg)] p-8 md:p-10 group transition-colors hover:bg-[var(--color-bg-elev)]"
            >
              <div className="flex items-center justify-between">
                <span
                  className={
                    s.accent === 'fast'
                      ? 'font-mono text-[11px] tracking-[0.24em] uppercase text-[var(--color-fast)]'
                      : s.accent === 'safe'
                        ? 'font-mono text-[11px] tracking-[0.24em] uppercase text-[var(--color-safe)]'
                        : 'font-mono text-[11px] tracking-[0.24em] uppercase text-[var(--color-warn)]'
                  }
                >
                  {s.code}
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--color-faint)]">
                  {s.role}
                </span>
              </div>
              <h3 className="mt-12 font-display text-2xl md:text-3xl leading-tight tracking-[-0.01em] font-light">
                {s.name}
              </h3>
              <p className="mt-6 text-sm md:text-base text-[var(--color-muted)] leading-relaxed">
                {s.body}
              </p>
              <div className="mt-10 h-px w-12 bg-[var(--color-line)] group-hover:w-24 transition-all" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ScoringSection() {
  return (
    <section id="scoring" className="relative px-6 py-32 md:py-44 border-t hairline overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-fast)]">
          ⌬ The scoring
        </p>
        <h2 className="mt-6 font-display text-[clamp(2.5rem,5vw,4rem)] leading-[0.95] tracking-[-0.02em] font-light max-w-3xl">
          One number. <span className="italic text-[var(--color-muted)]">Two parts.</span>
          <br />
          <span className="italic text-[var(--color-fast)]">Zero magic.</span>
        </h2>

        <div className="mt-20 rounded-3xl border hairline bg-[var(--color-bg-elev)]/40 backdrop-blur p-8 md:p-16 relative overflow-hidden">
          <div
            className="absolute -inset-px rounded-3xl pointer-events-none"
            style={{
              background:
                'radial-gradient(600px 200px at 30% 0%, oklch(0.78 0.15 75 / 0.08), transparent 70%), radial-gradient(600px 200px at 80% 100%, oklch(0.78 0.16 155 / 0.08), transparent 70%)',
            }}
          />
          <div className="relative font-display text-[clamp(1.5rem,4vw,3rem)] leading-tight tracking-[-0.015em] font-light text-[var(--color-fg)] flex flex-wrap items-baseline gap-x-4 gap-y-3">
            <span className="text-[var(--color-muted)]">combined</span>
            <span>=</span>
            <span className="text-[var(--color-fast)]">0.7</span>
            <span>·</span>
            <span className="italic">litRatio</span>
            <span>+</span>
            <span className="text-[var(--color-safe)]">0.3</span>
            <span>·</span>
            <span className="italic">(1 − hotspotPenalty)</span>
          </div>

          <div className="relative mt-12 grid md:grid-cols-2 gap-8 md:gap-16">
            <Term
              accent="fast"
              code="litRatio ∈ [0, 1]"
              title="Lit street coverage"
              body="Sample the route every 50m. For each sample, look up the nearest OSM way and check its lit tag. The fraction tagged yes is your lit ratio."
            />
            <Term
              accent="safe"
              code="hotspotPenalty ∈ [0, 1]"
              title="Concern-zone penalty"
              body="For each concern zone within 100m of the route, add severity (1–3, normalized). Capped at 1 so a single bad block can't dominate the score."
            />
          </div>
        </div>

        <p className="mt-12 max-w-3xl text-base md:text-lg text-[var(--color-muted)] leading-relaxed">
          The fastest route keeps its label by definition. The safest is whichever candidate has the highest combined score — even when that costs a few minutes. If both happen to be the same path, you only see one card. No spam.
        </p>
      </div>
    </section>
  );
}

function Term({
  accent,
  code,
  title,
  body,
}: {
  accent: 'fast' | 'safe';
  code: string;
  title: string;
  body: string;
}) {
  const accentColor = accent === 'fast' ? 'var(--color-fast)' : 'var(--color-safe)';
  return (
    <div className="border-l hairline pl-6">
      <p className="font-mono text-xs tracking-[0.2em] uppercase" style={{ color: accentColor }}>
        {code}
      </p>
      <h4 className="mt-3 font-display text-xl md:text-2xl tracking-tight font-light">{title}</h4>
      <p className="mt-3 text-sm md:text-base text-[var(--color-muted)] leading-relaxed">{body}</p>
    </div>
  );
}

export function CTASection() {
  return (
    <section className="relative px-6 py-32 md:py-48 border-t hairline overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(700px 380px at 50% 0%, oklch(0.32 0.13 75 / 0.18), transparent 70%)',
        }}
      />
      <div className="relative max-w-4xl mx-auto text-center">
        <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--color-fast)]">
          → Try it
        </p>
        <h2 className="mt-6 font-display text-[clamp(2.5rem,7vw,6rem)] leading-[0.95] tracking-[-0.02em] font-light">
          Walk it,
          <br />
          <span className="italic text-[var(--color-fast)]">don&rsquo;t guess it.</span>
        </h2>
        <p className="mt-10 text-lg md:text-xl text-[var(--color-muted)] leading-relaxed max-w-2xl mx-auto">
          Type two addresses inside Vienna&rsquo;s 1st district. Get a fastest route and a safest one, scored and rendered on the same map.
        </p>
        <div className="mt-14 flex flex-wrap items-center justify-center gap-5">
          <Link
            href="/demo"
            className="group relative inline-flex items-center gap-3 rounded-full bg-[var(--color-fast)] px-8 py-5 text-base md:text-lg font-medium text-[var(--color-bg)] transition-transform hover:-translate-y-0.5"
            style={{ boxShadow: 'var(--shadow-glow-fast)' }}
          >
            Open the demo
            <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[var(--color-muted)]">
            Localhost · No data leaves your machine
          </span>
        </div>
      </div>
    </section>
  );
}
