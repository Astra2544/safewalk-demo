'use client';
import { useEffect, useRef, useState } from 'react';
import { loadMaps } from '@/lib/google/load-maps';
import type { ScoredRoute } from '@/lib/types';

/**
 * SafeWalk · /demo — RouteMap
 * Real Google Maps with pink-themed dark style matching landing page.
 * Safest = pink, Fastest = warm white.
 */

const COLORS: Record<ScoredRoute['label'], string> = {
  safest: '#ff5fa8',   // pink
  fastest: '#ffffff',  // warm white
};

const HALO_COLORS: Record<ScoredRoute['label'], string> = {
  safest: '#ffa3cd',
  fastest: '#ffffff',
};

// Custom dark map style — deep purple-black to match landing page
const PINK_DARK_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#0d0518' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0d0518' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8a6e84' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#c8a8be' }] },
  { featureType: 'administrative.neighborhood', elementType: 'labels.text.fill', stylers: [{ color: '#a888a4' }] },
  { featureType: 'poi', stylers: [{ visibility: 'simplified' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#7a5e72' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1a1028' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#6f8a72' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1f1230' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0d0518' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#a8859d' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3a1f4a' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#0d0518' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#e0c0d8' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#1a1028' }] },
  { featureType: 'transit.station', elementType: 'labels.text.fill', stylers: [{ color: '#c8a8be' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#06020e' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#5a4870' }] },
];

export function RouteMap({
  routes,
  start,
  end,
}: {
  routes: ScoredRoute[];
  start: { lat: number; lng: number } | null;
  end: { lat: number; lng: number } | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlaysRef = useRef<Array<google.maps.Polyline | google.maps.Marker>>([]);
  const [mapReady, setMapReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadMaps()
      .then((g) => {
        if (cancelled || !containerRef.current) return;
        mapRef.current = new g.maps.Map(containerRef.current, {
          center: { lat: 48.209, lng: 16.372 },
          zoom: 15,
          disableDefaultUI: true,
          zoomControl: true,
          backgroundColor: '#0d0518',
          styles: PINK_DARK_STYLE,
        });
        setMapReady(true);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : 'Map failed to load';
        setLoadError(msg);
      });
    return () => {
      cancelled = true;
      const map = mapRef.current;
      if (map && window.google) {
        window.google.maps.event.clearInstanceListeners(map);
      }
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    overlaysRef.current.forEach((o) => o.setMap(null));
    overlaysRef.current = [];
    if (!routes.length && !start && !end) return;
    const g = window.google;
    const bounds = new g.maps.LatLngBounds();

    // Routes — render fastest first (under) so safest layers on top
    const ordered = [...routes].sort((a, b) =>
      a.label === 'safest' ? 1 : b.label === 'safest' ? -1 : 0,
    );

    for (const r of ordered) {
      const path = g.maps.geometry.encoding.decodePath(r.encodedPolyline);
      const isSafest = r.label === 'safest';

      // Outer glow halo
      const halo = new g.maps.Polyline({
        path,
        strokeColor: HALO_COLORS[r.label],
        strokeWeight: isSafest ? 16 : 10,
        strokeOpacity: isSafest ? 0.22 : 0.12,
        map,
        zIndex: isSafest ? 3 : 1,
      });

      // Main stroke — safest solid pink, fastest dashed white
      const poly = new g.maps.Polyline({
        path,
        strokeColor: COLORS[r.label],
        strokeWeight: isSafest ? 5 : 3,
        strokeOpacity: isSafest ? 1 : 0,
        icons: !isSafest
          ? [
              {
                icon: {
                  path: 'M 0,-1 0,1',
                  strokeOpacity: 0.7,
                  strokeWeight: 3,
                  scale: 3,
                },
                offset: '0',
                repeat: '14px',
              },
            ]
          : undefined,
        map,
        zIndex: isSafest ? 4 : 2,
      });

      overlaysRef.current.push(halo, poly);
      path.forEach((p) => bounds.extend(p));
    }

    // Start marker — soft white outlined pin
    if (start) {
      overlaysRef.current.push(
        new g.maps.Marker({
          position: start,
          map,
          label: { text: 'A', color: '#0a0410', fontWeight: '700', fontSize: '11px' },
          icon: {
            path: g.maps.SymbolPath.CIRCLE,
            scale: 11,
            fillColor: '#fff5f9',
            fillOpacity: 1,
            strokeColor: '#0a0410',
            strokeWeight: 2,
          },
          zIndex: 10,
        }),
      );
      bounds.extend(start);
    }
    // End marker — pink pin (the destination = safe arrival)
    if (end) {
      overlaysRef.current.push(
        new g.maps.Marker({
          position: end,
          map,
          label: { text: 'B', color: '#2a0414', fontWeight: '700', fontSize: '11px' },
          icon: {
            path: g.maps.SymbolPath.CIRCLE,
            scale: 11,
            fillColor: '#ff5fa8',
            fillOpacity: 1,
            strokeColor: '#0a0410',
            strokeWeight: 2,
          },
          zIndex: 10,
        }),
      );
      bounds.extend(end);
    }

    if (routes.length || (start && end)) {
      map.fitBounds(bounds, 80);
    }
  }, [routes, start, end, mapReady]);

  return (
    <div
      className="relative w-full h-full min-h-[480px]"
      style={{ background: '#0d0518' }}
    >
      <div ref={containerRef} className="absolute inset-0" />

      {/* subtle pink edge glow over the map */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at top right, rgba(255,95,168,0.12), transparent 50%), radial-gradient(ellipse at bottom left, rgba(201,55,128,0.08), transparent 55%)',
          mixBlendMode: 'screen',
        }}
      />

      {loadError && (
        <div
          className="absolute inset-0 flex items-center justify-center p-6"
          style={{ background: 'rgba(10,4,16,0.92)', backdropFilter: 'blur(8px)' }}
        >
          <div
            className="max-w-md rounded-2xl p-6"
            style={{
              border: '1px solid var(--landing-line)',
              background: 'rgba(20,8,32,0.85)',
            }}
          >
            <p
              className="font-mono text-[10px] tracking-[0.28em] uppercase"
              style={{ color: 'var(--landing-alert)' }}
            >
              Map could not load
            </p>
            <p
              className="mt-3 font-display text-xl leading-snug font-light"
              style={{ color: 'var(--landing-paper)' }}
            >
              {loadError.includes('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY')
                ? 'Browser API key missing.'
                : 'Google Maps JavaScript API rejected the request.'}
            </p>
            <p
              className="mt-3 text-sm break-words"
              style={{ color: 'var(--landing-mute)' }}
            >
              <span className="font-mono text-xs" style={{ color: 'var(--landing-faint)' }}>
                {loadError}
              </span>
            </p>
            <p
              className="mt-5 text-xs leading-relaxed"
              style={{ color: 'var(--landing-mute)' }}
            >
              Check{' '}
              <code className="font-mono text-xs" style={{ color: 'var(--pink)' }}>
                .env.local
              </code>{' '}
              for{' '}
              <code className="font-mono text-xs" style={{ color: 'var(--pink)' }}>
                NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
              </code>
              , and confirm the Maps JavaScript API is enabled with{' '}
              <code className="font-mono text-xs" style={{ color: 'var(--pink)' }}>
                localhost:3000
              </code>{' '}
              on the referrer allowlist.
            </p>
          </div>
        </div>
      )}

      {/* HUD top bar */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase">
        <span
          className="rounded-full px-3 py-1.5"
          style={{
            background: 'rgba(10,4,16,0.78)',
            backdropFilter: 'blur(8px)',
            color: 'var(--landing-mute)',
            border: '1px solid var(--landing-line)',
          }}
        >
          Vienna 1010
        </span>
        {routes.length > 0 && (
          <div
            className="flex items-center gap-3 rounded-full px-3 py-1.5"
            style={{
              background: 'rgba(10,4,16,0.78)',
              backdropFilter: 'blur(8px)',
              border: '1px solid var(--landing-line)',
            }}
          >
            <span className="flex items-center gap-1.5" style={{ color: 'var(--pink)' }}>
              <span
                className="inline-block h-[2px] w-5 rounded-full"
                style={{ background: '#ff5fa8', boxShadow: '0 0 8px #ff5fa8' }}
              />{' '}
              Safest
            </span>
            <span style={{ color: 'var(--landing-faint)' }}>·</span>
            <span
              className="flex items-center gap-1.5"
              style={{ color: 'rgba(255,255,255,0.7)' }}
            >
              <span
                className="inline-block h-[2px] w-5"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,0.7) 0 4px, transparent 4px 7px)',
                }}
              />{' '}
              Fastest
            </span>
          </div>
        )}
      </div>

      {/* Empty state hint */}
      {!routes.length && !loadError && mapReady && (
        <div
          className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full px-4 py-2"
          style={{
            background: 'rgba(10,4,16,0.78)',
            backdropFilter: 'blur(8px)',
            border: '1px solid var(--landing-line)',
            color: 'var(--landing-mute)',
          }}
        >
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase">
            Enter A and B → compute
          </span>
        </div>
      )}
    </div>
  );
}
