import type { Hotspot, RouteSample } from '@/lib/types';
import { haversineMeters } from '@/lib/geo/haversine';

export function findHotspotsNear(
  samples: RouteSample[],
  hotspots: Hotspot[],
  radiusMeters: number,
): Hotspot[] {
  const hits = new Map<string, Hotspot>();
  for (const h of hotspots) {
    for (const s of samples) {
      if (haversineMeters(s, h) <= radiusMeters) {
        hits.set(h.id, h);
        break;
      }
    }
  }
  return [...hits.values()];
}

export function hotspotPenalty(hits: Hotspot[]): number {
  if (hits.length === 0) return 0;
  const totalSeverity = hits.reduce((acc, h) => acc + h.severity, 0);
  return Math.min(1, totalSeverity / 6);
}
