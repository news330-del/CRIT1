export const otherIncidents = [
  { id: "CRIT-2026-0142", title: "Targeted Phishing Campaign — Finance", tier: 2, status: "at-risk",  owner: "tom",   updated: "2h ago" },
  { id: "CRIT-2026-0139", title: "Exposed Storage Bucket — Imaging",     tier: 3, status: "on-track", owner: "aisha", updated: "5h ago" },
  { id: "CRIT-2026-0131", title: "Anomalous VPN Logins — Pharmacy",      tier: 3, status: "complete", owner: "tom",   updated: "1d ago" },
  { id: "CRIT-2026-0128", title: "DDoS — Public Patient Portal",         tier: 2, status: "complete", owner: "aisha", updated: "3d ago" },
];

export const inbox = [
  {
    id: "trigger-soc",
    flagged: true,
    kind: "trigger",
    title: "Trigger Signal Package received from SOC",
    from: "Security Operations Center",
    time: "14h ago",
    preview: "Privileged credential anomaly + token reuse across corp-dc01 and epic-prod. Recommend immediate triage.",
    opens: "Trigger screen",
  },
  {
    id: "in-legal",
    flagged: false,
    kind: "task",
    title: "Legal requests evidence-preservation confirmation",
    from: "Sarah Goldberg",
    time: "26m ago",
    preview: "Chain-of-custody sign-off needed before counsel engagement.",
  },
  {
    id: "in-cisa",
    flagged: false,
    kind: "deadline",
    title: "CISA initial report window opened",
    from: "Regulatory engine",
    time: "1h ago",
    preview: "72-hour clock is running. Draft owner unassigned.",
  },
  {
    id: "in-comms",
    flagged: false,
    kind: "review",
    title: "Patient notification draft ready for review",
    from: "Carlos Mendes",
    time: "2h ago",
    preview: "HIPAA-required individual notice — v0.3 awaiting Legal pass.",
  },
];

export const tiles = {
  tasks:    { done: 7, total: 23, atRisk: 3, label: "Tasks completed" },
  questions: { open: 5, label: "Open questions flagged", new: 2 },
  comms: {
    label: "Comms drafts",
    items: [
      { name: "Internal employee notice",      status: "draft" },
      { name: "Patient notification (HIPAA)",  status: "in-review" },
      { name: "CISA initial report",           status: "not-started" },
      { name: "Press holding statement",       status: "draft" },
    ],
  },
  sessions: {
    label: "Upcoming sessions",
    items: [
      { name: "CSIRT daily stand-up", time: "09:00", when: "in 38m", host: "Priya Nair" },
      { name: "CISO sync",            time: "16:00", when: "today",   host: "Robert Castellano" },
    ],
  },
  repo: {
    label: "Repository activity",
    items: [
      { who: "liang", action: "uploaded forensic timeline", file: "lateral-movement-v2.json", time: "12m" },
      { who: "aisha", action: "rotated session tokens",     file: "token-rotation-log",       time: "41m" },
      { who: "tom",   action: "added isolation runbook",    file: "ad-isolation.md",           time: "1h" },
    ],
  },
};
