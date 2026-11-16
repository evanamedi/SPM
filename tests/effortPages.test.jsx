// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Effort from "../src/pages/Effort.jsx";
import Totals from "../src/pages/Totals.jsx";
import App from "../src/App.jsx";
import { AppStateProvider } from "../src/state/AppStateProvider.jsx";
import { ACTIVITIES } from "../src/domain/constants.js";

beforeEach(() => {
  window.matchMedia = vi.fn(() => ({ matches: false }));
  window.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
afterEach(cleanup);

const project = { 
  id: "prj-1", 
  name: "Alpha", 
  members: [{id: "mem-1"}],
  requirements: [{ id: "req-1", identifier: "R-1", description: "Requirement one" }], 
  efforts: [] };

const projectWithTwoRequirements = {
  ...project,
  requirements: [
    ...project.requirements,
    {
      id: "req-2",
      identifier: "R-2",
      description: "Requirement two",
    },
  ],
};

// Use this fixture only for tests that ned two members.
const twoMemberProject = {
  ...projectWithTwoRequirements,
  members: [
    {id: "mem-1"},
    {id: "mem-2"}
  ]
}

async function addProject(user, name) {
  await user.click(screen.getAllByRole("button", { name: "New project" })[0]);
  const dialog = screen.getByRole("dialog", { name: "New project" });
  await user.type(within(dialog).getByLabelText(/Project name/), name);
  await user.click(within(dialog).getByRole("button", { name: "Save" }));
}

describe("effort pages", () => {
  it("guides an empty project to Requirements and displays the selected project's requirement in the form", () => {
    const empty = { ...project, requirements: [] };
    const { rerender } = render(<MemoryRouter><Effort project={empty} /></MemoryRouter>);
    expect(screen.getByText(/Add a requirement before logging effort/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to Requirements" }).getAttribute("href")).toBe("/projects/prj-1/requirements");
    rerender(<MemoryRouter><Effort project={project} /></MemoryRouter>);
    expect(screen.getByLabelText("Reporting date *").value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(screen.getByRole("combobox", { name: "Requirement *" }).textContent).toContain("R-1 — Requirement one");
    expect(ACTIVITIES).toHaveLength(5);
  });

  it("preserves invalid drafts, saves nonblank activities including zero, and reviews newest first", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn(() => true);
    const view = render(<Effort project={project} onAdd={onAdd} />);
    await user.click(screen.getByRole("button", { name: "Save effort" }));
    expect(screen.getByText(/Choose a requirement from this project/)).toBeTruthy();
    expect(screen.getByText(/Enter hours for at least one activity/)).toBeTruthy();
    await user.selectOptions(screen.getByLabelText(/Requirement \*/), "req-1");
    await user.type(screen.getByRole("textbox", { name: `${ACTIVITIES[0]} hours` }), "0");
    await user.type(screen.getByRole("textbox", { name: `${ACTIVITIES[1]} hours` }), "1.25");
    await user.click(screen.getByRole("button", { name: "Save effort" }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ requirementId: "req-1", hours: expect.objectContaining({ [ACTIVITIES[0]]: "0", [ACTIVITIES[1]]: "1.25" }) }));
    expect(screen.getByRole("textbox", { name: `${ACTIVITIES[0]} hours` }).value).toBe("");
    const entries = [
      { id: "eff-1", date: "2026-01-01", period: "Daily", requirementId: "req-1", activity: ACTIVITIES[0], hours: 0 },
      { id: "eff-2", date: "2026-02-01", period: "Weekly", requirementId: "req-1", activity: ACTIVITIES[1], hours: 1.25 },
    ];
    view.rerender(<Effort project={{ ...project, efforts: entries }} onAdd={onAdd} />);
    const rows = screen.getAllByRole("row");
    expect(within(rows[1]).getByText("2026-02-01")).toBeTruthy();
    expect(within(rows[2]).getByText("2026-01-01")).toBeTruthy();
    expect(screen.queryByText(/eff-[0-9]/)).toBeNull();
  });

  it("edits an entry without changing its requirement or period, and confirms deletion", async () => {
    const user = userEvent.setup();
    const entry = { id: "eff-4", date: "2026-03-02", period: "Weekly", requirementId: "req-1", activity: ACTIVITIES[0], hours: 2 };
    const onUpdate = vi.fn(() => true); const onDelete = vi.fn();
    render(<Effort project={{ ...project, efforts: [entry] }} onUpdate={onUpdate} onDelete={onDelete} />);
    await user.click(screen.getByRole("button", { name: "Edit effort 1" }));
    const dialog = screen.getByRole("dialog", { name: "Edit effort" });
    expect(within(dialog).queryByLabelText("Requirement")).toBeNull();
    expect(within(dialog).queryByLabelText("Period")).toBeNull();
    const hours = within(dialog).getByLabelText("Hours");
    await user.clear(hours); await user.type(hours, "-3");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(within(dialog).getByText(/greater than or equal to zero/)).toBeTruthy();
    expect(hours.value).toBe("-3"); expect(onUpdate).not.toHaveBeenCalled();
    await user.clear(hours); await user.type(hours, "not-a-number");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(within(dialog).getByText(/greater than or equal to zero/)).toBeTruthy();
    expect(hours.value).toBe("not-a-number"); expect(onUpdate).not.toHaveBeenCalled();
    await user.clear(hours); await user.type(hours, "3.5");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(onUpdate).toHaveBeenCalledWith("eff-4", { date: "2026-03-02", period: "Weekly", activity: ACTIVITIES[0], hours: 3.5 });
    await user.click(screen.getByRole("button", { name: "Delete effort 1" }));
    const confirm = screen.getByRole("dialog", { name: "Delete effort?" });
    await user.click(within(confirm).getByRole("button", { name: "Cancel" }));
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Delete effort 1" }));
    await user.click(within(screen.getByRole("dialog", { name: "Delete effort?" })).getByRole("button", { name: "Delete effort" }));
    expect(onDelete).toHaveBeenCalledWith("eff-4");
  });

  it("preserves invalid add drafts and discards edit drafts on Cancel or native dismissal", async () => {
    const user = userEvent.setup(); const onAdd = vi.fn(); const onUpdate = vi.fn();
    const entry = { id: "eff-5", date: "2026-03-02", period: "Daily", requirementId: "req-1", activity: ACTIVITIES[0], hours: 2 };
    render(<Effort project={{ ...project, efforts: [entry] }} onAdd={onAdd} onUpdate={onUpdate} />);
    await user.selectOptions(screen.getByLabelText(/Requirement \*/), "req-1");
    const addHours = screen.getByRole("textbox", { name: `${ACTIVITIES[0]} hours` });
    await user.type(addHours, "bad-hours");
    await user.click(screen.getByRole("button", { name: "Save effort" }));
    expect(screen.getByText(/finite number of hours/)).toBeTruthy();
    expect(addHours.value).toBe("bad-hours"); expect(onAdd).not.toHaveBeenCalled();
    await user.clear(addHours); await user.type(addHours, "-1");
    await user.click(screen.getByRole("button", { name: "Save effort" }));
    expect(screen.getByText(/finite number of hours/)).toBeTruthy();
    expect(addHours.value).toBe("-1"); expect(onAdd).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Edit effort 1" }));
    const dialog = screen.getByRole("dialog", { name: "Edit effort" });
    const editHours = within(dialog).getByLabelText("Hours");
    await user.clear(editHours); await user.type(editHours, "8");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onUpdate).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Edit effort 1" }));
    fireEvent(dialog, new Event("cancel", { bubbles: true, cancelable: true }));
    dialog.close();
    expect(onUpdate).not.toHaveBeenCalled();
    expect(screen.getByRole("cell", { name: "2026-03-02" })).toBeTruthy();
  });

  it("renders empty totals as 0.00 and calculates the totals matrix from saved entries", () => {
    const empty = { ...project, efforts: [] };
    const { rerender } = render(<Totals project={empty} />);
    expect(screen.getAllByText("0.00", { exact: true }).length).toBeGreaterThan(0);
    const efforts = [{ id: "eff-1", requirementId: "req-1", activity: ACTIVITIES[0], hours: 1.25 }, { id: "eff-2", requirementId: "req-1", activity: ACTIVITIES[0], hours: 0 }, { id: "eff-3", requirementId: "req-1", activity: ACTIVITIES[1], hours: 2.5 }];
    rerender(<Totals project={{ ...project, efforts }} />);
    expect(screen.getAllByText("3.75", { exact: true })).toHaveLength(3);
    expect(screen.getAllByText("1.25", { exact: true })).toHaveLength(2);
    expect(screen.getAllByText("2.50", { exact: true })).toHaveLength(2);
  });

  it("carries effort from project setup into totals and retains it when navigating back", async () => {
    const user = userEvent.setup();
    render(<AppStateProvider><MemoryRouter initialEntries={["/projects"]}><App /></MemoryRouter></AppStateProvider>);
    await addProject(user, "Integrated project");
    await user.click(screen.getByRole("link", { name: "Integrated project" }));
    const nav = screen.getByRole("navigation", { name: "Project sections" });

    await user.click(within(nav).getByRole("link", { name: "General" }));
    await user.type(
      screen.getByRole("textbox", {name: "Add team member"}), "Same"
    );
    await  user.click(screen.getByRole("button", {name: "Add member"}));

    await user.click(within(nav).getByRole("link", { name: "Requirements" }));
    await user.type(screen.getByLabelText(/Identifier/), "R-9");
    await user.selectOptions(screen.getByLabelText(/Type/), "Functional");
    await user.type(screen.getByLabelText(/Description/), "Saved requirement");
    await user.click(screen.getByRole("button", { name: "Add requirement" }));
    await user.click(within(nav).getByRole("link", { name: "Log effort" }));
    await user.selectOptions(screen.getByLabelText(/Requirement \*/), screen.getByRole("option", { name: "R-9 — Saved requirement" }).value);
    await user.type(screen.getByRole("textbox", { name: `${ACTIVITIES[0]} hours` }), "1.25");
    await user.click(screen.getByRole("button", { name: "Save effort" }));
    await user.click(within(nav).getByRole("link", { name: "Effort totals" }));
    expect(screen.getAllByText("1.25", { exact: true }).length).toBeGreaterThan(0);
    await user.click(within(nav).getByRole("link", { name: "Log effort" }));
    expect(screen.getByText("R-9")).toBeTruthy();
  });

  // Daily limit across requirements
  it("rejects daily activity hours exceeding 24 across project requirements", async () => {
  const user = userEvent.setup();
  const activity = ACTIVITIES[0];

  const existingEfforts = [
    {
      id: "eff-1",
      date: "2026-11-10",
      period: "Daily",
      requirementId: "req-1",
      activity,
      hours: 20,
    },
    {
      id: "eff-2",
      date: "2026-11-10",
      period: "Daily",
      requirementId: "req-2",
      activity,
      hours: 3,
    },
  ];

  const onAdd = vi.fn(() => true);

  render(
    <Effort
      project={{
        ...projectWithTwoRequirements,
        efforts: existingEfforts,
      }}
      onAdd={onAdd}
    />
  );

  const addEffortSection = screen.getByRole("region", { name: /add effort/i });
fireEvent.change(
  within(addEffortSection).getByLabelText(/Reporting date/i),
  { target: { value: "2026-11-10" } }
); 

  await user.selectOptions(
    screen.getByRole("combobox", { name: "Requirement *" }),
    "req-1"
  );

  await user.type(
    screen.getByRole("textbox", { name: `${activity} hours` }),
    "2"
  );

  await user.click(screen.getByRole("button", { name: "Save effort" }));

  expect(onAdd).not.toHaveBeenCalled();
  expect(screen.getByText(/cannot exceed 24 hours per daily reporting period/i)).toBeTruthy();
});

// Weekly limit across dates and requirements
it("rejects weekly activity hours exceeding 168 across project requirements", async () => {
  const user = userEvent.setup();
  const activity = ACTIVITIES[0];

  const existingEfforts = [
    {
      id: "eff-1",
      date: "2026-11-09",
      period: "Weekly",
      requirementId: "req-1",
      activity,
      hours: 100,
    },
    {
      id: "eff-2",
      date: "2026-11-10",
      period: "Weekly",
      requirementId: "req-2",
      activity,
      hours: 60,
    },
  ];

  const onAdd = vi.fn(() => true);

  render(
    <Effort
      project={{
        ...projectWithTwoRequirements,
        efforts: existingEfforts,
      }}
      onAdd={onAdd}
    />
  );

  // Select Weekly using the period field in your existing form.
  await user.selectOptions(
    screen.getByRole("combobox", { name: /Period/ }),
    "Weekly"
  );

  await user.selectOptions(
    screen.getByRole("combobox", { name: "Requirement *" }),
    "req-1"
  );

  await user.type(
    screen.getByRole("textbox", { name: `${activity} hours` }),
    "9"
  );

  await user.click(screen.getByRole("button", { name: "Save effort" }));

  expect(onAdd).not.toHaveBeenCalled();
  expect(screen.getByText(/cannot exceed 168 hours per weekly reporting period/i)).toBeTruthy();
});

// Daily and Weekly entries are separate
it("keeps daily and weekly activity limits separate", async () => {
  const user = userEvent.setup();
  const activity = ACTIVITIES[0];

  const existingEfforts = [
    {
      id: "eff-1",
      date: "2026-11-10",
      period: "Daily",
      requirementId: "req-1",
      activity,
      hours: 24,
    },
  ];

  const onAdd = vi.fn(() => true);

  render(
    <Effort
      project={{ ...project, efforts: existingEfforts }}
      onAdd={onAdd}
    />
  );

  await user.selectOptions(
    screen.getByRole("combobox", { name: /Period/ }),
    "Weekly"
  );

  await user.selectOptions(
    screen.getByRole("combobox", { name: "Requirement *" }),
    "req-1"
  );

  await user.type(
    screen.getByRole("textbox", { name: `${activity} hours` }),
    "8"
  );

  await user.click(screen.getByRole("button", { name: "Save effort" }));

  expect(onAdd).toHaveBeenCalledTimes(1);
});

// Editing respects the weekly limit
it("enforces the weekly limit when editing an existing effort entry", async () => {
  const user = userEvent.setup();
  const activity = ACTIVITIES[0];

  const entries = [
    {
      id: "eff-1",
      date: "2026-03-02",
      period: "Weekly",
      requirementId: "req-1",
      activity,
      hours: 2,
    },
    {
      id: "eff-2",
      date: "2026-03-03",
      period: "Weekly",
      requirementId: "req-1",
      activity,
      hours: 158,
    },
  ];

  const onUpdate = vi.fn(() => true);

  render(
    <Effort
      project={{ ...project, efforts: entries }}
      onUpdate={onUpdate}
    />
  );

  await user.click(screen.getByRole("button", { name: "Edit effort 2" }));

  const dialog = screen.getByRole("dialog", { name: "Edit effort" });
  const hours = within(dialog).getByLabelText("Hours");

  await user.clear(hours);
  await user.type(hours, "11");

  await user.click(within(dialog).getByRole("button", { name: "Save" }));

  expect(onUpdate).not.toHaveBeenCalled();
  expect(within(dialog).getByText(/cannot exceed 168 hours per weekly reporting period/i)).toBeTruthy();

  // The original 2 hours are excluded when calculating the edited total.
  await user.clear(hours);
  await user.type(hours, "10");

  await user.click(within(dialog).getByRole("button", { name: "Save" }));

  expect(onUpdate).toHaveBeenCalledWith(
    "eff-1",
    {
      date: "2026-03-02",
      period: "Weekly",
      activity,
      hours: 10,
    }
  );
});

});
