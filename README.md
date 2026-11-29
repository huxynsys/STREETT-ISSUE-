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

## Demo script
_To be filled in after the MVP is built._

## Roadmap after the MVP
Supabase Auth and roles, notifications, AI category suggestion, duplicate merging, analytics.
