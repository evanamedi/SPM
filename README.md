# PMS | Group 1

React + Tailwind project management prototype. The Projects dashboard supports
session-only project creation, editing, deletion, and navigation.

## Run

Use Node.js 22.12 or later:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Build with `npm run build`; inspect the build with `npm run preview`.
Run the dashboard tests with `npm test`.

## Scope

- A working Projects dashboard and a General view showing the selected project's
  saved name, description, and owner.
- Navigation, responsive layouts, a collapsible desktop sidebar and a light/dark button in the header.
- Reusable UI pieces and Tailwind design tokens in a slate and blue palette.
- Project data is kept in React memory and clears on refresh. Member and risk
  controls are placeholders. Requirements, Log effort, and Effort totals are
  pending connection to project data; their original mockup source files remain
  in `src/pages/`.
- The original design review PDF in `docs/PMS-V1-Mockup.pdf`.


## Files

```text
src/App.jsx          shell and project-aware navigation
src/pages/           mockup screens
src/components/      shared UI and theme control
src/domain/          project input validation
src/state/           in-memory project state and reducer
src/mockData.js      fictional display data for original mockups
src/styles.css       Tailwind theme and shared styles
tests/               dashboard interaction and reducer tests
docs/                design reference
```
