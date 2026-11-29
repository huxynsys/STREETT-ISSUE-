import { vi, type Mock } from 'vitest';

const METHODS = [
  'select',
  'insert',
  'update',
  'eq',
  'neq',
  'in',
  'order',
  'limit',
  'single',
  'maybeSingle',
] as const;

export type MockChain = Record<(typeof METHODS)[number], Mock>;

/**
 * A stand-in for a Supabase query builder. Every method returns the builder,
 * and awaiting it resolves to `result`.
 */
export function chain(
  result: { data?: unknown; error?: unknown; count?: number | null } = { data: null, error: null },
): MockChain {
  const c: Record<string, unknown> = {};
  for (const method of METHODS) c[method] = vi.fn(() => c);
  c.then = (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject);
  return c as unknown as MockChain;
}

/** Storage stand-in. Returns the upload mock so tests can inspect it. */
export function storageStub(options: { error?: { message: string } | null; url?: string } = {}) {
  const upload = vi.fn().mockResolvedValue({ error: options.error ?? null });
  const getPublicUrl = vi.fn().mockReturnValue({ data: { publicUrl: options.url ?? 'https://img.test/uploaded.jpg' } });
  return { upload, getPublicUrl };
}
