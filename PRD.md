# CRIT1 Prototype — Build PRD

A bite-sized implementation plan for the **CRIT1 crisis-management console** prototype. Every task is sized so a single Sonnet subagent can complete it without exhausting its context window.

---

## 0. How to use this PRD

1. **Read [§1 Project context](#1-project-context) and [§2 Design system reference](#2-design-system-reference) first.** Every subagent task assumes this is loaded.
2. **Each task in [§4 Build plan](#4-build-plan) is self-contained.** It states inputs (files to read), outputs (files to create/modify), and acceptance criteria.
3. **Tasks are ordered.** Do not parallelize across phase boundaries. Within a phase, parallelize only where noted.
4. **Subagent prompt template:** quote the task section verbatim, plus links to §1, §2, §3, and the relevant design files in `/tmp/design/dad-s-project-v2/project/`.

---

## 1. Project context

### What we're building

A **13-screen single-page React demo** for **CRIT1**, a crisis-management console concept. Will be shown to Semperis in a one-shot interview demo. Optimize for **demo polish and deployment simplicity**, not maintainability or production-readiness.

- No backend, no auth, no real AI, no real API calls.
- Every screen renders from a single hard-coded mock incident (CRIT-2026-0147).
- Hosted as a static site on Netlify (drag-and-drop `dist/`).

### Stack (locked)

| Tool | Version | Purpose |
|---|---|---|
| **Vite** | latest | Scaffold (React template, **JavaScript not TypeScript**) |
| **React** | 18+ | Function components, hooks; `useState`/`useContext` only |
| **Tailwind CSS** | latest | Styling; configured via Tailwind's Vite guide |
| **react-router-dom** | latest | Client-side routing, one route per screen |
| **framer-motion** | latest | Restrained motion (clock ticks, cascade, slide-outs) |
| **lucide-react** | latest | Icons |

**Do not add any other dependencies.** If a task seems to require one, stop and ask.

### Hard constraints

- **No TypeScript.** Plain `.jsx`.
- **No SSR / meta-framework.** Plain Vite + React SPA.
- **No backend / fetch / DB.** All data imported from `src/data/` modules.
- **No auth, no login screen.**
- **All co-pilot content is hard-coded strings** in `src/data/` modules.
- **No testing framework, no Storybook, no extra lint setup.**
- **No state-management library.** Hooks only.
- **No design improvements.** The design is locked by the HTML/JSX exports.

### Design source of truth

**Design handoff bundle:** `/tmp/design/dad-s-project-v2/project/`

Two parallel exports per screen:
- `crit1-<screen>.jsx` — React prototype (uses inline `style={{}}` + classNames from `crit1-base.css`)
- `CRIT1 <Screen>.html` — standalone HTML export

Plus shared shell: `crit1-shell.jsx`, `crit1-base.css`, `crit1-data.js`.

Translate the inline styles into Tailwind utilities, preserving layout, color, spacing, typography density, and component composition. If design vs. spec disagree: **design wins for visuals, spec wins for content**.

### Routes

| Path | Screen |
|---|---|
| `/` | Dashboard |
| `/war-room` | War Room (hub) |
| `/communications` | Communications |
| `/stakeholder-map` | Stakeholder Impact Map |
| `/reporting` | Reporting + Decision Log |
| `/regulatory-posture` | Regulatory Posture |
| `/ciso-view` | CISO Executive View (sidebar muted) |
| `/project` | Project |
| `/calendar` | Calendar |
| `/trigger` | Trigger Signal Package |
| `/initial-assessment` | Initial Assessment |

Team and Repository are **slide-outs over War Room**, not full routes.

---

## 2. Design system reference

Pulled from `crit1-base.css`. Map these to a Tailwind theme extension (in `tailwind.config.js`) so screen code references semantic tokens instead of hex codes.

### Color tokens

```js
// tailwind.config.js → theme.extend.colors
{
  bg:        '#F4F6F9',
  card:      '#FFFFFF',
  border:    '#E6E9EF',
  border2:   '#D9DEE7',
  ink:       '#101B2D',   // primary text
  ink2:      '#33415A',
  ink3:      '#69768B',
  ink4:      '#9AA6B8',
  navy:      '#162338',   // sidebar bg, primary button
  navy2:     '#1E2E48',
  accent:    '#DD7A36',   // amber-orange accent
  accentInk: '#B85F22',
  ai:        '#6A5BD0',   // AI/co-pilot indigo
  aiBg:      '#F2EFFC',
  aiBorder:  '#DDD6F6',
  ok:        '#1F7A4D',
  warn:      '#9A6207',
  bad:       '#C0271F',
  info:      '#2563CE',
  // Severity backgrounds
  tier1Bg:   '#FCEBEA',  tier1Bd: '#F3C9C5',
  tier2Bg:   '#FBF1DD',  tier2Bd: '#EFD8AC',
  tier3Bg:   '#EEF1F6',  tier3Bd: '#D7DEE9',
  // Status backgrounds
  okBg:      '#E7F4ED',
  warnBg:    '#FBF1DD',
  badBg:     '#FCEBEA',
  infoBg:    '#E8EFFC',
}
```

### Typography

- Sans: `"IBM Plex Sans", system-ui, sans-serif`
- Mono: `"IBM Plex Mono", ui-monospace, monospace` (for codes, times, file names)
- Body: 14px / line-height 1.45
- H1 (page): 27px, weight 700, letter-spacing -0.02em
- Eyebrow: 11px, weight 600, uppercase, letter-spacing 0.13em
- Subhead: 13.5px, color ink3

Load IBM Plex from Google Fonts in `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

### Shape & elevation

- Card radius: 14px
- Chip/badge radius: 5–9px
- Button radius: 9px
- Input radius: 9px
- Shadow (default): `0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)`
- Shadow (lg, for drawers/toasts): `0 8px 30px rgba(16,27,45,.10)`

### Spacing rhythm

- Card padding: 15–18px (header), 18–24px (body)
- Section gap inside cards: 13–15px
- Page gutter: 26px top, 30px sides
- Panel grid gap (War Room): 16px

### Semantic chip categories

| Category | Values | Colors |
|---|---|---|
| **Tier** | 1 / 2 / 3 | bad / warn / ink3 |
| **Status** | on-track / at-risk / behind / complete / not-started | ok / warn / bad / ok+check / ink3 |
| **Fact** | fact / speculation / unverified / decision | ok / warn / ink3 / info |
| **Delivery** | draft / in-review / not-started / sent | warn / info / ink4 / ok |
| **AI badge** | "AI · review required" | ai on aiBg |

All chips: 11–12px text, weight 600–700, uppercase letter-spacing 0.04em, optional dot prefix, optional icon.

### Layout shell

- Sidebar: 250px wide, navy bg, white text
- Top bar: 62px tall, white, bottom-border
- Co-pilot rail: 380px wide, slides in from right; `c1-app.rail-open .c1-main` gets `margin-right: 380px`
- Main scroll area: `padding: 26px 30px 8px`

### Motion (framer-motion)

- Clock ticks: 1s setInterval (no easing; looks real)
- Drawer slide: `transform: translateX(100% → 0)`, 280ms `cubic-bezier(.4,0,.2,1)`
- Toast pop-in: 200ms, slight Y offset
- Assessment cascade: items fade in 330ms apart
- Pulse on live dot: 2.4s infinite (`pulse` keyframes)
- Risk pulse on task tiles: 2.6s infinite box-shadow

---

## 3. File structure (final)

Use exactly this layout.

```
dads-project/
├── PRD.md                    (this file — keep it; subagents reference it)
├── SPEC.md                   (already present)
├── CLAUDE.md                 (already present)
├── netlify.toml              (added in §4.7)
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── index.html                (Vite root; include Plex font link)
└── src/
    ├── main.jsx
    ├── App.jsx               (router + Layout wrapper)
    ├── index.css             (Tailwind directives + a few keyframes)
    ├── data/
    │   ├── index.js          (re-exports everything from the modules below)
    │   ├── shared.js         (roster, activeIncident, deadlines, nav, by(), global copilot)
    │   ├── dashboard.js      (otherIncidents, inbox, tiles)
    │   ├── warRoom.js
    │   ├── trigger.js
    │   ├── assessment.js
    │   ├── project.js
    │   ├── calendar.js
    │   ├── comms.js
    │   ├── stakeholderMap.js
    │   ├── regulatory.js
    │   ├── reporting.js
    │   ├── ciso.js
    │   ├── team.js
    │   └── repo.js
    ├── lib/
    │   ├── time.js           (fmtElapsed, fmtCountdown, useTicker)
    │   └── tokens.js         (TIER/STATUS/FACT/DELIVERY config objects)
    ├── components/
    │   ├── Layout.jsx
    │   ├── Sidebar.jsx
    │   ├── TopBar.jsx
    │   ├── CoPilotRail.jsx
    │   ├── AICard.jsx
    │   ├── FactChip.jsx
    │   ├── TierChip.jsx
    │   ├── StatusChip.jsx
    │   ├── DeliveryChip.jsx
    │   ├── Avatar.jsx
    │   ├── ResolutionClock.jsx
    │   ├── Drawer.jsx        (shared right-side drawer shell)
    │   └── Toast.jsx
    └── screens/
        ├── Dashboard.jsx
        ├── WarRoom.jsx
        ├── Communications.jsx
        ├── StakeholderMap.jsx
        ├── Reporting.jsx
        ├── RegulatoryPosture.jsx
        ├── CISOExecutiveView.jsx
        ├── Project.jsx
        ├── Calendar.jsx
        ├── Trigger.jsx
        ├── InitialAssessment.jsx
        └── slideouts/
            ├── TeamSlideout.jsx
            └── RepositorySlideout.jsx
```

---

## 4. Build plan

### Phase 0 — Scaffold

#### Task 0.1 — Scaffold Vite + Tailwind + dependencies ✅ DONE

- **Inputs:** §1, §2, §3 of this PRD.
- **Goal:** Empty Vite React/JS app running on `npm run dev`, Tailwind compiling, all listed deps installed, Plex font loaded, theme tokens from §2 wired into `tailwind.config.js`.
- **Steps:**
  1. `npm create vite@latest . -- --template react` in the project root. Accept overwrite if prompted; preserve `CLAUDE.md`, `SPEC.md`, `PRD.md`, `progress.txt`.
  2. Install deps: `react-router-dom`, `framer-motion`, `lucide-react`, `tailwindcss`, `postcss`, `autoprefixer`.
  3. `npx tailwindcss init -p`.
  4. Edit `tailwind.config.js`: set `content: ['./index.html','./src/**/*.{js,jsx}']`, add the color tokens from §2 under `theme.extend.colors`, add font families (`sans: ['IBM Plex Sans', ...]`, `mono: ['IBM Plex Mono', ...]`), add box-shadows (`card`, `lg`), add custom radii if needed.
  5. Replace `src/index.css` with `@tailwind base; @tailwind components; @tailwind utilities;` plus the `pulse`, `riskpulse`, and `shine` keyframes from `crit1-base.css` (lines 54–55, plus shine/riskpulse referenced in `crit1-warroom.jsx`).
  6. Add Plex font `<link>` tags to `index.html` `<head>`.
  7. Set `<title>` to `CRIT1 — Crisis Management Console`.
  8. Stub `src/App.jsx` with a single `<div className="p-8">CRIT1 prototype scaffold</div>`.
- **Acceptance:**
  - `npm run dev` starts; localhost shows the stub div with Plex Sans rendered.
  - `npm run build` succeeds, produces `dist/`.
  - `tailwind.config.js` has all tokens from §2.

---

### Phase 1 — Data layer

The data lives in **one file per screen** under `src/data/`. A barrel `index.js` re-exports everything so screens can `import { warRoom } from '../data'`. Each subagent only reads its own slice plus `shared.js`.

Tasks 1.1a / 1.1b / 1.1c may run in parallel. Task 1.2 depends on all three.

**Universal constraints for all data tasks:**
- Strip the `window.CRIT1*` IIFE wrappers; export plain ES modules.
- Do not invent data. Copy values from the design data files verbatim.
- Preserve all co-pilot card text verbatim (these are the AI demo strings).
- Preserve numeric clock seeds exactly (e.g. `elevatedSecondsAgo: 14*3600 + 32*60 + 7`).
- If a design file calls a `by(id)` helper inline, leave it as a string `id`; consumers will resolve it via the `by()` helper in `shared.js`.

#### Task 1.1a — Shared + Dashboard + War Room data ✅ DONE

- **Inputs:**
  - `SPEC.md` §6 (Demo Incident) for content verification.
  - `/tmp/design/dad-s-project-v2/project/crit1-data.js` (global).
  - `/tmp/design/dad-s-project-v2/project/crit1-warroom-data.js`.
- **Outputs:**
  - `src/data/shared.js` — `roster`, `activeIncident`, `deadlines`, `nav`, `copilot` (the global Dashboard-default copilot from `crit1-data.js`), and `by(id)` helper.
  - `src/data/dashboard.js` — `otherIncidents`, `inbox`, `tiles`.
  - `src/data/warRoom.js` — `{ groups, feed, calendar, repo, decisions, stakeholders, presence, events, copilot }`.
- **Acceptance:** Three files exist; values match the design data files exactly; no `window.*` references remain.

#### Task 1.1b — Project + Calendar + Communications + Stakeholder data ✅ DONE

- **Inputs:**
  - `/tmp/design/dad-s-project-v2/project/crit1-project-data.js`
  - `/tmp/design/dad-s-project-v2/project/crit1-calendar-data.js`
  - `/tmp/design/dad-s-project-v2/project/crit1-comms-data.js`
  - `/tmp/design/dad-s-project-v2/project/crit1-stakeholder-data.js`
- **Outputs:**
  - `src/data/project.js` — `{ groups, tasks, views, copilot }`.
  - `src/data/calendar.js` — `{ config, recurring, regulatory, deadlines, overlayTeam, copilot }`.
  - `src/data/comms.js` — `{ threads, channels, dates, copilot }`.
  - `src/data/stakeholderMap.js` — `{ systems, SYS_STATE, stakeholders, STATUS, copilot }`.
- **Acceptance:** Four files exist; data matches design exactly.

#### Task 1.1c — Regulatory + Reporting + CISO + Trigger + Assessment + Team + Repo data ✅ DONE

- **Inputs:**
  - `crit1-regulatory-data.js`, `crit1-reporting-data.js`, `crit1-ciso-data.js`, `crit1-trigger-data.js`, `crit1-assessment-data.js`, `crit1-team-data.js`, `crit1-repo-data.js`.
- **Outputs:**
  - `src/data/regulatory.js` — `{ reports, STATUS, copilot }`.
  - `src/data/reporting.js` — `{ kpis, decisions, DSTATUS, copilot }`.
  - `src/data/ciso.js` — `{ glance, risks, decisions, talkingPoints, stakeholders, STATUS, regulatory }`.
  - `src/data/trigger.js` — `{ identity, systems, logLines, impact, timeline, meta, copilot }`.
  - `src/data/assessment.js` — `{ tiers, categories, playbook, cascade }`.
  - `src/data/team.js` — `{ groups, detail, AVAIL }`.
  - `src/data/repo.js` — `{ folders, documents, defaultFolder, defaultDoc }`.
- **Acceptance:** Seven files exist; data matches design exactly.

#### Task 1.2 — Data barrel `src/data/index.js` ✅ DONE

- **Inputs:** outputs of 1.1a/b/c.
- **Goal:** Re-export everything so screens can do `import { warRoom, shared } from '../data'` or `import { roster, activeIncident, by } from '../data'`.
- **File content (literally):**
  ```js
  export * from './shared';
  export { default as dashboard } from './dashboard';   // or named exports, pick one style and apply consistently
  // …one line per screen module
  ```
  Use named re-exports (`export { warRoom } from './warRoom'`) so `warRoom` is a single object per screen module. Equivalent for every screen file from 1.1a/b/c.
- **Acceptance:** `npm run dev` compiles; a trivial test (`import { activeIncident, warRoom, project } from './data'` inside `App.jsx`) doesn't throw.

---

### Phase 2 — Shared shell

Tasks 2.1–2.3 may run in parallel. Task 2.4 depends on 2.1–2.3. Task 2.5 depends on 2.4.

#### Task 2.1 — Shared chips + tokens ✅ DONE

- **Inputs:** `crit1-shell.jsx` (lines 56–125: TIER/STATUS/DELIVERY/FACT chip code), §2 token mapping.
- **Goal:** Build `src/lib/tokens.js` (config objects) and small chip components in `src/components/`:
  - `TierChip.jsx` — props: `{ tier: 1|2|3, full?: boolean }`. Renders the colored chip with dot + label per `crit1-shell.jsx:61–73`.
  - `StatusChip.jsx` — props: `{ status: 'on-track'|'at-risk'|'behind'|'complete'|'not-started' }`. Per `crit1-shell.jsx:86–99`. Use a check icon for "complete".
  - `FactChip.jsx` — props: `{ kind: 'fact'|'speculation'|'unverified'|'decision' }`. Per `crit1-shell.jsx:110–125`. Uppercase, no dot.
  - `DeliveryChip.jsx` — props: `{ status: 'draft'|'in-review'|'not-started'|'sent' }`. Per `crit1-shell.jsx:102–107`.
  - `Avatar.jsx` — props: `{ personId: string, size?: 30, ring?: boolean }`. Looks up person from `roster`, renders initials in a colored circle (tone color from roster row). Per `crit1-shell.jsx:41–53`.
- **Style:** Tailwind utilities + inline `style={{ background, color, borderColor }}` for chip colors taken from `tokens.js`.
- **Acceptance:** Each component renders standalone in a sandbox div without errors; visual matches the colors in §2.

#### Task 2.2 — `Sidebar.jsx` ✅ DONE

- **Inputs:** `crit1-shell.jsx:151–192` (Sidebar), §2 token mapping, `nav` from `src/data/shared.js`.
- **Goal:** Persistent left nav.
- **Props:** `{ muted?: boolean }` — when true (CISO view), dim non-active links but still allow navigation. Otherwise highlight current route via `useLocation()`.
- **Content:**
  - CRIT1 wordmark at top: mark icon (gradient navy box w/ accent dot) + "CRIT1" wordmark (the `1` in accent color).
  - Section label "Incident workspace".
  - Nav list (use `nav` from data): map each entry to a `<NavLink>`; render `lucide-react` icon matching the entry's `icon` key (`home`/`radio`/`tasks`/`calendar`/`message`/`network`/`shield`/`ledger`/`exec` map to: Home, Radio, ListChecks, Calendar, MessageSquare, Network, Shield, BookOpen, UserCog).
  - Active link: navy2 background, accent left flag, white text, accent-colored icon.
  - Footer: incident chip (`CRIT-2026-0147` + "Active · Tier 1" with pulsing red dot).
- **Styling:** Tailwind. Fixed width 250px. Background `navy`. Text `#cdd6e4`.
- **Acceptance:** Renders all 9 nav items + Trigger + Initial Assessment links; clicking navigates; active state shows accent flag and indicator.

#### Task 2.3 — `TopBar.jsx` + `ResolutionClock.jsx` ✅ DONE

- **Inputs:** `crit1-shell.jsx:195–236`, `activeIncident`, `useTicker` helper.
- **Goal:**
  - `src/lib/time.js` — export `fmtElapsed(s)`, `fmtCountdown(s)`, `useTicker(initial, dir=1)` exactly per `crit1-shell.jsx:128–147`.
  - `ResolutionClock.jsx` — variant prop: `'chip'` (small, for TopBar) or `'large'` (for War Room ClockBar). Uses `useTicker(activeIncident.elevatedSecondsAgo, 1)`. Format `HH:MM:SS` with seconds incrementing every 1s.
  - `TopBar.jsx` — 62px tall white bar with:
    - Left: red live dot (pulsing) + incident id (mono) + "—" + title; underneath in small text: org + "Tier 1 active incident".
    - Right: ghost search chip (`Search icon` + "Search incident…"), `ResolutionClock variant="chip"`, bell icon button with a red badge "4", and user (Avatar + name + role).
- **Acceptance:** Clock seconds tick visibly in dev; bell shows badge; layout matches `CRIT1 War Room.html` topbar.

#### Task 2.4 — `Layout.jsx` + `CoPilotRail.jsx` + `AICard.jsx` ✅ DONE

- **Inputs:** `crit1-shell.jsx:239–340`, `crit1-base.css:100–149` (rail styles), §2.
- **Goal:**
  - `AICard.jsx` — props: `{ card }` where card has `{ title, body, severity?, fields?, recommendation?, compare?, primaryLabel? }`. Internal state machine: `open | accepted | dismissed | editing`. Three buttons: primary (Accept / `primaryLabel`), Edit, Dismiss. Soft indigo background; sparkle icon; "AI · review required" pill. Match `crit1-shell.jsx:280–340`.
  - `CoPilotRail.jsx` — props: `{ open, onToggle, context, cards, previewLabel, previewCount }`. When collapsed, renders a vertical tab on the right edge with sparkle + "N new" + vertical "CRISIS CO-PILOT" label. When open, renders a 380px-wide right-aligned panel with header (sparkle + "Crisis Co-pilot" + "AI-generated · review required"), context strip ("Context · <screen> · CRIT-2026-0147"), then list of `<AICard>` from `cards`, then a foot disclaimer.
  - `Layout.jsx` — top-level shell. Composes `<Sidebar />` (left), `<div className="main">` (top: `<TopBar />`, body: `<Outlet />`), `<CoPilotRail />` (right). Owns rail open/close state. When rail is open, main content shifts left by 380px (`margin-right`). Smooth transition.
- **Behavior:**
  - Rail starts collapsed except on War Room (rail open by default — pass a prop or read route).
  - Default `cards`/`context`/`previewLabel` come from `shared.copilot` (`src/data/shared.js`) if no specific screen sets them; each screen may override via a `<CoPilotRail>` prop passthrough (use React context or pass through `Outlet context`).
- **Acceptance:** Layout renders with stub screen; toggling the rail slides it in/out smoothly. AICard buttons toggle state. Sparkle icon visible.

#### Task 2.5 — `App.jsx` router ✅ DONE

- **Inputs:** route table from §1.
- **Goal:** Wire all 11 routes inside `<Layout>`. Each route loads a placeholder `<div>Screen: …</div>` for now. The CISO route should render with the sidebar in muted mode (pass `muted` prop or read route inside Sidebar).
- **Acceptance:** All routes navigable; refresh on any route returns the right screen placeholder.

---

### Phase 3 — Validation: War Room

War Room is the validation screen. **After Phase 3, pause and confirm with the user before continuing.**

War Room is large (~640 lines in the export). Build it in 5 sub-tasks. Each sub-task is its own component file. Tasks 3.1–3.6 should be done sequentially in order.

Reference files for every War Room task:
- `/tmp/design/dad-s-project-v2/project/crit1-warroom.jsx`
- `/tmp/design/dad-s-project-v2/project/CRIT1 War Room.html`
- `warRoom` export from `src/data/warRoom.js`

#### Task 3.1 — War Room ClockBar ✅ DONE

- **Goal:** Top dark-navy clock bar with red left stripe.
- **Components in:** `src/screens/WarRoom.jsx` (or extract `src/components/ClockBar.jsx`).
- **Content:**
  - Left: small "Time since elevation" label + huge mono time (`useTicker` from `activeIncident.elevatedSecondsAgo`) + sub-line (Tier 1 chip + incident ID).
  - Right: two deadline cards in a row — each a colored card with shield icon, "CISA initial report" / "CISA resolution report" label, mono countdown (use `useTicker(secondsLeft, -1)` + `fmtCountdown`), sub-label ("Material incident + 72h" / "Discovery + 30 days"). Tier color tone shifts: amber when <24h, red when <4h.
  - Bottom (border-top): Containment health meter — label "Containment" + value "54% · Contained", then a 12px horizontal bar with gradient fill (green if >67%, amber 34–67%, red <34%) and dashed tick lines at 34% and 67%. Footer "Containment rises with overall project completion · X/Y tasks complete" using `warRoom.allTasks` count.
- **Acceptance:** Clock ticks; deadlines tick down; health bar shows with proper color band; matches `crit1-warroom.jsx` ClockBar component.

#### Task 3.2 — War Room masonry grid + TeamPanel + CommsFeed + CalendarPanel ✅ DONE

- **Goal:** Build the panel grid layout and three of the seven panels.
- **Layout:** CSS `column-count: 3` (responsive 2 cols ≤1280px, 1 col ≤820px); each panel has `break-inside: avoid` and 16px margin-bottom. Cards use shared card styling.
- **Panels:**
  - **TeamPanel** — header "Team / N active". Body: vertical list of every roster member (use `roster` directly) — avatar (30px) with presence dot (absolute bottom-right, green if active per `warRoom.presence`, gray if away) + name (+ "(you)" if `you: true`) + role. Footer button "Open Team" (sets state in WarRoom to show TeamSlideout — stub the handler for now).
  - **CommsFeed** — header "Communications feed / Live · newest first". Body scrollable list of `warRoom.feed`; each item: small avatar (28px), name + `<FactChip>` + time, message body, source line in monospace (channel/zoom). Footer link button "View Communications" → `/communications`.
  - **CalendarPanel** — header "Calendar / Next up". Body list of `warRoom.calendar` items: 4px colored left bar (red/amber/info by `kind`), title, when (date+time), "in Xh" right-aligned (amber if urgent). Footer link "Open Calendar" → `/calendar`.
- **Acceptance:** Three panels render with correct data from `warRoom` (`src/data/warRoom.js`); presence dots colored correctly; links navigate.

#### Task 3.3 — War Room ProjectPanel + RepoPanel + DecisionPanel + StakeholderPanel ✅ DONE

- **Goal:** Build the remaining four panels of the grid.
- **Panels:**
  - **ProjectPanel** — header "Project summary / X% overall" (compute X from `warRoom.groups` average). Overall progress bar (9px). For each of the 4 groups: group head (icon + name + group%), 5px group bar, then list of tasks (up to ~7 per group). Each task row: `<StatusChip>` colored dot + task name (left) + percent (right) + assignee avatar (20px). At-risk/behind tasks: amber/red tinted background, with alert icon + owner note line. Add a subtle box-shadow pulse animation (`riskpulse` from §2 keyframes).
  - **RepoPanel** — header "Repository / Recent posts". Body list of up to 5 items from `warRoom.repo`: doc icon, file name (mono), meta line (type · author · time). Footer button "Open Repository" (stub).
  - **DecisionPanel** — header "Decision log / Last 3". Body: timeline-style list of `warRoom.decisions` — vertical rail with blue dots and connecting line, decision text, meta (timestamp · who in bold). Footer link "View Full Log" → `/reporting`.
  - **StakeholderPanel** — header "Stakeholder impact / By category". Body: 2-col grid of `warRoom.stakeholders` items — large colored count + label + sub-label.
- **Acceptance:** All four panels render correctly with shared visual rhythm; at-risk tasks visibly highlighted; decision timeline rail visible.

#### Task 3.4 — War Room toasts + co-pilot ✅ DONE

- **Goal:** Live event toasts and War Room–specific co-pilot cards.
- **Toasts:** Fixed bottom-right, offset by 380px if rail is open. Cycle through `warRoom.events` array with a 3600ms interval (initial 1400ms delay). Each toast: colored circle icon background by `kind` (task green, fact green, presence blue, ai violet, decision blue, alert red) + event text. Pop in with framer-motion (`scale: 0.96 → 1`, `y: 8 → 0`), hold ~4200ms, fade out. Reuse `src/components/Toast.jsx`.
- **Co-pilot:** When the route is `/war-room`, the Layout's `CoPilotRail` should render `warRoom.copilot.cards` (2 cards) with `context="War Room"`. The first card has a `primaryLabel: 'Accept & post to exec brief'`. Rail is open by default on this route only.
- **Acceptance:** Toasts cycle visibly; War Room rail open on first render of `/war-room`; cards match data.

#### Task 3.5a — Shared `Drawer.jsx` ✅ DONE

- **Inputs:** `crit1-base.css` (the `.wr-drawer*` rules — search for `wr-drawer`), §2 motion section.
- **Goal:** Reusable right-side drawer used by Team, Repository, and Project's TaskDrawer.
- **Component:** `src/components/Drawer.jsx`. Props: `{ open, onClose, width?, title?, subtitle?, children }`.
- **Behavior:**
  - Renders a fixed-position scrim (dark semi-transparent) over the full viewport when `open`.
  - Panel slides in from right via framer-motion: `transform: translateX(100% → 0)`, 280ms `cubic-bezier(.4,0,.2,1)`.
  - Panel width defaults to 464px; `width` prop accepts arbitrary CSS values like `'min(960px,96vw)'`.
  - Optional header: title + subtitle + X close button.
  - Scrim click and X click both call `onClose`.
  - Escape key closes.
- **Acceptance:** A sandbox usage `<Drawer open={true} onClose={…} title="Test"><div>body</div></Drawer>` renders, slides in, closes on X/scrim/Esc.

#### Task 3.5b — TeamSlideout shell + roster rows ✅ DONE

- **Inputs:** `crit1-warroom.jsx` TeamDrawer section; `CRIT1 Team.html`; `team` + `roster` from `src/data/`; `crit1-base.css:155–187` (rows, not profile).
- **Goal:** The Team slide-out's outer structure and collapsed roster rows. Profile expansion is Task 3.5c.
- **Component:** `src/screens/slideouts/TeamSlideout.jsx` using `<Drawer width={464} title="Crisis Team — CRIT-2026-0147" subtitle="Roster, presence & 24-hour availability">`.
- **Content:**
  - Summary bar: "9 members · N active now · 7 role groups" (compute counts from `roster` and `team.detail` presence states).
  - Group sections — iterate roster grouped by `group` field (Command, Security, Investig., Legal, Comms, Customer): group label (uppercase, small) + count chip + small "Add" button (visual only).
  - Within each group, for each member: a row (clickable, sets local expanded id):
    - Avatar (38px, ring if `you: true`) with absolute-positioned presence dot.
    - Name (+ "(you)" suffix if `you`) + role.
    - Four small action buttons on the right: calendar, Slack, Zoom, remove X.
    - Chevron icon (rotates 90° when expanded).
  - When `expandedId === member.id`, leave an empty `<div>` placeholder where the expanded profile will go (3.5c will fill it).
- **Acceptance:** Drawer opens from War Room "Open Team"; all 9 members visible across 6 group sections; row click toggles a `data-expanded="true"` attribute (verifiable in devtools); chevron rotates.

#### Task 3.5c — TeamSlideout expanded profile ✅ DONE

- **Inputs:** `crit1-warroom.jsx` TeamDrawer profile section; `crit1-base.css:188–212` (profile styles); `team.detail`, `team.AVAIL`.
- **Goal:** The expanded profile block that renders inside the expanded row from 3.5b.
- **Component:** Inline within `TeamSlideout.jsx` or extracted to `TeamProfile.jsx` in the same folder.
- **Content (per `team.detail[memberId]`):**
  - Top row: contact details (handle in mono, email, location · timezone) on the left; presence chip ("Active" green / "Away" gray) on the right.
  - "Assignment" section: assignment text + a task row (label + task name + StatusChip).
  - "Availability · next 24h" section: a horizontal strip of 24 colored segments (one per hour) from the `team.detail[id].avail` string (each char maps to a state via `team.AVAIL`: free/busy/on-call/off). Below the strip, a row of tick labels (mono, small) at 4-hour intervals. Below that, a wrap of small event chips, each with a mono time and event label.
  - Footer: "Message" + "Full profile" ghost buttons.
- **Acceptance:** Expanding any member shows the profile; availability strip colors match `team.AVAIL` keys; event chips render with mono times.

#### Task 3.6a — RepositorySlideout shell + folder tree pane ✅ DONE

- **Inputs:** `crit1-warroom.jsx` RepoDrawer section; `crit1-base.css:223–235` (tree styles); `repo.folders`, `repo.defaultFolder`.
- **Goal:** The Repository drawer outer container (wide, 3-pane horizontal) and the leftmost folder tree pane. Center and right panes will be added by 3.6b and 3.6c.
- **Component:** `src/screens/slideouts/RepositorySlideout.jsx` using `<Drawer width="min(960px,96vw)" title="Repository — CRIT-2026-0147" subtitle="All documents · folders, tasks & reading pane">`.
- **Layout inside the drawer body:** flex row with three panes; this task implements the first pane and leaves placeholders for the other two.
- **Folder tree pane (~196px, left):**
  - Pane label "Folders" + total count.
  - Recursive folder tree from `repo.folders`. Each row: expand chevron (rotates 90° when open), folder icon, label, optional restricted shield (`restricted: true`), document count (mono).
  - Children indented (`paddingLeft: 30`), styled smaller.
  - Selected folder: accent left bar (inset shadow), accent text, light bg.
  - State: `selectedFolderId` (default `repo.defaultFolder`) + a set of expanded folder ids.
- **Acceptance:** Opens from War Room "Open Repository"; folder tree renders with proper indentation; clicking folders changes selection; expand chevrons toggle.

#### Task 3.6b — Repository document list pane (center) ✅ DONE

- **Inputs:** `crit1-warroom.jsx` doc list section; `crit1-base.css:237–258` (doc card styles); `repo.documents`.
- **Goal:** Add the center document list pane to `RepositorySlideout.jsx`. Continues from 3.6a's `selectedFolderId` state.
- **Pane (~312px, center):**
  - Pane label: selected folder label + " · X documents".
  - Body: scrollable column of doc cards. Source: `repo.documents[selectedFolderId]`. Each card:
    - Icon (doc icon, or sparkle violet variant if doc has an AI marker).
    - Name (mono) + optional restricted shield.
    - Optional AI badge: "AI-generated · review required" (small chip).
    - Summary line (1–2 lines, truncated).
    - Meta row: optional task-link chip (small icon + task name).
    - Footer: author avatar + author name + dates ("Created X · Updated Y", small, mono).
  - Selected doc card: accent border + soft accent bg.
  - State: `selectedDocId` (init from `repo.defaultDoc` if it lives in `selectedFolderId`).
- **Acceptance:** Selecting a folder filters the list; clicking a doc card highlights it and sets `selectedDocId`; AI badge visible on AI docs.

#### Task 3.6c — Repository reading pane (right) + DocReader ✅ DONE

- **Inputs:** `crit1-warroom.jsx` DocReader section; `crit1-base.css:260–280` (read pane styles); `repo.documents`.
- **Goal:** Add the right reading pane to `RepositorySlideout.jsx`.
- **Pane (flex-1, right):**
  - If no `selectedDocId`: centered empty state — doc icon in a rounded box + "Select a document…" text.
  - If selected: `DocReader` component:
    - Header: icon + name (mono) + optional version chip (mono, small) + optional restricted pill (amber, shield icon + "Restricted").
    - Dates row: "Created X · Last updated Y" (small, ink3).
    - Body (scrollable):
      - If doc has `ai: true`: AI banner — soft indigo box, sparkle icon, prose like "This document was generated by Crisis Co-pilot. Verify before sharing externally."
      - Body content: if the doc has a `sections` array (`[{h, p}]`), render each as a heading (mono, small, bold) + paragraph. Otherwise render the `body` paragraphs in order.
      - Bracket-flag replacement: inline scan body text for `[DRAFT]`, `[PENDING]`, `[REDACTED]` and replace each with a small amber-bg chip (`rp-flag` style).
    - Footer: "Open in editor" / "Download" / "Share" ghost buttons.
- **Acceptance:** Selecting a doc populates the reading pane; AI docs show the indigo banner; bracketed flags render as chips; empty state shows when no selection.

---

### Phase 4 — Remaining screens

After War Room is validated, build the remaining 10 screens. Each is its own sub-agent task. Order matters because some share patterns refined earlier.

Order: 4.1 Communications → 4.2 StakeholderMap → 4.3 Reporting → 4.4 RegulatoryPosture → 4.5 CISOExecutiveView → 4.6 Project → 4.7 Calendar → 4.8 Trigger → 4.9 InitialAssessment → 4.10 Dashboard.

(Dashboard last because it's the demo entry point — small UX polish lands there.)

Each task has the same shape:
- **Inputs:** the corresponding `crit1-<name>.jsx`, `CRIT1 <Name>.html`, and `<name>` export from `src/data/<name>.js`. Plus §2 (design tokens).
- **Output:** the screen file at `src/screens/<Name>.jsx`.
- **General acceptance:** matches HTML export visually; reads only from `src/data/`; co-pilot rail context passes through correctly; clock chip in TopBar still works.

---

#### Task 4.1a — Communications FilterBar + ClassifierChip popover ✅ DONE

- **Reads:** `comms` from data; `crit1-comms.jsx` (filter bar + ClassifierChip sections); `CRIT1 Communications.html`.
- **Goal:** The top filter bar and a re-usable `<ClassifierChip>` component with hover popover. No thread rendering in this task — just the controls.
- **Outputs:**
  - `src/screens/Communications.jsx` — page shell with PageHead (eyebrow "Incident communications" / H1 "Communications" / sub) and the FilterBar card. Below the FilterBar, leave a `<!-- threads go here -->` placeholder div.
  - `src/components/ClassifierChip.jsx` — the chip + hover popover.
- **FilterBar:**
  - Search input (visual only): search icon + "Search messages…".
  - Three dropdowns (visual only, show first option as label): Date · Channel · Contributor.
  - Classification filter row: buttons "All" + Fact / Speculation / Unverified / Decision. Each button shows a count (compute from `comms.threads[*].messages[*].fact`). Active filter has colored bg matching its `FACT` token (or navy bg for "All").
  - Local state: `{ activeClass: 'all' | 'fact' | ... }`. Lift to Communications.jsx and pass down (4.1b will read it).
- **ClassifierChip:**
  - Props: `{ kind, src }` where `src = { auto: true } | { by: 'roster-id' }`.
  - Inline: colored dot + label (uses `FACT` tokens from `src/lib/tokens.js`).
  - Hover (or click): popover with arrow + larger chip + description text + source line ("Auto-classified by Co-pilot" or "Classified by <person name>") + "Reclassify" button. Reclassify menu shows 4 options, current selected with check; selecting fires `onReclassify` prop (visual only).
- **Acceptance:** Filter row clickable; counts correct; ClassifierChip popover appears on hover with source info.

#### Task 4.1b — Communications threads + ConsistencyCallout ✅ DONE

- **Reads:** `comms.threads`; `crit1-comms.jsx` (thread + ConsistencyCallout sections); 4.1a's `activeClass` state.
- **Goal:** Fill the thread list inside `Communications.jsx`.
- **Threads:** vertical list of `comms.threads` cards. Each card:
  - Header: thread icon (`MessageSquare` for Slack, `Calendar` for Zoom), title (thread title + channel code in mono), member avatars (stack of up to 5), meta line.
  - Body: iterate `messages`:
    - **MsgRow** entries: Avatar (30px) + body (name + `<ClassifierChip kind={msg.fact} src={msg.src} />` + time + message text). If `routed: true`, append a small "Routed to Decision Log" badge.
    - **ConsistencyCallout** entries (`message.consistency`): indigo-tinted box with sparkle + "Co-pilot flag" tag, title + timestamp, body prose, 2-col compare grid (`{a:{label, quote}, b:{label, quote}}`) with "≠" divider between columns; flagged words inside each quote highlighted with `bg-warnBg` (column a) / `bg-badBg` (column b).
- **Filter behavior:** When `activeClass !== 'all'`, dim or hide messages whose `fact` doesn't match. Keep the thread card visible if any message remains.
- **Co-pilot:** Pass `comms.copilot.cards` and context "Communications" to the rail (via context or route map).
- **Acceptance:** Threads render in order; classification chips show; filter selection dims non-matching messages; consistency callouts render with side-by-side quotes.

---

#### Task 4.2 — `StakeholderMap.jsx` ✅ DONE

- **Reads:** `stakeholderMap` from data; `crit1-stakeholder.jsx`; `CRIT1 Stakeholder Map.html`.
- **Structure:**
  - PageHead.
  - Two-column layout with center SVG layer for connector lines:
    - **Left column:** label "Compromised systems". Cards from `stakeholderMap.systems`: system icon + name (mono) + state badge colored by `SYS_STATE` + label + detail + "affects X groups" footer.
    - **Right column:** label "Affected stakeholders". Cards from `stakeholderMap.stakeholders`: large `who` heading, "system count" sub, large numeric count + unit, "Required" sub + requirement text, deadline label + countdown (use `useTicker` with `secondsLeft`; show "—" if `noClock`), `<StatusChip>` per `status`, owner avatars stack.
    - **Center SVG:** Cubic-bezier paths connecting each system to the stakeholders that reference it (`stakeholders[i].systems[]`). Measure positions with `useRef` + `ResizeObserver` on the two columns; recompute paths on resize/scroll. Endpoint dots on each path.
  - **Legend:** small chips per status (`STATUS`).
- **Hover behavior:** Hovering a system card adds `.source` class and finds linked stakeholders → adds `.linked` to them; the SVG highlights matching paths (`.active`, others `.dim`). Same in reverse from stakeholder side.
- **Co-pilot:** `stakeholderMap.copilot.cards`. Context "Stakeholder Map".
- **Acceptance:** Columns render; SVG connectors visible; hover highlights work; countdowns tick.

---

#### Task 4.3a — Reporting metric tiles (Section 01) ✅ DONE

- **Reads:** `reporting.kpis`; `crit1-reporting.jsx` (tile components: MetricTile, CostTile, ComplianceTile, TrustTile, plus Sparkline and Gauge SVG helpers); `CRIT1 Reporting.html`.
- **Goal:** Page shell + Section 01's 7-tile grid. Leave a placeholder div for Section 02 (the Decision Log table is 4.3b).
- **Outputs:** `src/screens/Reporting.jsx` containing PageHead, Section 01, and a marker `<!-- decision log goes here -->` div. Sparkline and Gauge SVGs may be inline helpers in this file or extracted to `src/components/Sparkline.jsx` / `src/components/Gauge.jsx`.
- **Tiles (lay out in a 4-col responsive grid; tiles span 1, 2, or 3 cols per source):**
  - **MetricTile** (used for MTTD, MTTR, Recover, Recurrence): label + large value + unit + status chip + sparkline + footnote.
    - Sparkline SVG: line chart with gradient fill underneath, optional dashed horizontal target line, optional month markers under the X axis. Width responsive to tile; height ~60px.
  - **CostTile** (wide, span 2): label + value (`$4.2M`) + unit + status chip + stacked horizontal bar (segments from `cost.breakdown`) + legend rows (colored dot + label + amount) + footnote.
  - **ComplianceTile** (wide, span 2): label + status chip + grid of semicircle gauges. Each gauge: SVG arc, percentage label inside, sub-label below + status chip + note. Use `stroke-dasharray` for fill.
  - **TrustTile**: "N/A" + status chip + footnote.
- **Tone color mapping:** ok→`ok`, warn→`warn`, bad→`bad`, info→`info`, muted→`ink3`.
- **Co-pilot:** `reporting.copilot.cards`. Context "Reporting".
- **Acceptance:** All 7 tiles render in the correct grid spans; sparklines render with gradient fills; gauges show correct fill percentage; tone colors match.

#### Task 4.3b — Reporting Decision Log table (Section 02) ✅ DONE

- **Reads:** `reporting.decisions`, `reporting.DSTATUS`; `crit1-reporting.jsx` (decision log section).
- **Goal:** Add the Decision Log table to the `<!-- decision log goes here -->` slot from 4.3a.
- **Table:**
  - Section header: eyebrow "Section 02" + H2 "Decision log · chronological".
  - Full-width table.
  - Columns: Timestamp (mono) | Decision | Made by | Based on | Alternatives considered | Status.
  - Decision cell: title + optional deadline badge (clock icon + label) under it.
  - Made by cell: stack of avatars (one per id in `by[]`) + name labels.
  - Alternatives cell: alt text + an optional "Rejected — <reason>" line in amber/bad tone if `altRejected`.
  - Status cell: a status chip using `DSTATUS` config — `executed` (green check), `pending` (amber), `reversed` (red).
  - Pending row: highlighted with bad/warn border + soft tinted background + extra shadow.
- **Acceptance:** All 5 sample rows render; pending row visibly elevated; status chips colored per `DSTATUS`.

---

#### Task 4.4 — `RegulatoryPosture.jsx` ✅ DONE

- **Reads:** `regulatory` from data; `crit1-regulatory.jsx`; `CRIT1 Regulatory Posture.html`.
- **Structure:**
  - PageHead.
  - Vertical stack of 2 `ReportCard`s (CISA initial + resolution):
    - Header: "CISA · CIRCIA" + report name + status chip.
    - Big countdown box (tinted bg by tone): tone chip ("Critical"/"Approaching"/"On track"), digits row in 42px mono — `HRS : MIN : SEC` if `displayMode==='hours'`, `DAYS : HRS : MIN` if `'days'`; sub-line "until X is due".
    - Owner row: avatar + name + role + "Reassign" ghost button.
    - "What the regulation requires" prose + authority citation.
    - 2-col grid:
      - **What we know so far** (green check): list of items, each text + colored kind-tag chip (Fact/Decision).
      - **What's missing** (amber alert): list of items.
    - Draft preview block: if `draft` present, render sections with fade-out mask + "Open full draft" button. Else empty state with "Start draft" button.
- **Countdowns** tick with `useTicker(secondsLeft, -1)`; tone recomputed each tick.
- **Co-pilot:** `regulatory.copilot.cards`. Context "Regulatory".
- **Acceptance:** Both cards render; large countdown ticks; tone colors match thresholds; "known/missing" lists populate.

---

#### Task 4.5 — `CISOExecutiveView.jsx` ✅ DONE

- **Reads:** `ciso` from data; `crit1-ciso.jsx`; `CRIT1 CISO Executive View.html`. **User is `robert` for this view.**
- **Special routing:** Sidebar should be muted on this screen. `TopBar` user = "robert" (pass via prop or use route detection). **Co-pilot rail must NOT render** on this screen.
- **Structure:**
  - **GlanceBanner**: red left stripe, left side (Tier 1 chip + "Active crisis" dot + title + org · ID), right side ("Incident Resolution Clock" label + large mono `useTicker`). Bottom row of 3 stats: Elevated (relative + absolute time), Projected resolution ("~6 days" in accent), Containment (54% + small progress bar).
  - **3-col responsive grid:**
    - **RisksCard** (AI styling): header sparkle + "Top 3 risks right now" + tag "AI-surfaced · fact-checked". Ordered list with colored rank badges (bad/warn/warn).
    - **TalkingCard** (AI styling): header sparkle + "Latest exec-ready talking points" + "Copy all" button (toggles to "Copied ✓" briefly). 4 bullet points with em-dash prefix.
    - **DecisionsCard**: "Decisions awaiting your input" + "N pending sign-off". List of 2 decisions: title + detail + owner avatars + countdown (red when < 4h). Urgent row uses red border/text.
  - **StakeStrip**: "Stakeholder notification status" + "Full map →" link. 7-row compact list: who + count + status chip + sub.
  - **RegStrip**: "Regulatory posture · CISA" + "Full view →" link. 2 rows: dot + name + sub + countdown (colored).
- **Acceptance:** No co-pilot rail; sidebar muted; large clock ticks; decision countdowns tick; Copy button toggles state.

---

#### Task 4.6a — Project Board view + TaskCard ✅ DONE

- **Reads:** `project.groups`, `project.tasks`, `project.views`; `crit1-project.jsx` (Board section + TaskCard component); `CRIT1 Project.html`.
- **Goal:** Page shell with view tabs + the Board view rendering. List view and TaskDrawer are 4.6b / 4.6c.
- **Outputs:**
  - `src/screens/Project.jsx` with PageHead, view tabs (Board / List / Calendar / Timeline) and a conditional render based on `activeView` state. Board renders content; other tabs render an empty state for now.
  - `src/screens/project/TaskCard.jsx` (or inline if small).
- **Board view:**
  - Horizontal-scrolling 4-column flex layout, one column per group in `project.groups`.
  - Column head: colored dot (group color) + group name + count + "+ Add task" ghost button.
  - Column body: vertical stack of `<TaskCard>` for tasks where `task.groupId === group.id`. A "Add task" placeholder button at bottom.
  - Native HTML5 drag-and-drop: `draggable` on TaskCard, drop-zones (column bodies) highlight when `dragover` (visual `.over` class). Optionally update a local `tasks` state on drop to actually move; otherwise revert.
- **TaskCard:** drag-handle dots icon (top-left), top row (`<StatusChip>` + DueDateChip — bg color from `DUE_TONE` per task tone: overdue/today/soon/ok/done), title, brief description (2 lines max), footer meta line (`Sub: N` + `Att: N` + `Cmt: N`) + assignee avatar stack (right-aligned).
  - Task click: lift a `selectedTaskId` state (consumed by 4.6c).
- **Co-pilot:** `project.copilot.cards`. Context "Project". Rail collapsed.
- **Acceptance:** Board renders 4 columns with tasks; drag highlights drop-zones; due-date chips colored per tone; clicking a card sets `selectedTaskId`.

#### Task 4.6b — Project List view ✅ DONE

- **Reads:** `project.groups`, `project.tasks`; `crit1-project.jsx` (List section).
- **Goal:** Add the List view rendering to `Project.jsx`. Activates when `activeView === 'List'`.
- **List view structure:**
  - For each group, render a sub-section:
    - Group header: colored dot + group name + count.
    - Table with headers: Task | Status | Assignee | Due | Progress.
    - Body rows from tasks belonging to the group:
      - Task: name + brief description (small, ink3, second line).
      - Status: `<StatusChip>`.
      - Assignee: avatar stack + first name(s).
      - Due: due chip (colored by tone).
      - Progress: small progress bar (computed from status: complete=100, behind=30, at-risk=60, on-track=80, not-started=0) + percent label.
    - Row click: same `selectedTaskId` state as Board.
- **Acceptance:** List view renders 4 groups, each with a table of tasks; row click opens the drawer (handler shared with Board).

#### Task 4.6c — Project TaskDrawer ✅ DONE

- **Reads:** `project.tasks`; `crit1-project.jsx` (TaskDrawer section); shared `<Drawer>` from Task 3.5a.
- **Goal:** A read-only-styled task detail drawer that opens when `selectedTaskId` is set.
- **Component:** `src/screens/project/TaskDrawer.jsx`. Wraps shared `<Drawer width={520}>`.
- **Content:**
  - Header: status chip + "Read-only preview" small badge + close button.
  - Title (H2, ink): task name.
  - Fields block (styled to look editable but read-only):
    - Assignee: avatar stack + names.
    - Due date: calendar icon + due text.
    - Project: colored dot + group name.
    - Status: `<StatusChip>`.
  - Sections (each visible only if data present):
    - Description (prose).
    - Subtasks: vertical list of checkboxes + text (strikethrough if `done: true`).
    - Related Decision Log entries: each shows a Decision chip + decision text + author avatar.
    - Attachments: rows of doc icon + file name (mono).
    - Comments: each row is avatar + name + time + comment body; bottom of section has a stub "Write a comment…" input row.
- **Acceptance:** Drawer opens when a TaskCard or List row is clicked; closes via X / scrim / Esc; populated sections render only when their data exists.

---

#### Task 4.7 — `Calendar.jsx` ✅ DONE

- **Reads:** `calendar` from data; `crit1-calendar.jsx`; `CRIT1 Calendar.html`.
- **Structure:**
  - PageHead.
  - **Toolbar:** prev/today/next nav (left chevron, "Today" button, right chevron) + month/year title; legend row (colored dots for Stand-up/sync, Task deadline, Regulatory); optional overlay toggle "Team calendars" + small swatches for `overlayTeam` members.
  - **Month grid:** 7 weekday header cells + 42 day cells (6 weeks).
    - Out-of-month cells: dimmed.
    - Today cell: day number in info color + "Today" mini badge.
    - Weekend cells: subtle background.
    - For each cell, list events (limit 3): regulatory (shield icon, colored by `level`, title + sub, "critical" class if near), deadline (colored left border + dot + title), recurring meetings (time + title + "Zoom" badge) — recurring computed from `calendar.recurring` (sync Mon/Wed/Fri @ 16:00, standup Mon–Fri @ 09:00).
    - If overflowing, show "+N more" button.
  - Optional team-overlay bands: faint colored horizontal bars rendered per day (1–3 per day deterministic).
- **Co-pilot:** `calendar.copilot.cards`. Context "Calendar". Collapsed default.
- **Acceptance:** Month grid renders the configured month from `calendar.config`; today cell highlighted; events visible; recurring meetings show on correct weekdays.

---

#### Task 4.8 — `Trigger.jsx` ✅ DONE

- **Reads:** `trigger` from data; `crit1-trigger.jsx`; `CRIT1 Trigger Signal.html`.
- **Structure:**
  - PageHead "Trigger Signal Package".
  - One large card:
    - Package header: live dot + "Security Operations Center"; title; meta grid (Case # / Received / Confidence) from `trigger.meta`.
    - **Compromised identity:** avatar with red alert dot + name + role + account (mono) + Privilege chip (red) + MFA chip (amber).
    - **Affected systems:** stacked sub-cards for each `trigger.systems` entry — id (mono), critical badge (red dot + "Critical"), label + note. Highlight if `phi: true`.
    - **Sample log / pattern snippets:** monospace code block with numbered lines from `trigger.logLines`. Highlight keywords (`Tbilisi`, `REUSED`, `impossible_travel`, `ESCALATE`) with amber/red background.
    - **Potential impact:** prose paragraph from `trigger.impact`.
    - **Breach timeline:** horizontal node sequence from `trigger.timeline`. Each node: dot (gray default, pulsing accent if `state==='now'`), `T-0`/`T+6h` label (mono), event label + sub. Connect with thin lines between dots.
- **Co-pilot:** `trigger.copilot.cards` (the AI trigger-evaluation card with severity recommendation + fields + recommendation block). Context "Trigger". Rail open by default on this route.
- **Acceptance:** Identity card, systems, log block with keyword highlighting, impact paragraph, horizontal timeline all render correctly; "now" node pulses; rail open with AI severity card.

---

#### Task 4.9 — `InitialAssessment.jsx` ✅ DONE

- **Reads:** `assessment` from data; `crit1-assessment.jsx`; `CRIT1 Initial Assessment.html`.
- **Structure:**
  - PageHead "Initial Assessment".
  - **Selector card** (always visible):
    - **Severity tier selector:** 3 `TierCard` buttons in a row, one per `assessment.tiers`. Each: colored left bar, "Recommended" sparkle chip if `recommended: true`, big tier dot + label + name (colored), radio button (filled with tier color when selected), description. Tier 1 selected by default.
    - **Incident categories:** grid of checkboxes from `assessment.categories` (some pre-checked). Visual only. Note: "Display only in this prototype."
    - **Matched playbook:** shield icon + label + playbook name (`assessment.playbook`).
    - Accent button: "Confirm and spin up War Room". When clicked, switch to confirmed state and reveal the cascade card.
  - **Cascade card** (conditional, shown after confirm):
    - Header: spinner icon + "Spinning up the crisis workspace…" → on completion, checkmark + "Crisis workspace ready". Progress count "X / 9".
    - List of steps from `assessment.cascade` (9 entries from SPEC §7.3): fade each in 330ms apart using framer-motion stagger. Each: check icon + step icon + text + sub-detail.
    - Footer (after all done): "Replay" ghost button + accent "Enter War Room" link to `/war-room`.
- **Co-pilot:** No rail on this screen — pass empty cards (or hide via route check).
- **Acceptance:** Tier 1 selected and "Recommended" sparkle on Tier 1; clicking Confirm triggers cascade with staggered fade-in; final "Enter War Room" button navigates.

---

#### Task 4.10a — Dashboard hero (ActiveCrisisCard) ✅ DONE

- **Reads:** `activeIncident`, `deadlines`, `roster` from data; `crit1-dashboard.jsx` (ActiveCrisisCard section); `CRIT1 Dashboard.html`.
- **Goal:** Page shell with PageHead + the hero card. Inbox/Tiles/Overview come in 4.10b and 4.10c.
- **Outputs:** `src/screens/Dashboard.jsx` with PageHead, the ActiveCrisisCard, and placeholder divs for the inbox/tiles/overview sections.
- **PageHead:** "Good morning, Dana" + status line ("Tier 1 active · 14h elapsed · 5 open questions" or similar from data) + two buttons: "Situation report" (ghost) + "Declare incident" (accent).
- **ActiveCrisisCard hero:**
  - Card with a red left stripe (`::before` or absolute span).
  - Top row: Tier 1 chip + "Active crisis" live dot + incident ID (mono) + title + summary line + escalation note line.
  - Right column (within the top row, on wider screens): "Time since elevation" small label + large mono clock (`useTicker(activeIncident.elevatedSecondsAgo, 1)` via the shared `<ResolutionClock variant="large">`) + classification line + two CISA deadline countdown chips (shield icon + label + `fmtCountdown(secondsLeft)`, each ticking down).
  - Block grid below (3 cols, responsive collapse):
    - **Compromised identity card:** avatar (large, alert dot) + name + role + detail.
    - **Affected systems card:** vertical list of `activeIncident.systems`. Each row: colored state badge (isolated info / degraded warn / exposed bad) + id (mono) + label.
    - **Command card:** vertical list of all 9 `roster` members. Avatar + name (truncated) + role. Dana (`you: true`) has a ring + highlighted bg.
  - Footer: metadata strip (last-updated + incident author) + accent button "Open War Room →" (linking to `/war-room`).
- **Acceptance:** Hero renders; ticking clock visible; both CISA countdowns visible; identity/systems/command sub-cards populated.

#### Task 4.10b — Dashboard InboxPanel + ReadoutTiles ✅ DONE

- **Reads:** `inbox`, `tiles` from data; `crit1-dashboard.jsx` (InboxPanel + ReadoutTiles sections).
- **Goal:** Fill the inbox + readout-tiles placeholder slots in `Dashboard.jsx`.
- **InboxPanel:**
  - Card. Header: "Inbox" + meta "4 items · 1 flagged".
  - Vertical list from `inbox`. Each item row:
    - Row 1: colored kind chip (Trigger=red with alert icon if flagged, Action=info blue, Deadline=warn amber, Review=ai/violet) + time (small, ink3, mono).
    - Row 2: title (ink, weight 600).
    - Row 3: preview text (ink2, 12.5px).
    - Row 4: "from: <sender>" + a right-aligned "Opens <X>" link + arrow icon.
  - Flagged item (the SOC trigger): bolder border + soft red background + clicking it navigates to `/trigger` via react-router `<Link>`.
- **ReadoutTiles grid:** 2-col responsive grid of 5 cards:
  - **Tasks completed:** "7/23" big + progress bar + small footer "3 at risk · X% complete" using `tiles.tasks`.
  - **Open questions:** "4 / +2 new" big + small Fact/Spec mini-chips (counts) + a small "View in War Room" link (right-aligned).
  - **Comms drafts** (wide, span 2): header "Comms drafts" + rows from `tiles.comms.items`: colored dot + name + DeliveryChip.
  - **Upcoming sessions** (wide, span 2): rows from `tiles.sessions.items`: time (mono) + name + host avatar + "in Xh" sub.
  - **Repository activity** (wide, span 2): rows from `tiles.repo.items`: avatar + action prose + file path (mono) + relative time.
- **Acceptance:** Inbox renders 4 items; SOC trigger item navigates to `/trigger` on click; 5 readout tiles populated.

#### Task 4.10c — Dashboard IncidentOverview table ✅ DONE

- **Reads:** `activeIncident`, `otherIncidents`, `roster` from data; `crit1-dashboard.jsx` (IncidentOverview section).
- **Goal:** Fill the incident-overview placeholder in `Dashboard.jsx`.
- **Structure:**
  - Card with header "All incidents" + meta "5 total · 1 active crisis · 2 monitored · 2 resolved".
  - Table with column headers: Incident | Severity | Status | Owner | Updated.
  - First row = `activeIncident` (highlighted, soft red bg + live dot + id (mono) + title; Tier 1 chip; "Active crisis" badge (red, dot); Dana avatar + name; "just now").
  - Following rows from `otherIncidents`: id (mono) + title; TierChip; StatusChip; owner avatar + name; updated relative time.
- **Acceptance:** Table renders 5 rows; active row visibly differs; tier/status chips correct.

---

### Wiring note

All `Dashboard.jsx` sub-tasks (4.10a/b/c) edit the same file in sequence — they must run in order and each subagent must preserve the markers/placeholder structure from the previous one. Same pattern applies to `Reporting.jsx` (4.3a → 4.3b), `Project.jsx` (4.6a → 4.6b → 4.6c), `Communications.jsx` (4.1a → 4.1b), `RepositorySlideout.jsx` (3.6a → 3.6b → 3.6c), and `TeamSlideout.jsx` (3.5b → 3.5c).

---

### Phase 5 — Build, deploy prep

#### Task 5.1 — Verify production build ✅ DONE

- Run `npm run build` and `npm run preview`. Click through every route. Verify:
  - All routes load (no 404, no hash navigation issue).
  - All clocks tick.
  - No console errors.
  - No broken images (we use no images — emoji-free).
  - Fonts loaded.
- Fix any path issues. `base` in `vite.config.js` should be `'/'`.

#### Task 5.2 — Add `netlify.toml` ✅ DONE

- **Goal:** Add at repo root:
  ```toml
  [[redirects]]
    from = "/*"
    to = "/index.html"
    status = 200
  ```
- **Acceptance:** File present; `npm run build && npm run preview` still works; user can drag `dist/` to Netlify.

---

## 5. Cross-cutting acceptance checklist

After all phases:

- [ ] Every screen imports exclusively from `src/data/` (via the `index.js` barrel or per-screen modules).
- [ ] No hard-coded co-pilot text in any screen file — it lives in `src/data/`.
- [ ] No screen file exceeds ~400 lines; if a screen does, split into sub-components in the same screen folder.
- [ ] Sidebar shows correct active state on every route.
- [ ] TopBar clock ticks visibly on every screen.
- [ ] Co-pilot rail appears on every screen except `/ciso-view` and `/initial-assessment`.
- [ ] Open Team and Open Repository buttons on War Room slide the respective drawers in/out.
- [ ] No TypeScript files. All `.jsx`.
- [ ] No new dependencies beyond the locked list in §1.
- [ ] `npm run build` produces a clean `dist/`.
- [ ] `netlify.toml` present.

---

## 6. Subagent prompt template

Use this template when delegating a Phase 3 or Phase 4 task to a Sonnet subagent:

```
You are implementing one screen of the CRIT1 prototype.

Read first (in order):
1. PRD.md §1 (Project context)
2. PRD.md §2 (Design system reference)
3. PRD.md §3 (File structure)
4. PRD.md §<task number> — your task

Design files to study:
- /tmp/design/dad-s-project-v2/project/crit1-<screen>.jsx
- /tmp/design/dad-s-project-v2/project/CRIT1 <Screen>.html
- /tmp/design/dad-s-project-v2/project/crit1-base.css (the chip/card/rail rules)

Data: import from src/data/ (per-screen modules, all populated by Phase 1).

Output: only the files listed under "Output" in your task. Do not touch other files.

Constraints:
- JSX only, no TypeScript.
- Tailwind utilities + minimal inline style for color-driven chip backgrounds.
- Use shared components from src/components/ (Avatar, FactChip, TierChip, StatusChip, etc.) — do NOT reinvent them.
- Match the design visually; preserve layout, spacing, color, density.
- No new dependencies.

When done: report (a) the file(s) you created, (b) any deviation from the design and why, (c) anything you noticed in the design that looks wrong (do NOT silently correct — flag it).
```

---

## 7. Risks & known fragile bits

- **Masonry layout in War Room** uses CSS `column-count`. Tailwind supports this via `columns-3` / `lg:columns-2` / `md:columns-1`. Confirm `break-inside: avoid` works (use `break-inside-avoid` utility).
- **Stakeholder Map SVG connectors** require ResizeObserver + position math. The reference implementation in `crit1-stakeholder.jsx` is the safest read.
- **Cascade animation** uses framer-motion stagger; verify timing matches the spec's "~3 seconds total" budget.
- **Default rail-open routes:** `/war-room` and `/trigger`. Wire this via a route → boolean map in `Layout.jsx`.
- **CISO view** is the only route with sidebar muted and no co-pilot rail. Pass that down explicitly.
- **Plex Mono** must load for timer digits to look right. Verify font loads in `npm run preview`.
- **All clocks share `useTicker`.** Multiple `setInterval`s are cheap, but if performance matters, lift the tick to a context at `App` level.

---

**End of PRD.**
