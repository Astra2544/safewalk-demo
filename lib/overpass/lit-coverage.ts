import type { RouteSample } from '@/lib/types';
import { haversineMeters } from '@/lib/geo/haversine';

export type OverpassWay = {
  tags: Record<string, string>;
  geometry: Array<{ lat: number; lon: number }>;
};

function nearestWayLitTag(sample: RouteSample, ways: OverpassWay[]): string | undefined {
  let best: { dist: number; lit: string | undefined } | null = null;
  for (const w of ways) {
    for (const node of w.geometry) {
      const d = haversineMeters(sample, { lat: node.lat, lng: node.lon });
      if (best === null || d < best.dist) {
        best = { dist: d, lit: w.tags.lit };
      }
    }
  }
  return best?.lit;
}

export function computeLitRatio(samples: RouteSample[], ways: OverpassWay[]): number {
  let known = 0;
  let lit = 0;
  for (const s of samples) {
    const tag = nearestWayLitTag(s, ways);
    if (tag === 'yes' || tag === 'no') {
      known += 1;
      if (tag === 'yes') lit += 1;
    }
  }
  if (known === 0) return 0;
  return lit / known;
}
