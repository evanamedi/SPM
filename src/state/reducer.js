import { validateProjectDraft } from "../domain/projectValidation.js";
import { validateRequirementDraft } from "../domain/requirementValidation.js";
import { validateEffortDraft, validateEffortEdit } from "../domain/effortValidation.js";
import { validateMemberDraft, validateRiskDraft } from "../domain/generalValidation.js";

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
    case "MEMBER_ADD": {
      const project = state.projects.find((item) => item.id === action.projectId);
      const { member, errors } = validateMemberDraft(action.draft);
      if (!project || Object.values(errors).some(Boolean)) return state;
      return {
        ...state,
        nextId: state.nextId + 1,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, members: [...item.members, { id: `mem-${state.nextId}`, ...member }] }
          : item),
      };
    }
    case "MEMBER_UPDATE": {
      const project = state.projects.find((item) => item.id === action.projectId);
      if (!project?.members.some((member) => member.id === action.id)) return state;
      const { member, errors } = validateMemberDraft(action.draft);
      if (Object.values(errors).some(Boolean)) return state;
      return {
        ...state,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, members: item.members.map((entry) => entry.id === action.id ? { ...entry, ...member } : entry) }
          : item),
      };
    }
    case "MEMBER_REMOVE": {
      const project = state.projects.find((item) => item.id === action.projectId);
      if (!project?.members.some((member) => member.id === action.id)) return state;
      return {
        ...state,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, members: item.members.filter((entry) => entry.id !== action.id) }
          : item),
      };
    }
    case "RISK_ADD": {
      const project = state.projects.find((item) => item.id === action.projectId);
      const { risk, errors } = validateRiskDraft(action.draft);
      if (!project || Object.values(errors).some(Boolean)) return state;
      return {
        ...state,
        nextId: state.nextId + 1,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, risks: [...item.risks, { id: `rsk-${state.nextId}`, ...risk }] }
          : item),
      };
    }
    case "RISK_UPDATE": {
      const project = state.projects.find((item) => item.id === action.projectId);
      if (!project?.risks.some((risk) => risk.id === action.id)) return state;
      const { risk, errors } = validateRiskDraft(action.draft);
      if (Object.values(errors).some(Boolean)) return state;
      return {
        ...state,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, risks: item.risks.map((entry) => entry.id === action.id ? { ...entry, ...risk } : entry) }
          : item),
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
    case "EFFORT_ADD": {
      const project = state.projects.find((item) => item.id === action.projectId);
      if (!project) return state;
      //const { entries, errors } = validateEffortDraft(action.draft, project.requirements);

      // Pass saved projecr efforts so validation can enforce cumulative activity limits.
      const {entries, errors} = validateEffortDraft(
        action.draft,
        project.requirements,
        project.efforts,
        Math.max(1, project.members.length), // Fallback to 1 if no members added yet
      );

      if (Object.values(errors).some(Boolean)) return state;
      return {
        ...state,
        nextId: state.nextId + entries.length,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, efforts: [...item.efforts, ...entries.map((entry, index) => ({ id: `eff-${state.nextId + index}`, ...entry }))] }
          : item),
      };
    }
    case "EFFORT_UPDATE": {
      const project = state.projects.find((item) => item.id === action.projectId);
      const existing = project?.efforts.find((item) => item.id === action.id);
      if (!existing) return state;
      //const { entry, errors } = validateEffortEdit(action.draft);

      // Passing the existing period ensures that the entry continues to use its original Daily or Weekly limit.
      // Preserve the original reporting period and exclude the edited entry when calculating the updated activity total.
      const {entry, errors} = validateEffortEdit(
        {...action.draft, period: existing.period},
        project.efforts,
        action.id,
        Math.max(1, project.members.length), // Fallback to 1 if no members added yet
      );
      
      if (Object.values(errors).some(Boolean)) return state;
      return {
        ...state,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, efforts: item.efforts.map((effort) => effort.id === action.id ? { ...effort, ...entry } : effort) }
          : item),
      };
    }
    case "EFFORT_DELETE": {
      const project = state.projects.find((item) => item.id === action.projectId);
      if (!project?.efforts.some((item) => item.id === action.id)) return state;
      return {
        ...state,
        projects: state.projects.map((item) => item.id === action.projectId
          ? { ...item, efforts: item.efforts.filter((effort) => effort.id !== action.id) }
          : item),
      };
    }
    default:
      return state;
  }
}
