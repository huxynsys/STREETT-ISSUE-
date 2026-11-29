# Street Issues project rules

- Stack: React, Vite, TypeScript, Tailwind CSS v4, Supabase, Leaflet with OpenStreetMap.
- Flow: pages call services (through the `useAsync` hook for loading and error state), and services call Supabase. Supabase is called only from `src/services/`.
- No hard-coded colours. Use the tokens in `src/index.css` (`bg-brand`, `text-status-resolved`, and so on).
- Status is always shown with an icon and a label (`StatusBadge`), never by colour alone.
- Status rules live in `src/lib/status.ts`: pending, then in_progress, then resolved. No skipping, no going back.
- Every status change needs a comment. Resolved also needs an "after" photo.
- Photos: JPEG, PNG or WebP, 5 MB at most.
- Every data view has loading, empty and error states.
- Never commit secrets. Never use the `service_role` key in the browser.
- Each feature has tests. `npm run build`, `npm run lint` and `npm run test -- --run` must pass.
