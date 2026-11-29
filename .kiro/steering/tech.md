---
inclusion: always
---
# Tech stack

Reason: fast to build, free to run, and easy to extend after the MVP.

## Stack
- React + Vite + TypeScript (strict). Types catch wrong Supabase data shapes.
- Tailwind CSS via its official Vite plugin. Styling stays in one place.
- lucide-react for icons.
- Supabase: Postgres for data, Storage for photos. React talks to it directly.
- Leaflet + react-leaflet with OpenStreetMap tiles. No API key needed.
- react-router-dom for pages.
- Vitest + React Testing Library for tests.
- Vercel for hosting.
Use the latest stable versions at install time. `package-lock.json` pins them.

## Libraries we will NOT add without asking
Redux or other state libraries, UI kits (MUI, Chakra, shadcn), axios, moment, form libraries, a Python or Node backend, paid APIs. Reason: each one costs setup time and is not needed for the demo.

## Environment variables (`.env.local`, never committed)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_ADMIN_PASSCODE` (temporary admin gate, replaced by Supabase Auth later)
Commit `.env.example` with empty values. Reason: secrets must never reach GitHub.

## Commands
- Install: `npm install`
- Run: `npm run dev`
- Test once: `npm run test -- --run` (never watch mode)
- Lint: `npm run lint`
- Build: `npm run build`
A task is done only when test, lint and build all pass.

## Database
SQL lives in `supabase/migrations/`. Tables: `reports`, `report_updates` (plus nullable `evidence_url`). Storage bucket: `report-images`, public read. Reason: SQL in the repo makes the database reproducible.

## Scalability rules
- All Supabase calls go through `src/services/`. Auth, roles and a backend can replace them later without touching pages.
- Status values and rules live in one file, `src/lib/status.ts`.
