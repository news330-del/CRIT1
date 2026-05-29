# CRIT1 — Crisis Management Console
## Product Specification, v2

---

## 1. Product Summary

CRIT1 is a crisis-management console for coordinating an enterprise organization's response to a cybersecurity breach or other business-threatening incident. It sits above SOAR and EDR tools, which automate technical containment, and addresses what those tools don't: the human, organizational, legal, and communications coordination that determines whether a breach becomes a manageable event or a public crisis.

The product takes the position that the failure mode in modern enterprise breaches is rarely technical detection — it's the chaos of coordinating dozens of people, multiple regulators, customer-facing teams, legal counsel, and executives in the first 72 hours under time pressure, with incomplete and shifting information. CRIT1 is built around that coordination problem.

**Reference incidents that motivate the product:** Change Healthcare (2024), MGM Resorts (2023), HCA Healthcare (2023), SolarWinds/SalesLoft (2025). In each case, technical detection was not the bottleneck; coordination, communication, and regulatory posture were.

**Target buyer:** CISO at large enterprises in regulated industries (healthcare, financial services, critical infrastructure).
**Primary daily user:** Crisis Manager — the person accountable for running the response.
**Secondary users:** CSIRT members, Investigators, Legal, Marketing/PR, Customer Success.

---

## 2. Product Vision & Differentiation

Most products in this space treat a crisis as a list of tasks to complete. CRIT1 treats a crisis as an **information-control problem** under three simultaneous pressures: regulatory clocks, public-narrative risk, and incomplete facts. Three concepts run through the product as differentiation:

**1. Fact vs. Speculation discipline.** Every piece of information generated during a crisis — Slack messages, meeting notes, drafts, hypotheses — is classified as Fact, Speculation, Unverified Claim, or Decision. External communications, by default, draw only from Facts and explicit Decisions. The Crisis Manager controls what gets reclassified and when. This is the single most consequential discipline in real crisis response and no tool currently enforces it.

**2. Stakeholder fan-out, not task lists.** Technical compromise has business consequences that cascade: a compromised EHR doesn't just mean one task; it means HHS/OCR notification within 60 days, state attorneys-general notifications under 50+ state breach laws, affected patients, hospital system partners, payor relationships, and the press. CRIT1 derives this fan-out automatically from which systems are flagged compromised, and treats each affected stakeholder as a first-class object with its own deadline, owner, and message status.

**3. Decision provenance.** Every meaningful choice made during a crisis — what to disclose, when, to whom, what to remediate first, who to bring in — is captured in an attributable, time-stamped Decision Log. This serves three audiences: legal review post-incident, regulatory inquiries, and post-mortem learning. Most crisis tooling captures *what happened*. CRIT1 captures *what was decided and why*.

These three concepts are visible in the UI as classifier chips, a dedicated Stakeholder Impact Map screen, and a Decision Log that surfaces on the Reporting screen and the CISO Executive View.

---

## 3. The Crisis Co-pilot

CRIT1 includes an AI co-pilot present as a collapsible right-rail panel on every screen. The co-pilot is not a chatbot; it is a contextual assistant that does specific things at specific moments. All co-pilot output is visually distinct (soft indigo tint, sparkle icon, "AI · review required" label) with Accept / Edit / Dismiss controls. Nothing the co-pilot produces propagates into the system of record until a human accepts it.

The co-pilot performs four functions, presented as one coherent voice rather than four separate agents:

**Trigger evaluation.** When a Signal Package arrives, the co-pilot summarizes telemetry, identifies the likely attack vector, proposes an initial severity tier and incident category, and surfaces the most relevant playbook. The Crisis Manager and CISO confirm or override.

**Communication drafting.** Generates starter content for internal announcements, customer notifications, regulatory filings, and press holding statements. Drafts are pre-tagged with their source data and visibly flag any speculation they're built on. Drafts are never sent without human review.

**Communication review.** Watches all draft communications across channels (internal, customer, regulator, press) and flags inconsistencies — different facts stated to different audiences, contradictions in timeline, premature disclosure of investigative details. Surfaces these as inline notes on the Communications screen.

**Status reporting & projection.** Generates recurring status reports based on project task completion and team contributions. Projects time-to-resolution from project burn-down. Files reports into the Repository under AI flags. Pings the Crisis Manager's inbox when content is ready.

