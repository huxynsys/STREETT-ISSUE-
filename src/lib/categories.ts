import type { Category } from '../types/report';

export const CATEGORIES: ReadonlyArray<{ value: Category; label: string }> = [
  { value: 'pothole', label: 'Pothole' },
  { value: 'garbage', label: 'Garbage' },
  { value: 'water_leak', label: 'Water leak' },
  { value: 'streetlight', label: 'Broken streetlight' },
  { value: 'drainage', label: 'Blocked drain' },
  { value: 'sewerage', label: 'Sewerage' },
  { value: 'public_infrastructure', label: 'Public infrastructure' },
];

export function categoryLabel(category: Category): string {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}
