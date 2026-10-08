import { project } from "../mockData.js";
import { Icon, PageHeading, PlaceholderButton } from "../components/ui.jsx";
export default function Requirements() {
  return (
    <>
      <PageHeading
        title="Requirements"
        subtitle="Layout for functional and non-functional requirements."
      >
        <PlaceholderButton>
          <Icon name="plus" />
          Add requirement
        </PlaceholderButton>
      </PageHeading>
      <div className="card overflow-x-auto p-0">
        <table className="data-table">
          <thead>
            <tr>
              <th>Requirement</th>
              <th>Type</th>
              <th className="text-right">Sample effort</th>
            </tr>
          </thead>
          <tbody>
            {project.requirements.map((r) => (
              <tr key={r.id}>
                <td className="min-w-40">
                  <span className="id-chip">{r.id}</span>
                  <p className="mt-2 text-sm">{r.description}</p>
                </td>
                <td className="text-xs text-muted">{r.type}</td>
                <td className="text-right tabular-nums">{r.total} h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
