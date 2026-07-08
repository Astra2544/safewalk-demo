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
  const text = await res.text();
  if (!res.ok) throw new Error(`Directions HTTP ${res.status}: ${text.slice(0, 200)}`);
  let json: DirectionsApiResponse;
  try {
    json = JSON.parse(text) as DirectionsApiResponse;
  } catch {
    throw new Error(`Directions returned non-JSON: ${text.slice(0, 200)}`);
  }
  if (json.status !== 'OK') {
    const errMsg = (json as DirectionsApiResponse & { error_message?: string }).error_message;
    throw new Error(`Directions status ${json.status}${errMsg ? `: ${errMsg}` : ''}`);
  }
  return json.routes.map((r) => ({
    encodedPolyline: r.overview_polyline.points,
    durationSeconds: r.legs.reduce((acc, l) => acc + l.duration.value, 0),
    distanceMeters: r.legs.reduce((acc, l) => acc + l.distance.value, 0),
  }));
}
