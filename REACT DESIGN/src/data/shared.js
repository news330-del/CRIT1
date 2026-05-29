export const roster = [
  { id: "dana",   name: "Dana Whitfield",    role: "Crisis Manager",           group: "Command",   initials: "DW", tone: "#16243B", you: true },
  { id: "robert", name: "Robert Castellano", role: "CISO",                     group: "Command",   initials: "RC", tone: "#3F4C66" },
  { id: "priya",  name: "Priya Nair",        role: "CSIRT Lead · Sec Eng",     group: "Security",  initials: "PN", tone: "#2E6F5E" },
  { id: "tom",    name: "Tom Becker",        role: "Network Engineer",         group: "Security",  initials: "TB", tone: "#3A6098" },
  { id: "aisha",  name: "Aisha Mensah",      role: "Cloud / DevOps",           group: "Security",  initials: "AM", tone: "#6B4FA0" },
  { id: "liang",  name: "Liang Wei",         role: "Forensics & Threat Intel", group: "Investig.", initials: "LW", tone: "#9A5B2E" },
  { id: "sarah",  name: "Sarah Goldberg",    role: "General Counsel",          group: "Legal",     initials: "SG", tone: "#8A4A66" },
  { id: "carlos", name: "Carlos Mendes",     role: "Corp Comms",               group: "Comms",     initials: "CM", tone: "#9A7A2E" },
  { id: "jenna",  name: "Jenna Park",        role: "Patient Relations",        group: "Customer",  initials: "JP", tone: "#2E7A8A" },
];

export const by = (id) => roster.find((r) => r.id === id);

export const activeIncident = {
  id: "CRIT-2026-0147",
  title: "Privileged Identity Compromise",
  org: "Meridian Health Network",
  orgMeta: "Regional hospital system · ~12,000 employees · 8 hospitals · ~2M patient records",
  tier: 1,
  tierLabel: "Tier 1 — Critical",
  classification: "Critical systems impact + Critical PHI exposure",
  escalation: "Escalated from initial Tier 2 identity-exposure classification",
  summary:
    "Voice-phishing (vishing) attack: an attacker impersonated IT helpdesk to a senior infrastructure admin, captured credentials and session tokens, and reached critical clinical and identity systems.",
  elevatedSecondsAgo: 14 * 3600 + 32 * 60 + 7,
  compromisedIdentity: {
    name: "Marcus Reyes",
    role: "Senior Infrastructure Administrator",
    detail: "Privileged account — access to clinical & identity infrastructure",
  },
  systems: [
    { id: "corp-dc01",       label: "Active Directory",         state: "isolated", note: "corp-dc01" },
    { id: "epic-prod",       label: "EHR / clinical records",   state: "degraded", note: "epic-prod · production" },
    { id: "patient-db-prod", label: "Patient records DB · PHI", state: "exposed",  note: "~340,000 patients · 2 hospitals" },
  ],
  lead: "priya",
  commander: "dana",
};

export const deadlines = [
  { id: "cisa-initial",    label: "CISA initial report",    sub: "Material incident + 72h", secondsLeft: 57 * 3600 + 28 * 60 + 11,                   kind: "regulatory" },
  { id: "cisa-resolution", label: "CISA resolution report", sub: "Discovery + 30 days",     secondsLeft: 29 * 24 * 3600 + 9 * 3600 + 40 * 60, kind: "regulatory" },
];

export const nav = [
  { id: "dashboard",   label: "Dashboard",             icon: "home" },
  { id: "warroom",     label: "War Room",              icon: "radio" },
  { id: "project",     label: "Project",               icon: "tasks" },
  { id: "calendar",    label: "Calendar",              icon: "calendar" },
  { id: "comms",       label: "Communications",        icon: "message" },
  { id: "stakeholders",label: "Stakeholder Map",       icon: "network" },
  { id: "regulatory",  label: "Regulatory Posture",    icon: "shield" },
  { id: "reporting",   label: "Reporting & Decisions", icon: "ledger" },
  { id: "ciso",        label: "CISO Executive View",   icon: "exec" },
];

export const copilot = {
  previewCount: 1,
  previewLabel: "Trigger Signal summary ready",
  cards: [
    {
      id: "ai-trigger",
      title: "Trigger Signal summary",
      kind: "summary",
      body:
        "SOC package indicates privileged-credential compromise of a senior infrastructure admin via vishing. Session-token reuse observed across corp-dc01 (AD) and epic-prod (EHR). Behavioral signals suggest active lateral movement toward patient-db-prod.",
      recommendation: {
        label: "Recommended initial severity",
        value: "Tier 1 — Critical",
        rationale:
          "Privileged identity + confirmed reach into clinical/identity systems and probable PHI exposure scope (>500 individuals) meet Tier 1 thresholds.",
      },
    },
    {
      id: "ai-deadline",
      title: "Regulatory clock detected",
      kind: "note",
      body:
        "If materiality is confirmed, the CISA 72-hour initial-report window applies. No draft owner is assigned. Suggest assigning Sarah Goldberg (Legal) + Dana Whitfield (Command).",
    },
  ],
};
