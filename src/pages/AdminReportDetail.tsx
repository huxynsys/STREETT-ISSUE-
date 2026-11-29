import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReportDetail } from '../components/ReportDetail';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { StatusChangeForm } from '../components/StatusChangeForm';
import { useAsync } from '../hooks/useAsync';
import { getReport } from '../services/reports';

export function AdminReportDetail() {
  const { id = '' } = useParams();
  const [version, setVersion] = useState(0);
  const report = useAsync(() => getReport(id), [id, version]);

  return (
    <div className="space-y-4">
      <Link to="/admin" className="text-sm text-brand underline">
        Back to all reports
      </Link>
      {report.loading && !report.data && <LoadingState label="Loading report…" />}
      {report.error && <ErrorState message={report.error} onRetry={report.reload} />}
      {!report.loading && !report.error && !report.data && <EmptyState>Report not found.</EmptyState>}
      {report.data && (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <ReportDetail report={report.data} version={version} />
          <aside>
            <StatusChangeForm report={report.data} onChanged={() => setVersion((v) => v + 1)} />
          </aside>
        </div>
      )}
    </div>
  );
}
