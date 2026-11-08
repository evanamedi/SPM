// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App.jsx";
import { AppStateProvider } from "../src/state/AppStateProvider.jsx";

beforeEach(() => {
  window.matchMedia = vi.fn(() => ({ matches: false }));
  window.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
afterEach(cleanup);

function renderApp() {
  return render(<AppStateProvider><MemoryRouter initialEntries={["/projects"]}><App /></MemoryRouter></AppStateProvider>);
}
async function createProject(user, name) {
  await user.click(screen.getAllByRole("button", { name: "New project" })[0]);
  const dialog = screen.getByRole("dialog", { name: "New project" });
  await user.type(within(dialog).getByRole("textbox", { name: /Project name/ }), name);
  await user.click(within(dialog).getByRole("button", { name: "Save" }));
  await user.click(screen.getByRole("link", { name }));
}

describe("General page", () => {
  it("edits details, preserves invalid drafts, and cancels without saving", async () => {
    const user = userEvent.setup(); renderApp(); await createProject(user, "Alpha");
    await user.click(screen.getByRole("button", { name: "Edit details" }));
    const dialog = screen.getByRole("dialog", { name: "Edit project details" });
    const name = within(dialog).getByRole("textbox", { name: /Project name/ });
    await user.clear(name); await user.type(name, "   ");
    await user.type(within(dialog).getByRole("textbox", { name: "Description" }), "Draft description");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(within(dialog).getByText("Enter a project name.")).toBeTruthy();
    expect(name.value).toBe("   ");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { name: "Alpha" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Edit details" }));
    const reopened = screen.getByRole("dialog", { name: "Edit project details" });
    await user.clear(within(reopened).getByRole("textbox", { name: /Project name/ }));
    await user.type(within(reopened).getByRole("textbox", { name: /Project name/ }), "Beta");
    await user.type(within(reopened).getByRole("textbox", { name: "Description" }), "Project summary");
    await user.click(within(reopened).getByRole("button", { name: "Save" }));
    expect(screen.getByRole("heading", { name: "Beta" })).toBeTruthy();
    expect(screen.getAllByText("Project summary")).toHaveLength(2);
  });

  it("adds, edits and removes members by record, preserving invalid input", async () => {
    const user = userEvent.setup(); renderApp(); await createProject(user, "Team");
    const add = screen.getByRole("textbox", { name: "Add team member" });
    await user.click(screen.getByRole("button", { name: "Add member" }));
    expect(screen.getByText("Enter a member name.")).toBeTruthy();
    expect(add.value).toBe("");
    await user.type(add, "Same"); await user.click(screen.getByRole("button", { name: "Add member" }));
    await user.type(screen.getByRole("textbox", { name: "Add team member" }), "Same");
    await user.click(screen.getByRole("button", { name: "Add member" }));
    expect(screen.getAllByText("Same")).toHaveLength(2);
    await user.click(screen.getAllByRole("button", { name: "Edit Same" })[0]);
    const edit = screen.getByRole("textbox", { name: "Member name" });
    await user.clear(edit); await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Enter a member name.")).toBeTruthy();
    expect(edit.value).toBe("");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(screen.getAllByRole("button", { name: "Remove Same" })[0]);
    expect(screen.getAllByText("Same")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Edit Same" }));
    const validEdit = screen.getByRole("textbox", { name: "Member name" });
    await user.clear(validEdit);
    await user.type(validEdit, "Renamed");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Renamed")).toBeTruthy();
    expect(screen.queryByText("Same")).toBeNull();
  });

  it("adds and edits risks with statuses scoped to the selected project", async () => {
    const user = userEvent.setup(); renderApp(); await createProject(user, "Risk A");
    const desc = screen.getByRole("textbox", { name: "Risk description" });
    await user.click(screen.getByRole("button", { name: "Add risk" }));
    expect(screen.getAllByRole("alert").some((alert) => alert.textContent === "Enter a risk description.")).toBe(true);
    expect(desc.value).toBe("");
    await user.type(desc, "Schedule delay");
    await user.selectOptions(screen.getByRole("combobox", { name: "Status" }), "Monitoring");
    await user.click(screen.getByRole("button", { name: "Add risk" }));
    expect(screen.getByText("Schedule delay")).toBeTruthy();
    expect(screen.getByText("Monitoring")).toBeTruthy();
    await user.type(screen.getByRole("textbox", { name: "Risk description" }), "Untriaged risk");
    await user.click(screen.getByRole("button", { name: "Add risk" }));
    expect(screen.getByText("Untriaged risk")).toBeTruthy();
    expect(screen.getAllByText("Open")).toHaveLength(1);
    expect(within(screen.getByRole("combobox", { name: "Status" })).getAllByRole("option").map((option) => option.textContent)).toEqual(["Open", "Monitoring", "Mitigated", "Closed"]);
    await user.click(screen.getByRole("button", { name: "Edit risk: Schedule delay" }));
    const riskEdit = screen.getAllByRole("textbox", { name: "Risk description" })[0];
    await user.clear(riskEdit); await user.click(screen.getByRole("button", { name: "Save risk" }));
    expect(screen.getAllByRole("alert").some((alert) => alert.textContent === "Enter a risk description.")).toBe(true);
    expect(riskEdit.value).toBe("");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Schedule delay")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Edit risk: Schedule delay" }));
    const validDescription = screen.getAllByRole("textbox", { name: "Risk description" })[0];
    await user.clear(validDescription);
    await user.type(validDescription, "Updated schedule risk");
    await user.selectOptions(screen.getAllByRole("combobox", { name: "Status" })[0], "Mitigated");
    await user.click(screen.getByRole("button", { name: "Save risk" }));
    expect(screen.getByText("Updated schedule risk")).toBeTruthy();
    expect(screen.getByText("Mitigated")).toBeTruthy();
    expect(screen.queryByText("Schedule delay")).toBeNull();
  });

  it("keeps member and risk records with the project where they were created", async () => {
    const user = userEvent.setup(); renderApp(); await createProject(user, "First");
    await user.type(screen.getByRole("textbox", { name: "Add team member" }), "Only first");
    await user.click(screen.getByRole("button", { name: "Add member" }));
    await user.type(screen.getByRole("textbox", { name: "Risk description" }), "First risk");
    await user.click(screen.getByRole("button", { name: "Add risk" }));
    await user.click(screen.getAllByRole("link", { name: "All projects" })[0]);
    await createProject(user, "Second");
    expect(screen.queryByText("Only first")).toBeNull();
    expect(screen.queryByText("First risk")).toBeNull();
    await user.click(screen.getAllByRole("link", { name: "All projects" })[0]);
    await user.click(screen.getByRole("link", { name: "First" }));
    expect(screen.getByText("Only first")).toBeTruthy();
    expect(screen.getByText("First risk")).toBeTruthy();
  });
});
