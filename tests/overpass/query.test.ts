import { describe, it, expect } from 'vitest';
import { buildLitQuery, bboxFromSamples } from '@/lib/overpass/query';
import type { RouteSample } from '@/lib/types';

describe('bboxFromSamples', () => {
  it('returns the min/max lat/lng with a small padding', () => {
    const samples: RouteSample[] = [
      { lat: 48.205, lng: 16.370, distanceFromStartMeters: 0 },
      { lat: 48.215, lng: 16.380, distanceFromStartMeters: 100 },
    ];
    const bbox = bboxFromSamples(samples, 0.001);
    expect(bbox.south).toBeCloseTo(48.204, 3);
    expect(bbox.north).toBeCloseTo(48.216, 3);
    expect(bbox.west).toBeCloseTo(16.369, 3);
    expect(bbox.east).toBeCloseTo(16.381, 3);
  });
});

describe('buildLitQuery', () => {
  it('produces an Overpass QL string with the bbox and lit/highway filters', () => {
    const q = buildLitQuery({ south: 48.20, west: 16.36, north: 48.22, east: 16.38 });
    expect(q).toContain('[out:json]');
    expect(q).toContain('48.2');
    expect(q).toContain('16.36');
    expect(q).toContain('highway');
    expect(q).toContain('lit');
  });
});
