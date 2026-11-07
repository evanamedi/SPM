---
type: verification-record
status: accepted
---

# Verification of Log effort and Effort totals

## Acceptance results

| Case | Pass / fail / unverified | Evidence |
|---|---|---|
| AC-01 | Pass | Automated form checks; project owner reported manual steps 1–2 passed, including the missing-requirement link and selector. |
| AC-02 | Pass | State tests check multi-entry save, zero versus blank, period, and IDs; project owner reported manual step 4 passed with three entries and a 3.75-hour total. |
| AC-03 | Pass | Domain/state and UI tests check invalid values and retained drafts; project owner reported manual step 3 passed for missing fields, `abc`, and `-1`. |
| AC-04 | Pass | UI tests check newest-first rows and session navigation; project owner reported manual step 5 passed, including the newer Daily entry appearing first. |
| AC-05 | Pass | UI and reducer tests check correction, invalid drafts, cancellation, and stable linkage; project owner reported manual step 5 passed, including correction to a 5.00-hour total. |
| AC-06 | Pass | UI and reducer tests check confirmation, cancellation, and target-only deletion; project owner reported manual step 6 passed, including the 2.50-hour remaining total. |
| AC-07 | Pass | UI test checks zero display and matrix; project owner reported manual steps 4–6 passed with expected displayed totals. |
| AC-08 | Pass (automated) | Calculation tests check raw decimal sums, independent requirement/activity/project sums, zero values, 1.005 display rounding, and the 286.50 reference activity totals. |
| AC-09 | Pass | Existing requirement tests prove stable IDs and linked-effort deletion; project owner reported manual steps 5–6 passed, including totals after correction, deletion, requirement rename, and requirement deletion. |
| AC-10 | Pass | UI integration test checks navigation; project owner reported manual step 7 passed for project isolation, switching, and clearing on refresh. |

## Project-owner manual walkthrough

The project owner reported on 2026-11-07 that they followed all seven steps and every action passed. These are owner-reported results, without an independently captured browser log.

| Step | Result | Checked behavior |
|---|---|---|
| 1 | Pass | Two projects created; Log effort without requirements gave the Requirements link. |
| 2 | Pass | A requirement appeared in the Log effort selector. |
| 3 | Pass | Missing and invalid hours were rejected without saving or losing the draft. |
| 4 | Pass | Weekly multi-activity entry, explicit zero, review rows, and 3.75-hour totals. |
| 5 | Pass | Newest entry first; correction changed totals to 5.00 hours; invalid edit and Cancel preserved saved data. |
| 6 | Pass | Delete Cancel preserved totals; confirmed deletion, requirement rename, and requirement deletion updated linked effort and totals. |
| 7 | Pass | Other project remained isolated; project switching retained data; refresh cleared the session. |

## Test environment and commands

- Date: 2026-11-07. Node.js 24.21.0; Vitest 5.1.0; Vite 7.3.7; UI tests use jsdom.
- `npm test -- --run tests/effortState.test.js tests/effortCalculations.test.js`: pass, 2 files and 5 tests (worker report).
- `npm test -- --run tests/effortPages.test.jsx`: pass, 1 file and 6 tests (worker report).
- `npm test`: pass, 6 files and 24 tests (director run).
- `npm run build`: pass, 56 modules transformed (director run).
- `git diff --check`: pass.
- Project owner reported on 2026-11-07 that all seven manual walkthrough steps passed. The browser name and version were not supplied; no browser automation or screenshots are claimed.

## Remaining gaps

No remaining gaps in the approved effort/totals acceptance cases. Browser name/version were not reported. Full-product performance, cross-browser, accessibility contrast, external-user timing, coverage/lint, and reviewed-PR checks remain release-level work outside this run.

## Final decision

Accepted for this change on 2026-11-07 based on the project owner's report: “all actions passed” after following all seven manual steps. All AC-01–10 are recorded as pass.
