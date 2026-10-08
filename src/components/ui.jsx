import { phases } from "../mockData.js";
const paths = {
  projects: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  general: "M5 4h14v17H5z M9 8h6 M9 12h6 M9 16h3",
  requirements: "M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01",
  effort: "M12 8v4l3 2 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
  totals: "M5 20V12 M12 20V4 M19 20V8 M2 21h20",
  plus: "M12 5v14 M5 12h14",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5",
  moon: "M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10",
  system: "M3 4h18v13H3z M8 21h8 M12 17v4",
  arrow: "M9 5l7 7-7 7",
  "panel-collapse": "M3 4h18v16H3z M9 4v16 M16 9l-3 3 3 3",
  "panel-expand": "M3 4h18v16H3z M9 4v16 M13 9l3 3-3 3",
};
export function Icon({ name, size = 17 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function PlaceholderButton({ children }) {
  return (
    <button
      className="btn btn-secondary"
      disabled
      title="Placeholder for the team to implement"
    >
      {children}
    </button>
  );
}
export function PageHeading({ title, subtitle, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
export function PhaseBar({ hours, total }) {
  return (
    <div
      className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-border"
      role="img"
      aria-label={phases
        .map((p, i) => `${p.label}: ${hours[i]} hours`)
        .join(", ")}
    >
      {phases.map((p, i) => (
        <div
          key={p.key}
          style={{
            backgroundColor: p.color,
            width: `${(hours[i] / total) * 100}%`,
          }}
        />
      ))}
    </div>
  );
}
export function PhaseLegend() {
  return (
    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-muted">
      {phases.map((p) => (
        <span key={p.key} className="flex items-center gap-1.5">
          <i
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: p.color }}
          />
          {p.label}
        </span>
      ))}
    </div>
  );
}
export function Status({ status }) {
  return (
    <span className={`status status-${status.toLowerCase()}`}>
      {status === "Open" ? "◉" : "◷"} {status}
    </span>
  );
}
export function Avatar({ name }) {
  return (
    <span
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[10px] font-semibold text-accent"
      aria-hidden="true"
    >
      {name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}
