import { describe, it, expect } from 'vitest';
import { findHotspotsNear, hotspotPenalty } from '@/lib/safety/hotspots';
import type { Hotspot, RouteSample } from '@/lib/types';

const HS: Hotspot[] = [
  { id: 'a', label: 'A', lat: 48.2118, lng: 16.3781, severity: 3, reason: '' },
  { id: 'b', label: 'B', lat: 48.2008, lng: 16.3700, severity: 2, reason: '' },
];

describe('findHotspotsNear', () => {
  it('flags a hotspot when a sample is within the radius', () => {
    const samples: RouteSample[] = [{ lat: 48.2119, lng: 16.3782, distanceFromStartMeters: 0 }];
    expect(findHotspotsNear(samples, HS, 100)).toHaveLength(1);
  });
  it('returns empty when all hotspots are far', () => {
    const samples: RouteSample[] = [{ lat: 48.190, lng: 16.300, distanceFromStartMeters: 0 }];
    expect(findHotspotsNear(samples, HS, 100)).toHaveLength(0);
  });
});

describe('hotspotPenalty', () => {
  it('returns 0 when no hotspots are hit', () => {
    expect(hotspotPenalty([])).toBe(0);
  });
  it('returns at most 1 even for many severe hits', () => {
    const hits: Hotspot[] = Array.from({ length: 20 }, (_, i) => ({
      id: `h${i}`, label: '', lat: 0, lng: 0, severity: 3, reason: '',
    }));
    expect(hotspotPenalty(hits)).toBeLessThanOrEqual(1);
  });
  it('a single severity-3 hit yields a higher penalty than a single severity-1 hit', () => {
    const sev3: Hotspot = { id: 'x', label: '', lat: 0, lng: 0, severity: 3, reason: '' };
    const sev1: Hotspot = { id: 'y', label: '', lat: 0, lng: 0, severity: 1, reason: '' };
    expect(hotspotPenalty([sev3])).toBeGreaterThan(hotspotPenalty([sev1]));
  });
});
