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
