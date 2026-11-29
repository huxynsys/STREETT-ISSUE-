---
inclusion: fileMatch
fileMatchPattern: "src/**/*.{tsx,css}"
---
# Design rules

Look: clean, calm and trustworthy, like a public service. Light mode only. Reason: a civic tool must feel credible to citizens and officials.

## Colour tokens (define once in the Tailwind theme)
- `canvas` #FFFDF6: page background.
- `surface` #FAF6E9: cards, panels, table headers.
- `soft` #DDEB9D: highlights, hover, selected rows.
- `brand` #A0C878: primary buttons, links, accents.
- `ink` #1F2A1C: all body text (dark green-grey). `muted` #4B5A47: secondary text.
- Status colours (extra, so statuses are easy to tell apart):
  pending amber `#B45309` on `#FEF3C7`, in progress blue `#1D4ED8` on `#DBEAFE`, resolved green `#166534` on `#DCFCE7`.
Reason: white text on `#A0C878` fails contrast. Use `ink` on `brand`. Never use the four palette colours as text.

## Type and spacing
- System font stack (Inter if available). Body 16px minimum. Headings semibold.
- Spacing on a 4px grid (Tailwind defaults). Cards: `rounded-xl`, 1px border `#E6E0C8`, soft shadow.
- Buttons: `brand` fill, `ink` text, min height 44px. Secondary: bordered, no fill.

## Layout
- Citizen pages: mobile-first, single column, expands at `md` and `lg`.
- Admin pages: desktop-first, table layout, collapses to cards below `md`.
- No horizontal scrolling at any width from 320px up.

## Components
- Status is always a `StatusBadge` with an icon and a text label, never colour alone.
- Every list needs an empty state, a loading state and an error message.

## Accessibility basics
- Text contrast at least 4.5:1. Visible focus ring on every interactive element.
- Every input has a `<label>`. Every image has `alt` text. Icon-only buttons have `aria-label`.
- Keyboard works for forms, filters and dialogs. The map has a text alternative: lat/long fields.
