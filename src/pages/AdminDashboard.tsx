import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { StatCards } from '../components/StatCards';
import { StatusBadge } from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { CATEGORIES, categoryLabel } from '../lib/categories';
import { formatDate } from '../lib/format';
import { STATUSES, STATUS_LABELS } from '../lib/status';
import { getStats, listReports } from '../services/reports';
import type { Category, ReportFilters, Status } from '../types/report';

export function AdminDashboard() {
  const [category, setCategory] = useState<Category | ''>('');
  const [status, setStatus] = useState<Status | ''>('');

  const stats = useAsync(getStats, []);
  const reports = useAsync(() => {
    const filters: ReportFilters = {};
    if (category) filters.category = category;
    if (status) filters.status = status;
    return listReports(filters);
  }, [category, status]);

  const selectClass = 'rounded border border-line bg-surface p-2';

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin dashboard</h1>

      {stats.error ? <ErrorState message={stats.error} onRetry={stats.reload} /> : <StatCards stats={stats.data} />}

      <div className="flex flex-wrap gap-4">
        <div>
          <label htmlFor="filter-category" className="mb-1 block text-sm font-medium">
            Category
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category | '')}
            className={selectClass}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-status" className="mb-1 block text-sm font-medium">
            Status
          </label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as Status | '')}
            className={selectClass}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {reports.loading && !reports.data && <LoadingState label="Loading reports…" />}
      {reports.error && <ErrorState message={reports.error} onRetry={reports.reload} />}
      {reports.data && reports.data.length === 0 && <EmptyState>No reports match these filters.</EmptyState>}
      {reports.data && reports.data.length > 0 && (
        <ul aria-label="Reports" className="space-y-2">
          {reports.data.map((report) => (
            <li key={report.id}>
              <Link
                to={`/admin/reports/${report.id}`}
                className="block rounded-xl border border-line bg-surface shadow-sm p-4 hover:border-brand md:grid md:grid-cols-[10rem_1fr_9rem_8rem_8rem] md:items-center md:gap-4"
              >
                <span className="block text-sm text-muted">{report.report_number}</span>
                <span className="block font-semibold">{report.title}</span>
                <span className="block text-sm">{categoryLabel(report.category)}</span>
                <span className="block text-sm text-muted">{formatDate(report.created_at)}</span>
                <span className="mt-1 block md:mt-0">
                  <StatusBadge status={report.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
