import { describe, expect, it } from "vitest";
import { ACTIVITIES } from "../src/domain/constants.js";
import { validateEffortDraft, validateEffortEdit } from "../src/domain/effortValidation.js";
import { initialState, reducer } from "../src/state/reducer.js";

const reqDraft = (identifier) => ({ identifier, type: "Functional", description: "Details" });
const effortDraft = (requirementId, values = {}) => ({
  date: "2026-11-07", period: "Daily", requirementId,
  hours: Object.fromEntries(ACTIVITIES.map((activity) => [activity, values[activity] ?? ""])),
});
const project = (state, name) => reducer(state, { type: "PROJECT_CREATE", draft: { name, description: "", owner: "" } });
const requirement = (state, projectId, identifier) => reducer(state, { type: "REQUIREMENT_ADD", projectId, draft: reqDraft(identifier) });

describe("effort validation and state", () => {
  it("distinguishes blank from typed zero and rejects invalid dates and values", () => {
    const requirements = [{ id: "req-1" }];
    const draft = effortDraft("req-1", { [ACTIVITIES[0]]: 0, [ACTIVITIES[1]]: "1.25" });
    expect(validateEffortDraft(draft, requirements).entries.map((entry) => entry.hours)).toEqual([0, 1.25]);
    expect(validateEffortDraft(effortDraft("req-1"), requirements).errors.hours).toMatch(/at least one/);
    const invalid = validateEffortDraft({ ...draft, date: "2026-02-30", hours: { ...draft.hours, [ACTIVITIES[0]]: "Infinity" } }, requirements);
    expect(invalid.errors.date).toMatch(/valid/);
    expect(invalid.errors[ACTIVITIES[0]]).toMatch(/finite/);
    expect(invalid.entries).toEqual([]);
    expect(validateEffortEdit({ date: "2026-01-01", activity: ACTIVITIES[0], hours: "0" }).entry.hours).toBe(0);
  });

  it("uses shared monotonic IDs, isolates projects, preserves update linkage, and deletes only the target", () => {
    let state = project(project(initialState, "A"), "B");
    state = requirement(state, "prj-1", "R1");
    state = requirement(state, "prj-2", "R2");
    // Seed an existing team member so effort validation has capacity.
    state = {
      ...state,
      projects: state.projects.map((item) =>
        item.id === "prj-1"
          ? {...item, members: [{id: "mem-existing"}]}
          : item
      ),
    };
    const draft = effortDraft("req-3", { [ACTIVITIES[0]]: "0", [ACTIVITIES[1]]: "2.5" });
    state = reducer(state, { type: "EFFORT_ADD", projectId: "prj-1", draft });
    expect(state.projects[0].efforts.map((entry) => entry.id)).toEqual(["eff-5", "eff-6"]);
    expect(state.nextId).toBe(7);
    const updated = reducer(state, { type: "EFFORT_UPDATE", projectId: "prj-1", id: "eff-6", draft: { date: "2026-11-06", activity: ACTIVITIES[2], hours: "3.75" } });
    expect(updated.projects[0].efforts[1]).toMatchObject({ id: "eff-6", requirementId: "req-3", period: "Daily", activity: ACTIVITIES[2], hours: 3.75 });
    expect(reducer(updated, { type: "EFFORT_UPDATE", projectId: "prj-2", id: "eff-6", draft: { date: "2026-11-06", activity: ACTIVITIES[2], hours: "1" } })).toBe(updated);
    const deleted = reducer(updated, { type: "EFFORT_DELETE", projectId: "prj-1", id: "eff-5" });
    expect(deleted.projects[0].efforts.map((entry) => entry.id)).toEqual(["eff-6"]);
    expect(deleted.nextId).toBe(7);
    expect(reducer(deleted, { type: "EFFORT_DELETE", projectId: "prj-1", id: "eff-5" })).toBe(deleted);
    const next = requirement(deleted, "prj-2", "R3");
    expect(next.projects[1].requirements[1].id).toBe("req-7");
  });

  it("rejects invalid or foreign add actions without changing records or the shared counter", () => {
    let state = project(initialState, "A");
    state = requirement(state, "prj-1", "R1");
    const valid = effortDraft("req-2", { [ACTIVITIES[0]]: "1" });
    const invalidDrafts = [
      { ...valid, requirementId: "req-foreign" },
      { ...valid, period: "Monthly" },
      { ...valid, hours: { ...valid.hours, [ACTIVITIES[0]]: "-1" } },
      { ...valid, hours: { ...valid.hours, [ACTIVITIES[0]]: "not a number" } },
      { ...valid, hours: { ...valid.hours, [ACTIVITIES[0]]: "Infinity" } },
    ];
    for (const draft of invalidDrafts) {
      expect(reducer(state, { type: "EFFORT_ADD", projectId: "prj-1", draft })).toBe(state);
    }
    expect(state.projects[0].efforts).toEqual([]);
    expect(state.nextId).toBe(3);
  });
});
