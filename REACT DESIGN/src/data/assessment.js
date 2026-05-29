export const tiers = [
  { id: 1, label: "Tier 1", name: "Critical",    tone: "bad",
    desc: "Critical systems impact and/or critical data exposure. Full crisis mobilization.",
    recommended: true },
  { id: 2, label: "Tier 2", name: "Significant", tone: "warn",
    desc: "Significant impact with contained scope. Partial mobilization and active monitoring." },
  { id: 3, label: "Tier 3", name: "Contained",   tone: "info",
    desc: "Limited, contained incident. Standard remediation and watch." },
];

export const categories = [
  { label: "Critical systems impact",    checked: true },
  { label: "Critical PHI / PII exposure",checked: true },
  { label: "Financial / fraud exposure", checked: false },
  { label: "Operational disruption",     checked: false },
];

export const playbook = "Tier 1 — Privileged Identity Compromise";

export const cascade = [
  { icon: "radio",   text: "Virtual War Room created" },
  { icon: "shield",  text: "Playbook loaded — Tier 1 Privileged Identity Compromise" },
  { icon: "exec",    text: "Team assigned per playbook",             detail: "9 members" },
  { icon: "message", text: "Slack channel created",                  detail: "#crisis-crit-2026-0147" },
  { icon: "radio",   text: "Zoom bridge opened" },
  { icon: "tasks",   text: "Project plan generated",                 detail: "16 tasks across 4 groups" },
  { icon: "network", text: "Stakeholder Impact Map derived",         detail: "7 stakeholder categories flagged" },
  { icon: "shield",  text: "Regulatory clocks started",             detail: "CISA Initial Report (72h) · CISA Resolution Report (30d)" },
  { icon: "clock",   text: "Incident Resolution Clock started" },
];
