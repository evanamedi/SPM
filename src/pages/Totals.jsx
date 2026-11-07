import { PageHeading } from "../components/ui.jsx";
import { ACTIVITIES } from "../domain/constants.js";
import { calculateEffortTotals, formatHours } from "../domain/calculations.js";

const activityName = (activity) => typeof activity === "string" ? activity : activity.name ?? activity.label;

export default function Totals({ project }) {
  const totals = calculateEffortTotals(project);
  const requirements = project.requirements ?? [];
  return <>
    <PageHeading title="Effort totals" subtitle={`Calculated effort for ${project.name}.`} />
    <section className="card mb-5">
      <p className="label">Total project effort</p>
      <p className="mt-2 text-4xl font-semibold tracking-tight">{formatHours(totals.total)} <span className="text-xs font-normal text-muted">person-hours</span></p>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">{ACTIVITIES.map((activity) => { const name = activityName(activity); return <div key={name}><p className="text-xs text-muted">{name}</p><p className="mt-1 font-medium tabular-nums">{formatHours(totals.byActivity[name])} h</p></div>; })}</div>
    </section>
    <section className="card overflow-x-auto p-0" aria-label="Effort totals by requirement">
      {requirements.length === 0 ? <p className="p-5 text-sm text-muted">No requirements yet. Total effort is {formatHours(totals.total)} hours.</p> : <table className="data-table min-w-[900px]"><thead><tr><th>Requirement</th>{ACTIVITIES.map((activity) => <th className="text-right" key={activityName(activity)}>{activityName(activity)}</th>)}<th className="text-right">Total</th></tr></thead><tbody>{totals.rows.map((row) => <tr key={row.requirement.id}><td><span className="font-medium">{row.requirement.identifier}</span><p className="mt-1 text-xs text-muted">{row.requirement.description}</p></td>{ACTIVITIES.map((activity) => <td className="text-right tabular-nums" key={activityName(activity)}>{formatHours(row.byActivity[activityName(activity)])}</td>)}<td className="text-right font-semibold tabular-nums">{formatHours(row.total)}</td></tr>)}</tbody><tfoot><tr><td className="font-semibold">Total</td>{ACTIVITIES.map((activity) => <td className="text-right font-semibold tabular-nums" key={activityName(activity)}>{formatHours(totals.byActivity[activityName(activity)])}</td>)}<td className="text-right font-semibold tabular-nums">{formatHours(totals.total)}</td></tr></tfoot></table>}
    </section>
  </>;
}
