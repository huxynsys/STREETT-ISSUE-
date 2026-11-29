import { useState, type FormEvent } from 'react';
import { errorMessage } from '../lib/format';
import { nextStatus, STATUS_LABELS } from '../lib/status';
import { addUpdate } from '../services/updates';
import type { Report } from '../types/report';

interface Props {
  report: Report;
  onChanged: () => void;
}

export function StatusChangeForm({ report, onChanged }: Props) {
  const next = nextStatus(report.status);
  const [comment, setComment] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!next) {
    return <p className="rounded-xl border border-line bg-surface shadow-sm p-4">No further status changes. This report is resolved.</p>;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!next) return;
    setSaving(true);
    setError(null);
    try {
      await addUpdate({
        reportId: report.id,
        currentStatus: report.status,
        newStatus: next,
        comment,
        evidenceFile: file,
      });
      setComment('');
      setFile(null);
      setFileKey((k) => k + 1);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3 rounded-xl border border-line bg-surface shadow-sm p-4">
      <h2 className="text-lg font-semibold">Update status</h2>
      <div>
        <label htmlFor="status-comment" className="mb-1 block text-sm font-medium">
          Comment
        </label>
        <textarea
          id="status-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          className="w-full rounded border border-line p-2"
        />
      </div>
      {next === 'resolved' && (
        <div>
          <label htmlFor="status-evidence" className="mb-1 block text-sm font-medium">
            After photo
          </label>
          <input
            key={fileKey}
            id="status-evidence"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>
      )}
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="rounded bg-brand px-4 py-2 font-medium text-ink disabled:opacity-60"
      >
        {saving ? 'Saving…' : `Move to ${STATUS_LABELS[next]}`}
      </button>
    </form>
  );
}
