# CRIT1 Prototype — Claude Code Instructions

This file is for Claude Code. Read it before doing anything. Re-read it any time something is unclear.

---

## What this project is

A **one-and-done interview demo prototype** for **CRIT1**, a crisis-management console concept. It will be shown to Semperis in a single interview, then likely never developed further. Optimize for **demo polish and deployment simplicity**, not for long-term maintainability, extensibility, or production-readiness.

The prototype is a **13-screen single-page web app** that the user (the candidate) will click through live during the interview, hosted as a static site on Netlify.

Nothing in this prototype is real — no backend, no auth, no live data, no AI calls. Every screen is hard-coded to show the same one mock incident.

---

## Reference materials (read these before building)

- **`./SPEC.md`** — the full product specification. Source of truth for **what each screen contains** (data, copy, structure, behavior, the three product pillars, the demo incident).
- **`https://api.anthropic.com/v1/design/h/IVzVK9dYtU-SI6bfz42CPw`** — Design from Claude Design. Source of truth for **how each screen looks**. The visual style is already locked. **Match these faithfully — do not redesign.** Translate the inline/embedded styles into Tailwind utilities, but preserve layout, color, spacing, typography density, and component composition.

The pattern for building any screen: open the corresponding HTML export to see the look, open `SPEC.md` for the content and data details, then implement in React + Tailwind.

---

## Stack (locked — do not deviate)

- **Vite** (scaffold with `npm create vite@latest` — React template, JavaScript not TypeScript)
- **React** (function components, hooks, `useState`/`useContext` for any state — no Redux, Zustand, etc.)
- **Tailwind CSS** (configure per Tailwind's Vite guide)
- **react-router-dom** (client-side routing, one route per screen)
- **framer-motion** (for restrained animations — clock ticks, assessment cascade, slide-outs, subtle pulses)
- **lucide-react** (icons)

That's the entire dependency list. **Do not add anything else without asking first.**

---

## Hard constraints (do not do these)

- **No TypeScript.** Plain `.jsx` files.
- **No Next.js, Remix, or any SSR/meta-framework.** Plain Vite + React SPA.
- **No backend, no database, no API calls, no fetch().** All data is imported from a local JS file.
- **No authentication.** There is no login screen.
- **No real AI integration.** All "Co-pilot" content is hard-coded strings in the mock-data file.
- **No testing framework, no Storybook, no linting setup beyond what Vite ships with.** This is a throwaway demo.
- **No state-management library.** React's built-in hooks are sufficient.
- **Do not "improve" or "modernize" the design.** The visual style is locked by the HTML exports. Your job is faithful translation to React components, not redesign. If you think something in the design is wrong, leave it alone and mention it in your response — do not silently change it.
- **Do not refactor across screens unprompted.** Build each screen as specified, then stop.

---

## File structure

Use this layout exactly:

```
src/
  data/
    mockIncident.js          # SINGLE source of truth for all incident data
  components/
    Layout.jsx                # Persistent shell: sidebar + top bar + co-pilot rail
    Sidebar.jsx               # Left nav with CRIT1 wordmark + screen links
    TopBar.jsx                # Incident name, clock chip, notifications, avatar
    CoPilotRail.jsx           # Collapsible right rail, present on every screen
    AICard.jsx                # Reused AI card (indigo tint, sparkle, Accept/Edit/Dismiss)
    FactChip.jsx              # Fact / Speculation / Unverified / Decision chip
    SeverityChip.jsx          # Tier 1/2/3 chip
    StatusChip.jsx            # on-track / at-risk / behind / complete / not-started
    ResolutionClock.jsx       # Count-up timer + CISA countdown chips
  screens/
    Dashboard.jsx
    WarRoom.jsx
    Communications.jsx
    StakeholderMap.jsx
    Reporting.jsx             # Includes Decision Log
    RegulatoryPosture.jsx
    CISOExecutiveView.jsx
    Project.jsx
    Calendar.jsx
    TeamSlideout.jsx          # Renders over WarRoom
    RepositorySlideout.jsx    # Renders over WarRoom
    Trigger.jsx
    InitialAssessment.jsx
  App.jsx                     # Router + Layout wrapper
  main.jsx
  index.css                   # Tailwind directives
netlify.toml                  # SPA redirect rule (see Deployment)
```

The **single shared mock-data file is the most important design decision.** Every screen imports from `src/data/mockIncident.js`. Global changes (renaming a system, adjusting a deadline) happen in one place.

---

## Routes

| Path | Screen |
|---|---|
| `/` | Dashboard |
| `/war-room` | War Room (hub) |
| `/communications` | Communications |
| `/stakeholder-map` | Stakeholder Impact Map |
| `/reporting` | Reporting + Decision Log |
| `/regulatory-posture` | Regulatory Posture |
| `/ciso-view` | CISO Executive View |
| `/project` | Project |
| `/calendar` | Calendar |
| `/trigger` | Trigger Signal Package |
| `/initial-assessment` | Initial Assessment |

Team and Repository are **slide-outs over War Room**, not full routes. Open via state in the War Room, not a URL change.

---

## Design system quick reference

(Source of truth is the HTML exports. This is a fallback if anything is unclear.)

- **Aesthetic:** light, clean, professional enterprise security tool. Not a dark "SOC hacker" theme.
- **Background:** near-white / very light gray. **Cards:** white with soft borders and subtle shadows.
- **Primary color:** deep navy / slate blue. **Accent:** warm amber/orange, used sparingly.
- **Severity:** Tier 1 = red, Tier 2 = amber, Tier 3 = blue/gray.
- **Status:** on-track = green, at-risk = amber, behind = red, complete = green check, not-started = gray.
- **Fact/Speculation chips:** Fact = green, Speculation = amber, Unverified = gray, Decision = blue.
- **AI elements:** soft indigo/violet tint, sparkle icon, "AI · review required" label, Accept/Edit/Dismiss controls. Distinct from all functional colors.
- **Typography:** clean sans-serif. Generous whitespace. Clear hierarchy.
- **Motion:** restrained. Clock seconds tick. Assessment status cascade ~3 seconds. Subtle pulse on new data. **No streaming chat, no fake terminal output, no decorative animation.**

---

## Deployment (Netlify)

The user will deploy by dragging `dist/` onto netlify.com after `npm run build`.

**Critical:** because this uses client-side routing, Netlify needs a redirect rule or every non-root URL returns 404 on refresh. Create `netlify.toml` at the project root with exactly this:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

Also: set the Vite `base` to `'/'` (the default — just confirm it's not changed) and avoid absolute paths to local assets. Always verify production builds work via `npm run preview` before deployment.

---

## How to work with the user

- This is an indie developer building a demo for an interview. Move fast, ask before adding dependencies, surface anything that looks wrong rather than silently working around it.
- If the spec and an design disagree, **the design wins for visuals, the spec wins for content/data.** If they disagree on something that's both (e.g., a panel exists in the spec but not in the export), ask.
- After each screen is built, briefly note any deviations from the export and why.
- Don't ask for clarification on style decisions — defer to the design.
- Don't generate new screens beyond the 13 listed.
