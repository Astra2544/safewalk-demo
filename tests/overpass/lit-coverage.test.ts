import { describe, it, expect } from 'vitest';
import { computeLitRatio } from '@/lib/overpass/lit-coverage';
import type { RouteSample } from '@/lib/types';

const ways = [
  { tags: { highway: 'footway', lit: 'yes' }, geometry: [{ lat: 48.208, lon: 16.372 }, { lat: 48.209, lon: 16.373 }] },
  { tags: { highway: 'footway', lit: 'no' }, geometry: [{ lat: 48.220, lon: 16.380 }, { lat: 48.221, lon: 16.381 }] },
];

describe('computeLitRatio', () => {
  it('returns 1.0 when every sample is closest to a lit way', () => {
    const samples: RouteSample[] = [
      { lat: 48.2085, lng: 16.3725, distanceFromStartMeters: 0 },
      { lat: 48.2088, lng: 16.3728, distanceFromStartMeters: 50 },
    ];
    expect(computeLitRatio(samples, ways)).toBe(1);
  });

  it('returns 0 when every sample is closest to an unlit way', () => {
    const samples: RouteSample[] = [
      { lat: 48.2205, lng: 16.3805, distanceFromStartMeters: 0 },
    ];
    expect(computeLitRatio(samples, ways)).toBe(0);
  });

  it('treats untagged ways as unknown (counts toward neither numerator nor denominator)', () => {
    const mixed = [{ tags: { highway: 'footway' }, geometry: [{ lat: 48.208, lon: 16.372 }] }];
    const samples: RouteSample[] = [{ lat: 48.208, lng: 16.372, distanceFromStartMeters: 0 }];
    expect(computeLitRatio(samples, mixed)).toBe(0);
  });
});
