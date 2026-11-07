// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App.jsx";
import Requirements from "../src/pages/Requirements.jsx";
import { AppStateProvider } from "../src/state/AppStateProvider.jsx";

beforeEach(() => {
  window.matchMedia = vi.fn(() => ({ matches: false }));
  window.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
afterEach(cleanup);

function renderApp(path = "/projects") {
  return render(<AppStateProvider><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></AppStateProvider>);
}
async function createProject(user, name) {
  await user.click(screen.getAllByRole("button", { name: "New project" })[0]);
  const dialog = screen.getByRole("dialog", { name: "New project" });
  await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), name);
  await user.click(within(dialog).getByRole("button", { name: "Save" }));
}
async function goToRequirements(user) {
  await user.click(within(screen.getByRole("navigation", { name: "Project sections" })).getByRole("link", { name: "Requirements" }));
}
async function addRequirement(user, identifier, type = "Functional", description = "Details") {
  await user.type(screen.getByRole("textbox", { name: /Identifier/ }), identifier);
  if (type) await user.selectOptions(screen.getByRole("combobox", { name: /Type/ }), type);
  await user.type(screen.getByRole("textbox", { name: /Description/ }), description);
  await user.click(screen.getByRole("button", { name: "Add requirement" }));
}

describe("Project Requirements page", () => {
  it("shows empty state, validates fields while retaining drafts, and adds trimmed requirements", async () => {
    const user = userEvent.setup(); renderApp(); await createProject(user, "Alpha");
    await user.click(screen.getByRole("link", { name: "Alpha" }));
    await goToRequirements(user);
    expect(screen.getByText(/No requirements yet/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Add requirement" }));
    expect(screen.getByText(/Enter a requirement identifier/)).toBeTruthy();
    expect(screen.getByText(/Enter a description/)).toBeTruthy();
    expect(screen.getByRole("textbox", { name: /Identifier/ }).value).toBe("");
    expect(screen.getByRole("textbox", { name: /Description/ }).value).toBe("");
    await addRequirement(user, " R-1 ", "", " kept draft ");
    expect(screen.getByText(/Choose a valid requirement type/)).toBeTruthy();
    expect(screen.getByRole("textbox", { name: /Identifier/ }).value).toBe(" R-1 ");
    expect(screen.getByRole("textbox", { name: /Description/ }).value).toBe(" kept draft ");
    await user.selectOptions(screen.getByRole("combobox", { name: /Type/ }), "Functional");
    await user.click(screen.getByRole("button", { name: "Add requirement" }));
    expect(screen.getByRole("cell", { name: "R-1" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "Functional" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "kept draft" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Identifier" }).value).toBe("");
  });

  it("edits in place, permits unchanged own identifier, rejects duplicates, and cancels drafts", async () => {
    const user = userEvent.setup(); renderApp(); await createProject(user, "Alpha");
    await user.click(screen.getByRole("link", { name: "Alpha" })); await goToRequirements(user);
    await addRequirement(user, "R-1"); await addRequirement(user, "R-2", "Non-functional", "Second");
    await user.click(screen.getByRole("button", { name: "Edit R-1" }));
    // Locate the inline editor field by its scoped prefix through the active row form.
    const form = screen.getAllByRole("button", { name: "Save" })[0].closest("form");
    const identifier = within(form).getByRole("textbox", { name: "Identifier" });
    await user.clear(identifier); await user.type(identifier, " r-2 ");
    await user.click(within(form).getByRole("button", { name: "Save" }));
    expect(within(form).getByText(/already used in this project/i)).toBeTruthy();
    expect(identifier.value).toBe(" r-2 ");
    await user.click(within(form).getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("cell", { name: "R-1" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Edit R-1" }));
    const activeForm = screen.getAllByRole("button", { name: "Save" })[0].closest("form");
    await user.type(within(activeForm).getByRole("textbox", { name: /Description/ }), " changed");
    await user.click(within(activeForm).getByRole("button", { name: "Save" }));
    expect(screen.getByRole("cell", { name: "R-1" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "Details changed" })).toBeTruthy();
  });

  it("keeps requirements isolated by project and preserves them while navigating", async () => {
    const user = userEvent.setup(); renderApp(); await createProject(user, "One"); await createProject(user, "Two");
    await user.click(screen.getByRole("link", { name: "One" })); await goToRequirements(user);
    await addRequirement(user, "Same"); await user.click(screen.getAllByRole("link", { name: "All projects" })[0]);
    await user.click(screen.getByRole("link", { name: "Two" })); await goToRequirements(user);
    expect(screen.queryByRole("cell", { name: "Same" })).toBeNull(); await addRequirement(user, "Same", "Non-functional", "Other project");
    await user.click(screen.getAllByRole("link", { name: "All projects" })[0]); await user.click(screen.getByRole("link", { name: "One" }));
    await goToRequirements(user);
    expect(screen.getByRole("cell", { name: "Same" })).toBeTruthy(); expect(screen.queryByText("Other project")).toBeNull();
  });

  it("requires delete confirmation and leaves the requirement after cancel", async () => {
    const user = userEvent.setup(); renderApp(); await createProject(user, "Alpha");
    await user.click(screen.getByRole("link", { name: "Alpha" })); await goToRequirements(user);
    await addRequirement(user, "R-1"); await user.click(screen.getByRole("button", { name: "Delete R-1" }));
    const dialog = screen.getByRole("dialog", { name: "Delete requirement?" });
    expect(within(dialog).getByText(/R-1/)).toBeTruthy(); expect(within(dialog).getByText(/0 linked effort entries, totaling 0\.00 hours/)).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("cell", { name: "R-1" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Delete R-1" }));
    const confirmDialog = screen.getByRole("dialog", { name: "Delete requirement?" });
    await user.click(within(confirmDialog).getByRole("button", { name: "Delete requirement" }));
    expect(screen.queryByRole("cell", { name: "R-1" })).toBeNull();
    expect(screen.getByText(/No requirements yet/)).toBeTruthy();
  });

  it("reports linked effort count and raw summed hours, and dismissing delete changes nothing", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const project = {
      id: "prj-1", name: "Alpha",
      requirements: [{ id: "req-2", identifier: "R-1", type: "Functional", description: "Details" }],
      efforts: [
        { id: "eff-3", requirementId: "req-2", hours: 1.25 },
        { id: "eff-4", requirementId: "req-2", hours: 2.5 },
        { id: "eff-5", requirementId: "elsewhere", hours: 10 },
      ],
    };
    render(<Requirements project={project} onDelete={onDelete} />);
    await user.click(screen.getByRole("button", { name: "Delete R-1" }));
    const dialog = screen.getByRole("dialog", { name: "Delete requirement?" });
    expect(within(dialog).getByText(/2 linked effort entries, totaling 3\.75 hours/)).toBeTruthy();
    fireEvent(dialog, new Event("cancel", { bubbles: true, cancelable: true }));
    dialog.close(); // jsdom does not perform the native close step after a cancel event.
    expect(onDelete).not.toHaveBeenCalled();
    expect(within(dialog).getByText(/0 linked effort entries, totaling 0\.00 hours/)).toBeTruthy();
    expect(screen.getByRole("cell", { name: "R-1" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Delete R-1" }));
    await user.click(within(dialog).getByRole("button", { name: "Delete requirement" }));
    expect(onDelete).toHaveBeenCalledWith("req-2");
  });
});