The co-pilot is deliberately scoped: it does not take autonomous actions, it does not communicate externally, and it does not classify Fact vs. Speculation on its own — that classification is a human discipline the product *supports*, not one the AI performs.

---

## 4. Severity Tiers & Categories

Customers configure their own severity model; CRIT1 ships with a default three-tier structure that any customer can edit, extend, or restructure. The tier and category selected at Initial Assessment time drives which playbook runs, which roles are assembled, which stakeholders are flagged for notification, and which regulatory clocks start.

**Default tier structure** *(customer-editable in production; static in the prototype)*

**Tier 1 — Critical**
- Critical systems impact (ransomware or shutdown of mission-critical operational, financial, or clinical systems)
- Critical PII / PHI exposure (HIPAA-protected patient data, broad consumer PII)

**Tier 2 — Significant**
- Secondary systems impact (non-critical systems, intermittent broad performance issues)
- Key identity exposure (privileged users, executives, non-human identities, session cookies for critical systems)
- Broad identity exposure (departmental or organizational directory data)
- Critical IP exposure (strategic plans, financial results, trade secrets, architecture, negative-publicity information)
- 3rd-party exposure affecting the business (SaaS vendor breach, supply chain incident)

**Tier 3 — Contained**
- Isolated or non-material incidents (single-store insider activity, low-privilege identity exposure)
- Minor systems impact (low-privilege desktop infections)

An incident may belong to multiple categories and may shift tiers during its lifecycle. Tier 2 identity-exposure incidents commonly escalate to Tier 1 when those identities are confirmed used against critical systems — this is exactly the path the demo incident follows.

---

## 5. Roles

**Crisis Manager.** Accountable for overall coordination. Drives the team to identification and resolution, controls information flow, and reports upward to the CISO. CRIT1's primary daily user.

**CISO.** Economic buyer. Communicates crisis status to other C-level executives and the board. CRIT1 provides a dedicated read-only Executive View for the CISO — designed for 90-second check-ins between other meetings.

**CSIRT (Computer Security Incident Response Team).** Security engineers, network engineers, IT/DB admins, cloud admins, DevOps, software developers. Identify compromised systems, determine attack method, remediate, preserve evidence.

**SecOps / SOC analysts.** Often first to detect a breach. Trigger the crisis management process by sending the Signal Package.

**Investigators.** Internal or external. Identify and attribute responsible parties; assemble evidence.

**Legal.** Contract and regulatory advice, breach-notification obligations, legal frameworks, evidence preservation.

**Support / Sales / Customer Success.** Customer-facing communication, with executive escalation for largest affected accounts.

**Marketing / Communications.** Public-facing messaging via website, press, and other channels.

---

## 6. The Demo Incident: CRIT-2026-0147

A single, fully populated mock incident threads through every screen so the prototype reads as one coherent story rather than ten disconnected mockups.

**Organization:** Meridian Health Network — a regional hospital system, ~12,000 employees, 8 hospitals, ~2M patient records.

**Incident name:** CRIT-2026-0147 — "Privileged Identity Compromise"

**Attack vector:** Voice phishing (vishing). An attacker impersonated IT helpdesk to a senior infrastructure administrator, captured credentials and session tokens, and used them to reach critical clinical and identity systems.

**Severity:** Tier 1 — Critical systems impact + Critical PHI exposure (escalated from initial Tier 2 identity-exposure classification).

**Status:** Active crisis, elevated 14 hours ago at time of demo.

**Compromised identity:** Marcus Reyes — Senior Infrastructure Administrator (privileged account with access to clinical and identity infrastructure).

**Affected systems:**
- `corp-dc01` — Active Directory domain controller
- `epic-prod` — EHR / clinical records system (production)
- `patient-db-prod` — Patient records database (contains PHI for ~340,000 patients across two hospitals)

**Breach timeline:**
- **T-0** (3 days ago) — Vishing call to Marcus Reyes; credentials + MFA session captured
- **T+6h** — Anomalous logins to `corp-dc01` from unrecognized geolocation
- **T+2d** — Lateral movement detected toward `epic-prod`
- **T+3d** (today, hour 0) — SOC flags incident; Signal Package sent
- **T+3d, hour 0:30** — Crisis Manager reviews trigger with CISO; Tier 1 declared
- **T+3d, hour 14** *(current demo moment)* — Active response in progress

