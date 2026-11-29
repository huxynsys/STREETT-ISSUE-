import { makeImage } from '../test/fixtures';
import { chain, storageStub } from '../test/mockSupabase';
import { supabase } from './supabase';
import { addUpdate } from './updates';

vi.mock('./supabase', () => ({ supabase: { from: vi.fn(), storage: { from: vi.fn() } } }));

const from = () => vi.mocked(supabase.from);

describe('addUpdate', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(supabase.storage.from).mockReturnValue(storageStub() as never);
  });

  it('blocks skipping a status', async () => {
    await expect(
      addUpdate({ reportId: 'r1', currentStatus: 'pending', newStatus: 'resolved', comment: 'x', evidenceFile: makeImage() }),
    ).rejects.toThrow(/cannot move from Pending to Resolved/);
    expect(from()).not.toHaveBeenCalled();
  });

  it('blocks going back', async () => {
    await expect(
      addUpdate({ reportId: 'r1', currentStatus: 'in_progress', newStatus: 'pending', comment: 'x' }),
    ).rejects.toThrow(/cannot move/);
  });

  it('requires a comment', async () => {
    await expect(
      addUpdate({ reportId: 'r1', currentStatus: 'pending', newStatus: 'in_progress', comment: '   ' }),
    ).rejects.toThrow(/comment is required/);
    expect(from()).not.toHaveBeenCalled();
  });

  it('requires an after photo to resolve', async () => {
    await expect(
      addUpdate({ reportId: 'r1', currentStatus: 'in_progress', newStatus: 'resolved', comment: 'Fixed' }),
    ).rejects.toThrow(/after.+photo/);
    expect(from()).not.toHaveBeenCalled();
  });

  it('rejects an evidence file of the wrong type', async () => {
    await expect(
      addUpdate({
        reportId: 'r1',
        currentStatus: 'in_progress',
        newStatus: 'resolved',
        comment: 'Fixed',
        evidenceFile: makeImage('a.gif', 'image/gif'),
      }),
    ).rejects.toThrow(/JPEG, PNG or WebP/);
  });

  it('adds a history row and then updates the report status', async () => {
    const updates = chain({ error: null });
    const reports = chain({ data: [{ id: 'r1' }], error: null });
    from().mockReturnValueOnce(updates as never).mockReturnValueOnce(reports as never);

    await addUpdate({ reportId: 'r1', currentStatus: 'pending', newStatus: 'in_progress', comment: ' On it ' });

    expect(updates.insert).toHaveBeenCalledWith({
      report_id: 'r1',
      status: 'in_progress',
      comment: 'On it',
      evidence_url: null,
    });
    expect(reports.update).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'in_progress', updated_at: expect.any(String) }),
    );
    expect(reports.eq).toHaveBeenCalledWith('id', 'r1');
    expect(reports.eq).toHaveBeenCalledWith('status', 'pending');
  });

  it('fails when no report row was changed', async () => {
    from()
      .mockReturnValueOnce(chain({ error: null }) as never)
      .mockReturnValueOnce(chain({ data: [], error: null }) as never);
    await expect(
      addUpdate({ reportId: 'r1', currentStatus: 'pending', newStatus: 'in_progress', comment: 'x' }),
    ).rejects.toThrow(/changed by someone else/);
  });

  it('stores the evidence URL when resolving', async () => {
    const updates = chain({ error: null });
    from()
      .mockReturnValueOnce(updates as never)
      .mockReturnValueOnce(chain({ data: [{ id: 'r1' }], error: null }) as never);

    await addUpdate({
      reportId: 'r1',
      currentStatus: 'in_progress',
      newStatus: 'resolved',
      comment: 'Fixed',
      evidenceFile: makeImage(),
    });

    expect(updates.insert).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'resolved', evidence_url: 'https://img.test/uploaded.jpg' }),
    );
  });

  it('does not change the report when saving the history row fails', async () => {
    from().mockReturnValueOnce(chain({ error: { message: 'denied' } }) as never);
    await expect(
      addUpdate({ reportId: 'r1', currentStatus: 'pending', newStatus: 'in_progress', comment: 'x' }),
    ).rejects.toThrow(/Could not save the update/);
    expect(from()).toHaveBeenCalledTimes(1);
  });
});
