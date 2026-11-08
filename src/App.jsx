import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Icon } from "./components/ui.jsx";
import ThemeControl from "./components/ThemeControl.jsx";
import { useAppState } from "./state/AppStateProvider.jsx";
import Projects from "./pages/Projects.jsx";
import General from "./pages/General.jsx";
import Requirements from "./pages/Requirements.jsx";
import Effort from "./pages/Effort.jsx";
import Totals from "./pages/Totals.jsx";

const sections = [
  ["general", "General", ""],
  ["requirements", "Requirements", "/requirements"],
  ["effort", "Log effort", "/effort"],
  ["totals", "Effort totals", "/totals"],
];
export default function App() {
  const { projects, createProject, updateProject, deleteProject, addRequirement, updateRequirement, deleteRequirement, addEffort, updateEffort, deleteEffort, addMember, updateMember, removeMember, addRisk, updateRisk } = useAppState();
  const [dark, setDark] = useState(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();
  const projectId = location.pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const project = projects.find((item) => item.id === projectId);
  const inProject = Boolean(project);
  const section = location.pathname.split("/")[3] || "general";
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  // Project links follow the selected session project, rather than a sample ID.
  const links = (mobile = false) =>
    sections.map(([key, label, suffix]) => (
      <Link
        key={key}
        to={`/projects/${project.id}${suffix}`}
        aria-current={section === key ? "page" : undefined}
        title={!mobile && sidebarCollapsed ? label : undefined}
        className={
          mobile
            ? `mobile-link ${section === key ? "text-accent" : "text-muted"}`
            : `nav-link ${sidebarCollapsed ? "nav-rail" : ""} ${section === key ? "nav-active" : ""}`
        }
      >
        <Icon name={key} />
        <span className={!mobile && sidebarCollapsed ? "sr-only" : undefined}>
          {mobile && key === "totals" ? "Totals" : label}
        </span>
      </Link>
    ));
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-surface focus:p-3"
        href="#main"
      >
        Skip to content
      </a>
      {/* Desktop project navigation and the persistent app shell. */}
      <aside
        id="primary-sidebar"
        className={`fixed inset-y-0 left-0 hidden flex-col border-r border-border bg-sidebar py-4 transition-[width] duration-200 motion-reduce:transition-none md:flex ${sidebarCollapsed ? "w-[72px] px-3" : "w-[232px] px-4"}`}
      >
        <Link
          to="/projects"
          className={`mb-8 flex min-h-11 items-center gap-2.5 ${sidebarCollapsed ? "justify-center" : "px-2"}`}
          aria-label="PMS home"
          title={sidebarCollapsed ? "PMS home" : undefined}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent">
            <Icon name="requirements" size={22} />
          </span>
          <span className={sidebarCollapsed ? "sr-only" : undefined}>
            <strong className="block text-sm">PMS</strong>
            <span className="text-[10px] text-muted">
              Project Management System
            </span>
          </span>
        </Link>
        <Link
          to="/projects"
          className={`nav-link ${sidebarCollapsed ? "nav-rail" : ""} ${!inProject ? "nav-active" : ""}`}
          aria-current={!inProject ? "page" : undefined}
          title={sidebarCollapsed ? "All projects" : undefined}
        >
          <Icon name="projects" />
          <span className={sidebarCollapsed ? "sr-only" : undefined}>
            All projects
          </span>
        </Link>
        {inProject && (
          <>
            {!sidebarCollapsed && (
              <>
                <p className="mt-7 mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted">
                  Project
                </p>
                <Link
                  to={`/projects/${project.id}`}
                  className="mb-4 rounded-lg border border-border bg-surface p-3 text-xs font-medium"
                >
                  {project.name}
                </Link>
              </>
            )}
            <nav
              aria-label="Project sections"
              className={
                sidebarCollapsed
                  ? "mt-6 space-y-2 border-t border-border pt-4"
                  : "space-y-1"
              }
            >
              {links()}
            </nav>
          </>
        )}
      </aside>
      <div
        className={`transition-[margin] duration-200 motion-reduce:transition-none ${sidebarCollapsed ? "md:ml-[72px]" : "md:ml-[232px]"}`}
      >
        <header className="flex min-h-16 items-center gap-3 border-b border-border bg-surface px-5 py-3 md:px-8">
          <button
            className="icon-btn hidden text-muted hover:text-ink md:flex"
            onClick={() => setSidebarCollapsed((value) => !value)}
            aria-label={
              sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!sidebarCollapsed}
            aria-controls="primary-sidebar"
          >
            <Icon
              name={sidebarCollapsed ? "panel-expand" : "panel-collapse"}
              size={20}
            />
          </button>
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-1 items-center gap-2 text-xs text-muted"
          >
            <Link to="/projects" className="shrink-0 hover:text-ink">
              All projects
            </Link>
            {inProject && (
              <>
                <Icon name="arrow" size={12} />
                <Link
                  to={`/projects/${project.id}`}
                  className="min-w-0 truncate hover:text-ink"
                >
                  {project.name}
                </Link>
                <span className="hidden shrink-0 items-center gap-2 sm:flex">
                  <Icon name="arrow" size={12} />
                  {sections.find((s) => s[0] === section)?.[1]}
                </span>
              </>
            )}
          </nav>
          <ThemeControl
            dark={dark}
            onToggle={() => setDark((value) => !value)}
          />
        </header>
        <main
          id="main"
          className="mx-auto max-w-[1320px] px-5 py-7 pb-28 md:p-8 md:pb-14"
        >
          {/* Pages receive the selected project's data and project-scoped mutations. */}
          <Routes>
            <Route path="/" element={<Navigate to="/projects" replace />} />
            <Route
              path="/projects"
              element={
                <Projects
                  projects={projects}
                  onCreate={createProject}
                  onUpdate={updateProject}
                  onDelete={deleteProject}
                />
              }
            />
            <Route
              path="/projects/:projectId"
              element={project ? <General project={project} onUpdate={updateProject} onAddMember={addMember} onUpdateMember={updateMember} onRemoveMember={removeMember} onAddRisk={addRisk} onUpdateRisk={updateRisk} /> : <Navigate to="/projects" replace />}
            />
            {/* Mutations stay bound to the project resolved from this route. */}
            <Route
              path="/projects/:projectId/requirements"
              element={project ? (
                <Requirements
                  project={project}
                  onAdd={(draft) => addRequirement(project.id, draft)}
                  onUpdate={(id, draft) => updateRequirement(project.id, id, draft)}
                  onDelete={(id) => deleteRequirement(project.id, id)}
                />
              ) : <Navigate to="/projects" replace />}
            />
            <Route
              path="/projects/:projectId/effort"
              element={project ? <Effort project={project} onAdd={(draft) => addEffort(project.id, draft)} onUpdate={(id, draft) => updateEffort(project.id, id, draft)} onDelete={(id) => deleteEffort(project.id, id)} /> : <Navigate to="/projects" replace />}
            />
            <Route
              path="/projects/:projectId/totals"
              element={project ? <Totals project={project} /> : <Navigate to="/projects" replace />}
            />
            <Route path="*" element={<Navigate to="/projects" replace />} />
          </Routes>
        </main>
      </div>
      {/* Keep the mobile section navigation tied to the selected project. */}
      {inProject && (
        <nav
          aria-label="Mobile project sections"
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-border bg-surface px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {links(true)}
        </nav>
      )}
    </div>
  );
}
