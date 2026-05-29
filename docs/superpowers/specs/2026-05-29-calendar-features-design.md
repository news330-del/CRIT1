# Calendar Screen Interactive Features — Design Spec

**Date:** 2026-05-29
**Status:** Approved

---

## Overview

Add three interactive feature groups to the existing Calendar screen (`src/screens/Calendar.jsx`):

1. **Event detail modal** — click any event chip to see full details; Zoom meetings show a "Start Zoom call" link
2. **Day / Week / Month view tabs** — three distinct views of the same event data, toggled from the toolbar
3. **Edit event dialog** — from any detail modal, edit the event's title, date, time, description, and attendees; changes persist in local React state for the demo session

All data remains in-memory (no backend). Edits reset on page refresh, which is acceptable for a demo.

---

## Architecture

### State added to `Calendar` component

| State variable | Type | Purpose |
|---|---|---|
| `activeView` | `'month' \| 'week' \| 'day'` | Which view is showing |
| `selectedDay` | ISO string (`'YYYY-MM-DD'`) | The day shown in Day view; anchor for Week view |
| `selectedEvent` | event object or `null` | Event currently open in the detail modal |
| `editingEvent` | event object or `null` | Event currently being edited (opens edit form) |
| `eventEdits` | `Record<string, object>` | Map of `eventId → overrideFields`; applied at render time |

### Event identity

`buildEvents()` is updated to stamp every generated event with a stable `id` string:
- Recurring meetings: `'standup-YYYY-MM-DD'` or `'sync-YYYY-MM-DD'`
- Deadlines: the existing `dl.date + '-' + slugify(dl.title)`
- Regulatory: `'reg-' + rg.date`

This id is the key into `eventEdits`. Additionally, `buildEvents()` stamps `date: iso` onto every generated event object (including recurring meetings, which currently don't carry it) so the edit form always has a date to pre-fill.

### Editable vs. view-only events

| Event type | Detail modal | Edit button |
|---|---|---|
| `standup` / `sync` | Full detail + Zoom link | ✓ Editable |
| `deadline` | Full detail + status/owner | ✓ Editable |
| `regulatory` | Detail + context note | ✗ View-only (hard deadline) |

### Default attendees per event type

- **Standup**: priya, tom, aisha, liang, sarah, carlos, jenna (full CSIRT + functional leads)
- **CISO sync**: dana, robert, priya (command team)
- **Deadlines**: owner from `dl.owner` field
- **Regulatory**: sarah (Legal)

These defaults are merged into each event object inside `buildEvents()` as an `attendees` array of roster IDs.

---

## Component Design

### `ViewTabs` (inline in Calendar.jsx)

A three-button tab group — "Month", "Week", "Day" — rendered in the toolbar left section, to the right of the prev/next + Today controls. Active tab has navy background and white text; inactive tabs are ghost style. Clicking a tab sets `activeView`.

### `MonthView` (refactored from existing grid)

The existing CalCell month grid, extracted into a named sub-component. `EventChip` elements gain an `onClick` prop that calls `onEventClick(ev)` to set `selectedEvent`. The "+N more" button opens the Day view for that date (`setSelectedDay(iso); setActiveView('day')`).

### `WeekView`

- Shows the 7-day week (Sun–Sat) containing `selectedDay`
- Header row: day abbreviation + date number per column; today's column gets amber text and accent underline
- Clicking a column header sets `selectedDay` to that date and switches to Day view
- Each column: event cards stacked in time order using the same `EventChip` component (sized to full column width)
- No events → faint "No events" placeholder in that column
- Prev/next arrows step one full week

### `DayView`

- Shows a single date (`selectedDay`) as a vertical list of full-width event cards
- Each card: type badge, time (mono), title, attendee avatars
- Prev/next arrows step one day
- No events → centered empty state: "No events scheduled for this day"
- Clicking a card opens the detail modal

### `EventDetailModal`

Centered overlay (same pattern as inbox detail modal). Structure:

**Header:** type badge + title + X close button; flagged/critical regulatory items get a red left border

**Body:**
- Date and time row (mono font)
- Attendees row: avatar stack + names
- Description paragraph (if present; edits can add one)
- For `zoom: true` events: a prominent "Start Zoom call →" button styled in Zoom blue (`#2D8CFF`), linking to `https://zoom.us/j/99512345678` (opens in new tab, `rel="noopener noreferrer"`)
- For deadlines: StatusChip + owner avatar + name

**Footer:**
- "Close" ghost button
- "Edit" navy button — hidden for `regulatory` type events
- Clicking "Edit" closes the detail modal and opens the edit form (`selectedEvent → null`, `editingEvent → event`)

### `EventEditModal`

A second modal rendered on top of the detail modal when `editingEvent` is non-null.

**Header:** "Edit event" title + X close

**Form fields:**
| Field | Input type | Pre-fill |
|---|---|---|
| Title | Text input | `event.title` |
| Date | `<input type="date">` | `event.date` |
| Time | Text input (e.g. "9:00 AM") | `event.time` |
| Description | `<textarea>` (3 rows) | existing description or empty |
| Team members | Checkbox list (all 9 roster members) | pre-checked from `event.attendees` |

**Footer:** "Cancel" ghost button (closes edit form, re-opens detail modal for the same event) + "Save changes" navy button

**Save behavior:** merges the form values into `eventEdits[event.id]`; closes edit form; re-opens detail modal (`editingEvent → null`, `selectedEvent → merged event`) showing the updated data. The updated event is reflected in all three views immediately (since all views read from the merged event data).

---

## Data Flow

```
calendar.js data (static)
    ↓
buildEvents(year, month)  →  events map  (with stable ids + default attendees)
    ↓
merged with eventEdits (local state overrides)
    ↓
MonthView / WeekView / DayView
    ↓ click
EventDetailModal  →  EventEditModal  →  update eventEdits  →  re-render
```

---

## Constraints

- No new dependencies — existing React hooks, react-router-dom, lucide-react, inline styles
- All edit state is local to `Calendar.jsx` via `useState`; no context or prop drilling to other screens
- Regulatory events cannot be edited — they represent real legal deadlines; clicking their "Edit" button is suppressed at the UI level
- The Zoom URL is a demo placeholder (`zoom.us/j/99512345678`) — it opens a real Zoom page but has no actual meeting behind it
- File size: `Calendar.jsx` will grow significantly with these additions. To keep it manageable, `EventDetailModal` and `EventEditModal` are defined as named functions within the same file (consistent with the existing pattern of Dashboard.jsx having `InboxDetailModal` inline)