**Team roster** *(reused on every screen)*

| Name | Role |
|---|---|
| Dana Whitfield | Crisis Manager (primary user) |
| Robert Castellano | CISO (economic buyer) |
| Priya Nair | CSIRT Lead — Security Engineer |
| Tom Becker | CSIRT — Network Engineer |
| Aisha Mensah | CSIRT — Cloud / DevOps |
| Liang Wei | Investigations — Forensics & Threat Intel |
| Sarah Goldberg | Legal — General Counsel |
| Carlos Mendes | Marketing — Corporate Communications |
| Jenna Park | Customer Success — Patient Relations |

**Project task groups** *(reused on Project, War Room, Calendar)*

- **Incident Research:** Identify entry vector · Trace lateral movement · Determine PHI exfiltration scope · Confirm threat-actor attribution
- **Remediation:** Reset compromised credentials · Rotate session tokens · Isolate affected systems · Restore `epic-prod` from clean backup · Patch vishing-susceptible workflows
- **Communications:** Draft internal employee notice · Draft patient notification (HIPAA-required) · Prepare CISA initial report · Prepare press holding statement · Brief executive team
- **Legal:** Assess HIPAA breach-notification obligations · Review affected business associate agreements · Engage outside breach counsel · Preserve evidence chain of custody

**Key deadlines:**
- **CISA initial report** due 72 hours from confirmed material incident
- **CISA resolution report** due 30 days from discovery
- **HIPAA Breach Notification Rule** — individual notification within 60 days; HHS/OCR notification within 60 days (or annually if <500 affected); media notification within 60 days if >500 in a state/jurisdiction
- **Daily CSIRT stand-ups** — 9:00 AM
- **Mon/Wed/Fri CISO syncs** — 4:00 PM

---

## 7. Screen Inventory

Eleven screens, ordered by demo flow. Team and Repository are slide-outs from the War Room rather than full screens.

| # | Screen | Purpose |
|---|---|---|
| 1 | Home Dashboard | Crisis Manager landing; multi-incident view; inbox |
| 2 | Trigger Signal Package | SOC handoff; AI summary; severity recommendation |
| 3 | Initial Assessment | Tier/Category selection; playbook match; war-room spin-up |
| 4 | **War Room** *(hub)* | Clock, team, project, comms feed, calendar, repo, regulatory chips, Decision Log preview |
| 5 | Project | Asana-style board; four task groups; multiple views |
| 6 | Calendar | Master schedule; regulatory milestones highlighted |
| 7 | Communications | Slack/Zoom unified; **Fact/Speculation classifier**; AI consistency review |
| 8 | **Stakeholder Impact Map** | Systems → affected stakeholders → notification status |
| 9 | **Regulatory Posture** | CISA deadlines, owners, draft status |
| 10 | Reporting + Decision Log | MTTD/MTTR + outcome metrics + decision history |
| 11 | **CISO Executive View** | Read-only exec surface for 90-second check-ins |

### 7.1 Home Dashboard

The Crisis Manager's command view. Multi-incident overview, prominent Tier 1 active crisis card for CRIT-2026-0147, CRIT1 Inbox showing the flagged Trigger Signal Package with an AI summary preview, real-time readout tiles (tasks completed, open questions flagged by the team, comms drafts with delivery status, upcoming Zoom sessions, recent repository activity). Notification bell in the top bar. Co-pilot rail collapsed by default; expandable to show the trigger AI summary.

### 7.2 Trigger Signal Package

A detail view of the SOC's incoming signal package. Telemetry & indicators: compromised identity card (Marcus Reyes with photo, role, privilege level, MFA status), affected systems with criticality chips, sample log/pattern snippets in a code block, potential impact statement ("critical clinical + PHI systems at risk"), and the breach timeline rendered as a horizontal sequence. The Co-pilot rail expands automatically here, showing: a summary of the package, a recommended initial severity (Tier 1 — Critical), a recommended incident category, and the matched playbook name. Accept / Edit / Dismiss controls on the AI recommendation.

