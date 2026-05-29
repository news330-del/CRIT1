# Schedule Meeting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire the "+ Schedule Meeting" button to a create-meeting modal with recurrence support (none/daily/weekly/monthly), storing new meetings in local state and displaying them across all three calendar views.

**Architecture:** Four tasks build up the feature: (1) add `expandUserEvents()` helper + update rendering constants for the new 'meeting' type, (2) add recurrence field to the existing `EventEditModal`, (3) add the new `CreateMeetingModal`, (4) wire everything into the `Calendar` component. All changes are in `REACT DESIGN/src/screens/Calendar.jsx`, synced to `src/screens/Calendar.jsx` at the end.

**Tech Stack:** React (useState, useEffect), inline styles, lucide-react (existing imports sufficient). No new dependencies.

---

## File Map

| File | Change |
|---|---|
| `REACT DESIGN/src/screens/Calendar.jsx` | All changes — expandUserEvents, KIND updates, EventChip, EventEditModal, CreateMeetingModal, Calendar wiring |
| `src/screens/Calendar.jsx` | Synced from REACT DESIGN at end of Task 4 |

---

## Task 1: expandUserEvents + KIND_LABEL/KIND_COLOR + EventChip 'meeting' type

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`

### Step 1: Add expandUserEvents() after formatDate

Add this function immediately after `formatDate`:

```jsx
function expandUserEvents(userEvents, visibleISOs) {
  const result = {};
  userEvents.forEach((ev) => {
    const base    = new Date(ev.date + 'T00:00:00');
    const baseDOW = base.getDay();
    const baseDOM = base.getDate();
    visibleISOs.forEach((iso) => {
      const d = new Date(iso + 'T00:00:00');
      if (d < base) return;
      const matches =
        ev.recurrence === 'none'    ? iso === ev.date :
        ev.recurrence === 'daily'   ? true :
        ev.recurrence === 'weekly'  ? d.getDay()  === baseDOW :
        ev.recurrence === 'monthly' ? d.getDate() === baseDOM :
        false;
      if (matches) {
        if (!result[iso]) result[iso] = [];
        result[iso].push({ ...ev, date: iso });
      }
    });
  });
  return result;
}
```

- [ ] Add `expandUserEvents` after `formatDate` in `REACT DESIGN/src/screens/Calendar.jsx`

---

### Step 2: Add 'meeting' to KIND_LABEL and KIND_COLOR

`KIND_LABEL` and `KIND_COLOR` are defined just before `ViewTabs`. Update them:

```jsx
const KIND_LABEL = {
  standup: 'Stand-up', sync: 'CISO Sync',
  deadline: 'Deadline', regulatory: 'Regulatory',
  meeting: 'Meeting',
};
const KIND_COLOR = {
  standup:    { c: '#33415A', bg: '#EEF1F6' },
  sync:       { c: '#2563CE', bg: '#E8EFFC' },
  deadline:   { c: '#9A6207', bg: '#FBF1DD' },
  regulatory: { c: '#C0271F', bg: '#FCEBEA' },
  meeting:    { c: '#2563CE', bg: '#E8EFFC' },
};
```

- [ ] Update `KIND_LABEL` and `KIND_COLOR` to include `meeting`

---

### Step 3: Update EventChip to render 'meeting' type like 'sync'

In the `EventChip` function, the final return (the standup/sync branch) has this line:

```jsx
const isSync = ev.type === 'sync';
```

Replace it with:

```jsx
const isSync = ev.type === 'sync' || ev.type === 'meeting';
```

This makes user-created meetings render with the same blue tint and Zoom badge as CISO syncs.

- [ ] Change `const isSync = ev.type === 'sync';` to `const isSync = ev.type === 'sync' || ev.type === 'meeting';` in `EventChip`

---

### Step 4: Commit Task 1

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): add expandUserEvents, meeting event type rendering"
```

- [ ] Commit Task 1

---

