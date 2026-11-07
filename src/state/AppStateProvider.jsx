import { createContext, useContext, useReducer } from "react";
import { validateProjectDraft } from "../domain/projectValidation.js";
import { validateRequirementDraft } from "../domain/requirementValidation.js";
import { validateEffortDraft, validateEffortEdit } from "../domain/effortValidation.js";
import { initialState, reducer } from "./reducer.js";

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  // Saved project records live only in React memory for this page session.
  const [state, dispatch] = useReducer(reducer, initialState);

  const createProject = (draft) => {
    if (validateProjectDraft(draft).errors.name) return false;
    dispatch({ type: "PROJECT_CREATE", draft });
    return true;
  };
  const updateProject = (id, draft) => {
    if (validateProjectDraft(draft).errors.name) return false;
    if (!state.projects.some((project) => project.id === id)) return false;
    dispatch({ type: "PROJECT_UPDATE", id, draft });
    return true;
  };
  const deleteProject = (id) => {
    dispatch({ type: "PROJECT_DELETE", id });
  };
  const addRequirement = (projectId, draft) => {
    const project = state.projects.find((item) => item.id === projectId);
    // Validate here for an immediate boolean result; the reducer repeats validation as the state integrity boundary.
    if (!project || Object.values(validateRequirementDraft(draft, project.requirements).errors).some(Boolean)) return false;
    dispatch({ type: "REQUIREMENT_ADD", projectId, draft });
    return true;
  };
  const updateRequirement = (projectId, id, draft) => {
    const project = state.projects.find((item) => item.id === projectId);
    if (!project || !project.requirements.some((item) => item.id === id) || Object.values(validateRequirementDraft(draft, project.requirements, id).errors).some(Boolean)) return false;
    dispatch({ type: "REQUIREMENT_UPDATE", projectId, id, draft });
    return true;
  };
  const deleteRequirement = (projectId, id) => {
    dispatch({ type: "REQUIREMENT_DELETE", projectId, id });
  };
  const addEffort = (projectId, draft) => {
    const project = state.projects.find((item) => item.id === projectId);
    if (!project || Object.values(validateEffortDraft(draft, project.requirements).errors).some(Boolean)) return false;
    dispatch({ type: "EFFORT_ADD", projectId, draft });
    return true;
  };
  const updateEffort = (projectId, id, draft) => {
    const project = state.projects.find((item) => item.id === projectId);
    if (!project?.efforts.some((item) => item.id === id) || Object.values(validateEffortEdit(draft).errors).some(Boolean)) return false;
    dispatch({ type: "EFFORT_UPDATE", projectId, id, draft });
    return true;
  };
  const deleteEffort = (projectId, id) => {
    dispatch({ type: "EFFORT_DELETE", projectId, id });
  };

  return (
    <AppStateContext.Provider
      value={{
        projects: state.projects,
        createProject,
        updateProject,
        deleteProject,
        addRequirement,
        updateRequirement,
        deleteRequirement,
        addEffort,
        updateEffort,
        deleteEffort,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error("useAppState must be used inside AppStateProvider");
  return context;
}
