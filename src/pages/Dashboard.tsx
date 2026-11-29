import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { StatCards } from '../components/StatCards';
import { StatusBadge } from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { useMyReportIds } from '../hooks/useMyReportIds';
import { categoryLabel } from '../lib/categories';
import { errorMessage, formatDate } from '../lib/format';
import { countByStatus } from '../lib/status';
import { getReportByNumber, listReportsByIds } from '../services/reports';

export function Dashboard() {
  const navigate = useNavigate();
  const ids = useMyReportIds();
  const reports = useAsync(() => listReportsByIds(ids), [ids.join(',')]);

  const [number, setNumber] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    const trimmed = number.trim();
    if (!trimmed) {
      setLookupError('Enter a report ID.');
      return;
    }
    setLooking(true);
    setLookupError(null);
    try {
      const report = await getReportByNumber(trimmed);
      if (report) navigate(`/reports/${report.id}`);
      else setLookupError(`No report found with ID ${trimmed.toUpperCase()}.`);
    } catch (err) {
      setLookupError(errorMessage(err));
    } finally {
      setLooking(false);
    }
  }

  const stats = reports.data ? countByStatus(reports.data) : null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My reports</h1>

      <form onSubmit={handleLookup} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="lookup" className="mb-1 block text-sm font-medium">
            Look up a report ID
          </label>
          <input
            id="lookup"
            type="text"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="SI-20260101-ABCD"
            className="w-full rounded border border-line bg-surface p-2"
          />
        </div>
        <button
          type="submit"
          disabled={looking}
          className="rounded bg-brand px-4 py-2 font-medium text-ink disabled:opacity-60"
        >
          {looking ? 'Looking…' : 'Look up'}
        </button>
      </form>
      {lookupError && (
        <p role="alert" className="text-danger">
          {lookupError}
        </p>
      )}

      <StatCards stats={stats} />

      {reports.loading && !reports.data && <LoadingState label="Loading your reports…" />}
      {reports.error && <ErrorState message={reports.error} onRetry={reports.reload} />}
      {reports.data && reports.data.length === 0 && (
        <EmptyState>
          <p>You have no reports yet.</p>
          <Link to="/report" className="text-ink underline">
            Report an issue
          </Link>
        </EmptyState>
      )}
      {reports.data && reports.data.length > 0 && (
        <ul aria-label="My reports" className="space-y-2">
          {reports.data.map((report) => (
            <li key={report.id}>
              <Link
                to={`/reports/${report.id}`}
                className="block rounded-xl border border-line bg-surface shadow-sm p-4 hover:border-brand"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-muted">{report.report_number}</span>
                  <StatusBadge status={report.status} />
                </div>
                <p className="font-semibold">{report.title}</p>
                <p className="text-sm text-muted">
                  {categoryLabel(report.category)} · {formatDate(report.created_at)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
