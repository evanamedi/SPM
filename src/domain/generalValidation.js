import { riskStatuses } from "./constants.js";

export function validateMemberDraft(draft) {
  const member = { name: String(draft?.name ?? "").trim() };
  return {
    member,
    errors: { name: member.name ? "" : "Enter a member name." },
  };
}

export function validateRiskDraft(draft) {
  const risk = {
    description: String(draft?.description ?? "").trim(),
    status: String(draft?.status ?? "").trim(),
  };
  return {
    risk,
    errors: {
      description: risk.description ? "" : "Enter a risk description.",
      status: riskStatuses.includes(risk.status) ? "" : "Choose a valid risk status.",
    },
  };
}
