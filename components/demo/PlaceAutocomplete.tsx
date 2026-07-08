'use client';
import { useEffect, useRef } from 'react';
import { loadMaps } from '@/lib/google/load-maps';

const VIENNA_FIRST = { south: 48.196, west: 16.355, north: 48.222, east: 16.385 };

export function PlaceAutocomplete({
  label,
  onSelect,
  dotColor,
}: {
  label: string;
  onSelect: (p: { lat: number; lng: number }) => void;
  dotColor?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  });
  useEffect(() => {
    let cancelled = false;
    const handles: {
      g: typeof google | null;
      ac: google.maps.places.Autocomplete | null;
      listener: google.maps.MapsEventListener | null;
    } = { g: null, ac: null, listener: null };
    loadMaps().then((g) => {
      if (cancelled || !ref.current) return;
      const ac = new g.maps.places.Autocomplete(ref.current, {
        bounds: new g.maps.LatLngBounds(
          { lat: VIENNA_FIRST.south, lng: VIENNA_FIRST.west },
          { lat: VIENNA_FIRST.north, lng: VIENNA_FIRST.east },
        ),
        strictBounds: true,
        fields: ['geometry'],
      });
      const listener = ac.addListener('place_changed', () => {
        const loc = ac.getPlace().geometry?.location;
        if (loc) onSelectRef.current({ lat: loc.lat(), lng: loc.lng() });
      });
      handles.g = g;
      handles.ac = ac;
      handles.listener = listener;
    });
    return () => {
      cancelled = true;
      if (handles.g && handles.ac && handles.listener) {
        handles.g.maps.event.removeListener(handles.listener);
        handles.g.maps.event.clearInstanceListeners(handles.ac);
      }
    };
  }, []);
  return (
    <label className="block group">
      <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] uppercase text-[var(--color-muted)]">
        {dotColor && (
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ background: dotColor }}
          />
        )}
        {label}
      </span>
      <input
        ref={ref}
        type="text"
        placeholder="e.g. Stephansplatz, Vienna"
        className="mt-2 h-12 w-full min-w-0 rounded-xl border hairline bg-[var(--color-bg-elev)]/60 px-4 py-2 text-base text-[var(--color-fg)] outline-none transition-all placeholder:text-[var(--color-faint)] focus:border-[var(--color-fast)] focus:bg-[var(--color-bg-elev)] focus:ring-2 focus:ring-[var(--color-fast)]/20"
      />
    </label>
  );
}
