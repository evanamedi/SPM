// Fictional display data only. Replace as the team implements each feature.
export const phases = [
  {
    key: "analysis",
    label: "Requirements Analysis",
    short: "Req. analysis",
    color: "var(--phase-analysis)",
    hours: 4,
  },
  {
    key: "design",
    label: "Designing",
    short: "Designing",
    color: "var(--phase-design)",
    hours: 6,
  },
  {
    key: "coding",
    label: "Coding",
    short: "Coding",
    color: "var(--phase-coding)",
    hours: 14,
  },
  {
    key: "testing",
    label: "Testing",
    short: "Testing",
    color: "var(--phase-testing)",
    hours: 4.5,
  },
  {
    key: "management",
    label: "Project Management",
    short: "Project mgmt",
    color: "var(--phase-management)",
    hours: 1.5,
  },
];
export const project = {
  id: "campus-shuttle-example",
  name: "Campus Shuttle Tracker",
  description:
    "Show campus shuttle locations, estimated arrivals and route information. This project, its people and its hours are fictional review data.",
  owner: "Dana Whitfield",
  members: ["Dana Whitfield", "Leo Martins", "Aria Bello"],
  risks: [
    {
      description: "Shuttle GPS feed may be delayed during busy hours.",
      status: "Open",
    },
    {
      description: "Route changes could affect arrival estimates.",
      status: "Monitoring",
    },
  ],
  requirements: [
    {
      id: "FR-1",
      type: "Functional",
      description: "Show every active shuttle on the campus map.",
      hours: [2, 3, 8, 2, 1],
      total: 16,
    },
    {
      id: "FR-2",
      type: "Functional",
      description: "Estimate arrival time at each stop.",
      hours: [1.5, 2, 5, 1, 0.5],
      total: 10,
    },
    {
      id: "NFR-1",
      type: "Non-functional",
      description: "Keep shuttle information readable on small screens.",
      hours: [0.5, 1, 1, 1.5, 0],
      total: 4,
    },
  ],
};
