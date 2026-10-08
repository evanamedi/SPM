import { phases, project } from "../mockData.js";
import { PageHeading, PhaseBar, PhaseLegend } from "../components/ui.jsx";
export default function Totals() {
  return (
    <>
      <PageHeading
        title="Effort totals"
        subtitle="Summary layout using fixed example hours."
      />
      <section className="card mb-5">
        <p className="label">Sample total effort</p>
        <p className="mt-2 text-4xl font-semibold tracking-tight">
          30{" "}
          <span className="text-xs font-normal text-muted">person-hours</span>
        </p>
        <PhaseBar hours={phases.map((p) => p.hours)} total={30} />
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {phases.map((p) => (
            <div key={p.key}>
              <p className="text-xs text-muted">{p.short}</p>
              <p className="mt-1 font-medium tabular-nums">{p.hours} h</p>
            </div>
          ))}
        </div>
      </section>
      <div className="card hidden overflow-x-auto p-0 md:block">
        <table className="data-table min-w-[780px]">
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
                {r.hours.map((hours, i) => (
                  <td className="text-right tabular-nums" key={phases[i].key}>
                    {hours}
                  </td>
                ))}
                <td className="text-right font-semibold tabular-nums">
                  {r.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {project.requirements.map((r) => (
          <section className="card" key={r.id}>
            <div className="flex justify-between gap-3">
              <span className="id-chip">{r.id}</span>
              <strong>{r.total} h</strong>
            </div>
            <p className="mt-3 text-sm">{r.description}</p>
            <PhaseBar hours={r.hours} total={r.total} />
          </section>
        ))}
      </div>
      <PhaseLegend />
    </>
  );
}
