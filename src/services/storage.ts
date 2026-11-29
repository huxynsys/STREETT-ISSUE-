import { validateImageFile } from '../lib/files';
import { supabase } from './supabase';

const BUCKET = 'report-images';
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/** Validates the file, uploads it and returns its public URL. */
export async function uploadImage(file: File, folder: 'reports' | 'evidence'): Promise<string> {
  const problem = validateImageFile(file);
  if (problem) throw new Error(problem);

  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${EXTENSIONS[file.type]}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
  });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
