# PMS | Group 1

Repository baseline, React + Tailwind site framework, and mockup screens.

## Run

Use Node.js 22.12 or later:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Build with `npm run build`; inspect the build with `npm run preview`.

## Scope

- Five mockup screens: Projects, General, Requirements, Log effort and Effort totals.
- Navigation, responsive layouts, a collapsible desktop sidebar and a light/dark button in the header.
- Reusable UI pieces and Tailwind design tokens in a slate and blue palette.
- Fixed sample data. Data action buttons are placeholders, and effort fields are read-only.
- The original design review PDF in `docs/PMS-V1-Mockup.pdf`.


## Files

```text
src/App.jsx          shell and navigation
src/pages/           mockup screens
src/components/      shared UI and theme control
src/mockData.js      fictional display data
src/styles.css       Tailwind theme and shared styles
docs/                design reference
```
