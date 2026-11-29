import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { MapPicker } from '../components/MapPicker';
import { addMyReportId } from '../hooks/useMyReportIds';
import { CATEGORIES, categoryLabel } from '../lib/categories';
import { filterNearby, type NearbyReport } from '../lib/distance';
import { validateImageFile } from '../lib/files';
import { errorMessage } from '../lib/format';
import {
  MAX_DESCRIPTION,
  MAX_TITLE,
  parsePoint,
  validateDraft,
  type DraftErrors,
} from '../lib/validateReport';
import { createReport, listOpenReportsByCategory } from '../services/reports';
import type { Category, Report } from '../types/report';

const inputClass = 'w-full rounded border border-line bg-surface p-2';

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-danger">
      {message}
    </p>
  );
}

export function ReportForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Report | null>(null);
  const [openReports, setOpenReports] = useState<Report[]>([]);

  const point = parsePoint(latitude, longitude);

  // R8: fetch open reports of the chosen category once, then measure distance locally.
  useEffect(() => {
    if (!category) {
      setOpenReports([]);
      return;
    }
    let active = true;
    listOpenReportsByCategory(category as Category)
      .then((rows) => {
        if (active) setOpenReports(rows);
      })
      .catch(() => {
        if (active) setOpenReports([]);
      });
    return () => {
      active = false;
    };
  }, [category]);

  // Advisory only: open reports of the same category within 100 m.
  const nearby: NearbyReport[] =
    category && point ? filterNearby(openReports, point, category as Category) : [];

  function setLocation(lat: number, lng: number) {
    setLatitude(lat.toFixed(5));
    setLongitude(lng.toFixed(5));
    setErrors((prev) => ({ ...prev, location: undefined }));
  }

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0] ?? null;
    setFile(chosen);
    const problem = chosen ? validateImageFile(chosen) : null;
    setErrors((prev) => ({ ...prev, photo: problem ?? undefined }));
  }

  function handleUseMyLocation() {
    if (!('geolocation' in navigator)) {
      setErrors((prev) => ({ ...prev, location: 'Your browser cannot share your location. Use the map instead.' }));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setErrors((prev) => ({ ...prev, location: 'Could not get your location. Use the map instead.' }));
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateDraft({ title, description, category, latitude, longitude, file });
    setErrors(found);
    if (Object.keys(found).length > 0 || !point || !file || !category) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const report = await createReport({
        title: title.trim(),
        description: description.trim(),
        category: category as Category,
        latitude: point.lat,
        longitude: point.lng,
        file,
      });
      addMyReportId(report.id);
      setCreated(report);
    } catch (err) {
      setSubmitError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <section className="mx-auto max-w-xl space-y-4 rounded-xl border border-line bg-surface shadow-sm p-6 text-center">
        <h1 className="text-2xl font-bold text-status-resolved">Report submitted</h1>
        <p>Your report ID is</p>
        <p className="text-2xl font-bold tracking-wide" data-testid="report-number">
          {created.report_number}
        </p>
        <p className="text-sm text-muted">Keep this ID. You can use it to look up your report at any time.</p>
        <Link to="/dashboard" className="inline-flex min-h-11 items-center rounded bg-brand px-4 py-2 font-medium text-ink hover:bg-soft">
          Go to my dashboard
        </Link>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Report an issue</h1>
        <p className="text-sm text-muted">All fields are required.</p>
      </div>

      <div>
        <label htmlFor="photo" className="mb-1 block font-medium">
          Photo
        </label>
        <input
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          aria-describedby="photo-error"
        />
        <p className="text-xs text-muted">JPEG, PNG or WebP, up to 5 MB.</p>
        <FieldError id="photo-error" message={errors.photo} />
      </div>

      <div>
        <label htmlFor="category" className="mb-1 block font-medium">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputClass}
          aria-describedby="category-error"
        >
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <FieldError id="category-error" message={errors.category} />
      </div>

      <div>
        <label htmlFor="title" className="mb-1 block font-medium">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          maxLength={MAX_TITLE}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass}
          aria-describedby="title-error"
        />
        <FieldError id="title-error" message={errors.title} />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block font-medium">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          value={description}
          maxLength={MAX_DESCRIPTION}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
          aria-describedby="description-error"
        />
        <FieldError id="description-error" message={errors.description} />
      </div>

      <fieldset className="space-y-3">
        <legend className="mb-1 font-medium">Location</legend>
        <p className="text-sm text-muted">Tap the map to drop a pin, use your location, or type the coordinates.</p>
        <MapPicker value={point} onChange={(p) => setLocation(p.lat, p.lng)} />
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={locating}
          className="rounded border border-ink px-3 py-1.5 text-sm font-medium text-ink hover:bg-soft disabled:opacity-60"
        >
          {locating ? 'Finding you…' : 'Use my location'}
        </button>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="latitude" className="mb-1 block text-sm font-medium">
              Latitude
            </label>
            <input
              id="latitude"
              type="text"
              inputMode="decimal"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="longitude" className="mb-1 block text-sm font-medium">
              Longitude
            </label>
            <input
              id="longitude"
              type="text"
              inputMode="decimal"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <FieldError id="location-error" message={errors.location} />
      </fieldset>

      {nearby.length > 0 && (
        <div role="status" className="rounded-xl border border-warning bg-warning-bg p-4 text-warning">
          <p className="font-semibold">Similar open reports nearby</p>
          <p className="text-sm">You can still submit, but someone may have reported this already.</p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {nearby.map(({ report, metres }) => (
              <li key={report.id}>
                <Link to={`/reports/${report.id}`} className="underline">
                  {report.title}
                </Link>{' '}
                ({categoryLabel(report.category)}, {Math.round(metres)} m away)
              </li>
            ))}
          </ul>
        </div>
      )}

      {submitError && (
        <p role="alert" className="rounded-xl border border-danger bg-danger-bg p-3 text-danger">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-brand px-4 py-3 font-semibold text-ink hover:bg-soft disabled:opacity-60"
      >
        {submitting ? 'Submitting…' : 'Submit report'}
      </button>
    </form>
  );
}
