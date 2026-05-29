export const reports = [
  {
    id: "initial",
    name: "CISA Initial Report",
    regClock: "72 hours from confirmed material incident",
    authority: "CIRCIA · Cyber Incident Reporting for Critical Infrastructure Act",
    secondsLeft: 57 * 3600 + 51 * 60 + 8,
    displayMode: "hours",
    tier: "near",
    status: "in-review",
    owner: "sarah",
    requires:
      "A covered entity must report a substantial cyber incident to CISA within 72 hours of reasonably concluding it occurred — including impacted systems, the nature of the compromise, and the categories of information affected.",
    known: [
      { text: "Privileged admin account compromised via vishing", link: "Fact · CSIRT 02:31", kind: "fact" },
      { text: "Unauthorized access confirmed to corp-dc01 and epic-prod", link: "Fact · CSIRT 02:34", kind: "fact" },
      { text: "Read queries against 340,021 patient records", link: "Fact · CISO Sync 16:12", kind: "fact" },
      { text: "Incident classified Tier 1 — Critical", link: "Decision · T+0:30", kind: "decision" },
      { text: "Affected systems isolated; tokens rotated", link: "Fact · CSIRT 03:10", kind: "fact" },
    ],
    missing: [
      "Confirmation of data exfiltration vs. access-only",
      "Threat-actor attribution / known TTP match",
      "Full enumeration of secondary compromised accounts",
    ],
    draft: [
      { h: "1. Incident summary", p: "On 2026-05-12 at approximately 02:14 UTC, Meridian Health Network identified unauthorized use of a privileged infrastructure-administrator credential obtained through a voice-phishing (vishing) attack. The actor reached the Active Directory domain controller (corp-dc01) and the production EHR system (epic-prod)." },
      { h: "2. Impacted systems", p: "corp-dc01 (Active Directory) — isolated. epic-prod (EHR, production) — degraded, restoration in progress. patient-db-prod — read access to approximately 340,021 patient records under forensic review." },
      { h: "3. Categories of information", p: "Protected Health Information (PHI), including patient demographics and clinical records. Exfiltration is not yet confirmed; access is confirmed. [DRAFT — pending forensic completion]" },
    ],
  },
  {
    id: "resolution",
    name: "CISA Resolution Report",
    regClock: "30 days from discovery",
    authority: "CIRCIA · supplemental / final report",
    secondsLeft: 29 * 24 * 3600 + 9 * 3600 + 40 * 60,
    displayMode: "days",
    tier: "far",
    status: "not-started",
    owner: "sarah",
    requires:
      "A supplemental report describing the full scope, root-cause findings, remediation taken, and confirmation that the incident has been resolved — due once substantial new information is available or the incident concludes, within the reporting window.",
    known: [
      { text: "Root-cause hypothesis: helpdesk impersonation workflow", link: "Speculation · CSIRT", kind: "speculation" },
      { text: "Remediation underway — credential reset, token rotation", link: "Fact · CSIRT 03:10", kind: "fact" },
    ],
    missing: [
      "Final exfiltration determination",
      "Completed forensic timeline",
      "Confirmed remediation of all attack paths",
      "Post-incident control changes & training plan",
      "Incident-closed confirmation",
    ],
    draft: [],
  },
];

export const STATUS = {
  "in-review":   { c: "#9A6207", bg: "#FBF1DD", b: "#EFD8AC", label: "In review" },
  "not-started": { c: "#697587", bg: "#EEF1F5", b: "#D7DEE9", label: "Not started" },
  "drafted":     { c: "#2563CE", bg: "#E8EFFC", b: "#C7D8F4", label: "Drafted" },
  "submitted":   { c: "#1F7A4D", bg: "#E7F4ED", b: "#BFE3CE", label: "Submitted", check: true },
};

export const copilot = {
  previewCount: 1,
  previewLabel: "Auto-assemble Initial Report",
  cards: [
    {
      id: "rg-assemble",
      title: "Auto-assemble Initial Report draft",
      kind: "summary",
      body: "The 72-hour CISA initial report can be assembled now from the 5 confirmed Facts and the Tier 1 classification Decision already in the record. The co-pilot drafts sections 1–3 and flags the 3 open gaps as [PENDING] inline.",
      recommendation: {
        label: "Would assemble from",
        value: "5 Facts + 1 Decision",
        rationale: "Routed to Sarah Goldberg (Legal) for review. Open gaps are marked, not invented — nothing submits without your approval.",
      },
      primaryLabel: "Assemble draft",
    },
    {
      id: "rg-clock",
      title: "Initial report is the binding clock",
      kind: "note",
      body: "The 72-hour window closes well before the 30-day resolution report. With ~58h left and the draft already in review, the remaining gap is the exfiltration determination — sequence forensics to land before submission.",
    },
  ],
};
