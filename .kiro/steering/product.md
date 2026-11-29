---
inclusion: always
---
# Product: Street Issues

Tagline: Report It. Track It. Fix It.

## Problem (why this exists)
Citizens in Lahore meet potholes, garbage, leaks, dead streetlights and blocked drains. They do not know where to report, duplicates pile up, nobody sees progress, and authorities cannot prioritise. One shared app fixes the visibility gap.

## Users
- Citizen: reports a problem, tracks it. No login in the MVP (see below).
- Admin: reviews, filters, updates status, comments. Protected by a passcode until Supabase Auth is added.

## Demo flow (all flows will be shown, in this order)
1. Landing page: intro, how it works, categories, live impact stats.
2. Citizen reports an issue: photo, category, title, description, map pin. A duplicate warning shows nearby open reports.
3. Citizen gets a unique report ID (format `SI-YYYYMMDD-XXXX`).
4. Citizen dashboard: totals (all, pending, in progress, resolved) and the list with status.
5. Admin dashboard: filter by category and status, open details, see the photo.
6. Admin sets In Progress and adds a comment. Citizen dashboard shows the change.
7. Admin sets Resolved with an "after" photo and a comment (evidence required).
8. Public map shows all reports, coloured by status.

## Must-haves
Landing page, report form, citizen dashboard, admin dashboard, three-step status workflow, report history in `report_updates`.

## Nice-to-haves (build last, in this order)
1. Resolution evidence rule. 2. Public map. 3. Duplicate warning.

## Rules that protect the product
- Resolved needs a comment and an evidence photo, so "fixed" claims are verifiable.
- Citizens see their own reports through report IDs saved in the browser, because there are no accounts yet.

## Judging criteria
Idea uniqueness, problem solving, working prototype. A smooth, bug-free demo beats extra features.
