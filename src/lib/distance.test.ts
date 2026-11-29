import { makeReport } from '../test/fixtures';
import { filterNearby, haversineMetres } from './distance';

const here = { lat: 31.5204, lng: 74.3587 };

describe('haversineMetres', () => {
  it('is zero for the same point', () => {
    expect(haversineMetres(here, here)).toBe(0);
  });

  it('measures about 111 km per degree of latitude', () => {
    const metres = haversineMetres({ lat: 0, lng: 0 }, { lat: 1, lng: 0 });
    expect(metres).toBeGreaterThan(111_000);
    expect(metres).toBeLessThan(111_400);
  });
});

describe('filterNearby', () => {
  // 0.0005 degrees of latitude is about 55 m. 0.002 is about 222 m.
  const close = makeReport({ id: 'close', latitude: here.lat + 0.0005, longitude: here.lng });
  const far = makeReport({ id: 'far', latitude: here.lat + 0.002, longitude: here.lng });
  const otherCategory = makeReport({ id: 'other', category: 'garbage', latitude: here.lat, longitude: here.lng });
  const resolved = makeReport({ id: 'done', status: 'resolved', latitude: here.lat, longitude: here.lng });

  it('keeps open same-category reports within 100 m', () => {
    const result = filterNearby([close, far, otherCategory, resolved], here, 'pothole');
    expect(result.map((n) => n.report.id)).toEqual(['close']);
    expect(result[0].metres).toBeLessThan(100);
  });

  it('returns an empty list when nothing is close', () => {
    expect(filterNearby([far], here, 'pothole')).toEqual([]);
  });

  it('sorts nearest first', () => {
    const nearer = makeReport({ id: 'nearer', latitude: here.lat + 0.0001, longitude: here.lng });
    const result = filterNearby([close, nearer], here, 'pothole');
    expect(result.map((n) => n.report.id)).toEqual(['nearer', 'close']);
  });
});
