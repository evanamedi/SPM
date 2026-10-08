import { project } from "../mockData.js";
import {
  Avatar,
  Icon,
  PageHeading,
  PlaceholderButton,
  Status,
} from "../components/ui.jsx";
export default function General() {
  return (
    <>
      <PageHeading
        title="General"
        subtitle="Project details, team members and risks."
      />
      <section className="card mb-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="section-title">Project details</h2>
          <PlaceholderButton>Edit details</PlaceholderButton>
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div>
            <p className="label">Description</p>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              {project.description}
            </p>
          </div>
          <div>
            <p className="label">Owner / project manager</p>
            <span className="mt-2 flex items-center gap-2">
              <Avatar name={project.owner} />
              {project.owner}
            </span>
          </div>
        </div>
      </section>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <section className="card">
          <h2 className="section-title">Team members</h2>
          <ul className="my-4 divide-y divide-border">
            {project.members.map((name) => (
              <li className="flex items-center gap-2 py-3" key={name}>
                <Avatar name={name} />
                <span className="flex-1">{name}</span>
              </li>
            ))}
          </ul>
          <PlaceholderButton>
            <Icon name="plus" />
            Add member
          </PlaceholderButton>
        </section>
        <section className="card">
          <div className="flex items-center justify-between gap-3">
            <h2 className="section-title">Risks</h2>
            <PlaceholderButton>
              <Icon name="plus" />
              Add risk
            </PlaceholderButton>
          </div>
          <ul className="mt-4 divide-y divide-border">
            {project.risks.map((risk, index) => (
              <li
                className="flex items-start justify-between gap-4 py-4"
                key={risk.description}
              >
                <div>
                  <span className="id-chip">R-{index + 1}</span>
                  <p className="mt-2 text-sm text-secondary">
                    {risk.description}
                  </p>
                </div>
                <Status status={risk.status} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