### 7.3 Initial Assessment

Tier and Category selector — default tiers visible, color-coded, Tier 1 pre-selected based on co-pilot recommendation. Display-only in the prototype; the spec acknowledges tier configuration is a customer-editable feature in production. The matched playbook is named ("Tier 1 — Privileged Identity Compromise"). On confirmation, a sequence of status messages animates in over ~3 seconds:
- ✓ Virtual War Room created
- ✓ Playbook loaded — Tier 1 Privileged Identity Compromise
- ✓ Team assigned per playbook (9 members)
- ✓ Slack channel `#crisis-crit-2026-0147` created
- ✓ Zoom bridge opened
- ✓ Project plan generated — 16 tasks across 4 groups
- ✓ Stakeholder Impact Map derived — 4 stakeholder categories flagged
- ✓ Regulatory clocks started — CISA initial report (72h), CISA resolution (30d)
- ✓ Incident Resolution Clock started

Large primary "Enter War Room" button at the end.

### 7.4 War Room (the hub)

Central command. Pinned at top: the Incident Resolution Clock (count-up since elevation) plus countdown chips for CISA initial report and CISA resolution deadlines. Color shifts amber when within 24 hours, red when within 4.

Below the clock, a grid of panels:

- **Team panel** — avatars + names/roles, "Edit Team" button opens a slide-out
- **Project summary** — task groups with per-task % complete and overall % bar; behind-schedule tasks highlighted with owner and short status note; "Edit Project" button
- **Communications feed** — latest Slack messages + meeting-note snippets, newest first; each message carries its Fact/Speculation chip; "View Communications" button
- **Calendar panel** — next few deadlines/meetings/task due-dates; "Edit Calendar" button
- **Repository panel** — most recent document posts; "Open Repository" button opens slide-out
- **Decision Log preview** — last 3 decisions made; "View Full Log" button
- **Stakeholder Impact preview** — count of affected stakeholders by category; "View Impact Map" button

Buttons for **Incident Options** and **Reporting**.

In the Co-pilot rail: an "Auto-generated status update ready for review" card.

### 7.5 Project Screen

Asana-style board with four groupings (Incident Research, Remediation, Communications, Legal), fully populated from the shared task list. View tabs: **Board**, **List**, **Calendar**, **Timeline**. Tasks show assignee avatar(s), due date, status chip (on-track / at-risk / behind / complete), brief details. Drag-to-move between groups implied visually. Editing is mock — clicking a task opens a detail drawer with read-only fields styled as editable.

### 7.6 Calendar Screen

Populated single-month calendar. Daily 9:00 AM CSIRT stand-ups, Mon/Wed/Fri 4:00 PM CISO syncs, task deadlines pulled from the Project screen, and highlighted regulatory events — **CISA initial report (day 3 marker)** and **CISA resolution report (day 30 marker)**. A "Schedule meeting" affordance with Zoom-labeled events implies integration. Toggleable overlay of team members' work calendars.

### 7.7 Communications Screen

Unified scrollable view of Slack channel threads and Zoom meeting notes. Filters by date, contributor/speaker, and channel. Keyword search bar.

**Fact / Speculation classifier** is the centerpiece. Every message and note carries a chip:
- 🟢 **Fact** — verified, sourced
- 🟡 **Speculation** — informed guess, not yet confirmed
- ⚪ **Unverified** — claim not yet evaluated
- 🔵 **Decision** — explicit decision made

Hovering a chip shows the classification source (auto-classified by co-pilot vs. human-set) and a "Reclassify" affordance.

Demo content:
- **CSIRT thread** — Priya/Tom/Aisha discussing containment, mixing confirmed facts (logs show X) with speculation (the attacker likely also accessed Y); chips visible
- **Marketing thread** — Carlos drafting patient notification language, with co-pilot consistency note flagging a contradiction between the internal employee notice (which uses "potential" exposure) and the customer draft (which says "confirmed")
- **Zoom notes from latest CISO sync** — Robert Castellano's decisions, each captured as a Decision chip and auto-routed to the Decision Log

Co-pilot rail shows the active consistency review and offers to draft a reconciled version of conflicting messages.

### 7.8 Stakeholder Impact Map *(new)*

