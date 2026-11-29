import type { Report, ReportUpdate } from '../types/report';

export function makeReport(overrides: Partial<Report> = {}): Report {
  return {
    id: 'r1',
    report_number: 'SI-20260101-ABCD',
    title: 'Deep pothole on Mall Road',
    description: 'Large pothole near the bus stop.',
    category: 'pothole',
    image_url: 'https://img.test/before.jpg',
    latitude: 31.5204,
    longitude: 74.3587,
    status: 'pending',
    created_at: '2026-01-01T10:00:00Z',
    updated_at: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

export function makeUpdate(overrides: Partial<ReportUpdate> = {}): ReportUpdate {
  return {
    id: 'u1',
    report_id: 'r1',
    status: 'pending',
    comment: 'Report submitted.',
    evidence_url: null,
    created_at: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

export function makeImage(name = 'photo.jpg', type = 'image/jpeg'): File {
  return new File(['x'], name, { type });
}
