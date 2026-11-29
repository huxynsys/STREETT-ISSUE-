import type { Stats } from '../types/report';

const ITEMS: ReadonlyArray<{ key: keyof Stats; label: string }> = [
  { key: 'total', label: 'Total' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'resolved', label: 'Resolved' },
];

export function StatCards({ stats }: { stats: Stats | null }) {
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {ITEMS.map(({ key, label }) => (
        <div key={key} data-testid={`stat-${key}`} className="rounded-xl border border-line bg-surface shadow-sm p-4">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-2xl font-bold">{stats ? stats[key] : '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
