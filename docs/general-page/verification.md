---
type: verification-record
status: accepted
---

# Verification of General Information

## Acceptance results

| Case | Pass / fail / unverified | Evidence |
|---|---|---|
| AC-01 | Pass | General interaction test covers saved details, blank-name error, preserved draft, Cancel, and updated heading. Existing dashboard tests cover project edit. Headless Chrome confirms General opens and Escape dismisses the details dialog without saving. |
| AC-02 | Pass (automated) | State tests check trim, duplicate display names with distinct IDs, and invalid-name rejection; UI test checks add and field message. |
| AC-03 | Pass (automated) | UI test checks invalid edit, Cancel, successful rename, and target-only removal with duplicate names; state tests check stable ID and unchanged populated requirements/effort. |
| AC-04 | Pass | State tests check trim, invalid description/status, fixed status list, and monotonic IDs. UI test checks default Open, chosen Monitoring, and all four available statuses. Headless Chrome confirms a default-Open risk saves. |
| AC-05 | Pass (automated) | UI test checks risk description/status display, invalid edit, Cancel, and successful description/status correction; state test checks stable risk ID and unchanged effort. |
| AC-06 | Pass | State tests check project scoping, stale/foreign IDs, invalid actions, and no ID consumption; UI test checks project switching. Existing dashboard tests check nested deletion and provider remount resets state. Headless Chrome confirms refresh clears session data. |

## Test environment and commands

- Date: 2026-11-07. Node.js 24.21.0; npm 11.19.0; Vitest 5.1.0; Vite 7.3.7; UI tests use jsdom.
- `npx vitest run tests/generalState.test.js`: pass, 1 file and 3 tests (worker report).
- `npm test -- --run tests/generalPage.test.jsx tests/projects.test.jsx`: pass, 2 files and 9 tests (worker report).
- `npm test`: pass, 8 files and 31 tests (director run).
- `npm run build`: pass, 57 modules transformed (director run).
- `git diff --check`: pass.
- Relative-link check: pass, 16 active stage/system-map Markdown files.
- Headless Chrome 155.0.8059.79 on Linux, local Vite server: pass for project create/open, member add, default-Open risk add, details Escape dismissal, 390px viewport with 390px document width and six visible main buttons, and refresh clearing the session. The browser was driven through Chrome DevTools Protocol; the temporary script is outside the repository.

## Optional project-owner walkthrough

1. Create two projects. Open the first, Edit details, try a blank name, then Cancel; reopen, save a new name/description/owner, and confirm the General heading and details change.
2. Add two members with the same name. Edit one, Cancel an invalid blank edit, then save a valid rename; remove the other. Confirm only the chosen record changes.
3. Add a risk without changing its default Open status, then add one with Monitoring. Edit the latter's description and status to Mitigated; try a blank description and Cancel first. Confirm descriptions and badges match and all four status choices are available.
4. Switch to the second project and confirm it has no first-project members or risks. Return to the first and confirm its records remain. If it has a requirement and effort entry, confirm they remain unchanged after member/risk edits. Delete the first project from the dashboard and confirm the second remains. Refresh and confirm the session starts empty.
5. With Edit details open, press Escape and confirm no edit was saved. Check the page at a narrow browser width for readable controls.

## Remaining gaps

Automated acceptance checks and the targeted Chrome walkthrough pass. The full five-step owner walkthrough above has not been reported, and no screenshot was captured. Full-product NFR performance, contrast, cross-browser, external-user timing, lint/coverage, and reviewed-PR checks remain separate release work.

## Final decision

Accepted by the project owner on 2026-11-07: “acccepted” in response to the completed implementation and verification record. No separate owner walkthrough result was reported.
