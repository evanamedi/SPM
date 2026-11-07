import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Avatar, Icon, PageHeading } from "../components/ui.jsx";
import { validateProjectDraft } from "../domain/projectValidation.js";

const blankDraft = { name: "", description: "", owner: "" };

export default function Projects({ projects = [], onCreate, onUpdate, onDelete }) {
  const formDialog = useRef(null);
  const deleteDialog = useRef(null);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(blankDraft);
  const [nameError, setNameError] = useState("");
  const [deleting, setDeleting] = useState(null);

  function openForm(project = null) {
    setEditing(project);
    setDraft(project
      ? { name: project.name, description: project.description, owner: project.owner }
      : blankDraft);
    setNameError("");
    formDialog.current?.showModal();
  }

  function closeForm() {
    formDialog.current?.close();
    setNameError("");
  }

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
    if (field === "name" && nameError) setNameError("");
  }

  function saveProject(event) {
    event.preventDefault();
    const { project: details, errors } = validateProjectDraft(draft);
    if (errors.name) {
      setNameError(errors.name);
      return;
    }
    const saved = editing
      ? onUpdate?.(editing.id, details)
      : onCreate?.(details);
    if (saved) closeForm();
  }

  function askDelete(project) {
    setDeleting(project);
    deleteDialog.current?.showModal();
  }

  function confirmDelete() {
    if (deleting) {
      onDelete?.(deleting.id);
      deleteDialog.current?.close();
      setDeleting(null);
    }
  }

  // Dashboard heading and create action.
  return (
    <>
      <PageHeading title="Projects" subtitle="Manage your projects for this session.">
        <button className="btn btn-primary" type="button" onClick={() => openForm()}>
          <Icon name="plus" /> New project
        </button>
      </PageHeading>

      {/* Empty state or the current session's project cards. */}
      {projects.length === 0 ? (
        <section className="card py-12 text-center" aria-labelledby="empty-projects-title">
          <h2 id="empty-projects-title" className="section-title">No projects yet</h2>
          <p className="mt-2 text-sm text-muted">Create a project to get started.</p>
          <button className="btn btn-primary mt-5" type="button" onClick={() => openForm()}>
            <Icon name="plus" /> New project
          </button>
        </section>
      ) : (
        <ul className="grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <li key={project.id} className="card flex flex-col">
              <Link to={`/projects/${project.id}`} className="flex min-h-11 items-center justify-between gap-3 text-base font-semibold hover:text-accent">
                <span className="break-words">{project.name}</span>
                <Icon name="arrow" />
              </Link>
              {project.description && (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-secondary">{project.description}</p>
              )}
              {project.owner && (
                <div className="mt-5 flex items-center gap-2 text-xs text-secondary">
                  <Avatar name={project.owner} />
                  <span>{project.owner}</span>
                </div>
              )}
              <div className="mt-auto flex justify-end gap-2 pt-4">
                <button className="btn btn-secondary" type="button" onClick={() => openForm(project)} aria-label={`Edit ${project.name}`}>Edit</button>
                <button className="btn btn-danger" type="button" onClick={() => askDelete(project)} aria-label={`Delete ${project.name}`}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Create and edit dialog; failed name validation keeps all draft fields. */}
      <dialog ref={formDialog} className="modal" aria-labelledby="project-form-title" onCancel={() => setNameError("")}>
        <form onSubmit={saveProject} noValidate>
          <h2 id="project-form-title" className="section-title">{editing ? "Edit project" : "New project"}</h2>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-1.5">
              <span className="label">Project name <span aria-hidden="true">*</span></span>
              <input className="input" autoFocus required name="name" value={draft.name} onChange={(event) => updateDraft("name", event.target.value)} aria-invalid={Boolean(nameError)} aria-describedby={nameError ? "project-name-error" : undefined} />
              {nameError && <span className="text-xs text-danger" id="project-name-error" role="alert">{nameError}</span>}
            </label>
            <label className="grid gap-1.5">
              <span className="label">Description</span>
              <textarea className="input min-h-24" name="description" value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} />
            </label>
            <label className="grid gap-1.5">
              <span className="label">Owner / manager</span>
              <input className="input" name="owner" value={draft.owner} onChange={(event) => updateDraft("owner", event.target.value)} />
            </label>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <button className="btn btn-secondary" type="button" onClick={closeForm}>Cancel</button>
            <button className="btn btn-primary" type="submit">Save</button>
          </div>
        </form>
      </dialog>

      {/* Destructive action requires an explicit confirmation; Cancel is first and safe by default. */}
      <dialog ref={deleteDialog} className="modal" aria-labelledby="delete-project-title" onCancel={() => setDeleting(null)}>
        <h2 id="delete-project-title" className="section-title">Delete project?</h2>
        <p className="mt-3 text-sm leading-relaxed text-secondary">
          Delete <strong>{deleting?.name}</strong> and its members, risks, requirements, and effort entries?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn btn-secondary" type="button" autoFocus onClick={() => { deleteDialog.current?.close(); setDeleting(null); }}>Cancel</button>
          <button className="btn btn-danger" type="button" onClick={confirmDelete}>Delete project</button>
        </div>
      </dialog>
    </>
  );
}
