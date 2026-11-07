---
type: implementation-requirements
status: approved
---

# Requirements for Log effort and Effort totals

## Scope

Connect both existing project routes to the selected project's saved session data. Log effort lets a user add, review, correct, and delete dated effort against that project's requirements. Effort totals shows calculated requirement, activity, and project person-hours from those same entries. The two pages form one change so every saved edit has a visible calculated result.

## Acceptance cases

| ID | Given / when / then | Source |
|---|---|---|
| AC-01 | Given a selected project with no requirements, Log effort explains that a requirement is needed and links to that project's Requirements page. With requirements present, its form shows a reporting date defaulting to today, Daily/Weekly period, a selector of only that project's requirements with identifier and description, and exactly five activity-hour fields. The chosen requirement is explicit. | SRS FR-18–19, FR-28; SDS §§5.3 S5, 6.2–6.3 |
| AC-02 | Saving a valid form creates one `eff-N` entry per activity field that has a value, with the selected requirement's stable internal ID, date, period, activity, and numeric hours. A typed zero creates a zero-hour entry; a blank field creates none. At least one field must have a value. IDs use the shared session counter and are not reused after deletion. A weekly record is labeled Weekly and contributes its entered hours once, without conversion. | SRS FR-18–20, §5; SDS §§4.2–4.4, 6.1–6.3 |
| AC-03 | On Save, a missing/invalid date, missing or foreign requirement, invalid period, blank activity set, or negative, nonnumeric, or non-finite hours produces a field-specific correction message. The date must be a real `YYYY-MM-DD` calendar day; decimal and zero hours are valid. A failed save preserves all typed values and leaves saved entries and IDs unchanged. The reducer also rejects invalid actions. | SRS FR-20, NFR-06, NFR-09, §5; SDS §§6.2–6.3 |
| AC-04 | The review list shows each saved entry's date, period, requirement identifier, activity, and hours, with entries distinguishable even when fields match and newest reporting date first. Navigating away and back retains the list during the active page session. An empty project shows an appropriate empty state. | SRS FR-21, FR-29; SDS §5.3 S5, §6.3 |
| AC-05 | Editing one entry can change its date, activity, and hours while retaining its internal ID, linked requirement, and period. Save applies valid corrections; Cancel or dialog dismissal discards the draft. Invalid edits preserve the draft and previous saved entry. | SRS FR-22, FR-20, NFR-06/NFR-09; SDS §§5.3 S5, 6.1–6.3 |
| AC-06 | Delete asks for confirmation of the specific entry. Cancel or dialog dismissal preserves it. Confirm removes only that entry; repeated or foreign-project IDs cannot mutate another record. | SRS FR-23, FR-28; SDS §§5.3 S5/S7, 6.1, 6.3 |
| AC-07 | Effort totals displays `0.00` for an empty project, empty activities, and requirements without effort. It shows the selected project's total, the five project activity totals, and a matrix with one row per requirement, five activity columns, a row total, and a final totals row. Values display to two decimal places. | SRS FR-24–26, §5; SDS §§5.3 S6, 6.4 |
| AC-08 | Every saved entry contributes exactly once. Calculations sum original numeric values before display rounding, and the project total equals both the sum of raw requirement totals and the sum of raw activity totals. Calculation tests include decimal and zero cases and a 286.50-hour reference fixture with activity totals 34.00, 54.00, 123.00, 54.00, and 21.50. Totals are derived, never stored. | SRS FR-24–26, NFR-01, §5; SDS §6.4 |
| AC-09 | Adding, correcting, or deleting effort changes the totals shown on the Totals route as soon as the user opens it, without refresh or manual recalculate. Renaming a requirement preserves and relabels its effort; deleting a requirement removes only its linked effort and updates totals. Deleting a project removes its effort without affecting other projects. | SRS FR-16–17, FR-27–29, NFR-09, §5; SDS §§6.4–6.5 |
| AC-10 | Effort and totals remain isolated by project. Switching projects or sections during a page session retains each project's data; refreshing clears all user-entered records. From an open project, a user can log effort by opening Log effort, filling the form, and saving, within the SRS three-step workflow. | SRS FR-28–29, NFR-04/NFR-07; SDS §§5.1, 6.3, 6.6 |

## Constraints and exclusions

- Preserve the existing routes, project navigation, responsive styling, and React-memory session lifecycle. The SDS depicts a toggle inside one Effort Hours area; the existing app already exposes two routes for these views. No URL migration is required for this change.
- Show only user-facing requirement identifiers; internal `req-N` and `eff-N` IDs are state keys. Effort is attributed to requirements, not team members.
- No persistence, weekly calendar, date filtering, daily-to-weekly conversion, member/risk workflow, optional presentation charts, export, or server API.
- Source DOCX files are project-owner supplied local copies under `docs/system-map/sources/` and intentionally excluded from Git. The SRS's referenced Test Data deliverable is not present here; the reference numbers in SDS §6.4 supply the calculation fixture target.
- This run verifies the effort/totals change. Full-product NFRs needing outside participants, multiple browsers, measured hardware, lint/coverage tooling, or reviewed PR history remain separate release checks; do not claim they passed from unit or UI tests alone.

## Impact and dependencies

- Runtime paths: [routes](../../src/App.jsx), [Log effort](../../src/pages/Effort.jsx), [Effort totals](../../src/pages/Totals.jsx), [provider](../../src/state/AppStateProvider.jsx), [reducer](../../src/state/reducer.js), and new effort validation/constants/calculation modules under `src/domain/`.
- Existing [Requirements page](../../src/pages/Requirements.jsx) and its reducer deletion path already preserve requirement IDs and cascade linked effort removal. Verify this integration against the new totals.
- System-map impact: [effort and totals](../system-map/objects/effort-and-totals.md), [requirements](../system-map/objects/requirements.md), [project state](../system-map/objects/project-state.md), and [screens](../system-map/objects/screens.md).

## Implementation plan

1. Add shared activity/period constants, pure effort validation, and pure totals calculations. Validate both UI submissions and reducer transitions against the selected project's current requirements.
2. Add project-scoped bulk effort add, single-entry update, and single-entry delete actions and provider callbacks. Keep the shared `nextId` counter monotonic and totals out of stored state.
3. Replace the two fictional mockup components with live project-scoped pages. Mount them on the existing routes, including accessible validation messages, edit and delete dialogs, responsive review, and the totals matrix.
4. Add focused domain, reducer, and interaction tests covering AC-01–10, especially zero versus blank, invalid calendar days, multi-activity save, correction/deletion isolation, project isolation, raw-value sums, and requirement rename/deletion effects. Update factual README/system-map status.

## Verification plan

1. Run focused effort and calculation tests, then `npm test` and `npm run build` with exact results recorded in the implementation and verification stages.
2. Review the final diff against each acceptance case. Exercise the create-project → add-requirement → log-effort → totals path, edit/delete cancellation and confirmation, project switching, and refresh behavior in a browser if available. Record browser, version, and any manual gaps.
3. Check the 286.50 reference totals and independently compare requirement, activity, and project sums. Record each case as pass, fail, or unverified in [the verification record](verification.md).

## Open decisions

None proposed. Scope review can revise the route decision before approval.

## Approval

Approved by project owner on 2026-11-07: “approved” in response to this scope and its acceptance cases.
