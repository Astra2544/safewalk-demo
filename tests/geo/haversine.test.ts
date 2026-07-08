import { describe, it, expect } from 'vitest';
import { haversineMeters } from '@/lib/geo/haversine';

describe('haversineMeters', () => {
  it('returns 0 for identical points', () => {
    expect(haversineMeters({ lat: 48.21, lng: 16.37 }, { lat: 48.21, lng: 16.37 })).toBe(0);
  });

  it('matches a known distance: Stephansplatz to Schwedenplatz between 550 and 800m', () => {
    const stephans = { lat: 48.2085, lng: 16.3725 };
    const schweden = { lat: 48.2118, lng: 16.3781 };
    const d = haversineMeters(stephans, schweden);
    expect(d).toBeGreaterThan(550);
    expect(d).toBeLessThan(800);
  });
});
