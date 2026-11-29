import { Link, useParams } from 'react-router-dom';
import { ReportDetail } from '../components/ReportDetail';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { useAsync } from '../hooks/useAsync';
import { getReport } from '../services/reports';

export function ReportPage() {
  const { id = '' } = useParams();
  const report = useAsync(() => getReport(id), [id]);

  return (
    <div className="space-y-4">
      <Link to="/dashboard" className="text-sm text-brand underline">
        Back to my reports
      </Link>
      {report.loading && !report.data && <LoadingState label="Loading report…" />}
      {report.error && <ErrorState message={report.error} onRetry={report.reload} />}
      {!report.loading && !report.error && !report.data && <EmptyState>Report not found.</EmptyState>}
      {report.data && <ReportDetail report={report.data} />}
    </div>
  );
}
