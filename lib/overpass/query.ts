import type { RouteSample } from '@/lib/types';

export type Bbox = { south: number; west: number; north: number; east: number };

export function bboxFromSamples(samples: RouteSample[], paddingDegrees = 0.001): Bbox {
  const lats = samples.map((s) => s.lat);
  const lngs = samples.map((s) => s.lng);
  return {
    south: Math.min(...lats) - paddingDegrees,
    west: Math.min(...lngs) - paddingDegrees,
    north: Math.max(...lats) + paddingDegrees,
    east: Math.max(...lngs) + paddingDegrees,
  };
}

export function buildLitQuery(bbox: Bbox): string {
  const { south, west, north, east } = bbox;
  return `[out:json][timeout:25];
(
  way["highway"~"^(footway|residential|pedestrian|living_street|primary|secondary|tertiary|service|cycleway|path|steps)$"](${south},${west},${north},${east});
  way["highway"]["lit"](${south},${west},${north},${east});
);
out tags geom;`;
}
