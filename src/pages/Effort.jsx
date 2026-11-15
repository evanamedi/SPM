import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon, PageHeading } from "../components/ui.jsx";
import { ACTIVITIES, PERIODS } from "../domain/constants.js";
import { validateEffortDraft, validateEffortEdit } from "../domain/effortValidation.js";
import { formatHours } from "../domain/calculations.js";

const activityName = (activity) => activity;
const today = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; };
const blankDraft = () => ({ date: today(), period: "Daily", requirementId: "", hours: Object.fromEntries(ACTIVITIES.map((item) => [activityName(item), ""])) });

function ErrorText({ id, children }) { return children ? <span className="text-xs text-danger" id={id} role="alert">{children}</span> : null; }

export default function Effort({ project, onAdd, onUpdate, onDelete }) {
  const [draft, setDraft] = useState(blankDraft);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [editErrors, setEditErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const editDialog = useRef(null);
  const deleteDialog = useRef(null);
  const requirements = project.requirements ?? [];
  const teamSize = (project.members ?? []).length; // get team size for validation
  const efforts = [...(project.efforts ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  function save(event) {
    event.preventDefault();
    //const result = validateEffortDraft(draft, requirements);
    // Validate against existing entries to display cumulative-limit errors before saving.
    const result = validateEffortDraft(draft, requirements, efforts, teamSize);
    setErrors(result.errors);
    if (Object.values(result.errors).some(Boolean)) return;
    if (onAdd?.(draft)) { setDraft(blankDraft()); setErrors({}); }
  }
  function startEdit(entry) {
    setEditing(entry);
    //setEditDraft({ date: entry.date, activity: entry.activity, hours: String(entry.hours) });

    // Retain the entry's reporting period for validation during editing.
    setEditDraft ({
      date: entry.date,
      period: entry.period,
      activity: entry.activity,
      hours: String(entry.hours),
    });

    setEditErrors({}); editDialog.current?.showModal();
  }
  function saveEdit(event) {
    event.preventDefault();
    // const result = validateEffortEdit(editDraft);
    
    // Exclude the current entry when checking the updated activity total.
    const result = validateEffortEdit(editDraft, efforts, editing.id, teamSize);

    setEditErrors(result.errors);
    if (Object.values(result.errors).some(Boolean)) return;
    if (onUpdate?.(editing.id, result.entry)) { editDialog.current?.close(); setEditing(null); }
  }
  function confirmDelete() {
    if (!deleting) return;
    onDelete?.(deleting.id); deleteDialog.current?.close(); setDeleting(null);
  }

  return <>
    <PageHeading title="Log effort" subtitle={`Record person-hours for ${project.name}.`} />
    {requirements.length === 0 ? <section className="card"><p className="text-sm text-secondary">Add a requirement before logging effort.</p><Link className="btn btn-primary mt-4" to={`/projects/${project.id}/requirements`}>Go to Requirements</Link></section> : <>
      <section className="card mb-6" aria-labelledby="log-effort-title">
        <h2 id="log-effort-title" className="section-title">Add effort</h2>
        <form className="mt-5 grid gap-4 md:grid-cols-2" onSubmit={save} noValidate>
          <label className="grid gap-1.5"><span className="label">Reporting date *</span><input className="input" type="date" value={draft.date} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? "effort-date-error" : undefined} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /><ErrorText id="effort-date-error">{errors.date}</ErrorText></label>
          <label className="grid gap-1.5"><span className="label">Period *</span><select className="input" value={draft.period} aria-invalid={Boolean(errors.period)} onChange={(e) => setDraft({ ...draft, period: e.target.value })}>{PERIODS.map((period) => <option key={period} value={period}>{period}</option>)}</select><ErrorText>{errors.period}</ErrorText></label>
          <label className="grid gap-1.5 md:col-span-2"><span className="label">Requirement *</span><select className="input" value={draft.requirementId} aria-invalid={Boolean(errors.requirementId)} aria-describedby={errors.requirementId ? "effort-requirement-error" : undefined} onChange={(e) => setDraft({ ...draft, requirementId: e.target.value })}><option value="">Choose a requirement</option>{requirements.map((r) => <option key={r.id} value={r.id}>{r.identifier} — {r.description}</option>)}</select><ErrorText id="effort-requirement-error">{errors.requirementId}</ErrorText></label>
          {ACTIVITIES.map((activity) => { const name = activityName(activity); const errorId = `effort-${ACTIVITIES.indexOf(activity)}-error`; return <label key={name} className="grid gap-1.5"><span className="label">{name} hours</span><input className="input" type="text" inputMode="decimal" value={draft.hours[name]} aria-label={`${name} hours`} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? errorId : undefined} onChange={(e) => setDraft({ ...draft, hours: { ...draft.hours, [name]: e.target.value } })} /><ErrorText id={errorId}>{errors[name]}</ErrorText></label>; })}
          <ErrorText>{errors.hours}</ErrorText>
          <div className="md:col-span-2 flex justify-end"><button className="btn btn-primary" type="submit"><Icon name="plus" /> Save effort</button></div>
        </form>
      </section>
      <section className="card overflow-x-auto p-0" aria-label="Saved effort entries">
        <h2 className="section-title px-5 pt-5">Saved effort</h2>
        {efforts.length === 0 ? <p className="p-5 text-sm text-muted">No effort entries yet.</p> : <table className="data-table min-w-[760px]"><thead><tr><th>Date</th><th>Period</th><th>Requirement</th><th>Activity</th><th className="text-right">Hours</th><th className="text-right">Actions</th></tr></thead><tbody>{efforts.map((entry, index) => { const requirement = requirements.find((r) => r.id === entry.requirementId); return <tr key={entry.id}><td>{entry.date}</td><td>{entry.period}</td><td>{requirement?.identifier ?? "(removed requirement)"}</td><td>{entry.activity}</td><td className="text-right tabular-nums">{formatHours(entry.hours)}</td><td><div className="flex justify-end gap-2"><button className="btn btn-secondary" aria-label={`Edit effort ${index + 1}`} onClick={() => startEdit(entry)}>Edit</button><button className="btn btn-danger" aria-label={`Delete effort ${index + 1}`} onClick={() => { setDeleting(entry); deleteDialog.current?.showModal(); }}>Delete</button></div></td></tr>; })}</tbody></table>}
      </section>
    </>}
    <dialog ref={editDialog} className="modal" aria-labelledby="edit-effort-title" onCancel={() => { setEditing(null); setEditDraft({}); setEditErrors({}); }}>
      <h2 id="edit-effort-title" className="section-title">Edit effort</h2><form className="mt-4 grid gap-4" onSubmit={saveEdit} noValidate>
        <label className="grid gap-1.5"><span className="label">Reporting date</span><input className="input" type="date" value={editDraft.date ?? ""} aria-invalid={Boolean(editErrors.date)} aria-describedby={editErrors.date ? "edit-effort-date-error" : undefined} onChange={(e) => setEditDraft({ ...editDraft, date: e.target.value })} /><ErrorText id="edit-effort-date-error">{editErrors.date}</ErrorText></label>
        <label className="grid gap-1.5"><span className="label">Activity</span><select className="input" value={editDraft.activity ?? ""} aria-invalid={Boolean(editErrors.activity)} aria-describedby={editErrors.activity ? "edit-effort-activity-error" : undefined} onChange={(e) => setEditDraft({ ...editDraft, activity: e.target.value })}>{ACTIVITIES.map((a) => <option key={activityName(a)}>{activityName(a)}</option>)}</select><ErrorText id="edit-effort-activity-error">{editErrors.activity}</ErrorText></label>
        <label className="grid gap-1.5"><span className="label">Hours</span><input className="input" type="text" inputMode="decimal" value={editDraft.hours ?? ""} aria-invalid={Boolean(editErrors.hours)} aria-describedby={editErrors.hours ? "edit-effort-hours-error" : undefined} onChange={(e) => setEditDraft({ ...editDraft, hours: e.target.value })} /><ErrorText id="edit-effort-hours-error">{editErrors.hours}</ErrorText></label>
        <div className="flex justify-end gap-2"><button className="btn btn-secondary" type="button" onClick={() => { editDialog.current?.close(); setEditing(null); setEditDraft({}); setEditErrors({}); }}>Cancel</button><button className="btn btn-primary" type="submit">Save</button></div>
      </form>
    </dialog>
    <dialog ref={deleteDialog} className="modal" aria-labelledby="delete-effort-title" onCancel={() => setDeleting(null)}><h2 id="delete-effort-title" className="section-title">Delete effort?</h2><p className="mt-3 text-sm text-secondary">Delete the {deleting?.activity} entry for {deleting?.date} ({formatHours(deleting?.hours ?? 0)} hours)?</p><div className="mt-6 flex justify-end gap-2"><button className="btn btn-secondary" autoFocus onClick={() => { deleteDialog.current?.close(); setDeleting(null); }}>Cancel</button><button className="btn btn-danger" onClick={confirmDelete}>Delete effort</button></div></dialog>
  </>;
}
