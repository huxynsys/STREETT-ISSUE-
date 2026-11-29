import { makeImage } from '../test/fixtures';
import { storageStub } from '../test/mockSupabase';
import { supabase } from './supabase';
import { uploadImage } from './storage';

vi.mock('./supabase', () => ({ supabase: { from: vi.fn(), storage: { from: vi.fn() } } }));

describe('uploadImage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects an invalid file without calling Supabase', async () => {
    await expect(uploadImage(makeImage('a.gif', 'image/gif'), 'reports')).rejects.toThrow(/JPEG, PNG or WebP/);
    expect(supabase.storage.from).not.toHaveBeenCalled();
  });

  it('rejects a file over 5 MB', async () => {
    const big = makeImage();
    Object.defineProperty(big, 'size', { value: 6 * 1024 * 1024 });
    await expect(uploadImage(big, 'reports')).rejects.toThrow(/5 MB/);
  });

  it('uploads into the folder and returns the public URL', async () => {
    const stub = storageStub({ url: 'https://img.test/a.jpg' });
    vi.mocked(supabase.storage.from).mockReturnValue(stub as never);

    const url = await uploadImage(makeImage(), 'evidence');

    expect(url).toBe('https://img.test/a.jpg');
    expect(supabase.storage.from).toHaveBeenCalledWith('report-images');
    const [path] = stub.upload.mock.calls[0];
    expect(path).toMatch(/^evidence\/.+\.jpg$/);
  });

  it('throws when the upload fails', async () => {
    vi.mocked(supabase.storage.from).mockReturnValue(storageStub({ error: { message: 'quota' } }) as never);
    await expect(uploadImage(makeImage(), 'reports')).rejects.toThrow(/Photo upload failed: quota/);
  });
});
