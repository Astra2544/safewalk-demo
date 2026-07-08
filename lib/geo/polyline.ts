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
