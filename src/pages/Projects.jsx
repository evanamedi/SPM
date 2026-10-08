import { Link } from "react-router-dom";
import { project, phases } from "../mockData.js";
import {
  Avatar,
  Icon,
  PageHeading,
  PhaseBar,
  PhaseLegend,
  PlaceholderButton,
} from "../components/ui.jsx";
export default function Projects() {
  return (
    <>
      <PageHeading
        title="Projects"
        subtitle="Starting screen for the project management site."
      >
        <PlaceholderButton>
          <Icon name="plus" />
          New project
        </PlaceholderButton>
      </PageHeading>
      <article className="card">
        <Link
          to={`/projects/${project.id}`}
          className="flex min-h-11 items-center justify-between gap-3 text-base font-semibold hover:text-accent"
        >
          <span>{project.name}</span>
          <Icon name="arrow" />
        </Link>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
          {project.description}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-secondary">
          <span className="flex items-center gap-2">
            <Avatar name={project.owner} />
            {project.owner}
          </span>
          <span>3 requirements</span>
          <span>2 open risks</span>
          <strong>30 h</strong>
        </div>
        <PhaseBar hours={phases.map((p) => p.hours)} total={30} />
      </article>
      <PhaseLegend />
    </>
  );
}