## Task 2: Add recurrence field to EventEditModal

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`

When `event.recurrence !== undefined` (i.e., the event is user-created), `EventEditModal` shows a recurrence segmented control between the Time field and Description.

### Step 1: Add recurrence state and showRecurrence flag to EventEditModal

`EventEditModal` currently starts with these state declarations:

```jsx
function EventEditModal({ event, onSave, onCancel }) {
  const [title, setTitle]               = useState(event.title || '');
  const [date, setDate]                 = useState(event.date || '');
  const [time, setTime]                 = useState(event.time || '');
  const [description, setDescription]   = useState(event.description || '');
  const [attendees, setAttendees]       = useState(event.attendees ? [...event.attendees] : []);
```

Replace that opening block with:

```jsx
function EventEditModal({ event, onSave, onCancel }) {
  const [title, setTitle]               = useState(event.title || '');
  const [date, setDate]                 = useState(event.date || '');
  const [time, setTime]                 = useState(event.time || '');
  const [description, setDescription]   = useState(event.description || '');
  const [attendees, setAttendees]       = useState(event.attendees ? [...event.attendees] : []);
  const [recurrence, setRecurrence]     = useState(event.recurrence || 'none');
  const showRecurrence                  = event.recurrence !== undefined;
```

- [ ] Add `recurrence` state and `showRecurrence` flag to `EventEditModal`

---

### Step 2: Add recurrence UI between Time and Description in EventEditModal

The form inside `EventEditModal` has a Date+Time grid followed by a Description div. Insert the recurrence block between them. The current code has:

```jsx
          </div>
          {/* Description */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Description</label>
```

Replace with:

```jsx
          </div>
          {/* Recurrence — only for user-created meetings */}
          {showRecurrence && (
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Recurrence</label>
              <div style={{ display: 'flex', borderRadius: 9, border: '1px solid #E6E9EF', overflow: 'hidden' }}>
                {['none', 'daily', 'weekly', 'monthly'].map((opt, i) => (
                  <button key={opt} onClick={() => setRecurrence(opt)}
                    style={{ flex: 1, padding: '8px 0', fontSize: 12.5, fontWeight: 600, background: recurrence === opt ? '#162338' : '#fff', color: recurrence === opt ? '#fff' : '#33415A', border: 'none', borderRight: i < 3 ? '1px solid #E6E9EF' : 'none', cursor: 'pointer', textTransform: 'capitalize' }}>
                    {opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Description */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Description</label>
```

- [ ] Insert recurrence UI block between the Date/Time grid and Description in `EventEditModal`

---

### Step 3: Include recurrence in EventEditModal's onSave call

The "Save changes" button currently calls:

```jsx
          <button onClick={() => onSave({ title, date, time, description, attendees })}
```

Replace with:

```jsx
          <button onClick={() => onSave({ title, date, time, description, attendees, ...(showRecurrence ? { recurrence } : {}) })}
```

- [ ] Update the Save button onClick to conditionally include `recurrence`

---

### Step 4: Commit Task 2

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): add recurrence field to EventEditModal for user meetings"
```

- [ ] Commit Task 2

---

## Task 3: Add CreateMeetingModal

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`

Add `CreateMeetingModal` immediately before `export default function Calendar()`. It is structurally similar to `EventEditModal` but starts with empty/default fields, always shows the recurrence selector, and calls `onSchedule` with a fully-formed new event object.

### Step 1: Insert CreateMeetingModal before the Calendar export

Find the line `export default function Calendar() {` and insert this entire block immediately before it:

```jsx
// ── CreateMeetingModal ────────────────────────────────────────────────────────
function CreateMeetingModal({ onSchedule, onCancel }) {
  const [title, setTitle]               = useState('');
  const [date, setDate]                 = useState(config.today);
  const [time, setTime]                 = useState('');
  const [description, setDescription]   = useState('');
  const [attendees, setAttendees]       = useState([]);
  const [recurrence, setRecurrence]     = useState('none');
  const [titleError, setTitleError]     = useState(false);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onCancel]);

  const toggleAttendee = (id) =>
    setAttendees((a) => a.includes(id) ? a.filter((x) => x !== id) : [...a, id]);

  const handleSubmit = () => {
    if (!title.trim()) { setTitleError(true); return; }
    onSchedule({
      id: `user-${Date.now()}`,
      type: 'meeting',
      title: title.trim(),
      date,
      time,
      description,
      attendees,
      zoom: true,
      recurrence,
    });
  };

  const inputStyle = {
    width: '100%', padding: '9px 12px', borderRadius: 9,
    border: '1.5px solid #D9DEE7', fontSize: 13.5, color: '#101B2D',
    outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
  };
  const labelStyle = {
    display: 'block', fontSize: 11, fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: '.07em',
    color: '#69768B', marginBottom: 6,
  };

  return (
    <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(16,27,45,0.45)', zIndex: 1001, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ background: '#fff', borderRadius: 14, width: 520, maxWidth: '92vw', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(16,27,45,0.25)', border: '1px solid #E6E9EF' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid #E6E9EF', position: 'sticky', top: 0, background: '#fff', zIndex: 1 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#101B2D' }}>Schedule meeting</span>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#69768B', padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center' }}>
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <div style={{ padding: '20px' }}>

          {/* Title */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Meeting name</label>
            <input
              value={title}
              onChange={(e) => { setTitle(e.target.value); if (titleError) setTitleError(false); }}
              placeholder="e.g. Forensics debrief"
              style={{ ...inputStyle, border: `1.5px solid ${titleError ? '#C0271F' : '#D9DEE7'}` }}
            />
            {titleError && (
              <span style={{ fontSize: 11, color: '#C0271F', marginTop: 4, display: 'block' }}>
                Meeting name is required.
              </span>
            )}
          </div>

          {/* Date + Time */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Time</label>
              <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="e.g. 2:00 PM" style={inputStyle} />
            </div>
          </div>

          {/* Recurrence */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Recurrence</label>
            <div style={{ display: 'flex', borderRadius: 9, border: '1px solid #E6E9EF', overflow: 'hidden' }}>
              {['none', 'daily', 'weekly', 'monthly'].map((opt, i) => (
                <button key={opt} onClick={() => setRecurrence(opt)}
                  style={{ flex: 1, padding: '8px 0', fontSize: 12.5, fontWeight: 600, background: recurrence === opt ? '#162338' : '#fff', color: recurrence === opt ? '#fff' : '#33415A', border: 'none', borderRight: i < 3 ? '1px solid #E6E9EF' : 'none', cursor: 'pointer', textTransform: 'capitalize' }}>
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              placeholder="Add agenda or context…"
              style={{ ...inputStyle, resize: 'vertical' }} />
          </div>

          {/* Team members */}
          <div>
            <label style={labelStyle}>Invite team members</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
              {roster.map((p) => {
                const checked = attendees.includes(p.id);
                return (
                  <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 9, border: `1.5px solid ${checked ? p.tone : '#E6E9EF'}`, background: checked ? `${p.tone}18` : '#fff', cursor: 'pointer' }}>
                    <input type="checkbox" checked={checked} onChange={() => toggleAttendee(p.id)} style={{ display: 'none' }} />
                    <span style={{ width: 28, height: 28, borderRadius: '50%', background: p.tone, color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{p.initials}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D' }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: '#69768B' }}>{p.role}</div>
                    </div>
                    {checked && (
                      <span style={{ width: 20, height: 20, borderRadius: '50%', background: p.tone, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Check size={12} color="#fff" strokeWidth={2.5} />
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 20px', borderTop: '1px solid #E6E9EF', position: 'sticky', bottom: 0, background: '#fff' }}>
          <button onClick={onCancel} style={{ padding: '8px 14px', borderRadius: 9, border: '1.5px solid #E6E9EF', background: '#fff', color: '#33415A', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Cancel
          </button>
          <button onClick={handleSubmit}
            style={{ padding: '8px 14px', borderRadius: 9, border: 'none', background: '#DD7A36', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Plus size={14} strokeWidth={2.2} />
            Schedule meeting
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] Insert `CreateMeetingModal` before `export default function Calendar()`

---

### Step 2: Commit Task 3

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): add CreateMeetingModal with recurrence support"
```

- [ ] Commit Task 3

---

## Task 4: Wire Calendar component + sync + build

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`
- Sync: `src/screens/Calendar.jsx`

### Step 1: Add userEvents and showCreateMeeting state to Calendar

In `export default function Calendar()`, the state block currently starts:

```jsx
  const [activeView, setActiveView]       = useState('month');
  const [selectedDay, setSelectedDay]     = useState(config.today);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editingEvent, setEditingEvent]   = useState(null);
  const [eventEdits, setEventEdits]       = useState({});
  const [overlay, setOverlay]             = useState(false);
  const [cursor, setCursor]               = useState({ y: config.year, m: config.month });
```

Replace with:

```jsx
  const [activeView, setActiveView]             = useState('month');
  const [selectedDay, setSelectedDay]           = useState(config.today);
  const [selectedEvent, setSelectedEvent]       = useState(null);
  const [editingEvent, setEditingEvent]         = useState(null);
  const [eventEdits, setEventEdits]             = useState({});
  const [userEvents, setUserEvents]             = useState([]);
  const [showCreateMeeting, setShowCreateMeeting] = useState(false);
  const [overlay, setOverlay]                   = useState(false);
  const [cursor, setCursor]                     = useState({ y: config.year, m: config.month });
```

- [ ] Add `userEvents` and `showCreateMeeting` state to `Calendar`

---

### Step 2: Merge user events into the events map

The current events derivation block is:

```jsx
  const rawEvents = buildEventsRange(viewDate.getFullYear(), viewDate.getMonth());
  const events = {};
  Object.entries(rawEvents).forEach(([iso, evList]) => {
    events[iso] = evList.map((ev) =>
      eventEdits[ev.id] ? { ...ev, ...eventEdits[ev.id] } : ev
    );
  });
```

Replace with:

```jsx
  const rawEvents = buildEventsRange(viewDate.getFullYear(), viewDate.getMonth());
  const userOccurrences = expandUserEvents(userEvents, Object.keys(rawEvents));
  const allRaw = { ...rawEvents };
  Object.entries(userOccurrences).forEach(([iso, evList]) => {
    allRaw[iso] = [...(allRaw[iso] || []), ...evList];
  });
  const events = {};
  Object.entries(allRaw).forEach(([iso, evList]) => {
    events[iso] = evList.map((ev) =>
      eventEdits[ev.id] ? { ...ev, ...eventEdits[ev.id] } : ev
    );
  });
```

- [ ] Replace the events derivation block with the version above

---

### Step 3: Update handleSave to handle user-created meetings

The current `handleSave`:

```jsx
  const handleSave = (updates) => {
    setEventEdits((prev) => ({
      ...prev,
      [editingEvent.id]: { ...prev[editingEvent.id], ...updates },
    }));
    setSelectedEvent(editingEvent);
    setEditingEvent(null);
  };
```

Replace with:

```jsx
  const handleSave = (updates) => {
    if (editingEvent.type === 'meeting') {
      setUserEvents((prev) =>
        prev.map((ev) => ev.id === editingEvent.id ? { ...ev, ...updates } : ev)
      );
    } else {
      setEventEdits((prev) => ({
        ...prev,
        [editingEvent.id]: { ...prev[editingEvent.id], ...updates },
      }));
    }
    setSelectedEvent(editingEvent);
    setEditingEvent(null);
  };
```

- [ ] Replace `handleSave` with the version above

---

### Step 4: Wire the Schedule Meeting button

In the Calendar return JSX, the button currently reads:

```jsx
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 38, padding: '0 14px', background: '#162338', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <Plus size={15} strokeWidth={2.2} /> Schedule meeting
          </button>
```

Replace with:

```jsx
          <button
            onClick={() => setShowCreateMeeting(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 38, padding: '0 14px', background: '#162338', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <Plus size={15} strokeWidth={2.2} /> Schedule meeting
          </button>
```

- [ ] Add `onClick={() => setShowCreateMeeting(true)}` to the Schedule Meeting button

---

### Step 5: Render CreateMeetingModal in Calendar return JSX

In the Calendar return JSX, find the modals block at the bottom (after `{editingEvent && ...}`):

```jsx
      {editingEvent && (
        <EventEditModal
          event={editingEvent}
          onSave={handleSave}
          onCancel={handleEditCancel}
        />
      )}
```

Add immediately after it:

```jsx
      {showCreateMeeting && (
        <CreateMeetingModal
          onSchedule={(newEvent) => {
            setUserEvents((prev) => [...prev, newEvent]);
            setShowCreateMeeting(false);
          }}
          onCancel={() => setShowCreateMeeting(false)}
        />
      )}
```

- [ ] Add `CreateMeetingModal` rendering to the Calendar JSX

---

### Step 6: Verify in browser

With `npm run dev` running at `http://127.0.0.1:5173`, navigate to `/calendar` and verify:

- [ ] Clicking "+ Schedule Meeting" opens the create modal with empty title, today's date, no attendees, recurrence set to "None"
- [ ] Typing nothing and clicking "Schedule meeting" shows a red border and "Meeting name is required." error; clears when typing resumes
- [ ] Filling in a title and clicking "Schedule meeting" closes the modal and the event appears on the correct date in the month grid
- [ ] A meeting with recurrence "Daily" appears on every day from the base date forward in the visible range
- [ ] A meeting with recurrence "Weekly" appears on the same day of the week across the visible range
- [ ] A meeting with recurrence "Monthly" appears on the same day-of-month each month
- [ ] User-created meetings appear in Week view and Day view as well as Month view
- [ ] Clicking a user-created meeting chip opens the detail modal with a "Start Zoom call" button and "Edit" button
- [ ] Clicking Edit opens the EventEditModal with a Recurrence field pre-filled; changing recurrence and saving updates all occurrences immediately
- [ ] Pressing ESC or clicking the backdrop closes the create modal without saving

---

### Step 7: Sync to root src and verify build

```bash
cp "REACT DESIGN/src/screens/Calendar.jsx" "src/screens/Calendar.jsx"
npm run build
```

Expected: `✓ built in X.XXs` with no errors (chunk-size advisory is acceptable).

- [ ] Copy `REACT DESIGN/src/screens/Calendar.jsx` → `src/screens/Calendar.jsx`
- [ ] Run `npm run build` and confirm it succeeds

---

### Step 8: Final commit

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): wire Schedule Meeting button with recurrence support

CreateMeetingModal supports none/daily/weekly/monthly recurrence.
User-created meetings appear in all three calendar views.
Editing a recurring meeting updates all occurrences."
```

- [ ] Final commit

---

## Self-Review

**Spec coverage:**
- ✅ "+ Schedule Meeting" button opens modal — Task 4, Step 4
- ✅ Meeting name, date, time, description, attendees fields — Task 3
- ✅ Recurrence: None / Daily / Weekly / Monthly — Task 3
- ✅ Meetings appear in all three views — Task 4 (expandUserEvents merges into shared events map)
- ✅ Editing updates all occurrences — Task 4, Step 3 (handleSave updates userEvents by id)
- ✅ Recurrence field shown in EventEditModal for user meetings — Task 2
- ✅ Title validation (red border, error message) — Task 3, Step 1
- ✅ KIND_LABEL/KIND_COLOR for 'meeting' type — Task 1
- ✅ EventChip renders 'meeting' as blue + Zoom badge — Task 1, Step 3
- ✅ expandUserEvents generates occurrences correctly — Task 1, Step 1
- ✅ Zoom: true on all user-created meetings → "Start Zoom call" in detail modal — Task 3 (hardcoded in handleSubmit)

**Type consistency:**
- `expandUserEvents(userEvents, Object.keys(rawEvents))` — `Object.keys(rawEvents)` is `string[]` of ISO dates ✓
- `onSchedule` receives a fully-formed event object (id, type, title, date, time, description, attendees, zoom, recurrence) ✓
- `handleSave` detects `editingEvent.type === 'meeting'` to route to `setUserEvents` vs `setEventEdits` ✓
- `setUserEvents(prev => [...prev, newEvent])` — array stays consistent ✓
- `showRecurrence = event.recurrence !== undefined` — user events have recurrence set by `CreateMeetingModal`; static events do not ✓
