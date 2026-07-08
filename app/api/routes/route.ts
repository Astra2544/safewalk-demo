import type { Hotspot, LatLng, ScoredRoute, RoutesResponse } from '@/lib/types';
import { fetchWalkingRoutes } from '@/lib/google/directions';
import { decodePolyline, sampleAlongPath } from '@/lib/geo/polyline';
import { bboxFromSamples, buildLitQuery } from '@/lib/overpass/query';
import { computeLitRatio, type OverpassWay } from '@/lib/overpass/lit-coverage';
import { findHotspotsNear, hotspotPenalty } from '@/lib/safety/hotspots';
import { combineScore } from '@/lib/safety/score';
import hotspotsJson from '@/data/vienna-1st-hotspots.json';

export const runtime = 'nodejs';

const hotspots = hotspotsJson as Hotspot[];

function isLatLng(v: unknown): v is LatLng {
  return typeof v === 'object' && v !== null && typeof (v as LatLng).lat === 'number' && typeof (v as LatLng).lng === 'number';
}

export async function POST(req: Request): Promise<Response> {
  try {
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
    const overpassUrl = `https://overpass-api.de/api/interpreter?${new URLSearchParams({ data: buildLitQuery(bbox) }).toString()}`;
    const overpassRes = await fetch(overpassUrl, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'safewalk-demo/0.1 (localhost)' },
    });
    const overpassText = await overpassRes.text();
    if (!overpassRes.ok) {
      throw new Error(`Overpass HTTP ${overpassRes.status}: ${overpassText.slice(0, 200)}`);
    }
    let ways: OverpassWay[];
    try {
      ways = (JSON.parse(overpassText) as { elements: OverpassWay[] }).elements;
    } catch {
      throw new Error(`Overpass returned non-JSON: ${overpassText.slice(0, 200)}`);
    }

    const candidates: ScoredRoute[] = decoded.map((r, i) => {
      const litRatio = computeLitRatio(r.samples, ways);
      const hits = findHotspotsNear(r.samples, hotspots, 100);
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

    candidates.sort((a, b) => a.durationSeconds - b.durationSeconds);
    const fastest = candidates[0]!;
    const safestPick = [...candidates].sort((a, b) => b.score.combined - a.score.combined)[0]!;
    const safestEntry = safestPick.id === fastest.id ? candidates[1] : safestPick;
    const routes: ScoredRoute[] = [fastest];
    if (safestEntry) {
      safestEntry.label = 'safest';
      routes.push(safestEntry);
    }

    const response: RoutesResponse = { routes, generatedAt: new Date().toISOString() };
    return Response.json(response);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error';
    console.error('[/api/routes]', msg);
    return Response.json({ error: msg }, { status: 500 });
  }
}
