# Schedule Meeting Feature — Design Spec

**Date:** 2026-05-29
**Status:** Approved

---

## Overview

Wire the "+ Schedule Meeting" button on the Calendar screen to open a create-meeting modal. User-created meetings are stored in local React state, support four recurrence modes (none / daily / weekly / monthly), appear in all three calendar views (Month, Week, Day), and can be edited (updating all occurrences).

---

## Data Model

Each user-created meeting is an object in `userEvents: array` state:

```js
{
  id: `user-${Date.now()}`,   // stable unique key
  type: 'meeting',            // new event type
  title: '',
  date: 'YYYY-MM-DD',         // base / start date
  time: '',                   // e.g. "2:00 PM"
  description: '',
  attendees: [],              // array of roster IDs
  zoom: true,                 // all user-scheduled meetings are Zoom
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly',
}
```

Default date when opening the modal: `config.today`.
Default recurrence: `'none'`.

---

## Recurrence Expansion

`expandUserEvents(userEvents, visibleDates)` generates occurrence ISO dates for each user event, where `visibleDates` is the Set of all ISO date strings currently in the events map (covers prev + current + next month via `buildEventsRange`).

Expansion rules — occurrences start **on or after** `event.date` and must exist in `visibleDates`:

| Recurrence | Rule |
|---|---|
| `none` | Only `event.date` itself |
| `daily` | Every date in `visibleDates` that is ≥ `event.date` |
| `weekly` | Every date in `visibleDates` ≥ `event.date` where `dayOfWeek === baseDayOfWeek` |
| `monthly` | Every date in `visibleDates` ≥ `event.date` where `dayOfMonth === baseDayOfMonth` |

The function returns a plain object `{ [iso]: eventObject }` which is merged into the existing events map. The `id` on each occurrence is the same as the source event's `id` (enabling `eventEdits` lookups and `userEvents` updates to work correctly).

---

## Components

### `CreateMeetingModal`

Triggered by the "+ Schedule Meeting" button (`showCreateMeeting` state in `Calendar`).

**Fields:**
| Field | Input | Default |
|---|---|---|
| Meeting name | Text input | `''` |
| Date | `<input type="date">` | `config.today` |
| Time | Text input | `''` |
| Description | Textarea (3 rows) | `''` |
| Recurrence | Segmented pill: None · Daily · Weekly · Monthly | `'none'` |
| Invite team members | Checkbox list (all 9 roster members) | none checked |

**Footer:** "Cancel" ghost button + "Schedule meeting" navy button.

**On submit:** pushes a new event object to `userEvents`; closes modal.

**Validation:** title must be non-empty. The "Schedule meeting" button is always enabled; clicking it with an empty title shows a red border on the title input and does not submit. Once the user types a title the red border clears.

### `EventEditModal` update

When `event.recurrence !== undefined` (i.e., the event is user-created), show an additional **Recurrence** row in the form between the time field and description. Saving calls `onSave` which the `Calendar` component uses to update the matching entry in `userEvents` by id.

### `EventChip` update

Add a case for `type === 'meeting'`: same visual style as `sync` (blue tint `#e8effc`, text `#2c4f86`) with a Zoom badge. This ensures user-created meetings look consistent with existing Zoom meetings on the grid.

### `KIND_LABEL` / `KIND_COLOR` update

```js
KIND_LABEL: { ..., meeting: 'Meeting' }
KIND_COLOR: { ..., meeting: { c: '#2563CE', bg: '#E8EFFC' } }
```

---

## State Changes in `Calendar`

| New state | Type | Purpose |
|---|---|---|
| `userEvents` | `array` | All user-created meeting objects |
| `showCreateMeeting` | `boolean` | Controls CreateMeetingModal visibility |

### Updated events map derivation

```
rawEvents = buildEventsRange(...)          // static data
userOccurrences = expandUserEvents(userEvents, Object.keys(rawEvents))
merged = merge(rawEvents, userOccurrences) // same ISO keys combined
events = apply eventEdits overrides to merged
```

### Save handler for user-created events (in EventEditModal)

`handleSave` already writes to `eventEdits`. For user-created events, it must also update `userEvents` (so recurrence changes propagate). Detection: `editingEvent.type === 'meeting'`.

Updated `handleSave`:
```js
const handleSave = (updates) => {
  if (editingEvent.type === 'meeting') {
    setUserEvents(prev =>
      prev.map(ev => ev.id === editingEvent.id ? { ...ev, ...updates } : ev)
    );
  } else {
    setEventEdits(prev => ({
      ...prev,
      [editingEvent.id]: { ...prev[editingEvent.id], ...updates },
    }));
  }
  setSelectedEvent(editingEvent);
  setEditingEvent(null);
};
```

---

## Constraints

- No new dependencies
- All data is local React state; resets on page refresh (demo acceptable)
- User-created meetings cannot be deleted in this feature (out of scope for demo)
- The Zoom URL remains the same demo placeholder (`zoom.us/j/99512345678`)
- `expandUserEvents` only generates occurrences within the 3-month window that `buildEventsRange` covers; navigating far outside that window won't show occurrences (acceptable for demo)
