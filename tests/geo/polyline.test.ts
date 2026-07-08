import { describe, it, expect } from 'vitest';
import { decodePolyline, sampleAlongPath } from '@/lib/geo/polyline';

describe('decodePolyline', () => {
  it('decodes the Google reference example', () => {
    const points = decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
    expect(points).toHaveLength(3);
    expect(points[0]!.lat).toBeCloseTo(38.5, 1);
    expect(points[0]!.lng).toBeCloseTo(-120.2, 1);
  });
});

describe('sampleAlongPath', () => {
  it('returns at least 2 samples for any non-empty path', () => {
    const path = [
      { lat: 48.208, lng: 16.372 },
      { lat: 48.211, lng: 16.378 },
    ];
    const samples = sampleAlongPath(path, 50);
    expect(samples.length).toBeGreaterThanOrEqual(2);
    expect(samples[0]).toEqual(expect.objectContaining({ lat: 48.208, lng: 16.372 }));
  });

  it('spacing between consecutive samples is roughly the requested interval', () => {
    const path = [
      { lat: 48.208, lng: 16.372 },
      { lat: 48.215, lng: 16.385 },
    ];
    const samples = sampleAlongPath(path, 50);
    for (let i = 1; i < samples.length - 1; i++) {
      const delta = samples[i]!.distanceFromStartMeters - samples[i - 1]!.distanceFromStartMeters;
      expect(delta).toBeGreaterThan(40);
      expect(delta).toBeLessThan(60);
    }
  });
});
