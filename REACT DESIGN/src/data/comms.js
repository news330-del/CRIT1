// factSource: { auto:true } OR { by:"<personId>" }
export const threads = [
  {
    id: "csirt",
    type: "slack",
    channel: "#csirt-2026-0147",
    title: "CSIRT · containment",
    meta: "Active · 6 messages",
    members: ["priya", "tom", "aisha"],
    messages: [
      { id: "c1", who: "priya", time: "02:31", fact: "fact", src: { auto: true },
        text: "AD logs confirm Marcus Reyes' account logged into corp-dc01 from a Tbilisi geo at 02:14 UTC — well outside his normal pattern." },
      { id: "c2", who: "tom", time: "02:34", fact: "fact", src: { by: "tom" },
        text: "Confirmed — the same session token hit epic-prod's auth endpoint 90 seconds later." },
      { id: "c3", who: "aisha", time: "02:39", fact: "speculation", src: { auto: true },
        text: "Attacker likely also reached patient-db-prod given the lateral-movement pattern — but we don't have query logs yet." },
      { id: "c4", who: "priya", time: "02:45", fact: "unverified", src: { auto: true },
        text: "Possible second service account involved — EDR flagged anomalous behavior. Triaging now." },
      { id: "c5", who: "tom", time: "02:48", fact: "decision", src: { by: "priya" }, routed: true,
        text: "Decision: isolate corp-dc01 immediately and revoke Marcus' privileged access." },
      { id: "c6", who: "aisha", time: "03:10", fact: "fact", src: { by: "aisha" },
        text: "Session tokens rotated across all privileged accounts; corp-dc01 isolated." },
    ],
  },
  {
    id: "marketing",
    type: "slack",
    channel: "#comms-drafts",
    title: "Marketing · patient notification",
    meta: "Drafting · 3 messages · 1 flag",
    members: ["carlos"],
    messages: [
      { id: "m1", who: "carlos", time: "13:02", fact: "unverified", src: { auto: true },
        text: "First pass at the patient notification — pulling language from the internal employee notice." },
      { id: "m2", who: "carlos", time: "13:05", fact: "speculation", src: { by: "carlos" },
        text: "Draft offers 24 months of credit monitoring — need Legal to confirm scope before this is firm." },
      { id: "consistency", consistency: true, time: "13:11",
        title: "Consistency note",
        body: "The internal employee notice and the customer-facing draft describe the same event with conflicting certainty.",
        a: { label: "Internal employee notice", quote: "…a potential PHI exposure affecting some patient records…" },
        b: { label: "Patient notification draft", quote: "…a confirmed PHI exposure of your personal health information…" } },
      { id: "m3", who: "carlos", time: "13:20", fact: "unverified", src: { by: "carlos" },
        text: "Holding the send until we reconcile the exposure language with Legal." },
    ],
  },
  {
    id: "ciso",
    type: "zoom",
    channel: "CISO Sync",
    title: "Zoom notes · CISO Sync",
    meta: "Meeting · 16:00–16:24 · 5 items",
    members: ["robert", "dana", "sarah", "priya"],
    host: "robert",
    messages: [
      { id: "z1", who: "robert", time: "16:05", fact: "decision", src: { by: "robert" }, routed: true,
        text: "Engage Morrison & Foerster as outside breach counsel." },
      { id: "z2", who: "robert", time: "16:08", fact: "decision", src: { by: "robert" }, routed: true,
        text: "Classify the incident as Tier 1 — Critical PHI exposure." },
      { id: "z3", who: "priya", time: "16:12", fact: "fact", src: { auto: true },
        text: "Forensics confirms read queries against 340,021 patient records on patient-db-prod." },
      { id: "z4", who: "robert", time: "16:15", fact: "decision", src: { by: "robert" }, routed: true,
        text: "Patient notification will not go out until exposure language is reconciled and Legal signs off." },
      { id: "z5", who: "robert", time: "16:18", fact: "decision", src: { by: "robert" }, routed: true,
        text: "Target CISA initial-report submission within 48 hours." },
    ],
  },
];

export const channels = ["All channels", "#csirt-2026-0147", "#comms-drafts", "CISO Sync (Zoom)"];
export const dates = ["Today", "Last 24 hours", "Since elevation", "All time"];

export const copilot = {
  previewCount: 1,
  previewLabel: "Consistency review",
  cards: [
    {
      id: "cm-consistency",
      title: "Consistency review",
      kind: "summary",
      body: "Two active drafts describe the same event with conflicting certainty. “Confirmed” in the customer notice may create legal exposure ahead of Legal's scope determination.",
      compare: {
        a: { label: "Internal employee notice", quote: "“…a potential PHI exposure affecting some patient records…”" },
        b: { label: "Patient notification draft", quote: "“…a confirmed PHI exposure of your personal health information…”" },
      },
      primaryLabel: "Draft reconciled version",
    },
    {
      id: "cm-decisions",
      title: "5 decisions captured",
      kind: "note",
      body: "The CISO sync produced 5 explicit decisions. All have been auto-routed to the Decision Log with attribution to Robert Castellano.",
    },
  ],
};
