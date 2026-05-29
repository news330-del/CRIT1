export const kpis = {
  mttd: {
    label: "Mean Time to Detect", value: "3", unit: "days",
    tone: "warn", status: "Exceeding target", targetText: "Target ≤ 24h",
    spark: [4, 3.5, 5, 2, 4, 3, 5, 3], target: 1,
    foot: "Vishing dwell time before SOC trigger fired",
  },
  mttr: {
    label: "Mean Time to Respond", value: "30", unit: "min",
    tone: "ok", status: "Within target", targetText: "Trigger → elevation, target ≤ 60m",
    spark: [58, 47, 52, 40, 36, 33, 30], target: 60,
    foot: "From SOC trigger to Tier 1 elevation",
  },
  recover: {
    label: "Mean Time to Recover", value: "6", unit: "days", prefix: "~",
    tone: "info", status: "Projected", targetText: "Burn-down projection",
    spark: [100, 88, 74, 61, 47, 31, 18], target: null, burndown: true,
    foot: "Projected from current project burn-down",
  },
  recurrence: {
    label: "Recurrence rate", value: "2", unit: "in 12 mo",
    tone: "warn", status: "Vishing-attributed", targetText: "Trailing 12 months",
    months: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
    foot: "Social-engineering pattern — recommend training refresh",
  },
  cost: {
    label: "Cost per incident", value: "$4.2", unit: "M projected",
    tone: "bad", status: "Projected exposure",
    breakdown: [
      { label: "Labor",            amount: 0.9, c: "#3A6098" },
      { label: "Downtime",         amount: 1.1, c: "#9A6207" },
      { label: "Projected fines",  amount: 1.4, c: "#C0271F" },
      { label: "Reputational",     amount: 0.8, c: "#6B4FA0" },
    ],
    foot: "Labor + downtime + projected fines + reputational exposure",
  },
  compliance: {
    label: "Regulatory compliance adherence",
    gauges: [
      { label: "CISA",  pct: 86, tone: "ok",   status: "On track", note: "72h + 30d reports owned" },
      { label: "HIPAA", pct: 44, tone: "warn",  status: "At risk",  note: "Patient-notice language unresolved" },
    ],
    foot: "Adherence across active regulatory obligations",
  },
  trust: {
    label: "Customer retention / trust recovery", value: "N/A",
    tone: "muted", status: "Post-incident metric",
    foot: "Measured after public notification + resolution",
  },
};

export const decisions = [
  {
    t: "T+0:30", title: "Declare Tier 1", status: "executed",
    by: ["robert"], byLabel: "Robert Castellano · CISO",
    basis: "AI trigger summary + CSIRT initial assessment",
    alt: "Tier 2 with watch", altRejected: false,
  },
  {
    t: "T+2:15", title: "Isolate epic-prod from network", status: "executed",
    by: ["priya", "dana"], byLabel: "Priya Nair · CSIRT Lead + Dana Whitfield · Crisis Manager",
    basis: "Confirmed lateral-movement evidence",
    alt: "Continue with enhanced monitoring", altRejected: true, altReason: "PHI exposure risk",
  },
  {
    t: "T+6:00", title: "Engage outside breach counsel (Morrison & Foerster)", status: "executed",
    by: ["sarah"], byLabel: "Sarah Goldberg · Legal",
    basis: "HIPAA notification scope + state AG fan-out",
    alt: "Internal counsel only", altRejected: true, altReason: "multi-state complexity",
  },
  {
    t: "T+8:30", title: "Hold press statement; do not release proactively", status: "executed",
    by: ["robert"], byLabel: "Robert Castellano · CISO",
    basis: "Liang Wei investigation-timing concerns — releasing now would alert the threat actor",
    alt: "Proactive disclosure", altRejected: true, altReason: "investigation integrity",
  },
  {
    t: "T+12:00", title: "Patient notification language: “may have been affected” vs “was affected”",
    status: "pending", pending: true,
    by: ["sarah", "carlos"], byLabel: "Sarah Goldberg + Carlos Mendes",
    basis: "Awaiting Legal scope determination",
    alt: "—", deadline: "Decision required by T+18:00",
  },
];

export const DSTATUS = {
  executed: { c: "#1F7A4D", bg: "#E7F4ED", b: "#BFE3CE", label: "Executed", check: true },
  pending:  { c: "#9A6207", bg: "#FBF1DD", b: "#EFD8AC", label: "Pending" },
  reversed: { c: "#C0271F", bg: "#FCEBEA", b: "#F3C9C5", label: "Reversed" },
};

export const copilot = {
  previewCount: 1,
  previewLabel: "Executive status ready",
  cards: [
    {
      id: "rp-exec",
      title: "Executive status — auto-generated",
      kind: "summary",
      body: "As of now: response was fast (30m trigger→elevation) but detection lagged (~3-day vishing dwell). Containment is progressing; projected time-to-resolution is ~6 days on current burn-down. Estimated incident cost ~$4.2M including projected fines.",
      recommendation: {
        label: "Flag for leadership",
        value: "HIPAA adherence at risk",
        rationale: "Patient-notification language is unresolved and one decision (T+12:00) is pending with a T+18:00 deadline. CISA track remains on-time.",
      },
      primaryLabel: "Post to exec brief",
    },
    {
      id: "rp-pending",
      title: "1 decision pending",
      kind: "note",
      body: "The T+12:00 patient-notification wording decision is unresolved with a hard T+18:00 deadline. Owners: Sarah Goldberg + Carlos Mendes. This gates the HIPAA notice and the reconciled-language draft.",
    },
  ],
};
