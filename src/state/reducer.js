import { validateProjectDraft } from "../domain/projectValidation.js";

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
    default:
      return state;
  }
}
