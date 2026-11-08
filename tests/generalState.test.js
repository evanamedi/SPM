import { describe, expect, it } from "vitest";
import { riskStatuses } from "../src/domain/constants.js";
import { validateMemberDraft, validateRiskDraft } from "../src/domain/generalValidation.js";
import { initialState, reducer } from "../src/state/reducer.js";

const projectDraft = (name) => ({ name, description: "", owner: "" });
const addProject = (state, name) => reducer(state, { type: "PROJECT_CREATE", draft: projectDraft(name) });
const member = (name) => ({ name });
const risk = (description, status = "Open") => ({ description, status });

describe("general record validation and state", () => {
  it("trims required fields and restricts risks to the four supported statuses", () => {
    expect(validateMemberDraft({ name: "  Ada  " })).toEqual({ member: { name: "Ada" }, errors: { name: "" } });
    expect(validateMemberDraft({ name: "  " }).errors.name).toMatch(/member name/);
    expect(validateRiskDraft({ description: "  outage  ", status: "Monitoring" })).toEqual({
      risk: { description: "outage", status: "Monitoring" }, errors: { description: "", status: "" },
    });
    expect(riskStatuses).toEqual(["Open", "Monitoring", "Mitigated", "Closed"]);
    const invalid = validateRiskDraft({ description: "  ", status: "Unknown" });
    expect(invalid.errors.description).toMatch(/description/);
    expect(invalid.errors.status).toMatch(/status/);
  });

  it("keeps identical names distinct, edits stable IDs, and removes only the selected member", () => {
    let state = addProject(addProject(initialState, "A"), "B");
    state = reducer(state, { type: "MEMBER_ADD", projectId: "prj-1", draft: member(" Sam ") });
    state = reducer(state, { type: "MEMBER_ADD", projectId: "prj-1", draft: member("Sam") });
    const [first, second] = state.projects[0].members;
    expect([first.id, second.id]).toEqual(["mem-3", "mem-4"]);
    state = reducer(state, { type: "MEMBER_UPDATE", projectId: "prj-1", id: first.id, draft: member(" New name ") });
    expect(state.projects[0].members).toEqual([{ id: first.id, name: "New name" }, second]);
    const unchanged = reducer(state, { type: "MEMBER_UPDATE", projectId: "prj-1", id: first.id, draft: member(" ") });
    expect(unchanged).toBe(state);
    state = reducer(state, { type: "MEMBER_REMOVE", projectId: "prj-1", id: second.id });
    expect(state.projects[0].members).toEqual([{ id: first.id, name: "New name" }]);
  });

  it("scopes records, rejects stale and foreign IDs without consuming IDs, and shares monotonic IDs", () => {
    let state = addProject(addProject(initialState, "A"), "B");
    state = reducer(state, { type: "REQUIREMENT_ADD", projectId: "prj-1", draft: { identifier: "FR-1", type: "Functional", description: "Existing requirement" } });
    const requirementId = state.projects[0].requirements[0].id;
    state = reducer(state, { type: "EFFORT_ADD", projectId: "prj-1", draft: {
      requirementId, date: "2026-11-07", period: "Weekly", hours: { Coding: "2.5" },
    } });
    const requirementsBefore = state.projects[0].requirements;
    const effortsBefore = state.projects[0].efforts;
    const requirementValuesBefore = structuredClone(requirementsBefore);
    const effortValuesBefore = structuredClone(effortsBefore);
    state = reducer(state, { type: "MEMBER_ADD", projectId: "prj-1", draft: member("Kai") });
    state = reducer(state, { type: "RISK_ADD", projectId: "prj-1", draft: risk("Risk A") });
    state = reducer(state, { type: "RISK_ADD", projectId: "prj-2", draft: risk("Risk B", "Closed") });
    expect(state.projects.map((p) => [p.members, p.risks])).toEqual([
      [[{ id: "mem-5", name: "Kai" }], [{ id: "rsk-6", description: "Risk A", status: "Open" }]],
      [[], [{ id: "rsk-7", description: "Risk B", status: "Closed" }]],
    ]);
    const snapshot = state;
    for (const action of [
      { type: "MEMBER_ADD", projectId: "prj-1", draft: member(" ") },
      { type: "MEMBER_ADD", projectId: "missing", draft: member("Valid") },
      { type: "RISK_ADD", projectId: "prj-1", draft: risk("bad", "Invalid") },
      { type: "RISK_ADD", projectId: "missing", draft: risk("valid") },
      { type: "MEMBER_UPDATE", projectId: "prj-2", id: "mem-5", draft: member("Wrong project") },
      { type: "RISK_UPDATE", projectId: "prj-1", id: "rsk-7", draft: risk("Wrong project") },
      { type: "MEMBER_REMOVE", projectId: "prj-1", id: "mem-stale" },
    ]) expect(reducer(state, action)).toBe(snapshot);
    state = reducer(state, { type: "RISK_UPDATE", projectId: "prj-1", id: "rsk-6", draft: risk(" Updated ", "Mitigated") });
    expect(state.projects[0].risks[0]).toEqual({ id: "rsk-6", description: "Updated", status: "Mitigated" });
    state = reducer(state, { type: "RISK_UPDATE", projectId: "prj-1", id: "rsk-6", draft: risk("", "Open") });
    expect(state.projects[0].risks[0].description).toBe("Updated");
    state = reducer(state, { type: "MEMBER_ADD", projectId: "prj-2", draft: member("Next") });
    expect(state.projects[1].members[0].id).toBe("mem-8");
    expect(state.projects[0].requirements).toBe(requirementsBefore);
    expect(state.projects[0].efforts).toBe(effortsBefore);
    expect(state.projects[0].requirements).toEqual(requirementValuesBefore);
    expect(state.projects[0].efforts).toEqual(effortValuesBefore);
  });
});
