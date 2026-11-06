import { createContext, useContext, useReducer } from "react";
import { validateProjectDraft } from "../domain/projectValidation.js";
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

  return (
    <AppStateContext.Provider
      value={{
        projects: state.projects,
        createProject,
        updateProject,
        deleteProject,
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
