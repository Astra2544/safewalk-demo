import { describe, it, expect } from 'vitest';
import { combineScore } from '@/lib/safety/score';

describe('combineScore', () => {
  it('returns 1 for fully lit, no hotspots', () => {
    expect(combineScore({ litRatio: 1, hotspotPenalty: 0 })).toBeCloseTo(1);
  });
  it('returns 0 for fully unlit and max penalty', () => {
    expect(combineScore({ litRatio: 0, hotspotPenalty: 1 })).toBeCloseTo(0);
  });
  it('weights lit ratio higher than hotspot penalty', () => {
    const a = combineScore({ litRatio: 1, hotspotPenalty: 1 });
    const b = combineScore({ litRatio: 0, hotspotPenalty: 0 });
    expect(a).toBeGreaterThan(b);
  });
});
