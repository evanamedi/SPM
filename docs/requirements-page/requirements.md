---
type: implementation-requirements
status: approved
---

# Requirements for Project Requirements page

## Scope

Connect `/projects/:projectId/requirements` to the selected project's session data. Provide an add form and a table of requirement identifier, type, description, and actions. Support add, edit, and confirmed delete while maintaining valid project-scoped requirement records and linked effort integrity.

## Acceptance cases

| ID | Given / when / then | Source |
|---|---|---|
| AC-01 | Given a selected project with no requirements, the page shows an empty state and an add form with Identifier, Type, and Description. Adding valid Functional and Non-functional requirements displays each field in the table. | SRS FR-14–15; SDS §5.3 S4 |
| AC-02 | Given two projects, requirements created in one appear only in that project's page. The same visible identifier is allowed in the other project. Navigating away and back retains each project's records for the current page session. | SRS FR-15, §5; SDS §§4.5, 6.6 |
| AC-03 | Save trims identifier and description, rejects blank or whitespace-only values and an invalid or unselected type, and shows a field-specific message below each invalid field. A failed save keeps the complete draft and changes no saved record. | SRS FR-14, §5, NFR-06; SDS §§4.2, 6.2 |
| AC-04 | An identifier that matches another requirement in the same project after trimming and case folding is rejected on add or edit, with a field-specific message and unchanged saved data. Editing a record without changing its own identifier is allowed. | SRS FR-14, FR-16, §5; SDS §6.2 |
| AC-05 | Editing a requirement can change its identifier, type, and description. Save updates the same internal `req-N` record; Cancel discards the draft. Existing effort entries linked by `requirementId` remain linked after Save. | SRS FR-16, §5; SDS §§4.3, 5.3 S4, 6.1, 6.5 |
| AC-06 | Deleting opens a confirmation that names the requirement and states the count and summed hours of its linked effort entries. Cancel, including dismissing the dialog, preserves the requirement and effort. Confirm removes that requirement and only effort entries linked to its internal ID; other projects and requirements stay intact. | SRS FR-17, NFR-09, §5; SDS §§5.3 S4/S7, 6.1, 6.5 |
| AC-07 | Internal IDs use the shared session-wide `nextId` counter and are never reused after deletion. Visible identifiers may change without changing internal IDs. A fresh page session starts with no project or requirement data. | SDS §§4.3, 6.6; SRS §5 |

## Constraints and exclusions

- Preserve the current React Router URLs, project shell, responsive styling, and session-only state model.
- The SRS and SDS citations refer to project-owner-supplied source documents. Their local copies in `docs/system-map/sources/` are intentionally excluded from Git.
- Accept only `Functional` and `Non-functional` types. Do not silently default an unselected type; make the choice explicit in the add form.
- No effort entry form, effort review, totals page, persistence, member/risk workflow, or optional presentation feature in this run. The deletion reducer must still remove matching effort records so future totals derived from saved entries are correct.
- The SRS and SDS mention updated totals after deletion. Since the totals route is currently disconnected, this run verifies the saved data and derived sum change in tests; a visible totals update belongs to the effort/totals implementation.

## Impact and dependencies

- Runtime paths: [Requirements page](../../src/pages/Requirements.jsx), [application routes](../../src/App.jsx), [provider](../../src/state/AppStateProvider.jsx), and [reducer](../../src/state/reducer.js). The local system map also records requirements, project-state, screens, and effort/totals impacts under `docs/system-map/`.
- Expected source changes: `src/pages/Requirements.jsx`, `src/App.jsx`, `src/state/AppStateProvider.jsx`, `src/state/reducer.js`, a requirement validation module under `src/domain/`, focused tests under `tests/`, and factual README/system-map updates.
- Baseline at plan approval: the dashboard created project records with empty `requirements` and `efforts` arrays; the Requirements module used fictional mock data and was not mounted. The implemented state is recorded in [the implementation record](implementation.md).

## Implementation plan

1. Add pure normalization and validation for requirement drafts, including project-scoped duplicate checks and edit-self exclusion. Keep the reducer guarded against invalid actions and target project/requirement IDs.
2. Add provider callbacks and reducer actions for add, update, and delete. Allocate `req-N` from `nextId`; preserve a record's internal ID on edit; cascade delete matching effort entries.
3. Replace the mockup with the live selected-project add form, requirement table, row edit Save/Cancel, and delete confirmation. Wire the existing route to it. Keep invalid drafts visible with field errors.
4. Add focused reducer and UI tests for AC-01–07, including a fixture with linked effort to prove rename preservation, cancellation, count/hours warning, and deletion isolation. Run `npm test` and `npm run build`; review the final diff and update factual documentation and system-map status.

## Open decisions

None. The implementation stage starts only after the scope and acceptance cases are approved below.

## Approval

Approved by project owner on 2026-11-07: “lets go” in response to the proposed scope and plan.

## Independent review

Reviewer agent checked this plan against the request, relevant system-map cards, cited SRS/SDS sections, and current source/tests on 2026-11-07. No material scope or acceptance defect was found. The baseline statement above was clarified as a snapshot from plan approval; the reviewer did not rerun tests or the build.
