import { CheckCircle2, Clock, Loader } from 'lucide-react';
import { STATUS_LABELS } from '../lib/status';
import type { Status } from '../types/report';

// Full class names so Tailwind can see them.
const STYLES: Record<Status, string> = {
  pending: 'bg-status-pending-bg text-status-pending',
  in_progress: 'bg-status-in-progress-bg text-status-in-progress',
  resolved: 'bg-status-resolved-bg text-status-resolved',
};

const ICONS = { pending: Clock, in_progress: Loader, resolved: CheckCircle2 } as const;

export function StatusBadge({ status }: { status: Status }) {
  const Icon = ICONS[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[status]}`}
    >
      <Icon aria-hidden className="h-3.5 w-3.5" />
      {STATUS_LABELS[status]}
    </span>
  );
}
