# SafeWalk Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a single-page web demo that takes a start and an end address inside Vienna's 1st district and renders two walking routes — a Safest Route and a Fastest Route — each scored with measurable safety signals, plus a landing page explaining the product.

**Architecture:** Next.js 15 App Router with React Server Components for the landing page, a client component on the demo page that calls a `/api/routes` endpoint. Server route fetches walking alternatives from the Google Directions API, decodes the polylines, samples points along each route, scores each sample against (a) OSM `lit=*` tags via the Overpass API and (b) a curated static hotspot JSON for the 1st district. Routes are returned ranked by safety score and travel time; the lower-time route is labeled "Fastest", the higher-safety route is labeled "Safest". Map and polylines render via the Google Maps JavaScript API. Supabase is wired only for env config in v1 (auth/persistence deferred).

**Tech Stack:**
- Next.js 15 (App Router), TypeScript strict, React 19
- Tailwind CSS v4 + shadcn/ui (Claude-style minimal design)
- Google Maps JavaScript API + Directions API (walking, alternatives)
- Overpass API (free, no key) for OSM `lit=*` queries
- Vitest + @testing-library/react + msw for tests
- Supabase JS client (browser anon)
- Deploy: Vercel

---

## File Structure

```
safewalk-demo/
├── app/
│   ├── layout.tsx                       Root layout, fonts, metadata
│   ├── page.tsx                         Landing page (RSC)
│   ├── globals.css                      Tailwind v4 directives + theme tokens
│   ├── demo/
│   │   └── page.tsx                     Demo shell (client wrapper)
│   └── api/
│       └── routes/
│           └── route.ts                 POST {start,end} → ranked routes
├── components/
│   ├── ui/                              shadcn primitives (button, input, card, badge, separator)
│   ├── landing/
│   │   ├── Hero.tsx                     Big headline + CTA → /demo
│   │   ├── HowItWorks.tsx               3-step explainer
│   │   └── Footer.tsx
│   └── demo/
│       ├── RoutePlanner.tsx             Client root — owns form + map + cards
│       ├── PlaceAutocomplete.tsx        Google Places autocomplete bound to 1st district
│       ├── RouteMap.tsx                 Google Map with two polylines
│       └── RouteCard.tsx                Stats card per route (time, distance, lit %, hotspots)
├── lib/
│   ├── google/
│   │   ├── directions.ts                Server-side Directions API wrapper
│   │   └── load-maps.ts                 Browser script loader (idempotent)
│   ├── overpass/
│   │   ├── query.ts                     Build Overpass QL for bbox or polyline
│   │   └── lit-coverage.ts              Compute lit ratio for sampled points
│   ├── safety/
│   │   ├── hotspots.ts                  Load JSON, find hotspots near a point
│   │   └── score.ts                     Combine lit + hotspot penalty → score 0..1
│   ├── geo/
│   │   ├── polyline.ts                  Decode encoded polyline, sample by distance
│   │   └── haversine.ts                 Distance between two lat/lng
│   ├── supabase/
│   │   └── client.ts                    Browser client (anon)
│   └── types.ts                         Shared types: LatLng, Route, RouteScore, Hotspot
├── data/
│   └── vienna-1st-hotspots.json         Curated hotspot list (~12 entries)
├── tests/
│   ├── geo/polyline.test.ts
│   ├── geo/haversine.test.ts
│   ├── overpass/query.test.ts
│   ├── overpass/lit-coverage.test.ts
│   ├── safety/hotspots.test.ts
│   ├── safety/score.test.ts
│   ├── google/directions.test.ts
│   └── api/routes.test.ts
├── public/                              Static assets, logo
├── docs/superpowers/plans/2026-04-28-safewalk-demo.md
├── .env.local.example                   Doc env vars
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

---

## Task 1: Repo bootstrap + tooling

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `.gitignore`, `.env.local.example`, `vitest.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`

- [ ] **Step 1: Init Next.js 15 + TS strict**

```bash
cd /Users/nikolaus/safewalk-demo
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias='@/*' --turbopack --use-npm --skip-install
```

Expected: scaffolds files, no install yet (we add deps first).

- [ ] **Step 2: Edit `package.json` to add demo dependencies**

Replace `dependencies` and `devDependencies` blocks with:

```json
"dependencies": {
  "next": "15.0.0",
  "react": "19.0.0",
  "react-dom": "19.0.0",
  "@googlemaps/js-api-loader": "^1.16.8",
  "@supabase/supabase-js": "^2.45.0",
  "clsx": "^2.1.1",
  "tailwind-merge": "^2.5.4",
  "class-variance-authority": "^0.7.1",
  "lucide-react": "^0.460.0"
},
"devDependencies": {
  "@types/google.maps": "^3.58.1",
  "@types/node": "^22.9.0",
  "@types/react": "^19.0.0",
  "@types/react-dom": "^19.0.0",
  "@vitejs/plugin-react": "^4.3.4",
  "autoprefixer": "^10.4.20",
  "eslint": "^9.0.0",
  "eslint-config-next": "15.0.0",
  "msw": "^2.6.0",
  "postcss": "^8.4.49",
  "tailwindcss": "^4.0.0",
  "@tailwindcss/postcss": "^4.0.0",
  "typescript": "^5.6.0",
  "vitest": "^2.1.0",
  "@testing-library/react": "^16.0.0",
  "@testing-library/jest-dom": "^6.6.0",
  "@testing-library/user-event": "^14.5.0",
  "jsdom": "^25.0.0"
}
```

- [ ] **Step 3: Install**

```bash
npm install
```

Expected: lockfile written, no errors.

- [ ] **Step 4: Tighten `tsconfig.json`**

Set `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`. Add path alias `@/*`.

- [ ] **Step 5: Vitest config**

Create `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
});
```

Create `tests/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 6: `.env.local.example`**

```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
GOOGLE_MAPS_SERVER_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Two Google keys: a browser-restricted public key for Maps JS, a server key for Directions API.

- [ ] **Step 7: Init git, first commit**

```bash
cd /Users/nikolaus/safewalk-demo
git init -b main
git add -A
git commit -m "chore: scaffold Next.js 15 + TS strict + Tailwind v4 + Vitest"
```

---

## Task 2: Shared types

**Files:**
- Create: `lib/types.ts`

- [ ] **Step 1: Define types**

```ts
export type LatLng = { lat: number; lng: number };

export type Hotspot = {
  id: string;
  label: string;
  lat: number;
  lng: number;
  severity: 1 | 2 | 3;
  reason: string;
};

export type RouteSample = LatLng & { distanceFromStartMeters: number };

export type RouteScore = {
  litRatio: number;
  hotspotPenalty: number;
  combined: number;
  hotspotsHit: Hotspot[];
};

export type ScoredRoute = {
  id: string;
  label: 'safest' | 'fastest';
  durationSeconds: number;
  distanceMeters: number;
  encodedPolyline: string;
  samples: RouteSample[];
  score: RouteScore;
};

export type RoutesResponse = {
  routes: ScoredRoute[];
  generatedAt: string;
};
```

- [ ] **Step 2: Commit**

```bash
git add lib/types.ts
git commit -m "feat: add shared route + safety types"
```

---

## Task 3: Haversine distance (TDD)

**Files:**
- Create: `lib/geo/haversine.ts`, `tests/geo/haversine.test.ts`

- [ ] **Step 1: Write failing test**

```ts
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
```

- [ ] **Step 2: Run test, verify it fails**

```bash
npx vitest run tests/geo/haversine.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

```ts
import type { LatLng } from '@/lib/types';

const EARTH_RADIUS_METERS = 6_371_000;

export function haversineMeters(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}
```

- [ ] **Step 4: Run test, verify pass**

```bash
npx vitest run tests/geo/haversine.test.ts
```

Expected: PASS, both tests green.

- [ ] **Step 5: Commit**

```bash
git add lib/geo/haversine.ts tests/geo/haversine.test.ts
git commit -m "feat(geo): add haversine distance helper"
```

---

## Task 4: Polyline decode + sample (TDD)

**Files:**
- Create: `lib/geo/polyline.ts`, `tests/geo/polyline.test.ts`

Google Directions returns an [encoded polyline](https://developers.google.com/maps/documentation/utilities/polylinealgorithm). We decode it to a list of `LatLng`, then resample at a fixed distance interval.

- [ ] **Step 1: Write failing test**

```ts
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
```

- [ ] **Step 2: Run, verify FAIL**

```bash
npx vitest run tests/geo/polyline.test.ts
```

- [ ] **Step 3: Implement**

```ts
import type { LatLng, RouteSample } from '@/lib/types';
import { haversineMeters } from './haversine';

export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const dLat = (result & 1) ? ~(result >> 1) : (result >> 1);
    lat += dLat;
    result = 0;
    shift = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const dLng = (result & 1) ? ~(result >> 1) : (result >> 1);
    lng += dLng;
    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
}

export function sampleAlongPath(path: LatLng[], intervalMeters: number): RouteSample[] {
  if (path.length === 0) return [];
  const out: RouteSample[] = [{ ...path[0]!, distanceFromStartMeters: 0 }];
  let totalDistance = 0;
  let nextSampleAt = intervalMeters;
  for (let i = 1; i < path.length; i++) {
    const prev = path[i - 1]!;
    const curr = path[i]!;
    const segLen = haversineMeters(prev, curr);
    while (nextSampleAt <= totalDistance + segLen) {
      const t = (nextSampleAt - totalDistance) / segLen;
      out.push({
        lat: prev.lat + (curr.lat - prev.lat) * t,
        lng: prev.lng + (curr.lng - prev.lng) * t,
        distanceFromStartMeters: nextSampleAt,
      });
      nextSampleAt += intervalMeters;
    }
    totalDistance += segLen;
  }
  const last = path[path.length - 1]!;
  if (out[out.length - 1]!.distanceFromStartMeters < totalDistance) {
    out.push({ ...last, distanceFromStartMeters: totalDistance });
  }
  return out;
}
```

- [ ] **Step 4: Verify PASS**

```bash
npx vitest run tests/geo/polyline.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add lib/geo/polyline.ts tests/geo/polyline.test.ts
git commit -m "feat(geo): decode + sample encoded polylines"
```

---

## Task 5: Vienna 1st-district hotspot dataset

**Files:**
- Create: `data/vienna-1st-hotspots.json`

Schema per entry: `{ id: string, label: string, lat: number, lng: number, severity: 1|2|3, reason: string }`. All entries within the 1010 postal code boundary (lat 48.196–48.222, lng 16.355–16.385). These are seed entries — the user may edit, add, or remove them. Coordinates are approximate centroids of public-facing concern zones.

- [ ] **Step 1: Write file**

```json
[
  { "id": "schwedenplatz", "label": "Schwedenplatz / Donaukanal", "lat": 48.2118, "lng": 16.3781, "severity": 3, "reason": "Late-night drug scene and reported assaults along the canal promenade." },
  { "id": "karlsplatz-resselpark", "label": "Karlsplatz / Resselpark", "lat": 48.2008, "lng": 16.3700, "severity": 3, "reason": "Long-running drug dealing area, especially at night." },
  { "id": "schottenring-u", "label": "Schottenring U-Bahn", "lat": 48.2175, "lng": 16.3670, "severity": 2, "reason": "Reported pickpocketing and harassment around the entrances." },
  { "id": "stephansplatz-night", "label": "Stephansplatz at night", "lat": 48.2085, "lng": 16.3725, "severity": 1, "reason": "Pickpocket activity targeting tourists; otherwise central and busy." },
  { "id": "naglergasse", "label": "Naglergasse alley", "lat": 48.2100, "lng": 16.3680, "severity": 2, "reason": "Narrow, poorly lit alley after midnight." },
  { "id": "schoenlaterngasse", "label": "Schoenlaterngasse", "lat": 48.2095, "lng": 16.3760, "severity": 1, "reason": "Quiet narrow alley, low pedestrian traffic late." },
  { "id": "am-hof-night", "label": "Am Hof side streets", "lat": 48.2110, "lng": 16.3680, "severity": 1, "reason": "Side streets sparsely lit late." },
  { "id": "morzinplatz", "label": "Morzinplatz", "lat": 48.2128, "lng": 16.3760, "severity": 2, "reason": "Adjacent to Donaukanal scene; reduced foot traffic at night." },
  { "id": "ruprechtsplatz", "label": "Ruprechtsplatz alleys", "lat": 48.2115, "lng": 16.3755, "severity": 1, "reason": "Narrow stair alleys behind Ruprechtskirche, dim lighting." },
  { "id": "fleischmarkt-east", "label": "Fleischmarkt east end", "lat": 48.2110, "lng": 16.3770, "severity": 1, "reason": "Intersects nightlife clusters with sporadic incidents." },
  { "id": "judenplatz-late", "label": "Judenplatz late", "lat": 48.2113, "lng": 16.3700, "severity": 1, "reason": "Quiet plaza, low foot traffic late." },
  { "id": "operngasse-passage", "label": "Operngasse pedestrian passage", "lat": 48.2030, "lng": 16.3690, "severity": 1, "reason": "Underpass with reported harassment." }
]
```

- [ ] **Step 2: Commit**

```bash
git add data/vienna-1st-hotspots.json
git commit -m "feat(data): seed 1st-district safety concern hotspots"
```

---

## Task 6: Hotspot proximity scorer (TDD)

**Files:**
- Create: `lib/safety/hotspots.ts`, `tests/safety/hotspots.test.ts`

- [ ] **Step 1: Write failing test**

```ts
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
```

- [ ] **Step 2: Run, FAIL**

```bash
npx vitest run tests/safety/hotspots.test.ts
```

- [ ] **Step 3: Implement**

```ts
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
```

- [ ] **Step 4: Verify PASS**

```bash
npx vitest run tests/safety/hotspots.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add lib/safety/hotspots.ts tests/safety/hotspots.test.ts
git commit -m "feat(safety): hotspot proximity detection + penalty"
```

---

## Task 7: Overpass query builder (TDD)

**Files:**
- Create: `lib/overpass/query.ts`, `tests/overpass/query.test.ts`

We query Overpass for all `highway` ways inside a bounding box derived from the route, returning each way's `lit` tag.

- [ ] **Step 1: Write failing test**

```ts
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
```

- [ ] **Step 2: Run, FAIL**

- [ ] **Step 3: Implement**

```ts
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
);
out tags geom;`;
}
```

- [ ] **Step 4: Verify PASS, commit**

```bash
git add lib/overpass/query.ts tests/overpass/query.test.ts
git commit -m "feat(overpass): build lit-tag bbox query"
```

---

## Task 8: Lit coverage scorer (TDD)

**Files:**
- Create: `lib/overpass/lit-coverage.ts`, `tests/overpass/lit-coverage.test.ts`

For each sample point, find the nearest way in the Overpass response and decide if it's lit. Return the share of lit samples among samples whose nearest way carries a known `lit` tag.

- [ ] **Step 1: Write failing test**

```ts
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
```

- [ ] **Step 2: Run, FAIL**

- [ ] **Step 3: Implement**

```ts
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
```

- [ ] **Step 4: Verify PASS, commit**

```bash
git add lib/overpass/lit-coverage.ts tests/overpass/lit-coverage.test.ts
git commit -m "feat(overpass): compute lit ratio from sampled route points"
```

---

## Task 9: Combined safety score (TDD)

**Files:**
- Create: `lib/safety/score.ts`, `tests/safety/score.test.ts`

- [ ] **Step 1: Write failing test**

```ts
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
```

- [ ] **Step 2: Implement**

```ts
export function combineScore(input: { litRatio: number; hotspotPenalty: number }): number {
  const score = 0.7 * input.litRatio + 0.3 * (1 - input.hotspotPenalty);
  return Math.max(0, Math.min(1, score));
}
```

- [ ] **Step 3: Verify PASS, commit**

```bash
git add lib/safety/score.ts tests/safety/score.test.ts
git commit -m "feat(safety): combined lit + hotspot scoring"
```

---

## Task 10: Google Directions wrapper (TDD with msw)

**Files:**
- Create: `lib/google/directions.ts`, `tests/google/directions.test.ts`

Server-side fetch to `https://maps.googleapis.com/maps/api/directions/json?...` requesting `mode=walking&alternatives=true`. Returns trimmed shape: array of `{ encodedPolyline, durationSeconds, distanceMeters }`.

- [ ] **Step 1: Write failing test using msw**

```ts
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { fetchWalkingRoutes } from '@/lib/google/directions';

const server = setupServer(
  http.get('https://maps.googleapis.com/maps/api/directions/json', () =>
    HttpResponse.json({
      status: 'OK',
      routes: [
        {
          overview_polyline: { points: '_p~iF~ps|U_ulLnnqC' },
          legs: [{ duration: { value: 600 }, distance: { value: 800 } }],
        },
        {
          overview_polyline: { points: 'abcde12345' },
          legs: [{ duration: { value: 720 }, distance: { value: 850 } }],
        },
      ],
    }),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('fetchWalkingRoutes', () => {
  it('returns trimmed routes for a Vienna start/end pair', async () => {
    const routes = await fetchWalkingRoutes(
      { lat: 48.2085, lng: 16.3725 },
      { lat: 48.2118, lng: 16.3781 },
      'KEY',
    );
    expect(routes).toHaveLength(2);
    expect(routes[0]!.encodedPolyline).toBe('_p~iF~ps|U_ulLnnqC');
    expect(routes[0]!.durationSeconds).toBe(600);
    expect(routes[0]!.distanceMeters).toBe(800);
  });
});
```

- [ ] **Step 2: Implement**

```ts
import type { LatLng } from '@/lib/types';

export type RawRoute = {
  encodedPolyline: string;
  durationSeconds: number;
  distanceMeters: number;
};

type DirectionsApiResponse = {
  status: string;
  routes: Array<{
    overview_polyline: { points: string };
    legs: Array<{ duration: { value: number }; distance: { value: number } }>;
  }>;
};

export async function fetchWalkingRoutes(
  origin: LatLng,
  destination: LatLng,
  apiKey: string,
): Promise<RawRoute[]> {
  const params = new URLSearchParams({
    origin: `${origin.lat},${origin.lng}`,
    destination: `${destination.lat},${destination.lng}`,
    mode: 'walking',
    alternatives: 'true',
    key: apiKey,
  });
  const url = `https://maps.googleapis.com/maps/api/directions/json?${params}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Directions API HTTP ${res.status}`);
  const json = (await res.json()) as DirectionsApiResponse;
  if (json.status !== 'OK') throw new Error(`Directions API status ${json.status}`);
  return json.routes.map((r) => ({
    encodedPolyline: r.overview_polyline.points,
    durationSeconds: r.legs.reduce((acc, l) => acc + l.duration.value, 0),
    distanceMeters: r.legs.reduce((acc, l) => acc + l.distance.value, 0),
  }));
}
```

- [ ] **Step 3: Verify PASS, commit**

```bash
git add lib/google/directions.ts tests/google/directions.test.ts
git commit -m "feat(google): walking directions API wrapper"
```

---

## Task 11: Routes API endpoint (TDD)

**Files:**
- Create: `app/api/routes/route.ts`, `tests/api/routes.test.ts`

POST `/api/routes` with `{ start: LatLng, end: LatLng }`. Server fetches Directions, samples each route, queries Overpass once for the union bbox, scores each route, ranks them, labels them.

- [ ] **Step 1: Write integration test (mocks both Google and Overpass via msw)**

```ts
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { POST } from '@/app/api/routes/route';

const server = setupServer(
  http.get('https://maps.googleapis.com/maps/api/directions/json', () =>
    HttpResponse.json({
      status: 'OK',
      routes: [
        { overview_polyline: { points: '_p~iF~ps|U_ulLnnqC' }, legs: [{ duration: { value: 600 }, distance: { value: 800 } }] },
        { overview_polyline: { points: '_p~iF~ps|U_ulLnnqC' }, legs: [{ duration: { value: 720 }, distance: { value: 850 } }] },
      ],
    }),
  ),
  http.post('https://overpass-api.de/api/interpreter', () =>
    HttpResponse.json({ elements: [{ type: 'way', tags: { highway: 'footway', lit: 'yes' }, geometry: [{ lat: 48.21, lon: 16.37 }] }] }),
  ),
);

beforeAll(() => {
  process.env.GOOGLE_MAPS_SERVER_KEY = 'TEST';
  server.listen();
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('POST /api/routes', () => {
  it('returns ranked + labeled routes', async () => {
    const req = new Request('http://localhost/api/routes', {
      method: 'POST',
      body: JSON.stringify({ start: { lat: 48.2085, lng: 16.3725 }, end: { lat: 48.2118, lng: 16.3781 } }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.routes).toHaveLength(2);
    const labels = body.routes.map((r: { label: string }) => r.label).sort();
    expect(labels).toEqual(['fastest', 'safest']);
  });

  it('rejects requests with missing coordinates', async () => {
    const req = new Request('http://localhost/api/routes', {
      method: 'POST',
      body: JSON.stringify({ start: { lat: 48.2 } }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 2: Run, FAIL**

- [ ] **Step 3: Implement**

```ts
import type { LatLng, ScoredRoute, RoutesResponse } from '@/lib/types';
import { fetchWalkingRoutes } from '@/lib/google/directions';
import { decodePolyline, sampleAlongPath } from '@/lib/geo/polyline';
import { bboxFromSamples, buildLitQuery } from '@/lib/overpass/query';
import { computeLitRatio, type OverpassWay } from '@/lib/overpass/lit-coverage';
import { findHotspotsNear, hotspotPenalty } from '@/lib/safety/hotspots';
import { combineScore } from '@/lib/safety/score';
import hotspotsJson from '@/data/vienna-1st-hotspots.json' assert { type: 'json' };

export const runtime = 'nodejs';

function isLatLng(v: unknown): v is LatLng {
  return typeof v === 'object' && v !== null && typeof (v as LatLng).lat === 'number' && typeof (v as LatLng).lng === 'number';
}

export async function POST(req: Request): Promise<Response> {
  const body = (await req.json()) as { start?: unknown; end?: unknown };
  if (!isLatLng(body.start) || !isLatLng(body.end)) {
    return Response.json({ error: 'start and end LatLng required' }, { status: 400 });
  }
  const apiKey = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!apiKey) return Response.json({ error: 'server key missing' }, { status: 500 });

  const raw = await fetchWalkingRoutes(body.start, body.end, apiKey);
  const decoded = raw.map((r) => ({ ...r, samples: sampleAlongPath(decodePolyline(r.encodedPolyline), 50) }));

  const allSamples = decoded.flatMap((r) => r.samples);
  const bbox = bboxFromSamples(allSamples, 0.002);
  const overpassRes = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: buildLitQuery(bbox),
  });
  const ways = ((await overpassRes.json()) as { elements: OverpassWay[] }).elements;

  const scored: ScoredRoute[] = decoded.map((r, i) => {
    const litRatio = computeLitRatio(r.samples, ways);
    const hits = findHotspotsNear(r.samples, hotspotsJson, 100);
    const penalty = hotspotPenalty(hits);
    return {
      id: `r${i}`,
      label: 'fastest',
      durationSeconds: r.durationSeconds,
      distanceMeters: r.distanceMeters,
      encodedPolyline: r.encodedPolyline,
      samples: r.samples,
      score: { litRatio, hotspotPenalty: penalty, combined: combineScore({ litRatio, hotspotPenalty: penalty }), hotspotsHit: hits },
    };
  });

  scored.sort((a, b) => a.durationSeconds - b.durationSeconds);
  scored[0]!.label = 'fastest';
  const safest = [...scored].sort((a, b) => b.score.combined - a.score.combined)[0]!;
  if (safest.id !== scored[0]!.id) safest.label = 'safest';
  else if (scored[1]) scored[1].label = 'safest';

  const response: RoutesResponse = { routes: scored, generatedAt: new Date().toISOString() };
  return Response.json(response);
}
```

- [ ] **Step 4: Verify PASS, commit**

```bash
git add app/api/routes/route.ts tests/api/routes.test.ts
git commit -m "feat(api): POST /api/routes — score and rank walking routes"
```

---

## Task 12: shadcn primitives + theme tokens

**Files:**
- Create: `components/ui/button.tsx`, `components/ui/input.tsx`, `components/ui/card.tsx`, `components/ui/badge.tsx`, `lib/utils.ts`, `app/globals.css`

- [ ] **Step 1: Add shadcn primitives**

```bash
npx shadcn@latest init -y --base-color=neutral
npx shadcn@latest add button input card badge separator -y
```

- [ ] **Step 2: Edit `app/globals.css` with Claude-style tokens**

```css
@import "tailwindcss";

@theme {
  --color-bg: oklch(99% 0.002 90);
  --color-fg: oklch(20% 0.01 90);
  --color-muted: oklch(60% 0.01 90);
  --color-accent: oklch(55% 0.18 25);
  --color-safe: oklch(65% 0.15 145);
  --color-fast: oklch(60% 0.15 240);
  --font-sans: ui-sans-serif, system-ui, "Inter", sans-serif;
  --font-mono: ui-monospace, "JetBrains Mono", monospace;
}

html { background: var(--color-bg); color: var(--color-fg); font-family: var(--font-sans); }
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(ui): shadcn primitives + Claude-style theme tokens"
```

---

## Task 13: Landing page

**Files:**
- Create: `components/landing/Hero.tsx`, `components/landing/HowItWorks.tsx`, `components/landing/Footer.tsx`, `app/page.tsx`

- [ ] **Step 1: Hero**

```tsx
// components/landing/Hero.tsx
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function Hero() {
  return (
    <section className="px-6 py-24 max-w-4xl mx-auto">
      <h1 className="text-5xl md:text-6xl font-medium tracking-tight">
        Two routes home.<br />
        <span className="text-[var(--color-muted)]">Only one she should take.</span>
      </h1>
      <p className="mt-6 text-lg text-[var(--color-muted)] max-w-xl">
        SafeWalk shows the fastest walking route and the safest practical alternative — side by side, scored on lighting and reported concern zones in Vienna&apos;s 1st district.
      </p>
      <div className="mt-10 flex gap-4">
        <Button asChild><Link href="/demo">Try the demo</Link></Button>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: HowItWorks**

```tsx
// components/landing/HowItWorks.tsx
const STEPS = [
  { n: '01', title: 'Enter where you are and where you are going', body: 'Anywhere inside Vienna\'s 1st district.' },
  { n: '02', title: 'We compute two walking routes', body: 'Fastest from Google Directions; safest re-ranked using OpenStreetMap lighting and curated concern zones.' },
  { n: '03', title: 'Pick the route that fits your night', body: 'See lit street coverage, distance, and ETA for each option before you walk.' },
];

export function HowItWorks() {
  return (
    <section className="px-6 py-20 max-w-5xl mx-auto">
      <h2 className="text-3xl font-medium tracking-tight mb-12">How it works</h2>
      <div className="grid md:grid-cols-3 gap-8">
        {STEPS.map((s) => (
          <div key={s.n}>
            <div className="font-mono text-sm text-[var(--color-accent)]">{s.n}</div>
            <h3 className="mt-2 text-lg font-medium">{s.title}</h3>
            <p className="mt-2 text-[var(--color-muted)]">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Footer**

```tsx
// components/landing/Footer.tsx
export function Footer() {
  return (
    <footer className="px-6 py-10 border-t text-sm text-[var(--color-muted)] max-w-5xl mx-auto">
      Demo build. Safety signals: OpenStreetMap lighting tags + curated concern zones for the 1st district.
    </footer>
  );
}
```

- [ ] **Step 4: `app/page.tsx`**

```tsx
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Footer } from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Footer />
    </>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(landing): hero + how-it-works + footer"
```

---

## Task 14: Demo page — RoutePlanner + Map + Cards

**Files:**
- Create: `app/demo/page.tsx`, `components/demo/RoutePlanner.tsx`, `components/demo/PlaceAutocomplete.tsx`, `components/demo/RouteMap.tsx`, `components/demo/RouteCard.tsx`, `lib/google/load-maps.ts`

- [ ] **Step 1: Maps loader**

```ts
// lib/google/load-maps.ts
import { Loader } from '@googlemaps/js-api-loader';
let loaderPromise: Promise<typeof google> | null = null;
export function loadMaps(): Promise<typeof google> {
  if (loaderPromise) return loaderPromise;
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) throw new Error('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY missing');
  loaderPromise = new Loader({ apiKey, libraries: ['places', 'geometry'] }).load();
  return loaderPromise;
}
```

- [ ] **Step 2: PlaceAutocomplete (client)**

```tsx
'use client';
import { useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { loadMaps } from '@/lib/google/load-maps';

const VIENNA_FIRST = { south: 48.196, west: 16.355, north: 48.222, east: 16.385 };

export function PlaceAutocomplete({ label, onSelect }: { label: string; onSelect: (p: { lat: number; lng: number }) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let cancelled = false;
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
      ac.addListener('place_changed', () => {
        const loc = ac.getPlace().geometry?.location;
        if (loc) onSelect({ lat: loc.lat(), lng: loc.lng() });
      });
    });
    return () => { cancelled = true; };
  }, [onSelect]);
  return (
    <label className="block">
      <span className="text-sm text-[var(--color-muted)]">{label}</span>
      <Input ref={ref} placeholder="Address in Vienna's 1st district" className="mt-1" />
    </label>
  );
}
```

- [ ] **Step 3: RouteMap (client)**

```tsx
'use client';
import { useEffect, useRef } from 'react';
import { loadMaps } from '@/lib/google/load-maps';
import type { ScoredRoute } from '@/lib/types';

const COLORS: Record<ScoredRoute['label'], string> = { safest: '#3aa663', fastest: '#3b6fd9' };

export function RouteMap({ routes, start, end }: {
  routes: ScoredRoute[];
  start: { lat: number; lng: number } | null;
  end: { lat: number; lng: number } | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlaysRef = useRef<Array<google.maps.Polyline | google.maps.Marker>>([]);

  useEffect(() => {
    let cancelled = false;
    loadMaps().then((g) => {
      if (cancelled || !containerRef.current) return;
      mapRef.current = new g.maps.Map(containerRef.current, {
        center: { lat: 48.209, lng: 16.372 },
        zoom: 15,
        disableDefaultUI: true,
      });
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    overlaysRef.current.forEach((o) => o.setMap(null));
    overlaysRef.current = [];
    if (!routes.length) return;
    const g = window.google;
    const bounds = new g.maps.LatLngBounds();
    for (const r of routes) {
      const path = g.maps.geometry.encoding.decodePath(r.encodedPolyline);
      const poly = new g.maps.Polyline({ path, strokeColor: COLORS[r.label], strokeWeight: 5, strokeOpacity: 0.9, map });
      overlaysRef.current.push(poly);
      path.forEach((p) => bounds.extend(p));
    }
    if (start) overlaysRef.current.push(new g.maps.Marker({ position: start, map, label: 'A' }));
    if (end) overlaysRef.current.push(new g.maps.Marker({ position: end, map, label: 'B' }));
    map.fitBounds(bounds, 64);
  }, [routes, start, end]);

  return <div ref={containerRef} className="h-[480px] rounded-2xl border" />;
}
```

- [ ] **Step 4: RouteCard**

```tsx
import type { ScoredRoute } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const LABEL_COPY = { safest: 'Safest route', fastest: 'Fastest route' } as const;

export function RouteCard({ route }: { route: ScoredRoute }) {
  const minutes = Math.round(route.durationSeconds / 60);
  const lit = Math.round(route.score.litRatio * 100);
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">{LABEL_COPY[route.label]}</h3>
        <Badge variant={route.label === 'safest' ? 'default' : 'secondary'}>
          score {Math.round(route.score.combined * 100)}
        </Badge>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div><dt className="text-[var(--color-muted)]">ETA</dt><dd className="font-mono text-lg">{minutes} min</dd></div>
        <div><dt className="text-[var(--color-muted)]">Distance</dt><dd className="font-mono text-lg">{(route.distanceMeters / 1000).toFixed(2)} km</dd></div>
        <div><dt className="text-[var(--color-muted)]">Lit streets</dt><dd className="font-mono text-lg">{lit}%</dd></div>
      </dl>
      {route.score.hotspotsHit.length > 0 && (
        <p className="mt-3 text-sm text-[var(--color-muted)]">
          Passes {route.score.hotspotsHit.length} concern zone(s): {route.score.hotspotsHit.map((h) => h.label).join(', ')}.
        </p>
      )}
    </Card>
  );
}
```

- [ ] **Step 5: RoutePlanner**

```tsx
'use client';
import { useState } from 'react';
import { PlaceAutocomplete } from './PlaceAutocomplete';
import { RouteMap } from './RouteMap';
import { RouteCard } from './RouteCard';
import { Button } from '@/components/ui/button';
import type { LatLng, RoutesResponse, ScoredRoute } from '@/lib/types';

export function RoutePlanner() {
  const [start, setStart] = useState<LatLng | null>(null);
  const [end, setEnd] = useState<LatLng | null>(null);
  const [routes, setRoutes] = useState<ScoredRoute[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function compute() {
    if (!start || !end) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/routes', { method: 'POST', body: JSON.stringify({ start, end }) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as RoutesResponse;
      setRoutes(body.routes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'request failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-6 px-6 py-10 max-w-6xl mx-auto">
      <div className="space-y-4">
        <PlaceAutocomplete label="Start" onSelect={setStart} />
        <PlaceAutocomplete label="Destination" onSelect={setEnd} />
        <Button onClick={compute} disabled={!start || !end || loading} className="w-full">
          {loading ? 'Computing…' : 'Show routes'}
        </Button>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="space-y-3">
          {routes.map((r) => <RouteCard key={r.id} route={r} />)}
        </div>
      </div>
      <RouteMap routes={routes} start={start} end={end} />
    </div>
  );
}
```

- [ ] **Step 6: `app/demo/page.tsx`**

```tsx
import { RoutePlanner } from '@/components/demo/RoutePlanner';
export default function DemoPage() { return <RoutePlanner />; }
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(demo): route planner — autocomplete + map + scored cards"
```

---

## Task 15: Manual smoke test (no automated test — UI verification)

- [ ] **Step 1: Set env**

Copy `.env.local.example` → `.env.local`, fill in two Google keys (Maps JS browser key + Directions server key) and the two Supabase keys.

- [ ] **Step 2: Dev server**

```bash
npm run dev
```

- [ ] **Step 3: Verify landing**

Open `http://localhost:3000`. Expected: hero, 3-step section, footer all render, "Try the demo" button navigates to `/demo`.

- [ ] **Step 4: Verify demo round-trip**

On `/demo`, type "Stephansplatz, Vienna" in Start, "Schwedenplatz, Vienna" in Destination, click Show routes. Expected:
- Map renders with two coloured polylines (green = safest, blue = fastest)
- Two cards on the left: "Safest route" + "Fastest route"
- ETA, distance, and lit % are populated
- If routes pass any seeded hotspot, the concern-zone line shows

- [ ] **Step 5: Browser console**

No errors. No 4xx/5xx in network tab from `/api/routes` or Overpass.

---

## Task 16: README + deploy

**Files:**
- Create: `README.md`

- [ ] **Step 1: README**

````md
# SafeWalk Demo

Two-route walking demo for Vienna's 1st district: a Fastest route from Google Directions and a Safest re-rank using OpenStreetMap lighting and curated concern zones.

## Quick start

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

## Tests

```bash
npx vitest
```

## Architecture

- `app/page.tsx` — landing
- `app/demo/page.tsx` — demo
- `app/api/routes/route.ts` — server-side scoring pipeline
- `lib/{geo,overpass,safety,google}` — pure logic, fully unit-tested
- `data/vienna-1st-hotspots.json` — curated safety concern zones
````

- [ ] **Step 2: Push + deploy**

```bash
gh repo create safewalk-demo --private --source=. --push
```

Then on Vercel: import the repo, set env vars (4 keys), deploy.

- [ ] **Step 3: Commit + tag**

```bash
git add README.md
git commit -m "docs: README + deploy instructions"
git tag v0.1.0-demo
```

---

## Self-Review Notes

- Spec coverage: landing page (Task 13), two-route demo (Tasks 11+14), safety scoring (Tasks 6–9), concern zone seed (Task 5), Vienna 1st-district focus enforced via `strictBounds` autocomplete + curated hotspots — covered.
- Placeholders scanned: none.
- Type consistency: `ScoredRoute`, `RouteSample`, `Hotspot`, `LatLng` reused with identical shapes across Tasks 2, 4, 6–11. `OverpassWay` defined in Task 8 and imported in Task 11 — consistent.
- Optional follow-ups deferred: live-share link, ETA timer, "notify a friend" stub, Supabase persistence, auth. Sprint 2 candidates once core demo lands.
