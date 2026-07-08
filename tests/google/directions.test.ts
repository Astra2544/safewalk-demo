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