A dedicated screen that fans technical compromise out to business consequences. Left side: the three compromised systems as cards (`corp-dc01`, `epic-prod`, `patient-db-prod`). Right side: affected stakeholders, grouped:

- **Patients** — ~340,000 PHI records exposed; HIPAA individual notification required within 60 days; current draft status; owner: Jenna Park
- **HHS / OCR** — Federal breach notification required (>500 individuals affected → within 60 days, not annual rollup); owner: Sarah Goldberg
- **State Attorneys General** — Multiple states' breach laws triggered (Texas, Oklahoma based on patient geo); owner: Sarah Goldberg
- **Hospital partners** — 3 affiliated facilities with shared identity infrastructure; Business Associate Agreement notifications required; owner: Sarah Goldberg + Jenna Park
- **Payors** — 7 major insurance contracts include breach-notification clauses; owner: Sarah Goldberg
- **Press / Public** — Holding statement prepared; not yet released; owner: Carlos Mendes
- **Internal employees** — Notice drafted; pending Legal review; owner: Carlos Mendes

Each stakeholder card shows: who, how many, what's required, deadline countdown, current draft status (Not Started / Drafted / In Review / Approved / Sent), owner. Lines connect compromised systems to the stakeholder groups they affect. This is the screen that makes the business consequences visible — the fan-out from one technical event.

Co-pilot rail offers to draft starter messages for any stakeholder group whose status is "Not Started."

### 7.9 Regulatory Posture *(new)*

Per the user's direction, focused on CISA only. (HIPAA breach-notification appears in the Stakeholder Map.)

Two CISA deadlines as large countdown components:
- **CISA Initial Report** — 72 hours from confirmed material incident; current countdown; owner: Sarah Goldberg; draft status: In Review
- **CISA Resolution Report** — 30 days from discovery; current countdown; owner: Sarah Goldberg; draft status: Not Started

Each countdown shows: what the regulation requires (short plain-English summary), what we know so far that goes into the report (linked to relevant Fact-classified messages and Decisions), what's missing, owner, draft preview.

This screen makes the regulatory clock concrete and owned, not just a chip in the corner of the war room.

### 7.10 Reporting + Decision Log

Two sections on one screen.

**Reporting** — executive dashboard with KPI tiles:
- **Mean Time to Detect (MTTD)** — current incident: 3 days (highlighted as exceeding target)
- **Mean Time to Respond (MTTR)** — current incident: 30 minutes from trigger to elevation
- **Mean Time to Recover** — projected: 6 days based on project burn-down
- **Cost per incident** — projected $4.2M including labor, downtime, projected fines, reputational exposure
- **Regulatory compliance adherence** — on track for CISA; HIPAA at-risk
- **Customer retention / trust recovery** — N/A (post-incident metric)
- **Recurrence rate** — vishing-attributed incidents: 2 in trailing 12 months

Co-pilot rail shows an auto-generated executive status update with projected time-to-resolution.

**Decision Log** — a chronological table of every decision made during the incident. Columns: Timestamp · Decision · Made by · Based on · Alternatives considered · Status (Pending / Executed / Reversed). Sample entries:
- T+0:30 — Declare Tier 1 — Robert Castellano (CISO) — Based on AI trigger summary + CSIRT initial assessment — Alternative: Tier 2 with watch — Status: Executed
- T+2:15 — Isolate `epic-prod` from network — Priya Nair (CSIRT Lead) + Dana Whitfield (Crisis Manager) — Based on confirmed lateral movement evidence — Alternative: Allow continued operation with enhanced monitoring (rejected due to PHI exposure risk) — Status: Executed
- T+6:00 — Engage outside breach counsel (Morrison & Foerster) — Sarah Goldberg (Legal) — Based on HIPAA notification scope + state AG fan-out — Alternative: Internal counsel only (rejected due to multi-state complexity) — Status: Executed
- T+8:30 — Hold press statement; do not release proactively — Robert Castellano (CISO) — Based on Liang Wei investigation timing concerns; releasing now would alert threat actor — Alternative: Proactive disclosure (rejected for investigation integrity) — Status: Executed
- T+12:00 — Patient notification language: "may have been affected" vs "was affected" — Pending — Decision required by T+18:00 — Owner: Sarah Goldberg + Carlos Mendes

