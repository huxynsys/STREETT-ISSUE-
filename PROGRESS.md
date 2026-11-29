# Progress

## Works (verified in GitHub Actions CI, run 46250706377)
- `npm install`, `npm run test -- --run` (15 files, all tests pass), `npm run lint` (0 errors, 0 warnings), `npm run build` (succeeds).
- Code for tasks 1-8 and 10-12 is in place.

## In progress
- Task 9: deploy to Vercel, then check the live URL end to end.

## Broken or blocked
- Not verified against a real Supabase project or in a real browser (sandbox has no network; tests mock Supabase and Leaflet).
- Waiting on the user: Supabase project, `.env.local`, run `001_init.sql` and `seed.sql`, Vercel deploy, 320px check.
- The package-install hook targets PowerShell and does not fire in a bash shell.
