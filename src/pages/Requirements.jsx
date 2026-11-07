import { useRef, useState } from "react";
import { Icon, PageHeading } from "../components/ui.jsx";
import { validateRequirementDraft } from "../domain/requirementValidation.js";

const emptyDraft = { identifier: "", type: "", description: "" };
const fields = [
  ["identifier", "Identifier"],
  ["type", "Type"],
  ["description", "Description"],
];

function RequirementFields({ draft, errors, onChange, prefix }) {
  return fields.map(([field, label]) => {
    const errorId = `${prefix}-${field}-error`;
    const common = {
      id: `${prefix}-${field}`,
      name: field,
      value: draft[field],
      onChange: (event) => onChange(field, event.target.value),
      "aria-invalid": Boolean(errors[field]),
      "aria-describedby": errors[field] ? errorId : undefined,
    };
    return (
      <label className="grid min-w-0 gap-1.5" key={field} htmlFor={common.id}>
        <span className="label">{label} <span aria-hidden="true">*</span></span>
        {/* Keep the initial type empty so users must make the classification explicitly. */}
        {field === "type" ? (
          <select className="input" {...common}>
            <option value="">Select a type</option>
            <option value="Functional">Functional</option>
            <option value="Non-functional">Non-functional</option>
          </select>
        ) : field === "description" ? (
          <textarea className="input min-h-11" rows="2" {...common} />
        ) : (
          <input className="input" {...common} />
        )}
        {errors[field] && <span id={errorId} className="text-xs text-danger" role="alert">{errors[field]}</span>}
      </label>
    );
  });
}

export default function Requirements({ project, onAdd, onUpdate, onDelete }) {
  const deleteDialog = useRef(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(emptyDraft);
  const [editErrors, setEditErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const requirements = project.requirements ?? [];

  function changeDraft(setter, field, value, currentErrors, setCurrentErrors) {
    setter((current) => ({ ...current, [field]: value }));
    if (currentErrors[field]) setCurrentErrors((current) => ({ ...current, [field]: "" }));
  }
  function addRequirement(event) {
    event.preventDefault();
    const result = validateRequirementDraft(draft, requirements);
    setErrors(result.errors);
    // Keep every entered value in place when validation fails so the user can correct it.
    if (Object.values(result.errors).some(Boolean)) return;
    if (onAdd?.(result.requirement)) {
      setDraft(emptyDraft);
      setErrors({});
    }
  }
  function beginEdit(requirement) {
    setEditingId(requirement.id);
    setEditDraft({ identifier: requirement.identifier, type: requirement.type, description: requirement.description });
    setEditErrors({});
  }
  function cancelEdit() { setEditingId(null); setEditDraft(emptyDraft); setEditErrors({}); }
  function saveEdit(event) {
    event.preventDefault();
    const result = validateRequirementDraft(editDraft, requirements, editingId);
    setEditErrors(result.errors);
    // Failed edits stay open with their draft; a successful update replaces the saved row.
    if (Object.values(result.errors).some(Boolean)) return;
    if (onUpdate?.(editingId, result.requirement)) cancelEdit();
  }
  function confirmDelete() {
    if (deleting && onDelete) {
      onDelete(deleting.id);
      deleteDialog.current?.close();
      setDeleting(null);
    }
  }
  // Effort links use the immutable requirement ID, so a visible identifier rename does not break this warning.
  const linkedEffort = deleting?.efforts ?? [];
  const linkedHours = linkedEffort.reduce((sum, effort) => sum + (Number(effort.hours) || 0), 0);

  return <>
    <PageHeading title="Requirements" subtitle={`Requirements for ${project.name}.`} />
    <section className="card mb-6" aria-labelledby="add-requirement-title">
      <h2 id="add-requirement-title" className="section-title">Add requirement</h2>
      <form className="mt-5 grid gap-4 md:grid-cols-3" onSubmit={addRequirement} noValidate>
        <RequirementFields draft={draft} errors={errors} prefix="new-requirement" onChange={(field, value) => changeDraft(setDraft, field, value, errors, setErrors)} />
        <div className="md:col-span-3 flex justify-end">
          <button className="btn btn-primary" type="submit"><Icon name="plus" /> Add requirement</button>
        </div>
      </form>
    </section>
    <section className="card overflow-x-auto p-0" aria-label="Project requirements">
      {requirements.length === 0 ? (
        <p className="p-6 text-sm text-muted">No requirements yet. Add one above to get started.</p>
      ) : <table className="data-table min-w-[680px]">
        <thead><tr><th>Identifier</th><th>Type</th><th>Description</th><th className="text-right">Actions</th></tr></thead>
        {/* Editing uses a separate draft; Cancel leaves the saved record unchanged. */}
        <tbody>{requirements.map((requirement) => editingId === requirement.id ? (
          <tr key={requirement.id}><td colSpan="4">
            <form className="grid gap-4 md:grid-cols-3" onSubmit={saveEdit} noValidate>
              <RequirementFields draft={editDraft} errors={editErrors} prefix={`edit-${requirement.id}`} onChange={(field, value) => changeDraft(setEditDraft, field, value, editErrors, setEditErrors)} />
              <div className="md:col-span-3 flex justify-end gap-2">
                <button className="btn btn-secondary" type="button" onClick={cancelEdit}>Cancel</button>
                <button className="btn btn-primary" type="submit">Save</button>
              </div>
            </form>
          </td></tr>
        ) : <tr key={requirement.id}>
          <td className="font-medium">{requirement.identifier}</td>
          <td className="text-xs text-muted">{requirement.type}</td>
          <td className="whitespace-pre-wrap">{requirement.description}</td>
          <td><div className="flex justify-end gap-2">
            <button className="btn btn-secondary" type="button" onClick={() => beginEdit(requirement)} aria-label={`Edit ${requirement.identifier}`}>Edit</button>
            <button className="btn btn-danger" type="button" onClick={() => { setDeleting({ ...requirement, efforts: project.efforts?.filter((item) => item.requirementId === requirement.id) ?? [] }); deleteDialog.current?.showModal(); }} aria-label={`Delete ${requirement.identifier}`}>Delete</button>
          </div></td>
        </tr>)}</tbody>
      </table>}
    </section>
    <dialog ref={deleteDialog} className="modal" aria-labelledby="delete-requirement-title" onCancel={() => setDeleting(null)}>
      <h2 id="delete-requirement-title" className="section-title">Delete requirement?</h2>
      <p className="mt-3 text-sm leading-relaxed text-secondary">Delete <strong>{deleting?.identifier}</strong>? This will also remove {linkedEffort.length} linked effort {linkedEffort.length === 1 ? "entry" : "entries"}, totaling {linkedHours.toFixed(2)} hours.</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn btn-secondary" type="button" autoFocus onClick={() => { deleteDialog.current?.close(); setDeleting(null); }}>Cancel</button>
        <button className="btn btn-danger" type="button" onClick={confirmDelete}>Delete requirement</button>
      </div>
    </dialog>
  </>;
}