The Decision Log is the screen most directly aimed at the CISO/Legal audience and the post-incident regulatory-review use case.

### 7.11 CISO Executive View *(new)*

Read-only surface designed for Robert Castellano. Single screen, no navigation away. Sections:

- **At a glance** — Severity tier, clock, time since elevation, current resolution projection
- **Top 3 risks right now** — co-pilot-surfaced, e.g., "HIPAA notification deadline at-risk; outside counsel not yet engaged; press statement holding but reporter inquiries beginning"
- **Decisions awaiting CISO input** — items from the Decision Log marked Pending where the CISO is the owner or sign-off
- **Latest exec-ready talking points** — co-pilot-generated, fact-only, suitable for board / board-chair / external execs; clearly badged AI; one-click copy
- **Stakeholder notification status** — compact view of the Stakeholder Map; counts and deadlines
- **Regulatory posture** — CISA countdowns at a glance

The CISO Executive View is the screen that demonstrates the product understands its economic buyer.

---

## 8. Out of Scope for the Prototype

- Severity tier configuration (move-between-tiers, edit/create categories, soft-delete-with-warning) — show as static UI
- Real integrations (SOC/SigInt, Slack, Zoom, Teams, CRM, Splunk, threat intel, operational telemetry) — represent visually only (logos, "Zoom" labels, connected-status chips)
- Authentication, backend, persistence
- Real AI calls — all co-pilot output is hard-coded
- Multi-tenant or multi-incident workflows beyond the demo incident
- Mobile / responsive design — desktop-first; one viewport size

---

## 9. Design System

**Aesthetic:** Light, clean, professional. Enterprise security tone (in the spirit of Semperis Ready1), not a dark "SOC hacker" theme. Calm and trustworthy. High information density without clutter.

**Layout:** Persistent left sidebar navigation with CRIT1 wordmark at top and links to every screen. Slim top bar with active incident name, user avatar, notification bell, and a compact Incident Resolution Clock chip. Persistent collapsible Co-pilot right rail.

**Color:**
- Background: near-white / very light gray
- Cards: white with soft borders and subtle shadows
- Primary: deep navy / slate blue
- Accent: warm amber/orange, used sparingly for emphasis and key actions
- Severity: Tier 1 = red, Tier 2 = amber, Tier 3 = blue/gray
- Status: on-track = green, at-risk = amber, behind = red, complete = green check, not-started = gray
- Fact/Speculation: Fact = green, Speculation = amber, Unverified = gray, Decision = blue
- AI elements: soft indigo/violet tint, distinct from all functional colors

**Typography:** Clean sans-serif. Generous whitespace. Clear hierarchy.

**The AI badge component:** Defined once, reused everywhere AI content appears. Soft indigo/violet card background, small sparkle icon, label "AI · review required" or "AI-generated · review required." Three controls: Accept · Edit · Dismiss. Visual treatment is consistent enough that users always recognize AI content within 200ms.

**The Incident Resolution Clock:** Prominent count-up timer pinned to the War Room top. Format: `Time since elevation: 14:32:07` with seconds ticking. Plus chips for regulatory deadlines (CISA initial, CISA resolution). On other screens, appears as a compact chip in the top bar.

**Motion:** Restrained. Clock ticks. Status messages cascade on assessment-to-war-room transition (~3 seconds total). Task % bars animate when values change. Subtle pulse indicator when new data arrives in a feed. No streaming chat, no fake terminal output, no decorative animation.

---

## 10. Success Criteria for the Prototype

The prototype succeeds if a CISO viewing the demo:

1. Recognizes the Fact/Speculation classifier as solving a problem they've personally experienced
2. Understands the Stakeholder Impact Map as the right shape for the business-consequence fan-out problem
3. Sees the Decision Log and immediately thinks of a regulatory inquiry or post-mortem where they needed exactly that
4. Notices the CISO Executive View and recognizes it as designed for them, not retrofitted
5. Reads the Co-pilot rail as a coherent product surface, not four bolted-on AI features

The prototype's job is not to demonstrate engineering capability. It's to demonstrate that someone running this product line understands the work, the buyer, and the problem at a level the competition doesn't.
