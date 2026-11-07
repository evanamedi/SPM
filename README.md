# PMS | Group 1

React + Tailwind project management prototype. The Projects dashboard supports
session-only project creation, editing, and deletion. Project Requirements
supports session-only add, list, edit, and confirmed delete.

## Run

Use Node.js 22.12 or later:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Build with `npm run build`; inspect the build with `npm run preview`.
Run the interaction tests with `npm test`.

## Scope

- A working Projects dashboard, a General view showing the selected project's
  saved name, description, and owner, and project-scoped Requirements.
- Navigation, responsive layouts, a collapsible desktop sidebar and a light/dark button in the header.
- Reusable UI pieces and Tailwind design tokens in a slate and blue palette.
- Project data is kept in React memory and clears on refresh. Requirements can
  be added, edited, and deleted; deleting a requirement also removes linked
  effort records and confirms their count and hours. Member and risk controls
  are placeholders. Log effort and Effort totals are pending connection to
  project data; their original mockup source files remain in `src/pages/`.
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


## Files

```text
src/App.jsx          shell and project-aware navigation
src/pages/           project screens and remaining mockups
src/components/      shared UI and theme control
src/domain/          project and requirement input validation
src/state/           in-memory project state and reducer
src/mockData.js      fictional display data for original mockups
src/styles.css       Tailwind theme and shared styles
tests/               dashboard, requirements, and reducer tests
docs/                design reference
```
