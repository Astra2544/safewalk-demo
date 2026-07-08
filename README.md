# SafeWalk Demo

Two-route walking demo for Vienna's 1st district: a Fastest route from Google Directions and a Safest re-rank using OpenStreetMap lighting (`lit=*`) and curated concern zones.

## Quick start

```bash
cp .env.local.example .env.local
# Fill in:
#   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY  (Maps JS browser key, restrict to localhost)
#   GOOGLE_MAPS_SERVER_KEY           (Directions API server key)
#   NEXT_PUBLIC_SUPABASE_URL         (optional, unused in demo)
#   NEXT_PUBLIC_SUPABASE_ANON_KEY    (optional, unused in demo)

npm install
npm run dev
```

Open `http://localhost:3000`.

## Tests

```bash
npx vitest run
```

## Architecture

- `app/page.tsx` — landing
- `app/demo/page.tsx` — interactive demo (autocomplete + map + scored cards)
- `app/api/routes/route.ts` — server-side scoring pipeline
- `lib/geo` — haversine, polyline decode + sample
- `lib/overpass` — `lit=*` query + coverage scorer
- `lib/safety` — hotspot proximity + combined score
- `lib/google` — Directions wrapper + Maps loader
- `data/vienna-1st-hotspots.json` — curated safety concern zones

Scoring: `combined = 0.7 × litRatio + 0.3 × (1 − hotspotPenalty)`.

## Notes

- Demo restricted to Vienna's 1st district via `strictBounds` Places autocomplete and curated hotspot set.
- Localhost-only. No deployment configured.
