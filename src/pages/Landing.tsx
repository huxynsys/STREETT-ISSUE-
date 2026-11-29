import { Camera, ClipboardCheck, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync';
import { CATEGORIES } from '../lib/categories';
import { getStats } from '../services/reports';

const STEPS = [
  { icon: Camera, title: 'Report', text: 'Take a photo, pin the spot on the map and describe the problem.' },
  { icon: ClipboardCheck, title: 'Review', text: 'Administrators check the report and set it to In progress.' },
  { icon: Wrench, title: 'Fix', text: 'The problem is fixed and marked Resolved with a photo as proof.' },
];

export function Landing() {
  const { data: stats, error } = useAsync(getStats, []);
  const show = (n: number | undefined) => (stats && !error && n !== undefined ? String(n) : '—');

  return (
    <div className="space-y-12">
      <section className="space-y-4 py-6 text-center">
        <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Report It. Track It. Fix It.</h1>
        <p className="mx-auto max-w-2xl text-lg text-muted">
          Street Issues lets you report potholes, garbage, water leaks and other neighbourhood problems with a
          photo and a map pin, then follow each report until it is fixed.
        </p>
        <Link
          to="/report"
          className="inline-flex min-h-11 items-center rounded-xl bg-brand px-6 py-3 font-semibold text-ink hover:bg-soft"
        >
          Report an Issue
        </Link>
      </section>

      <section aria-labelledby="impact-heading" className="space-y-3">
        <h2 id="impact-heading" className="text-xl font-bold">
          Our impact
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface shadow-sm p-4">
            <dt className="text-sm text-muted">Reports filed</dt>
            <dd className="text-3xl font-bold">{show(stats?.total)}</dd>
          </div>
          <div className="rounded-xl border border-line bg-surface shadow-sm p-4">
            <dt className="text-sm text-muted">In progress</dt>
            <dd className="text-3xl font-bold">{show(stats?.in_progress)}</dd>
          </div>
          <div className="rounded-xl border border-line bg-surface shadow-sm p-4">
            <dt className="text-sm text-muted">Resolved</dt>
            <dd className="text-3xl font-bold">{show(stats?.resolved)}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="how-heading" className="space-y-3">
        <h2 id="how-heading" className="text-xl font-bold">
          How it works
        </h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-xl border border-line bg-surface shadow-sm p-4">
              <Icon aria-hidden className="mb-2 h-6 w-6 text-ink" />
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="categories-heading" className="space-y-3">
        <h2 id="categories-heading" className="text-xl font-bold">
          What you can report
        </h2>
        <ul aria-label="Issue categories" className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <li key={c.value} className="rounded-full border border-line bg-surface px-3 py-1 text-sm">
              {c.label}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
