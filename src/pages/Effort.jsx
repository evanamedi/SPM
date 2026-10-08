import { phases, project } from "../mockData.js";
import { PageHeading, PlaceholderButton } from "../components/ui.jsx";
export default function Effort() {
  const input = (r, p, i) => (
    <input
      className="hours-input"
      aria-label={`${r.id} ${p.label} hours`}
      value={r.hours[i]}
      readOnly
    />
  );
  return (
    <>
      <PageHeading
        title="Log effort"
        subtitle="Layout for daily or weekly person-hours by requirement and phase."
      />
      <div className="card mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-secondary">
          Example week: October 5-11, 2026
        </span>
        <strong className="tabular-nums">30 h</strong>
      </div>
      <div className="card hidden overflow-x-auto p-0 md:block">
        <table className="data-table min-w-[800px]">
          <thead>
            <tr>
              <th>Requirement</th>
              {phases.map((p) => (
                <th className="text-right" key={p.key}>
                  {p.short}
                </th>
              ))}
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {project.requirements.map((r) => (
              <tr key={r.id}>
                <td>
                  <span className="id-chip">{r.id}</span>
                  <p className="mt-2 text-xs">{r.description}</p>
                </td>
                {phases.map((p, i) => (
                  <td className="text-right" key={p.key}>
                    {input(r, p, i)}
                  </td>
                ))}
                <td className="text-right tabular-nums">{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {project.requirements.map((r) => (
          <section className="card" key={r.id}>
            <span className="id-chip">{r.id}</span>
            <p className="my-3 text-sm">{r.description}</p>
            <div className="grid grid-cols-2 gap-3">
              {phases.map((p, i) => (
                <label key={p.key} className="text-xs text-muted">
                  <span className="mb-2 block">{p.short}</span>
                  {input(r, p, i)}
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <PlaceholderButton>Save entries</PlaceholderButton>
      </div>
    </>
  );
}
