import { makeImage, makeReport } from '../test/fixtures';
import { chain, storageStub } from '../test/mockSupabase';
import {
  createReport,
  getReportByNumber,
  getStats,
  listReports,
  listReportsByIds,
} from './reports';
import { supabase } from './supabase';

vi.mock('./supabase', () => ({ supabase: { from: vi.fn(), storage: { from: vi.fn() } } }));

const input = {
  title: 'Pothole',
  description: 'Big',
  category: 'pothole' as const,
  latitude: 31.5,
  longitude: 74.3,
  file: makeImage(),
};

const from = () => vi.mocked(supabase.from);

describe('createReport', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(supabase.storage.from).mockReturnValue(storageStub() as never);
  });

  it('saves the report with the uploaded image and adds the first update', async () => {
    const saved = makeReport();
    const reportsTable = chain({ data: saved, error: null });
    const updatesTable = chain({ error: null });
    from().mockReturnValueOnce(reportsTable as never).mockReturnValueOnce(updatesTable as never);

    const result = await createReport(input);

    expect(result).toEqual(saved);
    const row = reportsTable.insert.mock.calls[0][0];
    expect(row).toMatchObject({
      title: 'Pothole',
      category: 'pothole',
      image_url: 'https://img.test/uploaded.jpg',
      latitude: 31.5,
    });
    expect(row.report_number).toMatch(/^SI-\d{8}-[A-Z2-9]{4}$/);
    expect(row.status).toBeUndefined();
    expect(updatesTable.insert).toHaveBeenCalledWith(
      expect.objectContaining({ report_id: 'r1', status: 'pending' }),
    );
  });

  it('rejects an invalid file before touching Supabase', async () => {
    await expect(createReport({ ...input, file: makeImage('a.gif', 'image/gif') })).rejects.toThrow(
      /JPEG, PNG or WebP/,
    );
    expect(from()).not.toHaveBeenCalled();
  });

  it('retries with a new report number after a unique violation', async () => {
    const duplicate = chain({ data: null, error: { code: '23505', message: 'duplicate key' } });
    const ok = chain({ data: makeReport(), error: null });
    const updates = chain({ error: null });
    from()
      .mockReturnValueOnce(duplicate as never)
      .mockReturnValueOnce(ok as never)
      .mockReturnValueOnce(updates as never);

    await createReport(input);

    expect(duplicate.insert).toHaveBeenCalledTimes(1);
    expect(ok.insert).toHaveBeenCalledTimes(1);
    expect(from()).toHaveBeenCalledTimes(3);
  });

  it('gives up after 3 unique violations', async () => {
    from().mockImplementation(
      () => chain({ data: null, error: { code: '23505', message: 'duplicate key' } }) as never,
    );
    await expect(createReport(input)).rejects.toThrow(/unique report ID/);
    expect(from()).toHaveBeenCalledTimes(3);
  });

  it('does not retry other errors', async () => {
    from().mockReturnValue(chain({ data: null, error: { code: '42501', message: 'denied' } }) as never);
    await expect(createReport(input)).rejects.toThrow(/Could not save the report: denied/);
    expect(from()).toHaveBeenCalledTimes(1);
  });

  it('fails when the image upload fails', async () => {
    vi.mocked(supabase.storage.from).mockReturnValue(storageStub({ error: { message: 'quota' } }) as never);
    await expect(createReport(input)).rejects.toThrow(/Photo upload failed/);
    expect(from()).not.toHaveBeenCalled();
  });
});

describe('reads', () => {
  beforeEach(() => vi.resetAllMocks());

  it('getStats counts reports by status', async () => {
    from()
      .mockReturnValueOnce(chain({ count: 1, error: null }) as never)
      .mockReturnValueOnce(chain({ count: 0, error: null }) as never)
      .mockReturnValueOnce(chain({ count: 2, error: null }) as never);
    expect(await getStats()).toEqual({ total: 3, pending: 1, in_progress: 0, resolved: 2 });
  });

  it('getStats throws on error', async () => {
    from().mockReturnValue(chain({ data: null, error: { message: 'offline' } }) as never);
    await expect(getStats()).rejects.toThrow(/offline/);
  });

  it('listReports applies both filters', async () => {
    const table = chain({ data: [makeReport()], error: null });
    from().mockReturnValue(table as never);
    await listReports({ category: 'pothole', status: 'pending' });
    expect(table.eq).toHaveBeenCalledWith('category', 'pothole');
    expect(table.eq).toHaveBeenCalledWith('status', 'pending');
    expect(table.order).toHaveBeenCalledWith('created_at', { ascending: false });
  });

  it('listReports applies no filter by default', async () => {
    const table = chain({ data: [], error: null });
    from().mockReturnValue(table as never);
    await listReports();
    expect(table.eq).not.toHaveBeenCalled();
  });

  it('listReportsByIds skips the query for an empty list', async () => {
    expect(await listReportsByIds([])).toEqual([]);
    expect(from()).not.toHaveBeenCalled();
  });

  it('getReportByNumber normalises the number and returns null when missing', async () => {
    const table = chain({ data: null, error: null });
    from().mockReturnValue(table as never);
    expect(await getReportByNumber('  si-20260101-abcd ')).toBeNull();
    expect(table.eq).toHaveBeenCalledWith('report_number', 'SI-20260101-ABCD');
  });
});
