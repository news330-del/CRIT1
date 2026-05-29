export const systems = [
  { id: "dc01", name: "corp-dc01",       label: "Active Directory domain controller",
    state: "isolated", icon: "shield",  detail: "Privileged identity infrastructure" },
  { id: "epic", name: "epic-prod",       label: "EHR / clinical records (production)",
    state: "degraded", icon: "doc",     detail: "Clinical systems" },
  { id: "pdb",  name: "patient-db-prod", label: "Patient records database",
    state: "exposed",  icon: "network", detail: "~340,000 PHI records" },
];

export const SYS_STATE = {
  isolated: { c: "#52677F", label: "Isolated" },
  degraded: { c: "#9A6207", label: "Degraded" },
  exposed:  { c: "#C0271F", label: "Exposed" },
};

// secondsLeft drives a live countdown; noClock => show label text instead
export const stakeholders = [
  { id: "patients",  who: "Patients",            count: "~340,000", unit: "PHI records exposed",
    required: "HIPAA individual notification",                       deadlineLabel: "Discovery + 60 days",
    secondsLeft: (59 * 24 + 9) * 3600,   status: "in-draft",          owners: ["jenna"],         systems: ["epic", "pdb"] },
  { id: "hhs",       who: "HHS / OCR",           count: "1",        unit: "Federal regulator",
    required: "Breach notification — >500 affected, within 60 days (not annual rollup)", deadlineLabel: "Discovery + 60 days",
    secondsLeft: (59 * 24 + 9) * 3600 - 120, status: "not-started", owners: ["sarah"],           systems: ["pdb"] },
  { id: "ag",        who: "State Attorneys General", count: "2",     unit: "states triggered · TX, OK",
    required: "Multiple states' breach-notification laws",           deadlineLabel: "Tightest state window",
    secondsLeft: (29 * 24 + 9) * 3600,   status: "not-started",       owners: ["sarah"],          systems: ["pdb"] },
  { id: "partners",  who: "Hospital Partners",   count: "3",        unit: "affiliated facilities",
    required: "Business Associate Agreement notifications",          deadlineLabel: "Per BAA terms",
    secondsLeft: (9 * 24 + 9) * 3600,    status: "drafted",           owners: ["sarah", "jenna"], systems: ["dc01", "epic"] },
  { id: "payors",    who: "Payors",              count: "7",        unit: "insurance contracts",
    required: "Contractual breach-notification clauses",             deadlineLabel: "Per contract terms",
    noClock: true, status: "not-started",                            owners: ["sarah"],             systems: ["epic", "pdb"] },
  { id: "press",     who: "Press / Public",      count: "1",        unit: "Holding statement",
    required: "Statement prepared — not yet released",              deadlineLabel: "On standby",
    noClock: true, status: "approved-holding",                       owners: ["carlos"],            systems: ["epic", "pdb"] },
  { id: "employees", who: "Internal Employees",  count: "~12,000",  unit: "staff org-wide",
    required: "Internal notice — pending Legal review",              deadlineLabel: "Internal · ASAP",
    noClock: true, status: "in-review",                              owners: ["carlos"],            systems: ["dc01"] },
];

export const STATUS = {
  "not-started":      { c: "#697587", bg: "#EEF1F5", b: "#D7DEE9", label: "Not started" },
  "in-draft":         { c: "#2563CE", bg: "#E8EFFC", b: "#C7D8F4", label: "In draft" },
  "drafted":          { c: "#2563CE", bg: "#E8EFFC", b: "#C7D8F4", label: "Drafted" },
  "in-review":        { c: "#9A6207", bg: "#FBF1DD", b: "#EFD8AC", label: "In review" },
  "approved":         { c: "#1F7A4D", bg: "#E7F4ED", b: "#BFE3CE", label: "Approved" },
  "approved-holding": { c: "#1F7A4D", bg: "#E7F4ED", b: "#BFE3CE", label: "Approved · Holding" },
  "sent":             { c: "#1F7A4D", bg: "#E7F4ED", b: "#BFE3CE", label: "Sent", check: true },
};

const notStartedCount = stakeholders.filter((k) => k.status === "not-started").length;

export const copilot = {
  previewCount: 1,
  previewLabel: notStartedCount + " starter drafts",
  cards: [
    {
      id: "sm-starter",
      title: "Notify the unstarted groups",
      kind: "summary",
      body: "Three stakeholder groups have required notifications that are still Not Started: HHS / OCR, State Attorneys General, and Payors. The co-pilot can draft starter messages from the confirmed incident facts and route each to its owner.",
      recommendation: {
        label: "Would generate",
        value: notStartedCount + " starter drafts",
        rationale: "Routed to Sarah Goldberg (Legal) for review. Nothing sends until you approve each draft.",
      },
      primaryLabel: "Draft starter messages",
    },
    {
      id: "sm-deadline",
      title: "Tightest clock: State AG",
      kind: "note",
      body: "State breach-notification windows are shorter than the federal 60-day window. The tightest applicable state deadline is the binding constraint — suggest sequencing the State AG and HHS drafts first.",
    },
  ],
};
