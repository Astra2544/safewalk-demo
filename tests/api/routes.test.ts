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
  http.get('https://overpass-api.de/api/interpreter', () =>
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
