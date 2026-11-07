import { ACTIVITIES, PERIODS } from "./constants.js";

export function isValidEffortDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function validateHours(value) {
  if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) return { blank: true, value: null, error: "" };
  if (typeof value !== "string" && typeof value !== "number") return { blank: false, value: null, error: "Enter a finite number of hours greater than or equal to zero." };
  const hours = Number(value);
  return Number.isFinite(hours) && hours >= 0
    ? { blank: false, value: hours, error: "" }
    : { blank: false, value: null, error: "Enter a finite number of hours greater than or equal to zero." };
}

export function validateEffortDraft(draft = {}, requirements = []) {
  const requirementId = String(draft.requirementId ?? "");
  const requirement = requirements.find((item) => item.id === requirementId);
  const date = draft.date;
  const period = String(draft.period ?? "");
  const errors = {
    date: isValidEffortDate(date) ? "" : "Enter a valid reporting date.",
    period: PERIODS.includes(period) ? "" : "Choose Daily or Weekly.",
    requirementId: requirement ? "" : "Choose a requirement from this project.",
    hours: "",
  };
  const entries = [];
  let populated = 0;
  for (const activity of ACTIVITIES) {
    const result = validateHours(draft.hours?.[activity]);
    errors[activity] = result.error;
    if (!result.blank) populated += 1;
    if (result.error) errors.hours = "Correct the invalid activity hours.";
    if (!result.blank && !result.error) entries.push({ requirementId, date, period, activity, hours: result.value });
  }
  if (!populated) errors.hours = "Enter hours for at least one activity.";
  return { entries: Object.values(errors).some(Boolean) ? [] : entries, errors };
}

export function validateEffortEdit(draft = {}) {
  const date = draft.date;
  const activity = String(draft.activity ?? "");
  const hours = validateHours(draft.hours);
  const errors = {
    date: isValidEffortDate(date) ? "" : "Enter a valid reporting date.",
    activity: ACTIVITIES.includes(activity) ? "" : "Choose a valid activity.",
    hours: hours.blank ? "Enter hours." : hours.error,
  };
  return {
    entry: Object.values(errors).some(Boolean) ? null : { date, activity, hours: hours.value },
    errors,
  };
}
