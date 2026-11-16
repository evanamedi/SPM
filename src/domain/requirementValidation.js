const REQUIREMENT_TYPES = new Set(["Functional", "Non-functional"]);

// Requirement identifiers must begin with an alphabetic character.
const VALID_IDENTIFIER = /^[A-Za-z]/;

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

  // Check that the identifier starts with a letter.
  const validIdentifier = VALID_IDENTIFIER.test(requirement.identifier);

  return {
    requirement,
    errors: {
      identifier: !requirement.identifier
        ? "Enter a requirement identifier."
        : !validIdentifier
          ? "Requirement identifiers must start with a letter."
        : duplicate
          ? "This identifier is already used in this project."
          : "",
      type: REQUIREMENT_TYPES.has(requirement.type) ? "" : "Choose a valid requirement type.",
      description: requirement.description ? "" : "Enter a description.",
    },
  };
}
