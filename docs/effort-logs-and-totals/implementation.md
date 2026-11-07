---
type: implementation-record
status: reviewed
---

# Implementation of Log effort and Effort totals

## Approved requirements

[Requirements and acceptance cases](requirements.md), approved by the project owner on 2026-11-07.

## Changed paths and reasons

| Path | Change | Acceptance case |
|---|---|---|
| `src/domain/constants.js`, `src/domain/effortValidation.js`, `src/domain/calculations.js` | Exact five activities and two periods; real-date and hours validation; raw-value totals with two-decimal display formatting. | AC-01–03, AC-07–08 |
| `src/state/reducer.js`, `src/state/AppStateProvider.jsx` | Project-scoped bulk add and single-entry update/delete, with reducer guards and shared monotonic IDs. | AC-02–03, AC-05–06, AC-09–10 |
| `src/pages/Effort.jsx`, `src/pages/Totals.jsx`, `src/App.jsx` | Live project routes, entry/review/edit/delete UI, and derived totals display. | AC-01–10 |
| `tests/effortState.test.js`, `tests/effortCalculations.test.js`, `tests/effortPages.test.jsx` | Focused validation, reducer, calculation, and interaction checks. | AC-01–10 |
| `README.md`, `docs/system-map/` | Updated factual status and source routing. | Documentation |

## Checks run

| Command and environment | Result | Evidence or limitation |
|---|---|---|
| `npm test -- --run tests/effortState.test.js tests/effortCalculations.test.js` (Node 24.21.0) | Pass: 2 files, 5 tests | Domain worker report; invalid actions, raw sums, 286.50 reference, display rounding. |
| `npm test -- --run tests/effortPages.test.jsx` (Node 24.21.0, jsdom) | Pass: 1 file, 6 tests | UI worker report; field errors, dialogs, navigation, matrix. |
| `npm test` (Node 24.21.0) | Pass: 6 files, 24 tests | Director run after combined changes. |
| `npm run build` (Node 24.21.0, Vite 7.3.7) | Pass | Director run after combined changes; 56 modules transformed. |
| `git diff --check` | Pass | No whitespace errors in tracked changes. |

## Review

Director reviewed the changed source and focused test evidence against the approved scope on 2026-11-07. The activity labels were corrected to the exact SRS/SDS values, and hour inputs were changed to preserve invalid text for field-specific validation. Scope and implementation checks pass. Approved to proceed to verification. Browser interaction remains for the project owner's manual review.
