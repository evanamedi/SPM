import { useEffect, useRef, useState } from "react";
import { Avatar, Icon, PageHeading, Status } from "../components/ui.jsx";
import { riskStatuses } from "../domain/constants.js";
import { validateProjectDraft } from "../domain/projectValidation.js";
import { validateMemberDraft, validateRiskDraft } from "../domain/generalValidation.js";

const emptyDetails = { name: "", description: "", owner: "" };

export default function General({ project, onUpdate, onAddMember, onUpdateMember, onRemoveMember, onAddRisk, onUpdateRisk }) {
  const detailsDialog = useRef(null);
  const [details, setDetails] = useState(emptyDetails);
  const [detailsErrors, setDetailsErrors] = useState({});
  const [memberDraft, setMemberDraft] = useState("");
  const [memberError, setMemberError] = useState("");
  const [editingMember, setEditingMember] = useState(null);
  const [memberEditDraft, setMemberEditDraft] = useState("");
  const [memberEditError, setMemberEditError] = useState("");
  const [riskDraft, setRiskDraft] = useState({ description: "", status: "Open" });
  const [riskErrors, setRiskErrors] = useState({});
  const [editingRisk, setEditingRisk] = useState(null);
  const [riskEditDraft, setRiskEditDraft] = useState({ description: "", status: "Open" });
  const [riskEditErrors, setRiskEditErrors] = useState({});

  useEffect(() => {
    detailsDialog.current?.close();
    setDetailsErrors({});
    setEditingMember(null);
    setEditingRisk(null);
    setMemberDraft("");
    setMemberError("");
    setMemberEditError("");
    setRiskDraft({ description: "", status: "Open" });
    setRiskErrors({});
    setRiskEditErrors({});
  }, [project.id]);

  function openDetails() {
    setDetails({ name: project.name, description: project.description, owner: project.owner });
    setDetailsErrors({});
    detailsDialog.current?.showModal();
  }
  function saveDetails(event) {
    event.preventDefault();
    const { project: normalized, errors } = validateProjectDraft(details);
    setDetailsErrors(errors);
    if (Object.keys(errors).length) return;
    if (onUpdate?.(project.id, normalized)) detailsDialog.current?.close();
  }
  function addMember(event) {
    event.preventDefault();
    const { member, errors } = validateMemberDraft({ name: memberDraft });
    setMemberError(errors.name || "");
    if (Object.values(errors).some(Boolean)) return;
    if (onAddMember?.(project.id, member)) setMemberDraft("");
  }
  function saveMember(event, id) {
    event.preventDefault();
    const { member, errors } = validateMemberDraft({ name: memberEditDraft });
    setMemberEditError(errors.name || "");
    if (Object.values(errors).some(Boolean)) return;
    if (onUpdateMember?.(project.id, id, member)) setEditingMember(null);
  }
  function addRisk(event) {
    event.preventDefault();
    const { risk, errors } = validateRiskDraft(riskDraft);
    setRiskErrors(errors);
    if (Object.values(errors).some(Boolean)) return;
    if (onAddRisk?.(project.id, risk)) setRiskDraft({ description: "", status: "Open" });
  }
  function saveRisk(event, id) {
    event.preventDefault();
    const { risk, errors } = validateRiskDraft(riskEditDraft);
    setRiskEditErrors(errors);
    if (Object.values(errors).some(Boolean)) return;
    if (onUpdateRisk?.(project.id, id, risk)) setEditingRisk(null);
  }

  return (
    <>
      <PageHeading
        title={project.name}
        subtitle="Project details, team members and risks."
      />

      <section className="card mb-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="section-title">Project details</h2>
          <button className="btn btn-secondary" type="button" onClick={openDetails}>
            Edit details
          </button>
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div>
            <p className="label">Description</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-secondary">
              {project.description || "No description added yet."}
            </p>
          </div>
          <div>
            <p className="label">Owner / project manager</p>
            {project.owner ? (
              <span className="mt-2 flex items-center gap-2">
                <Avatar name={project.owner} />
                {project.owner}
              </span>
            ) : (
              <p className="mt-2 text-sm text-muted">No owner added yet.</p>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <section className="card" aria-labelledby="members-title">
          <h2 id="members-title" className="section-title">Team members</h2>
          <ul className="my-4 divide-y divide-border">
            {project.members.map((member) => (
              <li className="py-3" key={member.id}>
                {editingMember === member.id ? (
                  <form
                    className="flex flex-wrap items-end gap-2"
                    onSubmit={(event) => saveMember(event, member.id)}
                  >
                    <label className="grid min-w-0 flex-1 gap-1.5">
                      <span className="label">Member name</span>
                      <input
                        className="input"
                        autoFocus
                        value={memberEditDraft}
                        onChange={(event) => {
                          setMemberEditDraft(event.target.value);
                          setMemberEditError("");
                        }}
                        aria-invalid={Boolean(memberEditError)}
                        aria-describedby={memberEditError ? `member-edit-error-${member.id}` : undefined}
                      />
                      {memberEditError && (
                        <span id={`member-edit-error-${member.id}`} role="alert" className="text-xs text-danger">
                          {memberEditError}
                        </span>
                      )}
                    </label>
                    <button className="btn btn-primary" type="submit">Save</button>
                    <button className="btn btn-secondary" type="button" onClick={() => setEditingMember(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <Avatar name={member.name} />
                    <span className="min-w-0 flex-1">{member.name}</span>
                    <button
                      className="btn btn-secondary"
                      type="button"
                      onClick={() => {
                        setEditingMember(member.id);
                        setMemberEditDraft(member.name);
                        setMemberEditError("");
                      }}
                      aria-label={`Edit ${member.name}`}
                    >Edit</button>
                    <button
                      className="btn btn-danger"
                      type="button"
                      onClick={() => onRemoveMember?.(project.id, member.id)}
                      aria-label={`Remove ${member.name}`}
                    >Remove</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {project.members.length === 0 && (
            <p className="my-4 text-sm text-muted">No team members yet.</p>
          )}
          <form className="grid gap-2 sm:grid-cols-[1fr_auto]" onSubmit={addMember}>
            <label className="grid gap-1.5">
              <span className="label">Add team member</span>
              <input
                className="input"
                value={memberDraft}
                onChange={(event) => {
                  setMemberDraft(event.target.value);
                  setMemberError("");
                }}
                aria-invalid={Boolean(memberError)}
                aria-describedby={memberError ? "member-add-error" : undefined}
              />
              {memberError && <span id="member-add-error" role="alert" className="text-xs text-danger">{memberError}</span>}
            </label>
            <button className="btn btn-secondary self-end" type="submit">
              <Icon name="plus" />Add member
            </button>
          </form>
        </section>

        <section className="card" aria-labelledby="risks-title">
          <h2 id="risks-title" className="section-title">Risks</h2>
          <ul className="mt-4 divide-y divide-border">
            {project.risks.map((risk) => (
              <li className="py-4" key={risk.id}>
                {editingRisk === risk.id ? (
                  <form className="grid gap-3" onSubmit={(event) => saveRisk(event, risk.id)}>
                    <label className="grid gap-1.5">
                      <span className="label">Risk description</span>
                      <textarea
                        className="input min-h-20"
                        value={riskEditDraft.description}
                        onChange={(event) => {
                          setRiskEditDraft((draft) => ({ ...draft, description: event.target.value }));
                          setRiskEditErrors((errors) => ({ ...errors, description: "" }));
                        }}
                        aria-invalid={Boolean(riskEditErrors.description)}
                        aria-describedby={riskEditErrors.description ? `risk-edit-description-${risk.id}` : undefined}
                      />
                      {riskEditErrors.description && (
                        <span id={`risk-edit-description-${risk.id}`} role="alert" className="text-xs text-danger">
                          {riskEditErrors.description}
                        </span>
                      )}
                    </label>
                    <label className="grid gap-1.5">
                      <span className="label">Status</span>
                      <select
                        id={`risk-edit-status-${risk.id}`}
                        className="input"
                        value={riskEditDraft.status}
                        onChange={(event) => {
                          setRiskEditDraft((draft) => ({ ...draft, status: event.target.value }));
                          setRiskEditErrors((errors) => ({ ...errors, status: "" }));
                        }}
                        aria-invalid={Boolean(riskEditErrors.status)}
                        aria-describedby={riskEditErrors.status ? `risk-edit-status-error-${risk.id}` : undefined}
                      >
                        {riskStatuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                      {riskEditErrors.status && (
                        <span id={`risk-edit-status-error-${risk.id}`} role="alert" className="text-xs text-danger">
                          {riskEditErrors.status}
                        </span>
                      )}
                    </label>
                    <div className="flex justify-end gap-2">
                      <button className="btn btn-secondary" type="button" onClick={() => setEditingRisk(null)}>Cancel</button>
                      <button className="btn btn-primary" type="submit">Save risk</button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-secondary">{risk.description}</p>
                      <div className="mt-2"><Status status={risk.status} /></div>
                    </div>
                    <button
                      className="btn btn-secondary"
                      type="button"
                      onClick={() => {
                        setEditingRisk(risk.id);
                        setRiskEditDraft({ description: risk.description, status: risk.status });
                        setRiskEditErrors({});
                      }}
                      aria-label={`Edit risk: ${risk.description}`}
                    >Edit</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {project.risks.length === 0 && <p className="mt-4 text-sm text-muted">No risks yet.</p>}

          <form className="mt-5 grid gap-3 border-t border-border pt-4" onSubmit={addRisk}>
            <h3 className="text-sm font-semibold">Add risk</h3>
            <label className="grid gap-1.5">
              <span className="label">Risk description</span>
              <textarea
                className="input min-h-20"
                value={riskDraft.description}
                onChange={(event) => {
                  setRiskDraft((draft) => ({ ...draft, description: event.target.value }));
                  setRiskErrors((errors) => ({ ...errors, description: "" }));
                }}
                aria-invalid={Boolean(riskErrors.description)}
                aria-describedby={riskErrors.description ? "risk-add-description-error" : undefined}
              />
              {riskErrors.description && <span id="risk-add-description-error" role="alert" className="text-xs text-danger">{riskErrors.description}</span>}
            </label>
            <label className="grid gap-1.5">
              <span className="label">Status</span>
              <select
                id="risk-add-status"
                className="input"
                value={riskDraft.status}
                onChange={(event) => {
                  setRiskDraft((draft) => ({ ...draft, status: event.target.value }));
                  setRiskErrors((errors) => ({ ...errors, status: "" }));
                }}
                aria-invalid={Boolean(riskErrors.status)}
                aria-describedby={riskErrors.status ? "risk-add-status-error" : undefined}
              >
                {riskStatuses.map((status) => <option key={status}>{status}</option>)}
              </select>
              {riskErrors.status && <span id="risk-add-status-error" role="alert" className="text-xs text-danger">{riskErrors.status}</span>}
            </label>
            <div>
              <button className="btn btn-secondary" type="submit"><Icon name="plus" />Add risk</button>
            </div>
          </form>
        </section>
      </div>

      <dialog
        ref={detailsDialog}
        className="modal"
        aria-labelledby="details-title"
        onCancel={() => setDetailsErrors({})}
      >
        <form onSubmit={saveDetails} noValidate>
          <h2 id="details-title" className="section-title">Edit project details</h2>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-1.5">
              <span className="label">Project name <span aria-hidden="true">*</span></span>
              <input
                className="input"
                autoFocus
                value={details.name}
                onChange={(event) => {
                  setDetails((draft) => ({ ...draft, name: event.target.value }));
                  setDetailsErrors((errors) => ({ ...errors, name: "" }));
                }}
                aria-invalid={Boolean(detailsErrors.name)}
                aria-describedby={detailsErrors.name ? "details-name-error" : undefined}
              />
              {detailsErrors.name && <span id="details-name-error" role="alert" className="text-xs text-danger">{detailsErrors.name}</span>}
            </label>
            <label className="grid gap-1.5">
              <span className="label">Description</span>
              <textarea
                className="input min-h-24"
                value={details.description}
                onChange={(event) => setDetails((draft) => ({ ...draft, description: event.target.value }))}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="label">Owner / manager</span>
              <input
                className="input"
                value={details.owner}
                onChange={(event) => setDetails((draft) => ({ ...draft, owner: event.target.value }))}
              />
            </label>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <button className="btn btn-secondary" type="button" onClick={() => detailsDialog.current?.close()}>Cancel</button>
            <button className="btn btn-primary" type="submit">Save</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
