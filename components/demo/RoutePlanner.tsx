'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PlaceAutocomplete } from './PlaceAutocomplete';
import { RouteMap } from './RouteMap';
import { RouteCard } from './RouteCard';
import type { LatLng, RoutesResponse, ScoredRoute } from '@/lib/types';

/**
 * SafeWalk · /demo — RoutePlanner
 * Pink/rose theme matching the landing page.
 * Functionality identical to previous version.
 */
export function RoutePlanner() {
  const [start, setStart] = useState<LatLng | null>(null);
  const [end, setEnd] = useState<LatLng | null>(null);
  const [routes, setRoutes] = useState<ScoredRoute[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  async function compute() {
    if (!start || !end) return;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ start, end }),
        signal: controller.signal,
      });
      const text = await res.text();
      if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
          const err = JSON.parse(text) as { error?: string };
          if (err.error) detail = err.error;
        } catch {
          if (text) detail = `${detail}: ${text.slice(0, 200)}`;
        }
        throw new Error(detail);
      }
      const body = JSON.parse(text) as RoutesResponse;
      if (controller.signal.aborted) return;
      setRoutes(body.routes);
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e instanceof Error ? e.message : 'request failed');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  const ready = !!start && !!end;

  return (
    <div className="landing-page min-h-screen flex flex-col">
      {/* Soft pink ambient halo */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(900px 600px at 75% -10%, rgba(255,95,168,0.18), transparent 60%), radial-gradient(700px 500px at 0% 80%, rgba(201,55,128,0.12), transparent 60%)',
        }}
      />

      <header className="relative z-10 px-6 py-5 flex items-center justify-between"
              style={{ borderBottom: '1px solid var(--landing-line)' }}>
        <div className="flex items-center gap-3">
          <span className="brand-pink-dot" />
          <Link
            href="/"
            className="font-mono text-[11px] tracking-[0.22em] uppercase transition-colors"
            style={{ color: 'var(--landing-mute)' }}
          >
            ← SafeWalk
          </Link>
          <span
            className="font-mono text-[11px] tracking-[0.22em] uppercase"
            style={{ color: 'var(--landing-faint)' }}
          >
            / live demo
          </span>
        </div>
        <span
          className="hidden sm:inline font-mono text-[11px] tracking-[0.2em] uppercase"
          style={{ color: 'var(--landing-mute)' }}
        >
          Vienna 1010 · Walking · Night-aware
        </span>
      </header>

      <div className="relative z-10 flex-1 grid lg:grid-cols-[460px_1fr] min-h-0">
        {/* ------ LEFT SIDEBAR ------ */}
        <aside
          className="flex flex-col"
          style={{
            background: 'rgba(10,4,16,0.65)',
            backdropFilter: 'blur(8px)',
            borderRight: '1px solid var(--landing-line)',
          }}
        >
          {/* Step 01 — header */}
          <div className="p-8" style={{ borderBottom: '1px solid var(--landing-line)' }}>
            <p
              className="font-mono text-[11px] tracking-[0.28em] uppercase"
              style={{ color: 'var(--pink)' }}
            >
              Step 01 · Where
            </p>
            <h1
              className="mt-4 font-display text-[1.95rem] leading-tight tracking-[-0.01em] font-light"
              style={{ color: 'var(--landing-paper)' }}
            >
              Two addresses,{' '}
              <span className="italic" style={{ color: 'var(--pink-soft)' }}>
                inside the 1st.
              </span>
            </h1>
            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: 'var(--landing-mute)' }}
            >
              Autocomplete is bounded to Vienna 1010 — anything outside won&rsquo;t resolve.
            </p>
          </div>

          {/* Step 01 — inputs */}
          <div className="p-8 space-y-5" style={{ borderBottom: '1px solid var(--landing-line)' }}>
            <PlaceAutocomplete
              label="Start"
              onSelect={setStart}
              dotColor="var(--landing-paper)"
            />
            <PlaceAutocomplete
              label="Destination"
              onSelect={setEnd}
              dotColor="var(--pink)"
            />

            <button
              onClick={compute}
              disabled={!ready || loading}
              className="btn-pink w-full justify-center disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                opacity: !ready || loading ? 0.4 : 1,
              }}
            >
              {loading ? (
                <>
                  <span className="inline-block h-2 w-2 rounded-full bg-[#2a0414] animate-pulse" />
                  Computing routes…
                </>
              ) : (
                <>
                  Compute two routes
                  <span className="arrow">→</span>
                </>
              )}
            </button>

            {error && (
              <div
                className="rounded-lg px-4 py-3"
                style={{
                  border: '1px solid rgba(255,89,89,0.4)',
                  background: 'rgba(255,89,89,0.1)',
                }}
              >
                <p
                  className="font-mono text-[10px] tracking-[0.2em] uppercase mb-1"
                  style={{ color: 'var(--landing-alert)' }}
                >
                  Error
                </p>
                <p className="text-sm break-words" style={{ color: 'var(--landing-paper)' }}>
                  {error}
                </p>
              </div>
            )}
          </div>

          {/* Step 02 — results */}
          <div className="p-8 flex-1 overflow-y-auto">
            <div className="flex items-baseline justify-between">
              <p
                className="font-mono text-[11px] tracking-[0.28em] uppercase"
                style={{ color: 'var(--pink)' }}
              >
                Step 02 · Compare
              </p>
              {routes.length === 2 && (
                <span
                  className="font-mono text-[10px] tracking-[0.22em] uppercase"
                  style={{ color: 'var(--landing-faint)' }}
                >
                  2 routes
                </span>
              )}
            </div>

            {routes.length === 0 ? (
              <div
                className="mt-6 rounded-xl p-8 text-center"
                style={{
                  border: '1px dashed var(--landing-line)',
                  background: 'rgba(20,8,32,0.3)',
                }}
              >
                <div
                  className="mx-auto mb-4 flex items-center justify-center w-12 h-12 rounded-full"
                  style={{ background: 'rgba(255,95,168,0.12)' }}
                >
                  <span
                    className="font-display text-xl"
                    style={{ color: 'var(--pink)' }}
                  >
                    ?
                  </span>
                </div>
                <div
                  className="font-display text-[1.4rem] font-light italic"
                  style={{ color: 'var(--landing-paper)' }}
                >
                  No routes yet.
                </div>
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: 'var(--landing-mute)' }}
                >
                  Pick a start and a destination,
                  <br />
                  then compute.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {(() => {
                  const fastest = routes.find((r) => r.label === 'fastest');
                  const fastestSeconds = fastest?.durationSeconds;
                  return routes.map((r) => (
                    <RouteCard key={r.id} route={r} fastestSeconds={fastestSeconds} />
                  ));
                })()}
              </div>
            )}
          </div>
        </aside>

        {/* ------ RIGHT MAP ------ */}
        <RouteMap routes={routes} start={start} end={end} />
      </div>
    </div>
  );
}
