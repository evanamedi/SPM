import { validateProjectDraft } from "../domain/projectValidation.js";
import { validateRequirementDraft } from "../domain/requirementValidation.js";

export const initialState = { projects: [], nextId: 1 };

export function reducer(state, action) {
  switch (action.type) {
    case "PROJECT_CREATE": {
      const { project, errors } = validateProjectDraft(action.draft);
      if (errors.name) return state;
      return {
        projects: [
          ...state.projects,
          {
            id: `prj-${state.nextId}`,
            ...project,
            members: [],
            risks: [],
            requirements: [],
            efforts: [],
          },
        ],
        nextId: state.nextId + 1,
      };
    }
    case "PROJECT_UPDATE": {
      const { project, errors } = validateProjectDraft(action.draft);
      if (errors.name || !state.projects.some((item) => item.id === action.id)) {
        return state;
      }
      return {
        ...state,
        projects: state.projects.map((item) =>
          item.id === action.id ? { ...item, ...project } : item,
        ),
      };
    }
    case "PROJECT_DELETE": {
      if (!state.projects.some((item) => item.id === action.id)) return state;
      return {
        ...state,
        projects: state.projects.filter((item) => item.id !== action.id),
      };
    }
    case "REQUIREMENT_ADD": {
      const project = state.projects.find((item) => item.id === action.projectId);
      if (!project) return state;
      const { requirement, errors } = validateRequirementDraft(action.draft, project.requirements);
      if (Object.values(errors).some(Boolean)) return state;
      // Requirement IDs share the session counter with other entities, so deletion never makes an ID reusable.
      return {
        ...state,
        nextId: state.nextId + 1,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, requirements: [...item.requirements, { id: `req-${state.nextId}`, ...requirement }] }
          : item),
      };
    }
    case "REQUIREMENT_UPDATE": {
      const project = state.projects.find((item) => item.id === action.projectId);
      if (!project || !project.requirements.some((item) => item.id === action.id)) return state;
      const { requirement, errors } = validateRequirementDraft(action.draft, project.requirements, action.id);
      if (Object.values(errors).some(Boolean)) return state;
      return {
        ...state,
        projects: state.projects.map((item) => item.id === action.projectId
          // Keep the internal ID stable so existing effort links remain valid after visible fields change.
          ? { ...item, requirements: item.requirements.map((entry) => entry.id === action.id ? { ...entry, ...requirement } : entry) }
          : item),
      };
    }
    case "REQUIREMENT_DELETE": {
      const project = state.projects.find((item) => item.id === action.projectId);
      if (!project || !project.requirements.some((item) => item.id === action.id)) return state;
      return {
        ...state,
        projects: state.projects.map((item) => item.id === action.projectId
          ? {
              ...item,
              requirements: item.requirements.filter((entry) => entry.id !== action.id),
              // Remove only entries linked to the deleted internal requirement ID in this project.
              efforts: item.efforts.filter((entry) => entry.requirementId !== action.id),
            }
          : item),
      };
    }
    default:
      return state;
  }
}
