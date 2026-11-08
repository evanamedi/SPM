---
type: implementation-requirements
status: approved
---

# Requirements for General Information

## Scope

Make the selected project's General page a working editor for project details, team member names, and risks. Keep all records in the existing in-memory project state and show changes throughout the active browser session.

## Acceptance cases

| ID | Given / when / then | Source |
|---|---|---|
| AC-01 | Opening a project shows its saved name, description, owner/manager, member list, and risks; empty lists have clear empty states. General-page Edit details opens a form for name, description, and owner. A valid save updates the page heading and saved information; Cancel or dialog dismissal leaves the prior values. A blank/whitespace-only name shows a field message and preserves the draft. | SRS FR-03–05, §5; SDS §5.3 S2/S3, §6.2 |
| AC-02 | A user can add a member by name to the selected project. Trimming produces a nonblank saved name; a blank name shows a field-specific correction and keeps the draft. Each member has a stable internal `mem-N` ID from the shared session counter; identical display names are distinct records and IDs are not shown. | SRS FR-08, §5; SDS §§4.2–4.3, 5.3 S3, 6.2 |
| AC-03 | A user can edit one member's name inline, save a valid trimmed name, or cancel. Invalid edits leave the saved name intact and retain the draft with a field message. The ID remains stable. Removing one selected member removes only that record, including when names match. Member changes do not alter requirements or effort. | SRS FR-09–10, §5; SDS §§5.3 S3, 6.1–6.2, 6.5 |
| AC-04 | A user can add multiple risks to the selected project with a required description and status from `Open`, `Monitoring`, `Mitigated`, and `Closed`. Status defaults to `Open` unless another valid value is chosen. Description is trimmed; blank description or invalid status yields a field-specific message, preserves the draft, and creates no record. Each risk has a stable internal `rsk-N` ID from the shared counter. | SRS FR-11, §5; SDS §§4.2–4.4, 5.3 S3, 6.2 |
| AC-05 | The page displays every selected-project risk with its current description and status. A user can edit one risk's description and status; valid changes affect only that risk and keep its ID, while Cancel or invalid input leaves the saved risk intact. Editing a risk does not alter requirements or effort. Internal risk IDs are not shown. | SRS FR-12–13, §5; SDS §§4.3–4.4, 5.3 S3, 6.1–6.2, 6.5 |
| AC-06 | All member/risk mutations are scoped to the selected project. Missing, stale, or other-project IDs and invalid drafts are rejected at the state boundary without changing records or consuming an ID. Switching routes or projects retains saved records in the current page session; refresh starts with empty projects. Deleting a project removes its members and risks with its other nested records. | SRS FR-06, FR-13, NFR-07/NFR-09, §5; SDS §§4.3–4.5, 6.1, 6.5–6.6 |

## Constraints and exclusions

- Keep the current `/projects/:projectId` route, dashboard editing/deletion, responsive shell, and React-memory lifecycle. Do not add storage or a server API.
- Risk removal, risk priority/severity, member accounts, member-to-effort attribution, and optional dashboard member/open-risk counts are outside this change. The SRS requires risk add/edit/display and member add/edit/remove.
- User-visible forms identify the field to correct and preserve other valid values after failed save. The reducer validates actions independently of the UI.
- SRS/SDS files are project-owner supplied local copies under `docs/system-map/sources/` and remain ignored by Git; the SRS is product authority and SDS is design authority where compatible with the live app.

## Impact and dependencies

- Runtime: [General page](../../src/pages/General.jsx), [routes and project binding](../../src/App.jsx), [provider](../../src/state/AppStateProvider.jsx), [reducer](../../src/state/reducer.js), project validation and shared UI. The dashboard project form may be extracted for reuse without changing its behavior.
- Local-only map: `docs/system-map/objects/general-records.md`, `project-state.md`, `screens.md`, and `docs/system-map/processes/project-lifecycle.md`. These project notes are excluded from Git.
- Existing requirements and effort are integration dependencies: member/risk changes must leave them untouched. Project deletion already removes nested records.

## Implementation plan

1. Add fixed risk statuses and pure member/risk draft validation. Reuse project validation for Edit details. Share normalized text and status rules between form and state boundary.
2. Add project-scoped member add/update/remove and risk add/update actions through provider and reducer. Allocate `mem-N`/`rsk-N` IDs from `nextId`; reject invalid or foreign targets without consuming IDs.
3. Connect General details editing, member add/inline edit/remove, and risk add/edit/status display to the selected project's callbacks. Reuse or extract the dashboard's project-details form so Save, Cancel, and validation remain consistent.
4. Add focused validation/state/UI tests for AC-01–06, then update README and affected system-map cards to reflect live behavior.

## Verification plan

1. Run focused General validation/state/UI tests, `npm test`, `npm run build`, and `git diff --check`. Record exact commands, environment, results, and changed paths in the implementation stage.
2. Review the final diff against AC-01–06. Check a two-project flow with identical member names, all four risk statuses, invalid drafts, cancel/dismiss, and mutations against stale/foreign IDs. Confirm member/risk changes leave requirements and effort totals intact and project deletion removes nested records.
3. Record automated evidence and any browser walkthrough evidence per case in verification. Mark unrun manual checks unverified; do not infer full-product NFR acceptance from this page's tests.

## Open decisions

None proposed. Risk deletion is excluded because FR-11–13 do not require it.

## Approval

Approved by the project owner on 2026-11-07: “approved” in response to this scope and AC-01–06.
