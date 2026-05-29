const elapsed = 14 * 3600 + 32 * 60; // T+14:32 incident clock

export const glance = {
  tier: 1,
  title: "Privileged Identity Compromise",
  org: "Meridian Health Network",
  projection: "~6 days",
  containment: 54,
  elevatedAgo: "14h ago",
  elevatedAt: "12 May · 02:31 UTC",
};

export const risks = [
  { sev: "bad",  text: "HIPAA notification deadline at-risk — patient notification draft is awaiting Legal review." },
  { sev: "warn", text: "Outside counsel engagement confirmed, but multi-state breach scope is still being scoped (TX, OK +)." },
  { sev: "warn", text: "Press statement holding, but reporter inquiries are beginning — Wall Street Journal, Becker's Hospital Review." },
];

export const decisions = [
  {
    title: "Patient notification language",
    detail: "“may have been affected” vs “was affected” — gates the HIPAA notice.",
    secondsLeft: 18 * 3600 - elapsed,
    due: "Required by T+18:00",
    owners: ["sarah", "carlos"],
  },
  {
    title: "Public disclosure timing",
    detail: "Current press hold expires unless extended; reporter inquiries active.",
    secondsLeft: 24 * 3600 - elapsed,
    due: "Hold expires T+24:00",
    owners: ["robert", "carlos"],
  },
];

export const talkingPoints = [
  "We identified and contained a privileged-access compromise within 30 minutes of detection; affected systems are isolated and credentials have been rotated.",
  "Approximately 340,000 patient records were accessed; forensic analysis to confirm whether any data left our environment is underway.",
  "We have engaged outside breach counsel and remain on track for the 72-hour regulatory filing; patient notification will follow once scope is legally confirmed.",
  "There is no evidence of ongoing unauthorized access; clinical operations continue under contingency procedures in affected systems.",
];

export const stakeholders = [
  { who: "Patients",          count: "340K", status: "in-draft",         sub: "PHI · draft" },
  { who: "HHS / OCR",         count: "Fed",  status: "not-started",      sub: "60-day notice" },
  { who: "State AGs",         count: "TX·OK",status: "not-started",      sub: "state laws" },
  { who: "Hospital Partners", count: "3",    status: "drafted",          sub: "BAA notices" },
  { who: "Payors",            count: "7",    status: "not-started",      sub: "contracts" },
  { who: "Press / Public",    count: "—",    status: "approved-holding", sub: "holding" },
  { who: "Employees",         count: "12K",  status: "in-review",        sub: "internal notice" },
];

export const STATUS = {
  "not-started":      { c: "#697587", bg: "#EEF1F5", label: "Not started" },
  "in-draft":         { c: "#2563CE", bg: "#E8EFFC", label: "In draft" },
  "drafted":          { c: "#2563CE", bg: "#E8EFFC", label: "Drafted" },
  "in-review":        { c: "#9A6207", bg: "#FBF1DD", label: "In review" },
  "approved-holding": { c: "#1F7A4D", bg: "#E7F4ED", label: "Holding" },
};

export const regulatory = [
  { name: "CISA Initial Report",    sub: "72h from material incident", secondsLeft: 57 * 3600 + 51 * 60, tone: "warn", mode: "hours" },
  { name: "CISA Resolution Report", sub: "30 days from discovery",     secondsLeft: 29 * 24 * 3600 + 9 * 3600, tone: "ok", mode: "days" },
];
