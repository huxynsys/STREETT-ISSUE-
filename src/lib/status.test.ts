import { canTransition, countByStatus, nextStatus, STATUS_LABELS } from './status';

describe('status workflow', () => {
  it('moves pending to in_progress to resolved', () => {
    expect(nextStatus('pending')).toBe('in_progress');
    expect(nextStatus('in_progress')).toBe('resolved');
    expect(nextStatus('resolved')).toBeNull();
  });

  it('allows only the next step', () => {
    expect(canTransition('pending', 'in_progress')).toBe(true);
    expect(canTransition('in_progress', 'resolved')).toBe(true);
  });

  it('blocks skipping, going back and staying put', () => {
    expect(canTransition('pending', 'resolved')).toBe(false);
    expect(canTransition('in_progress', 'pending')).toBe(false);
    expect(canTransition('resolved', 'in_progress')).toBe(false);
    expect(canTransition('pending', 'pending')).toBe(false);
  });

  it('has a label for every status', () => {
    expect(STATUS_LABELS.in_progress).toBe('In progress');
  });

  it('counts reports by status', () => {
    const stats = countByStatus([
      { status: 'pending' },
      { status: 'pending' },
      { status: 'in_progress' },
      { status: 'resolved' },
    ]);
    expect(stats).toEqual({ total: 4, pending: 2, in_progress: 1, resolved: 1 });
  });
});
