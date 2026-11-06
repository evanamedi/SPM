// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App.jsx";
import { AppStateProvider } from "../src/state/AppStateProvider.jsx";
import { initialState, reducer } from "../src/state/reducer.js";

beforeEach(() => {
  window.matchMedia = vi.fn(() => ({ matches: false }));
  window.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});

afterEach(cleanup);

function renderApp() {
  return render(
    <AppStateProvider>
      <MemoryRouter initialEntries={["/projects"]}>
        <App />
      </MemoryRouter>
    </AppStateProvider>,
  );
}

describe("Projects dashboard", () => {
  it("starts empty, rejects a blank name, then creates and opens a project", async () => {
    const user = userEvent.setup();
    renderApp();
    expect(screen.getByText("No projects yet")).toBeTruthy();

    await user.click(screen.getAllByRole("button", { name: "New project" })[0]);
    const dialog = screen.getByRole("dialog", { name: "New project" });
    await user.type(within(dialog).getByRole("textbox", { name: "Owner / manager" }), "Alex Lee");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(within(dialog).getByText("Enter a project name.")).toBeTruthy();
    expect(within(dialog).getByRole("textbox", { name: "Owner / manager" }).value).toBe("Alex Lee");

    await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), "  Alpha  ");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    const projectLink = screen.getByRole("link", { name: "Alpha" });
    expect(projectLink.getAttribute("href")).toBe("/projects/prj-1");
    await user.click(projectLink);
    expect(screen.getByRole("heading", { name: "Alpha" })).toBeTruthy();
    expect(screen.getByText("Alex Lee")).toBeTruthy();
    expect(screen.queryByText("Campus Shuttle Tracker")).toBeNull();
  });

  it("cancels creation and edits without changing saved values", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getAllByRole("button", { name: "New project" })[0]);
    let dialog = screen.getByRole("dialog", { name: "New project" });
    await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), "Discarded");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("No projects yet")).toBeTruthy();

    await user.click(screen.getAllByRole("button", { name: "New project" })[0]);
    dialog = screen.getByRole("dialog", { name: "New project" });
    await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), "Saved");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    await user.click(screen.getByRole("button", { name: "Edit Saved" }));
    dialog = screen.getByRole("dialog", { name: "Edit project" });
    await user.clear(within(dialog).getByRole("textbox", { name: /Project name/ }));
    await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), "Changed");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("link", { name: "Saved" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Changed" })).toBeNull();
  });

  it("requires confirmation to delete only the selected project", async () => {
    const user = userEvent.setup();
    renderApp();
    for (const name of ["First", "Second"]) {
      await user.click(screen.getAllByRole("button", { name: "New project" })[0]);
      const dialog = screen.getByRole("dialog", { name: "New project" });
      await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), name);
      await user.click(within(dialog).getByRole("button", { name: "Save" }));
    }
    await user.click(screen.getByRole("button", { name: "Delete First" }));
    let dialog = screen.getByRole("dialog", { name: "Delete project?" });
    expect(within(dialog).getByText(/members, risks, requirements, and effort entries/)).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("link", { name: "First" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Delete First" }));
    dialog = screen.getByRole("dialog", { name: "Delete project?" });
    await user.click(within(dialog).getByRole("button", { name: "Delete project" }));
    expect(screen.queryByRole("link", { name: "First" })).toBeNull();
    expect(screen.getByRole("link", { name: "Second" })).toBeTruthy();
  });

  it("saves edits during navigation and resets projects when the app remounts", async () => {
    const user = userEvent.setup();
    const app = renderApp();
    await user.click(screen.getAllByRole("button", { name: "New project" })[0]);
    let dialog = screen.getByRole("dialog", { name: "New project" });
    await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), "Original");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await user.click(screen.getByRole("button", { name: "Edit Original" }));
    dialog = screen.getByRole("dialog", { name: "Edit project" });
    await user.clear(within(dialog).getByRole("textbox", { name: /Project name/ }));
    await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), "Updated");
    await user.type(within(dialog).getByRole("textbox", { name: "Description" }), "Saved details");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await user.click(screen.getByRole("link", { name: "Updated" }));
    expect(screen.getByText("Saved details")).toBeTruthy();
    await user.click(screen.getAllByRole("link", { name: "All projects" })[0]);
    expect(screen.getByRole("link", { name: "Updated" })).toBeTruthy();

    // A fresh provider mirrors a browser refresh: session-only records disappear.
    app.unmount();
    renderApp();
    expect(screen.getByText("No projects yet")).toBeTruthy();
  });
});

describe("project state", () => {
  it("trims names, keeps IDs stable, and removes nested data only with its project", () => {
    const first = reducer(initialState, {
      type: "PROJECT_CREATE",
      draft: { name: "  First  ", description: "", owner: "" },
    });
    const second = reducer(first, {
      type: "PROJECT_CREATE",
      draft: { name: "Second", description: "", owner: "" },
    });
    expect(second.projects.map((project) => [project.id, project.name])).toEqual([
      ["prj-1", "First"],
      ["prj-2", "Second"],
    ]);
    const withNested = {
      ...second,
      projects: [
        { ...second.projects[0], members: [{ id: "mem-3", name: "A" }] },
        second.projects[1],
      ],
    };
    const updated = reducer(withNested, {
      type: "PROJECT_UPDATE",
      id: "prj-1",
      draft: { name: "Renamed", description: "", owner: "" },
    });
    expect(updated.projects[0].members).toHaveLength(1);
    const deleted = reducer(updated, { type: "PROJECT_DELETE", id: "prj-1" });
    expect(deleted.projects.map((project) => project.id)).toEqual(["prj-2"]);
    expect(deleted.nextId).toBe(3);
  });
});
