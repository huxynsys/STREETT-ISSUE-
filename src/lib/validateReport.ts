import { validateImageFile } from './files';
import type { Point } from './distance';

export interface ReportDraft {
  title: string;
  description: string;
  category: string;
  latitude: string;
  longitude: string;
  file: File | null;
}

export type DraftField = 'photo' | 'category' | 'title' | 'description' | 'location';
export type DraftErrors = Partial<Record<DraftField, string>>;

export const MAX_TITLE = 120;
export const MAX_DESCRIPTION = 2000;

/** Parses lat/lng text fields. Returns null when empty or out of range. */
export function parsePoint(latitude: string, longitude: string): Point | null {
  if (latitude.trim() === '' || longitude.trim() === '') return null;
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

export function validateDraft(draft: ReportDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (!draft.file) errors.photo = 'Add a photo of the problem.';
  else {
    const problem = validateImageFile(draft.file);
    if (problem) errors.photo = problem;
  }
  if (!draft.category) errors.category = 'Choose a category.';
  const title = draft.title.trim();
  if (!title) errors.title = 'Enter a title.';
  else if (title.length > MAX_TITLE) errors.title = `Title must be ${MAX_TITLE} characters or fewer.`;
  const description = draft.description.trim();
  if (!description) errors.description = 'Describe the problem.';
  else if (description.length > MAX_DESCRIPTION) {
    errors.description = `Description must be ${MAX_DESCRIPTION} characters or fewer.`;
  }
  if (!parsePoint(draft.latitude, draft.longitude)) {
    errors.location = 'Pick a location on the map or enter valid latitude and longitude.';
  }
  return errors;
}
