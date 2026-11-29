# Street Issues

**Report It. Track It. Fix It.**

Street Issues lets citizens report neighbourhood problems such as potholes, garbage and water leaks with a photo and a map pin, and follow each report until it is fixed. Administrators filter, prioritise and update reports in one shared dashboard, and a report is only marked Resolved with evidence.

## Stack
React, Vite, TypeScript, Tailwind CSS, Supabase (Postgres and Storage), Leaflet with OpenStreetMap, Vercel.

## Run it
1. Create a free Supabase project. Run the SQL files in `supabase/migrations/` in order.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Install and start:
   ```
   npm install
   npm run dev
   ```
4. Other commands: `npm run test -- --run`, `npm run lint`, `npm run build`.

## Environment variables
| Name | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key |
| `VITE_ADMIN_PASSCODE` | Temporary admin gate until Supabase Auth is added |

## Security limits (MVP)
- The admin passcode is built into the browser bundle, so it only hides the admin screens. It does not protect the data.
- Row Level Security lets anonymous users read and insert reports and updates, and change only `status` and `updated_at` on reports. Anyone who knows the API could change a report's status. There is no delete for anonymous users.
- Storage bucket `report-images` is public read, anonymous insert only, 5 MB, JPEG/PNG/WebP only.
- Supabase Auth with an admin role replaces the passcode and the open update policy next.
- Never put the `service_role` key in the browser or in this repo.

## Project layout
`src/pages` (routes), `src/components`, `src/hooks`, `src/lib` (status rules, report numbers, distance), `src/services` (the only code that calls Supabase), `supabase/migrations`.

## Demo script
_To be filled in after the MVP is built._

## Roadmap after the MVP
Supabase Auth and roles, notifications, AI category suggestion, duplicate merging, analytics.
