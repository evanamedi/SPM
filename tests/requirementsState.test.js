import { describe, expect, it } from "vitest";
import { validateRequirementDraft } from "../src/domain/requirementValidation.js";
import { initialState, reducer } from "../src/state/reducer.js";

const projectDraft = (name) => ({ name, description: "", owner: "" });
const requirementDraft = (identifier, type = "Functional", description = "Details") => ({ identifier, type, description });
const createProject = (state, name) => reducer(state, { type: "PROJECT_CREATE", draft: projectDraft(name) });
const add = (state, projectId, draft) => reducer(state, { type: "REQUIREMENT_ADD", projectId, draft });

describe("requirement validation and state", () => {
  it("normalizes fields and reports required, type, and project-local duplicate errors", () => {
    const saved = [{ id: "req-5", identifier: "Auth", type: "Functional", description: "Login" }];
    const invalid = validateRequirementDraft({ identifier: " auth ", type: "", description: "  " }, saved);
    expect(invalid.requirement).toEqual({ identifier: "auth", type: "", description: "" });
    expect(invalid.errors.identifier).toMatch(/already used/);
    expect(invalid.errors.type).toMatch(/valid/);
    expect(invalid.errors.description).toMatch(/description/);
    expect(validateRequirementDraft(requirementDraft(" AUTH "), saved, "req-5").errors.identifier).toBe("");
  });

  it("isolates projects, shares the monotonic ID sequence, and preserves linkage on update", () => {
    let state = createProject(initialState, "A");
    state = createProject(state, "B");
    state = add(state, "prj-1", requirementDraft("Common"));
    state = add(state, "prj-2", requirementDraft(" common ", "Non-functional", "Other"));
    expect(state.projects.map((p) => p.requirements[0].id)).toEqual(["req-3", "req-4"]);
    const linked = {
      ...state,
      projects: state.projects.map((p, i) => i === 0 ? { ...p, efforts: [{ id: "eff-1", requirementId: "req-3", hours: 2 }, { id: "eff-2", requirementId: "req-3", hours: 3 }] } : p),
    };
    const updated = reducer(linked, { type: "REQUIREMENT_UPDATE", projectId: "prj-1", id: "req-3", draft: requirementDraft("Renamed", "Non-functional", "Changed") });
    expect(updated.projects[0].requirements[0]).toEqual({ id: "req-3", ...requirementDraft("Renamed", "Non-functional", "Changed") });
    expect(updated.projects[0].efforts.map((e) => e.requirementId)).toEqual(["req-3", "req-3"]);
    expect(updated.nextId).toBe(5);
  });

  it("ignores invalid or missing-target actions and cascades only matching efforts on delete", () => {
    let state = createProject(initialState, "A");
    state = createProject(state, "B");
    state = add(state, "prj-1", requirementDraft("One"));
    state = add(state, "prj-1", requirementDraft("Two"));
    state = add(state, "prj-2", requirementDraft("Elsewhere"));
    const one = state.projects[0].requirements[0];
    const two = state.projects[0].requirements[1];
    state = { ...state, projects: state.projects.map((p) => p.id === "prj-1" ? { ...p, efforts: [
      { id: "eff-1", requirementId: one.id, hours: 1.25 },
      { id: "eff-2", requirementId: one.id, hours: 2.75 },
      { id: "eff-3", requirementId: two.id, hours: 4 },
    ] } : p) };
    expect(state.projects[0].efforts.reduce((sum, e) => sum + e.hours, 0)).toBe(8);
    const invalid = reducer(state, { type: "REQUIREMENT_ADD", projectId: "prj-1", draft: requirementDraft(" one ") });
    expect(invalid).toBe(state);
    expect(reducer(state, { type: "REQUIREMENT_ADD", projectId: "missing", draft: requirementDraft("New") })).toBe(state);
    expect(reducer(state, { type: "REQUIREMENT_UPDATE", projectId: "prj-1", id: "missing", draft: requirementDraft("New") })).toBe(state);
    expect(reducer(state, { type: "REQUIREMENT_DELETE", projectId: "prj-2", id: one.id })).toBe(state);
    const deleted = reducer(state, { type: "REQUIREMENT_DELETE", projectId: "prj-1", id: one.id });
    expect(deleted.projects[0].requirements.map((r) => r.id)).toEqual([two.id]);
    expect(deleted.projects[0].efforts.map((e) => e.id)).toEqual(["eff-3"]);
    expect(deleted.projects[0].efforts.reduce((sum, e) => sum + e.hours, 0)).toBe(4);
    expect(deleted.projects[1].requirements[0].identifier).toBe("Elsewhere");
    const reused = add(deleted, "prj-2", requirementDraft("Next"));
    expect(reused.projects[1].requirements[1].id).toBe("req-6");
  });
});
