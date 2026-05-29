export const groups = [
  {
    id: "research",
    name: "Incident Research",
    icon: "network",
    tasks: [
      { name: "Identify entry vector",                pct: 100, status: "complete",     owner: "liang" },
      { name: "Trace lateral movement",               pct: 70,  status: "on-track",     owner: "liang" },
      { name: "Determine PHI exfiltration scope",     pct: 40,  status: "at-risk",      owner: "liang", note: "Log gaps on patient-db-prod; forensic recovery slow" },
      { name: "Confirm threat-actor attribution",     pct: 0,   status: "not-started",  owner: "liang" },
    ],
  },
  {
    id: "remediation",
    name: "Remediation",
    icon: "shield",
    tasks: [
      { name: "Reset compromised credentials",         pct: 100, status: "complete",    owner: "priya" },
      { name: "Rotate session tokens",                 pct: 100, status: "complete",    owner: "aisha" },
      { name: "Isolate affected systems",              pct: 80,  status: "on-track",    owner: "tom" },
      { name: "Restore epic-prod from clean backup",   pct: 15,  status: "behind",      owner: "aisha", note: "Backup validation failing — ~6h behind schedule" },
      { name: "Patch vishing-susceptible workflows",   pct: 0,   status: "not-started", owner: "tom" },
    ],
  },
  {
    id: "comms",
    name: "Communications",
    icon: "message",
    tasks: [
      { name: "Draft internal employee notice",        pct: 60,  status: "on-track",    owner: "carlos" },
      { name: "Draft patient notification (HIPAA)",    pct: 35,  status: "at-risk",     owner: "carlos", note: "Awaiting Legal pass on breach-scope language" },
      { name: "Prepare CISA initial report",           pct: 0,   status: "not-started", owner: "sarah",  note: "72h clock running — owner just assigned" },
      { name: "Prepare press holding statement",       pct: 50,  status: "on-track",    owner: "carlos" },
      { name: "Brief executive team",                  pct: 100, status: "complete",    owner: "dana" },
    ],
  },
  {
    id: "legal",
    name: "Legal",
    icon: "ledger",
    tasks: [
      { name: "Assess HIPAA breach-notification obligations",          pct: 65,  status: "on-track",    owner: "sarah" },
      { name: "Review affected Business Associate Agreements",         pct: 10,  status: "not-started", owner: "sarah" },
      { name: "Engage outside breach counsel (Morrison & Foerster)",   pct: 100, status: "complete",    owner: "sarah" },
      { name: "Preserve evidence chain of custody",                    pct: 45,  status: "at-risk",     owner: "liang", note: "Custody sign-off pending from CSIRT" },
    ],
  },
];

export const allTasks = groups.flatMap((g) => g.tasks);
export const overallPct = Math.round(allTasks.reduce((s, t) => s + t.pct, 0) / allTasks.length);
export const groupPct = (g) => Math.round(g.tasks.reduce((s, t) => s + t.pct, 0) / g.tasks.length);

export const feed = [
  { id: "f1", who: "dana",  fact: "decision",    time: "12m", source: "Decision",          text: "Classified incident as Tier 1 — Critical PHI exposure confirmed." },
  { id: "f2", who: "liang", fact: "fact",        time: "28m", source: "Slack #csirt",       text: "patient-db-prod access logs confirm read queries against 340,021 patient records." },
  { id: "f3", who: "liang", fact: "speculation", time: "41m", source: "Slack #investig",    text: "Attacker may have staged exfil via a temporary file share — not yet confirmed." },
  { id: "f4", who: "tom",   fact: "unverified",  time: "1h",  source: "Slack #csirt",       text: "EDR flagged a possible second compromised service account. Triaging now." },
  { id: "f5", who: "aisha", fact: "fact",        time: "1h",  source: "Slack #remediation", text: "Session tokens rotated across all privileged accounts; corp-dc01 re-isolated." },
  { id: "f6", who: "priya", fact: "fact",        time: "2h",  source: "Meeting note",       text: "Stand-up: epic-prod restore is blocked on clean-backup validation." },
  { id: "f7", who: "sarah", fact: "decision",    time: "2h",  source: "Decision",           text: "Engage Morrison & Foerster as outside breach counsel." },
];

