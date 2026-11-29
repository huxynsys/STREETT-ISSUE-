# Design: Street Issues MVP

## Architecture
React single-page app talks directly to Supabase through `src/services/`. No custom backend. Pages call hooks, hooks call services, services call Supabase.

## Data model
`reports`: `id` uuid pk default `gen_random_uuid()`, `report_number` text unique not null, `title`, `description`, `category`, `image_url`, `latitude` numeric, `longitude` numeric, `status` text default `pending`, `created_at`, `updated_at` timestamptz default `now()`.
`report_updates`: `id` uuid pk, `report_id` uuid references `reports(id)` on delete cascade, `status` text, `comment` text, `created_at` timestamptz, plus `evidence_url` text (nullable).

`evidence_url` is the one addition to your schema. It holds the "after" photo for R6 and avoids a third table.

Constraints: `status` check in (`pending`, `in_progress`, `resolved`). `category` check in the seven category values. Index on `reports(status)`, `reports(category)`, `report_updates(report_id)`.

## Security (MVP, honest limits)
- Row Level Security on both tables. Anonymous users may `select` and `insert` on `reports` and `report_updates`.
- No `delete` for anonymous users on either table.
- Admin status changes need an anonymous `update` on `reports`, limited by column grants to `status` and `updated_at`.
- Consequence: anyone who knows the API could change a status. The passcode only hides the admin UI. This is accepted for the demo, and Supabase Auth with an admin role replaces it next. The README must say so.
- Storage bucket `report-images`: public read, anonymous insert only, 5 MB limit, image MIME types only.

## Key modules
- `lib/status.ts`: `STATUSES`, `nextStatus()`, `canTransition(from, to)`, labels.
- `lib/reportNumber.ts`: builds `SI-YYYYMMDD-XXXX` with a random 4-character suffix. On a unique violation, the service retries up to 3 times.
- `lib/distance.ts`: haversine distance in metres, used by R8.
- `services/reports.ts`: `createReport`, `listReports(filters)`, `getReport`, `getReportByNumber`, `getStats`.
- `services/updates.ts`: `addUpdate` (inserts the update, then updates the report status and `updated_at`), `listUpdates`.
- `services/storage.ts`: validates and uploads files, returns the public URL.
- `hooks/useMyReportIds.ts`: reads and writes report IDs in `localStorage`.

## Status rules
`addUpdate` rejects invalid transitions and missing comments in code, before calling Supabase. Resolved also rejects a missing evidence file.

## Map
Leaflet with OpenStreetMap tiles. The default centre is Lahore (31.5204, 74.3587). The marker icons are imported explicitly, because Leaflet's default icon path breaks under Vite.

## Testing approach
Vitest for `lib/`. Services tested with a mocked Supabase client. Components tested with React Testing Library. Leaflet is mocked in component tests.

## Scalability path
Auth and roles replace the passcode and policies. A Python or Node backend can replace `services/` with no change to pages. A `reports.priority` column and a `profiles` table are added later with new migrations.
