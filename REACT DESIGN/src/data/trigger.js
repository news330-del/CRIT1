export const identity = {
  name: "Marcus Reyes",
  id: "marcus",
  role: "Senior Infrastructure Administrator",
  privilege: "Privileged — Critical Systems Access",
  mfa: "MFA enabled — bypassed via session-token theft",
  account: "mreyes@meridianhealth.org · DOMAIN\\mreyes",
};

export const systems = [
  { id: "corp-dc01",      label: "Active Directory domain controller", crit: "Critical",       note: "Identity infrastructure" },
  { id: "epic-prod",      label: "EHR / clinical records (production)", crit: "Critical",      note: "Clinical operations" },
  { id: "patient-db-prod",label: "Patient records database",           crit: "Critical — PHI", note: "~340K records in scope", phi: true },
];

export const logLines = [
  "2026-05-12T02:14:07Z  AUTH  EVT4624  user=DOMAIN\\mreyes  host=corp-dc01  logon=Interactive  src=85.114.x.x  geo=Tbilisi,GE  result=SUCCESS",
  "2026-05-12T02:14:09Z  AUTH  EVT4769  user=DOMAIN\\mreyes  svc=krbtgt  host=corp-dc01  enc=RC4-HMAC  note=TGS_REQUEST  result=SUCCESS",
  "2026-05-12T02:15:33Z  AUTH  EVT4624  user=DOMAIN\\mreyes  host=epic-prod  logon=Network  token=REUSED  src=85.114.x.x  result=SUCCESS",
  "2026-05-12T02:18:02Z  RISK  ANOM    user=DOMAIN\\mreyes  rule=impossible_travel  prev_geo=Boston,US  cur_geo=Tbilisi,GE  delta=41m  score=0.97",
  "2026-05-12T02:41:18Z  AUTH  EVT4662  user=DOMAIN\\mreyes  obj=patient-db-prod  access=READ  rows~=340021  result=SUCCESS",
  "2026-05-12T02:42:05Z  SOC   FLAG    analyst=soc-tier2  case=SOC-77412  action=ESCALATE_TO_CRIT1  confidence=HIGH",
];

export const impact = "Critical clinical operations and patient PHI systems at risk. Estimated PHI exposure scope: pending investigation.";

export const timeline = [
  { t: "T-0",  label: "Vishing call",       sub: "Helpdesk impersonation; credentials + token captured", state: "done" },
  { t: "T+6h", label: "Anomalous logins",   sub: "Unrecognized geo (Tbilisi) into corp-dc01",            state: "done" },
  { t: "T+2d", label: "Lateral movement",   sub: "Token reuse → epic-prod → patient-db-prod",             state: "done" },
  { t: "T+3d", label: "SOC flag",           sub: "Escalated to CRIT1 — case SOC-77412",                   state: "now"  },
];

export const meta = {
  case: "SOC-77412",
  received: "14 minutes ago",
  source: "Security Operations Center · Tier 2",
  confidence: "High",
};

export const copilot = {
  previewCount: 1,
  previewLabel: "Trigger evaluation ready",
  cards: [
    {
      id: "trg-eval",
      title: "Trigger evaluation",
      kind: "summary",
      body: "The SOC package indicates a privileged-credential compromise of a senior infrastructure admin via vishing. Session-token reuse is observed across corp-dc01 (AD) and epic-prod (EHR), with read access to ~340,021 patient records. Behavioral signals (impossible-travel, token reuse) indicate active lateral movement toward PHI systems.",
      severity: { label: "Recommended severity", value: "Tier 1 — Critical" },
      fields: [
        { label: "Category", value: "Privileged Identity Compromise" },
        { label: "Playbook", value: "Tier 1 — Privileged Identity Compromise", icon: "shield" },
      ],
      recommendation: {
        label: "Why Tier 1",
        value: "Privileged identity + PHI reach",
        rationale: "Privileged account compromise with confirmed access to clinical/identity systems and probable PHI exposure (>500 individuals) meets Tier 1 thresholds.",
      },
      primaryLabel: "Accept & elevate to Tier 1",
    },
    {
      id: "trg-next",
      title: "On acceptance",
      kind: "note",
      body: "Accepting will declare CRIT-2026-0147, open the War Room, assign the matched playbook's task template, and start the CISA 72-hour regulatory clock.",
    },
  ],
};
