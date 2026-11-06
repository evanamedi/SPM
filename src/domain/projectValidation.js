export function normalizeProjectDraft(draft) {
  return {
    name: String(draft?.name ?? "").trim(),
    description: String(draft?.description ?? "").trim(),
    owner: String(draft?.owner ?? "").trim(),
  };
}

export function validateProjectDraft(draft) {
  const project = normalizeProjectDraft(draft);
  return {
    project,
    errors: project.name ? {} : { name: "Enter a project name." },
  };
}
