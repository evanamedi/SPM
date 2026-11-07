const REQUIREMENT_TYPES = new Set(["Functional", "Non-functional"]);

export function normalizeRequirementDraft(draft) {
  return {
    identifier: String(draft?.identifier ?? "").trim(),
    type: String(draft?.type ?? "").trim(),
    description: String(draft?.description ?? "").trim(),
  };
}

export function validateRequirementDraft(draft, requirements = [], editingId = null) {
  const requirement = normalizeRequirementDraft(draft);
  // Compare normalized, case-folded identifiers within this project's records; edits may keep their own identifier.
  const duplicate = requirements.some((item) =>
    item.id !== editingId &&
    String(item.identifier ?? "").trim().toLocaleLowerCase() === requirement.identifier.toLocaleLowerCase(),
  );
  return {
    requirement,
    errors: {
      identifier: !requirement.identifier
        ? "Enter a requirement identifier."
        : duplicate
          ? "This identifier is already used in this project."
          : "",
      type: REQUIREMENT_TYPES.has(requirement.type) ? "" : "Choose a valid requirement type.",
      description: requirement.description ? "" : "Enter a description.",
    },
  };
}