export const calendar = [
  { kind: "meeting",  title: "CSIRT daily stand-up",            when: "Today · 09:00",            in: "in 38m",  who: "priya" },
  { kind: "deadline", title: "CISA initial report due",          when: "Material incident + 72h",   in: "2d 09h",  urgent: true },
  { kind: "meeting",  title: "CISO sync",                        when: "Today · 16:00",             in: "today",   who: "robert" },
  { kind: "task",     title: "Patient notification draft review", when: "Tomorrow · 10:00",          in: "21h",     who: "carlos" },
  { kind: "deadline", title: "HIPAA individual notice window",   when: "Discovery + 60 days",       in: "46d" },
];

export const repo = [
  { who: "liang", file: "lateral-movement-v2.json",     type: "Forensics",   time: "12m" },
  { who: "aisha", file: "token-rotation-log.csv",       type: "Remediation", time: "41m" },
  { who: "tom",   file: "ad-isolation-runbook.md",      type: "Runbook",     time: "1h" },
  { who: "sarah", file: "hipaa-scope-assessment.docx",  type: "Legal",       time: "2h" },
  { who: "dana",  file: "exec-brief-2026-0147.pdf",     type: "Briefing",    time: "3h" },
  { who: "liang", file: "evidence-custody-chain.xlsx",  type: "Evidence",    time: "4h" },
];

export const decisions = [
  { time: "Today · 14:20", text: "Classify incident as Tier 1 (Critical PHI exposure)",          by: "dana" },
  { time: "Today · 12:05", text: "Isolate corp-dc01 and revoke Marcus Reyes' privileged access", by: "priya" },
  { time: "Today · 09:40", text: "Engage outside breach counsel (Morrison & Foerster)",           by: "sarah" },
];

export const stakeholders = [
  { label: "Patients (PHI)",    count: "~340K", tone: "bad",  sub: "2 hospitals" },
  { label: "Employees",         count: "~12K",  tone: "warn", sub: "Org-wide notice" },
  { label: "HHS / OCR",        count: "1",      tone: "info", sub: "Federal regulator" },
  { label: "CISA",             count: "1",      tone: "info", sub: "72h + 30d reports" },
  { label: "Hospital partners", count: "3",      tone: "warn", sub: "Shared systems" },
  { label: "Payors",           count: "7",      tone: "warn", sub: "Claims / BAAs" },
];

export const presence = {
  dana: "active", robert: "away",   priya: "active", tom: "active",
  aisha: "active", liang: "active", sarah: "away",   carlos: "away", jenna: "away",
};

export const events = [
  { kind: "task",     text: "Task complete: Reset compromised credentials" },
  { kind: "presence", text: "Priya Nair joined the War Room" },
  { kind: "fact",     text: "New Fact logged by CSIRT — PHI scope updated" },
  { kind: "ai",       text: "AI status report ready for review" },
  { kind: "presence", text: "Tom Becker is now active" },
  { kind: "decision", text: "Decision logged: Engage outside breach counsel" },
  { kind: "alert",    text: "Task at risk: Restore epic-prod from backup" },
  { kind: "fact",     text: "Forensics uploaded lateral-movement-v2.json" },
];

export const copilot = {
  previewCount: 1,
  previewLabel: "Status update ready",
  cards: [
    {
      id: "wr-status",
      title: "Status update — draft",
      kind: "summary",
      primaryLabel: "Accept & post to exec brief",
      body:
        "Auto-generated executive status (as of now): Containment ~" + overallPct + "%. Privileged access revoked and session tokens rotated across all privileged accounts. PHI exfiltration scope under active forensic review (~340K records in question). Two work items behind schedule: epic-prod clean-restore and the HIPAA patient-notification draft. CISA 72-hour initial-report window is open with an owner now assigned (Legal + Command).",
      recommendation: {
        label: "Drafted for",
        value: "Robert Castellano · CISO",
        rationale:
          "Tailored to the 16:00 CISO sync. Accepting posts this to the Decision Log and shares to #exec-brief.",
      },
    },
    {
      id: "wr-risk",
      title: "Two items slipping",
      kind: "note",
      body:
        "epic-prod restore is ~6h behind (backup validation failing) and the patient-notification draft is at risk pending Legal's scope language. Both gate the CISA narrative — suggest raising at the 09:00 stand-up.",
    },
  ],
};
