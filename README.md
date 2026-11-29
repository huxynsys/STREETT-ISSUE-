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

## Demo data
Optional: run `supabase/seed.sql` after the migration to get six sample reports around Lahore, with history and one resolved report that has an "after" photo.

## Demo script
About five minutes. Use a phone-sized window for steps 2 to 4 and a desktop window for the rest.

1. **Landing (`/`).** Read the tagline. Point at the impact numbers, which come from the database. Click **Report an Issue**.
2. **Report (`/report`).** Press **Submit report** with an empty form to show the messages next to each field. Upload a photo, choose Pothole, enter a title and description, and tap the map near an existing pothole (for example near 31.5497, 74.3436 with the seed data). The yellow "Similar open reports nearby" box appears. It is advisory, so submit anyway.
3. **Success.** Note the report ID (`SI-YYYYMMDD-XXXX`) and click **Go to my dashboard**.
4. **My reports (`/dashboard`).** Show the counts and the new report with a Pending badge. Open it to show the photo, map and history.
5. **Admin (`/admin`).** Enter a wrong passcode to show the error, then the right one. Show the statistics, then filter by category and by status together.
6. **Status workflow.** Open the new report. Try **Move to In progress** with no comment to show it is blocked. Add a comment and move it. Then try **Move to Resolved** without an "after" photo (blocked), and finish with a comment and a photo.
7. **Back to the citizen.** Open the report from `/dashboard`. The history shows the admin comments and the "after" photo.
8. **Public map (`/map`).** Show the coloured markers and the legend, and open a popup.

Before the demo: open the live URL once so the first load is not cold, check that the three env vars are set in Vercel, and keep two photos under 5 MB ready on the device.

## Roadmap after the MVP
Supabase Auth and roles, notifications, AI category suggestion, duplicate merging, analytics.
