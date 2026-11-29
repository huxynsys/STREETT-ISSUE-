export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Returns an error message, or null when the file is acceptable. */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Photo must be JPEG, PNG or WebP.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Photo must be 5 MB or smaller.';
  }
  return null;
}
