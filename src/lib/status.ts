import type { Stats, Status } from '../types/report';

export const STATUSES: readonly Status[] = ['pending', 'in_progress', 'resolved'];

export const STATUS_LABELS: Record<Status, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  resolved: 'Resolved',
};

/** The only status a report may move to next, or null when it is resolved. */
export function nextStatus(status: Status): Status | null {
  const index = STATUSES.indexOf(status);
  return STATUSES[index + 1] ?? null;
}

/** pending -> in_progress -> resolved. No skipping and no going back. */
export function canTransition(from: Status, to: Status): boolean {
  return nextStatus(from) === to;
}

export function countByStatus(rows: ReadonlyArray<{ status: Status }>): Stats {
  const stats: Stats = { total: rows.length, pending: 0, in_progress: 0, resolved: 0 };
  for (const row of rows) stats[row.status] += 1;
  return stats;
}
