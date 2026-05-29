// Displayed month anchored so the full incident arc fits one view.
export const config = { year: 2026, month: 4 /* May */, today: "2026-05-04" };

// Recurring meetings (generated per displayed month in the component)
export const recurring = {
  standup: { title: "CSIRT stand-up", time: "9:00 AM", zoom: true, days: [1, 2, 3, 4, 5] },    // Mon–Fri
  sync:    { title: "CISO sync",      time: "4:00 PM", zoom: true, days: [1, 3, 5] },             // Mon/Wed/Fri
};

// Regulatory markers — the two CISA obligations
export const regulatory = [
  { date: "2026-05-06", title: "CISA Initial Report",     sub: "72-hour window", level: "critical" },
  { date: "2026-05-31", title: "CISA Resolution Report",  sub: "30-day window",  level: "far" },
];

// Task deadlines pulled from the Project board
export const deadlines = [
  { date: "2026-05-05", title: "Restore epic-prod from clean backup", status: "behind",      owner: "aisha" },
  { date: "2026-05-05", title: "Prepare press holding statement",     status: "on-track",    owner: "carlos" },
  { date: "2026-05-06", title: "Prepare CISA initial report",         status: "not-started", owner: "sarah" },
  { date: "2026-05-06", title: "Isolate affected systems",            status: "on-track",    owner: "tom" },
  { date: "2026-05-06", title: "Preserve evidence chain of custody",  status: "at-risk",     owner: "liang" },
  { date: "2026-05-07", title: "Trace lateral movement",              status: "on-track",    owner: "liang" },
  { date: "2026-05-07", title: "Draft internal employee notice",      status: "on-track",    owner: "carlos" },
  { date: "2026-05-08", title: "Determine PHI exfiltration scope",    status: "at-risk",     owner: "liang" },
  { date: "2026-05-08", title: "Assess HIPAA breach obligations",     status: "on-track",    owner: "sarah" },
  { date: "2026-05-09", title: "Draft patient notification (HIPAA)",  status: "at-risk",     owner: "carlos" },
  { date: "2026-05-12", title: "Patch vishing-susceptible workflows", status: "not-started", owner: "tom" },
  { date: "2026-05-14", title: "Review affected BAAs",                status: "not-started", owner: "sarah" },
  { date: "2026-05-18", title: "Confirm threat-actor attribution",    status: "not-started", owner: "liang" },
];

// Team members whose work calendars can be overlaid (use roster tones)
export const overlayTeam = ["priya", "tom", "aisha", "liang", "sarah"];

export const copilot = {
  previewCount: 1,
  previewLabel: "May 6 is overloaded",
  cards: [
    {
      id: "cal-overload",
      title: "May 6 is overloaded",
      kind: "summary",
      body: "The CISA initial-report deadline, three task deadlines (CISA assembly, system isolation, evidence custody) and the 4:00 PM CISO sync all land on May 6. That's a single-point-of-failure day.",
      recommendation: {
        label: "Suggested rebalance",
        value: "Move 2 task deadlines to May 5",
        rationale: "Press-statement review and evidence custody have slack; moving them clears space for the regulatory filing.",
      },
      primaryLabel: "Rebalance the day",
    },
    {
      id: "cal-conflict",
      title: "Sarah Goldberg is double-booked",
      kind: "note",
      body: "Legal owns 3 deadlines in the May 6–9 window plus the daily stand-ups. Overlay her work calendar to see the conflict, or delegate the BAA review.",
    },
  ],
};
