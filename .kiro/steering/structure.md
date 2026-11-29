---
inclusion: always
---
# Project structure

```
src/
  pages/        One file per route (Landing, ReportIssue, Dashboard, Admin, AdminReport, MapPage)
  components/   Reusable UI (StatusBadge, ReportCard, MapPicker, StatCard, Layout)
  services/     All Supabase access (reports.ts, updates.ts, storage.ts, supabase.ts)
  lib/          Pure logic (status.ts, reportNumber.ts, distance.ts, constants.ts)
  types/        Shared TypeScript types (report.ts)
  hooks/        Custom hooks (useReports, useMyReportIds)
  test/         Test setup and mocks
supabase/migrations/   SQL files, numbered 001_, 002_
.kiro/                 Steering, agents, specs
```

## Where new code goes
- New screen: a file in `pages/` plus a route in `src/App.tsx`.
- New database call: `services/`. Pages and components never import the Supabase client directly. Reason: a later backend or auth change touches one folder.
- New rule or calculation: `lib/`, with a test beside it.
- Shared types: `types/`.

## Naming
- Components and pages: `PascalCase.tsx`.
- Hooks: `useThing.ts`. Services and lib: `camelCase.ts`.
- Tests sit next to the file: `thing.test.ts(x)`.
- Database columns: `snake_case`. Same names in TypeScript types, so no mapping layer is needed.
- Status values: `pending`, `in_progress`, `resolved`. Category values: `pothole`, `garbage`, `water_leak`, `streetlight`, `drainage`, `sewerage`, `public_infrastructure`.

## Rules
- One component per file, under about 200 lines. Split when larger.
- No hard-coded colours. Use Tailwind theme tokens from `design.md`.
- Routes: `/`, `/report`, `/dashboard`, `/reports/:id` (citizen report detail), `/map`, `/admin`, `/admin/reports/:id`.
