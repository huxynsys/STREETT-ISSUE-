# Requirements: Street Issues MVP

Scope: the demo flow only. Build time 2.5 hours (3 hours minus 30 minutes for polish and demo prep).
Roles: Citizen (no login) and Admin (passcode gate, replaced by Supabase Auth later).

## R1. Landing page
As a visitor, I want to understand the product and start a report quickly.
- Shows Street Issues branding, an introduction, and a "Report an Issue" button linking to `/report`.
- Shows a How It Works section (report, review, fix), the seven issue categories, and a footer.
- Shows impact statistics (total, in progress, resolved) read from the database. If the read fails, the page still renders and shows a dash instead of numbers.

## R2. Report an issue
As a citizen, I want to submit a problem with evidence.
- The form has: photo upload, category, title, description, location (map pin, "use my location" button, or lat/long fields).
- Title, description, category, location and photo are required. Messages appear next to invalid fields.
- Photos must be JPEG, PNG or WebP and at most 5 MB. Anything else is rejected with a clear message.
- On success the report is saved with status `pending`, the image is stored, and a first `report_updates` row is created.
- The citizen sees a unique report ID (`SI-YYYYMMDD-XXXX`) and a link to the dashboard.
- The ID is saved in the browser so the dashboard can list the citizen's reports.
- On failure, the entered data is kept and an error is shown.

## R3. Citizen dashboard
As a citizen, I want to see how my reports are progressing.
- Shows counts: total, pending, in progress, resolved, for the citizen's own reports.
- Lists each report with ID, title, category, date and a status badge. Opening one shows its history and admin comments.
- Shows an empty state when there are no reports. A report ID can also be typed in to look up any report.

## R4. Admin dashboard
As an admin, I want to manage all reports.
- `/admin` asks for the passcode before showing data. A wrong passcode shows an error.
- Shows statistics for all reports and a list of all reports, newest first.
- Filters by category and by status, which can be combined.
- A detail view shows the photo, description, location on a map, and the full update history.
- The admin can change status and add a comment. Each change adds a `report_updates` row and refreshes `updated_at`.

## R5. Status workflow
- Allowed transitions: `pending` to `in_progress` to `resolved`. No skipping and no going back in the MVP.
- Every status change needs a comment.

## R6. Resolution evidence (nice-to-have 1)
- Moving to `resolved` also requires an "after" photo (same file rules as R2) and a comment.
- The evidence photo is stored with the update and shown to the citizen.

## R7. Public map (nice-to-have 2)
- `/map` shows all reports as markers on OpenStreetMap, coloured by status, with a popup linking to details.

## R8. Duplicate warning (nice-to-have 3)
- After a location is chosen, open reports of the same category within 100 metres are listed.
- The warning is advisory. The citizen can still submit.

## Non-functional
- Responsive from 320px. Citizen pages mobile-first, admin pages desktop-first.
- Loading, empty and error states on every data view.
- Free services only. No secrets in the repo.
- Tests for every feature. Build, lint and tests pass before each task is done.
