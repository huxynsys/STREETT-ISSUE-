import type { Category, Report } from '../types/report';

export interface Point {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Haversine distance in metres. */
export function haversineMetres(a: Point, b: Point): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export interface NearbyReport {
  report: Report;
  metres: number;
}

/** Open reports of the same category within `radius` metres, nearest first. */
export function filterNearby(
  reports: readonly Report[],
  point: Point,
  category: Category,
  radius = 100,
): NearbyReport[] {
  return reports
    .filter((r) => r.category === category && r.status !== 'resolved')
    .map((report) => ({
      report,
      metres: haversineMetres(point, { lat: report.latitude, lng: report.longitude }),
    }))
    .filter((n) => n.metres <= radius)
    .sort((x, y) => x.metres - y.metres);
}
