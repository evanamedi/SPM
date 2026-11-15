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

// Calculate the maximum activity hours based on the number of project team members.
// The default of 1 preserves existing behavior for any older direct validation calls that haven't yet been updated to pass a team size
export function getEffortLimit(period, teamSize = 1) {
  const hoursPerMember = period === "Daily" ? 24 : 168;

  return hoursPerMember * teamSize;
}

// Returns the date of the week containing te reporting date.
// Allows weekly entries to be grouped consistently from Mondat thru Sunday
function getWeekStart(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  // Convert Sunday-based day to index to Mondat-based offset
  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);

  return date.toISOString().slice(0, 10);
}

// Calculate existing hours fot the same activity and reporting period
// excludeId is used when editing so the curent entry is not counted twice.
function getExistingActivityHours(efforts, {date, period, activity, excludeId = null}) {
  const targetWeek = period === "Weekly" ? getWeekStart(date) : null;

  return efforts.reduce((total, effort) => {
    // Ignore the entry currently being edited
    if(effort.id === excludeId) return total;

    // Only entries for the same activity and reporting period count
    if (effort.activity !== activity || effort.period !== period) return total;

    const samePeriod = period === "Daily" ? effort.date === date :
     getWeekStart(effort.date) === targetWeek;

    // Ignore invalid saved dates rather than attempting to group them into a week.
    if (!isValidEffortDate(effort.date)) return total;

     return samePeriod ? total + Number(effort.hours) : total;
  }, 0);
}

// Update function decalaration to accept 3 parameters to access effort entries t check limits
export function validateEffortDraft(
  draft = {}, 
  requirements = [], 
  existingEfforts = [],
  teamSize = 1,
) {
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
    //if (!result.blank && !result.error) entries.push({ requirementId, date, period, activity, hours: result.value });
    
    // checks entry against existing total activity (allows 24hrs daily and 168 weekly hours)
    if(!result.blank && !result.error) {
      // Apply the activity-specific limit only when the date and period are valid.
      if(errors.date === "" && errors.period === "") {
        const limit = getEffortLimit(period, teamSize);

        // Include previously saved hours for this activity and reporting period.
        const existingHours = getExistingActivityHours(existingEfforts, {
          date,
          period,
          activity,
        });

        // Reject the new entry if its addition would exceed the reporting-period limit.
        if(existingHours + result.value > limit) {
          errors[activity] = teamSize == 0
          ? "Add at least one team member in General settings before logging effort."
          : 
          `${activity} hours cannot exceed ${limit} hours per ${period.toLocaleLowerCase()} reporting period.`;
        }
      }

      if(!errors[activity]) {
        entries.push({requirementId, date, period, activity, hours: result.value });
      }
    }
  }
  if (!populated) errors.hours = "Enter hours for at least one activity.";
  return { entries: Object.values(errors).some(Boolean) ? [] : entries, errors };
}

// Limit hours on edit
export function validateEffortEdit(
  draft = {}, 
  existingEfforts = [], 
  excludeId = null,
  teamSize = 1,
) {
  const date = draft.date;
  const activity = String(draft.activity ?? "");
  const hours = validateHours(draft.hours);
  const errors = {
    date: isValidEffortDate(date) ? "" : "Enter a valid reporting date.",
    activity: ACTIVITIES.includes(activity) ? "" : "Choose a valid activity.",
    hours: hours.blank ? "Enter hours." : hours.error,
  };
  
  
  // Validate the updated hours against the remaining entries in the same period.
  // The current entry is excluded because its replacement hours are being evaluated.
  if(!errors.date && !errors.activity && !errors.hours && PERIODS.includes(draft.period)) {
    const limit = getEffortLimit(draft.period, teamSize);

    const existingHours = getExistingActivityHours(existingEfforts, {
      date,
      period: draft.period,
      activity,
      excludeId,
    });

    if(existingHours + hours.value > limit) {
      errors.hours = teamSize === 0
      ? "Add at least one team member in General settings before logging effort."
      : `${activity} hours cannot exceed ${limit} hours per ${draft.period.toLowerCase()} reporting period.`;
    }
  }


  return {
    entry: Object.values(errors).some(Boolean)
  ? null
  : { date, period: draft.period, activity, hours: hours.value },
  errors,
  };
}
