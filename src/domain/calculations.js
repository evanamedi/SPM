import { ACTIVITIES } from "./constants.js";

export function formatHours(value) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  }).format(Number(value) || 0);
}

export function calculateEffortTotals(project = {}) {
  const byActivity = Object.fromEntries(ACTIVITIES.map((activity) => [activity, 0]));
  const requirements = project.requirements ?? [];
  const byRequirement = new Map(requirements.map((requirement) => [
    requirement.id,
    Object.fromEntries(ACTIVITIES.map((activity) => [activity, 0])),
  ]));
  for (const entry of project.efforts ?? []) {
    const row = byRequirement.get(entry.requirementId);
    if (row && Object.hasOwn(row, entry.activity)) {
      const hours = Number(entry.hours) || 0;
      row[entry.activity] += hours;
      byActivity[entry.activity] += hours;
    }
  }
  const rows = requirements.map((requirement) => {
    const rowActivities = byRequirement.get(requirement.id);
    const total = ACTIVITIES.reduce((sum, activity) => sum + rowActivities[activity], 0);
    return { requirement, byActivity: rowActivities, total };
  });
  const total = ACTIVITIES.reduce((sum, activity) => sum + byActivity[activity], 0);
  return { rows, byActivity, total };
}
