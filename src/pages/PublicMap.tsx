import { ErrorState, LoadingState } from '../components/States';
import { ReportsMap } from '../components/ReportsMap';
import { StatusBadge } from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { STATUSES } from '../lib/status';
import { listReports } from '../services/reports';

export function PublicMap() {
  const reports = useAsync(() => listReports(), []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Public map</h1>
      <div className="flex flex-wrap items-center gap-3" aria-label="Legend" role="group">
        {STATUSES.map((status) => (
          <StatusBadge key={status} status={status} />
        ))}
      </div>
      {reports.loading && !reports.data && <LoadingState label="Loading map…" />}
      {reports.error && <ErrorState message={reports.error} onRetry={reports.reload} />}
      {reports.data && (
        <>
          {reports.data.length === 0 && <p className="text-muted">No reports to show yet.</p>}
          <ReportsMap reports={reports.data} className="h-[28rem] w-full rounded-xl border border-line" />
        </>
      )}
    </div>
  );
}
