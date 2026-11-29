import { useAsync } from '../hooks/useAsync';
import { categoryLabel } from '../lib/categories';
import { formatDate } from '../lib/format';
import { listUpdates } from '../services/updates';
import type { Report } from '../types/report';
import { ReportsMap } from './ReportsMap';
import { EmptyState, ErrorState, LoadingState } from './States';
import { StatusBadge } from './StatusBadge';

interface Props {
  report: Report;
  /** Change this value to reload the history. */
  version?: number;
}

export function ReportDetail({ report, version = 0 }: Props) {
  const updates = useAsync(() => listUpdates(report.id), [report.id, version]);

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm text-muted">{report.report_number}</p>
        <h1 className="break-words text-2xl font-bold">{report.title}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <StatusBadge status={report.status} />
          <span>{categoryLabel(report.category)}</span>
          <span>Reported {formatDate(report.created_at)}</span>
          <span>Updated {formatDate(report.updated_at)}</span>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <img
          src={report.image_url}
          alt={`Photo of ${report.title}`}
          loading="lazy"
          className="max-h-96 w-full rounded-lg border border-line object-cover"
        />
        <ReportsMap reports={[report]} popups={false} className="h-64 w-full rounded-lg border border-line md:h-full" />
      </div>

      <section aria-labelledby="description-heading">
        <h2 id="description-heading" className="mb-1 text-lg font-semibold">
          Description
        </h2>
        <p className="whitespace-pre-wrap">{report.description}</p>
      </section>

      <section aria-labelledby="history-heading">
        <h2 id="history-heading" className="mb-2 text-lg font-semibold">
          History
        </h2>
        {updates.loading && !updates.data && <LoadingState label="Loading history…" />}
        {updates.error && <ErrorState message={updates.error} onRetry={updates.reload} />}
        {updates.data && updates.data.length === 0 && <EmptyState>No updates yet.</EmptyState>}
        {updates.data && updates.data.length > 0 && (
          <ol aria-label="Update history" className="space-y-3 border-l-2 border-line pl-4">
            {updates.data.map((update) => (
              <li key={update.id} className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                  <StatusBadge status={update.status} />
                  <span>{formatDate(update.created_at)}</span>
                </div>
                <p>{update.comment}</p>
                {update.evidence_url && (
                  <img
                    src={update.evidence_url}
                    alt="After photo showing the fix"
                    loading="lazy"
                    className="max-h-64 rounded-lg border border-line"
                  />
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </article>
  );
}
