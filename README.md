# PMS | Group 1

React + Tailwind project management prototype. The Projects dashboard supports
session-only project creation, editing, and deletion. Project Requirements
supports session-only add, list, edit, and confirmed delete. Log effort records
dated activity hours, and Effort totals calculates project and requirement totals.

## Run

Use Node.js 22.12 or later:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Build with `npm run build`; inspect the build with `npm run preview`.
Run the interaction tests with `npm test`.

## Scope

- A working Projects dashboard, a General page for editing project details,
  team members, and risks, and project-scoped Requirements, Log effort, and
  Effort totals pages.
- Navigation, responsive layouts, a collapsible desktop sidebar and a light/dark button in the header.
- Reusable UI pieces and Tailwind design tokens in a slate and blue palette.
- Project data is kept in React memory and clears on refresh. Requirements can
  be added, edited, and deleted; deleting a requirement also removes linked
  effort records and confirms their count and hours. Effort entries can be
  added, corrected, reviewed, and deleted; totals are derived from saved entries.
  Member names can be added, edited, and removed. Risks can be added and edited
  with Open, Monitoring, Mitigated, or Closed status.
- The original design review PDF in `docs/PMS-V1-Mockup.pdf`.

## Requirements implementation

The page in `src/pages/Requirements.jsx` reads the selected project from
`src/App.jsx`. Form validation in `src/domain/requirementValidation.js` trims
text, checks the chosen type, and compares identifiers within that project.
`src/state/AppStateProvider.jsx` exposes the page actions; `src/state/reducer.js`
guards the same rules before changing in-memory state. Each requirement has a
stable internal `req-N` ID from the shared session counter. Editing its visible
identifier keeps linked effort; confirmed deletion removes effort entries that
reference the internal ID. The UI comments explain draft handling and the
linked-effort warning.

The [Requirements page records](docs/requirements-page/requirements.md) keep the
approved scope, [implementation notes](docs/requirements-page/implementation.md),
and [verification results](docs/requirements-page/verification.md) together.

## Effort implementation

`src/domain/effortValidation.js` validates reporting dates, project-linked
requirements, and nonnegative hours. `src/domain/calculations.js` derives totals
without storing them. The project-scoped effort actions live in `src/state/`,
and the two existing routes in `src/App.jsx` render their live pages. A single
Save effort action creates an entry for each populated activity field, including
an explicitly entered zero.

The [Log effort and Effort totals records](docs/effort-logs-and-totals/requirements.md)
keep the approved scope, [implementation notes](docs/effort-logs-and-totals/implementation.md),
and [verification results](docs/effort-logs-and-totals/verification.md) together.

## General implementation

The General page edits the selected project's details and its member and risk
records. `src/domain/generalValidation.js` validates member names, risk
descriptions, and the fixed risk statuses. Project-scoped actions in `src/state/`
use stable internal IDs from the shared session counter. Member and risk changes
do not affect requirements or effort.

The [General page records](docs/general-page/requirements.md) keep the approved
scope, [implementation notes](docs/general-page/implementation.md), and
[verification results](docs/general-page/verification.md) together.

## Files

```text
src/App.jsx          shell and project-aware navigation
src/pages/           project screens
src/components/      shared UI and theme control
src/domain/          input validation, fixed statuses/activities, and totals calculations
src/state/           in-memory project state and reducer
src/mockData.js      fictional display data for legacy presentation helpers
src/styles.css       Tailwind theme and shared styles
tests/               dashboard, General, requirements, effort, and reducer tests
docs/                design reference
```
