# Calendar Interactive Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add clickable event detail modals (with Zoom links), Day/Week/Month view tabs, and an edit event dialog to the Calendar screen.

**Architecture:** All changes live in `REACT DESIGN/src/screens/Calendar.jsx` (git-tracked source) with a sync to `src/screens/Calendar.jsx` (build source) at the end. Five tasks build up the feature incrementally: (1) enrich event data, (2) add state + ViewTabs, (3) add EventDetailModal, (4) add WeekView + DayView, (5) add EventEditModal and wire everything together.

**Tech Stack:** React (useState, useEffect), lucide-react (X, Video, Check icons added), inline styles matching existing codebase. No new dependencies.

---

## File Map

| File | Change |
|---|---|
| `REACT DESIGN/src/screens/Calendar.jsx` | Primary — all new components and state live here |
| `src/screens/Calendar.jsx` | Synced from REACT DESIGN copy at the end of Task 5 |

---

## Task 1: Enrich buildEvents() — add IDs, dates, attendees, and buildEventsRange()

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`

This task is purely data — no visual change. It stamps a stable `id`, `date`, and `attendees` array onto every event object, and adds a `buildEventsRange()` helper that builds three adjacent months so week-view can straddle month boundaries.

### Step 1: Update the imports line (add useEffect; add X, Video, Check icons)

Replace the existing two import lines at the top of `Calendar.jsx`:

```jsx
import { useState, useEffect } from 'react';
import { Shield, ChevronLeft, ChevronRight, Plus, X, Video, Check } from 'lucide-react';
import { calendar, roster } from '../data';
import { by } from '../data';
import { useCopilot } from '../components/Layout';
import { STATUS } from '../lib/tokens';
```

(`roster` is needed by EventEditModal; `useEffect` by the modals' ESC handlers; `X/Video/Check` by the modal UIs.)

- [ ] Update imports in `REACT DESIGN/src/screens/Calendar.jsx`

---

### Step 2: Replace buildEvents() with the enriched version

Replace the existing `buildEvents` function (lines 17–37) with this version. Key additions: `id`, `date`, and `attendees` fields on every event object.

```jsx
function buildEvents(year, month) {
  const map = {};
  const push = (iso, ev) => { (map[iso] = map[iso] || []).push(ev); };
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    const dow = d.getDay();
    const iso = toISO(d);
    if (recurring.sync.days.includes(dow)) {
      push(iso, {
        type: 'sync', title: recurring.sync.title,
        time: recurring.sync.time, zoom: true,
        date: iso, id: `sync-${iso}`,
        attendees: ['dana', 'robert', 'priya'],
      });
    }
    if (recurring.standup.days.includes(dow)) {
      push(iso, {
        type: 'standup', title: recurring.standup.title,
        time: recurring.standup.time, zoom: true,
        date: iso, id: `standup-${iso}`,
        attendees: ['priya', 'tom', 'aisha', 'liang', 'sarah', 'carlos', 'jenna'],
      });
    }
  }
  deadlines.forEach((dl) => push(dl.date, {
    type: 'deadline', ...dl,
    date: dl.date,
    id: `dl-${dl.date}-${dl.title.replace(/\s+/g, '-').toLowerCase().slice(0, 20)}`,
    attendees: dl.owner ? [dl.owner] : [],
  }));
  regulatory.forEach((rg) => push(rg.date, {
    type: 'regulatory', ...rg,
    date: rg.date, id: `reg-${rg.date}`,
    attendees: ['sarah'],
  }));
  const rank = { regulatory: 0, deadline: 1, sync: 2, standup: 3 };
  Object.values(map).forEach((arr) => arr.sort((a, b) => rank[a.type] - rank[b.type]));
  return map;
}
```

- [ ] Replace `buildEvents` in `REACT DESIGN/src/screens/Calendar.jsx`

---

### Step 3: Add buildEventsRange() and formatDate() helpers

Add these two helpers immediately after `buildEvents`:

```jsx
function buildEventsRange(year, month) {
  const prevM = month === 0 ? { y: year - 1, m: 11 } : { y: year, m: month - 1 };
  const nextM = month === 11 ? { y: year + 1, m: 0 } : { y: year, m: month + 1 };
  return {
    ...buildEvents(prevM.y, prevM.m),
    ...buildEvents(year, month),
    ...buildEvents(nextM.y, nextM.m),
  };
}

function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
```

- [ ] Add `buildEventsRange` and `formatDate` after `buildEvents`

---

### Step 4: Commit Task 1

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): enrich events with id, date, attendees; add buildEventsRange"
```

- [ ] Commit Task 1

---

## Task 2: Add state + ViewTabs + updated toolbar

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`

Adds the five new state variables, the `ViewTabs` component, and updates the `shift()` / Today / title logic so the toolbar works correctly in all three views. The visual output is still month-only at this point (we default to `'month'`).

### Step 1: Add KIND_LABEL and KIND_COLOR constants

Add these after `buildEventsRange` / `formatDate`:

```jsx
const KIND_LABEL = {
  standup: 'Stand-up', sync: 'CISO Sync',
  deadline: 'Deadline', regulatory: 'Regulatory',
};
const KIND_COLOR = {
  standup:    { c: '#33415A', bg: '#EEF1F6' },
  sync:       { c: '#2563CE', bg: '#E8EFFC' },
  deadline:   { c: '#9A6207', bg: '#FBF1DD' },
  regulatory: { c: '#C0271F', bg: '#FCEBEA' },
};
```

- [ ] Add `KIND_LABEL` and `KIND_COLOR` constants

---

### Step 2: Add ViewTabs component

Add this immediately before the existing `EventChip` function:

```jsx
function ViewTabs({ activeView, onChange }) {
  return (
    <div style={{ display: 'flex', borderRadius: 9, border: '1px solid #E6E9EF', overflow: 'hidden' }}>
      {['Month', 'Week', 'Day'].map((label, i) => {
        const v = label.toLowerCase();
        return (
          <button
            key={v}
            onClick={() => onChange(v)}
            style={{
              height: 34, padding: '0 14px',
              background: activeView === v ? '#162338' : '#fff',
              color: activeView === v ? '#fff' : '#33415A',
              border: 'none',
              borderRight: i < 2 ? '1px solid #E6E9EF' : 'none',
              fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] Add `ViewTabs` component before `EventChip`

---

### Step 3: Update the Calendar component — add state, replace shift/today/title logic

Replace the `export default function Calendar()` block with this updated version. It adds the five new state variables and updates navigation to be view-aware. The JSX return is unchanged for now (still renders the month grid); only the JS at the top of the function changes.

```jsx
export default function Calendar() {
  useCopilot(copilot.cards, 'Calendar');

  const [activeView, setActiveView]     = useState('month');
  const [selectedDay, setSelectedDay]   = useState(config.today);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editingEvent, setEditingEvent]   = useState(null);
  const [eventEdits, setEventEdits]       = useState({});
  const [overlay, setOverlay]             = useState(false);
  const [cursor, setCursor]               = useState({ y: config.year, m: config.month });

  // Derive view anchor for event generation
  const viewDate = activeView === 'month'
    ? new Date(cursor.y, cursor.m, 1)
    : new Date(selectedDay + 'T00:00:00');
  const rawEvents = buildEventsRange(viewDate.getFullYear(), viewDate.getMonth());

  // Apply local edits to every event
  const events = {};
  Object.entries(rawEvents).forEach(([iso, evList]) => {
    events[iso] = evList.map((ev) =>
      eventEdits[ev.id] ? { ...ev, ...eventEdits[ev.id] } : ev
    );
  });

  const todayISO = config.today;

  // Navigation
  const shift = (delta) => {
    if (activeView === 'month') {
      setCursor((c) => {
        const d = new Date(c.y, c.m + delta, 1);
        return { y: d.getFullYear(), m: d.getMonth() };
      });
    } else if (activeView === 'week') {
      setSelectedDay((iso) => {
        const d = new Date(iso + 'T00:00:00');
        d.setDate(d.getDate() + delta * 7);
        return toISO(d);
      });
    } else {
      setSelectedDay((iso) => {
        const d = new Date(iso + 'T00:00:00');
        d.setDate(d.getDate() + delta);
        return toISO(d);
      });
    }
  };

  const goToday = () => {
    setCursor({ y: config.year, m: config.month });
    setSelectedDay(config.today);
  };

  // Toolbar title
  let toolbarTitle;
  if (activeView === 'month') {
    toolbarTitle = `${MONTHS[cursor.m]} ${cursor.y}`;
  } else if (activeView === 'day') {
    const d = new Date(selectedDay + 'T00:00:00');
    toolbarTitle = `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  } else {
    const anchor = new Date(selectedDay + 'T00:00:00');
    const sun = new Date(anchor); sun.setDate(anchor.getDate() - anchor.getDay());
    const sat = new Date(sun);   sat.setDate(sun.getDate() + 6);
    toolbarTitle = `${MONTHS[sun.getMonth()]} ${sun.getDate()}–${sat.getDate()}, ${sun.getFullYear()}`;
  }

  // Event interaction handlers
  const handleEventClick = (ev) => setSelectedEvent(ev);

  const handleEdit = () => {
    setEditingEvent(selectedEvent);
    setSelectedEvent(null);
  };

  const handleSave = (updates) => {
    setEventEdits((prev) => ({
      ...prev,
      [editingEvent.id]: { ...prev[editingEvent.id], ...updates },
    }));
    setSelectedEvent(editingEvent); // detail modal re-opens, will apply edits
    setEditingEvent(null);
  };

  const handleEditCancel = () => {
    setSelectedEvent(editingEvent);
    setEditingEvent(null);
  };

  return (
    <div style={{ padding: '26px 30px 24px' }}>
      {/* Page head — unchanged */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.13em', color: '#69768B', marginBottom: 5 }}>
            Master schedule · CRIT-2026-0147
          </div>
          <h1 style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-0.02em', color: '#101B2D', margin: '0 0 6px' }}>
            Calendar
          </h1>
          <p style={{ fontSize: 13.5, color: '#69768B', margin: 0 }}>
            Stand-ups, syncs, task deadlines, and the CISA regulatory windows in one view.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 38, padding: '0 13px', border: '1px solid #D9DEE7', borderRadius: 9, background: '#fff', cursor: 'pointer' }}>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: '#33415A' }}>Team calendars</span>
            <button onClick={() => setOverlay((o) => !o)} role="switch" aria-checked={overlay}
              style={{ width: 38, height: 22, borderRadius: 12, background: overlay ? '#DD7A36' : '#d4dae3', position: 'relative', transition: '.16s', flexShrink: 0, border: 'none', cursor: 'pointer' }}>
              <span style={{ position: 'absolute', top: 2, left: overlay ? 18 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.2)', transition: '.16s' }} />
            </button>
          </label>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 38, padding: '0 14px', background: '#162338', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <Plus size={15} strokeWidth={2.2} /> Schedule meeting
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => shift(-1)} style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid #E6E9EF', background: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
            <ChevronLeft size={18} color="#69768B" />
          </button>
          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em', minWidth: 200, textAlign: 'center' }}>
            {toolbarTitle}
          </div>
          <button onClick={() => shift(1)} style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid #E6E9EF', background: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
            <ChevronRight size={18} color="#69768B" />
          </button>
          <button onClick={goToday} style={{ height: 32, padding: '0 12px', border: '1px solid #E6E9EF', background: '#fff', borderRadius: 8, fontSize: 12.5, fontWeight: 600, color: '#33415A', cursor: 'pointer' }}>
            Today
          </button>
          <ViewTabs activeView={activeView} onChange={setActiveView} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          {[
            { color: '#3A6098', label: 'Stand-up / sync' },
            { color: '#9A6207', label: 'Task deadline' },
            { color: '#C0271F', label: 'Regulatory' },
          ].map(({ color, label }) => (
            <span key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11.5, color: '#69768B', fontWeight: 500 }}>
              <span style={{ width: 9, height: 9, borderRadius: 3, background: color, flexShrink: 0 }} />
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Overlay legend — unchanged */}
      {overlay && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', background: '#fff', border: '1px solid #E6E9EF', borderRadius: 10, padding: '9px 14px', marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.07em', color: '#69768B' }}>Work calendars overlaid:</span>
          {overlayTeam.map((id) => {
            const p = by(id);
            return (
              <span key={id} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#33415A', fontWeight: 500 }}>
                <span style={{ width: 11, height: 11, borderRadius: 3, background: p.tone }} />
                {p.name.split(' ')[0]}
              </span>
            );
          })}
        </div>
      )}

      {/* Grid — still month-only; views added in Tasks 3 & 4 */}
      <MonthView
        cursor={cursor}
        todayISO={todayISO}
        events={events}
        overlay={overlay}
        onEventClick={handleEventClick}
        onMoreClick={(iso) => { setSelectedDay(iso); setActiveView('day'); }}
      />

      <div style={{ height: 24 }} />

      {/* Modals — added in Tasks 3 & 5 */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onEdit={handleEdit}
        />
      )}
      {editingEvent && (
        <EventEditModal
          event={editingEvent}
          onSave={handleSave}
          onCancel={handleEditCancel}
        />
      )}
    </div>
  );
}
```

- [ ] Replace the `Calendar` component with the version above

---

### Step 4: Commit Task 2

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): add view state, ViewTabs, view-aware navigation"
```

- [ ] Commit Task 2

---

## Task 3: Extract MonthView + add EventDetailModal

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`

Wraps the existing grid in a `MonthView` function, adds `onClick` to `EventChip` and `CalCell`, and adds the `EventDetailModal` component.

### Step 1: Update EventChip to accept and fire onClick

Replace the existing `EventChip` function with this version. The only addition is `{ onClick }` prop and a wrapping `<div role="button">` so the whole chip is clickable:

```jsx
function EventChip({ ev, onClick }) {
  const baseStyle = {
    cursor: onClick ? 'pointer' : 'default',
    width: '100%',
  };

  if (ev.type === 'regulatory') {
    const crit = ev.level === 'critical';
    return (
      <div onClick={onClick} role={onClick ? 'button' : undefined} style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: 6, borderRadius: 6, padding: '4px 7px', color: '#fff', background: crit ? 'linear-gradient(120deg,#d83a30,#b3271f)' : 'linear-gradient(120deg,#2f8a57,#1f7a4d)', boxShadow: crit ? '0 1px 4px #c0271f44' : 'none' }}>
        <Shield size={12} style={{ flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1.25 }}>
          <span style={{ fontSize: 10.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</span>
          <span style={{ fontSize: 9, opacity: 0.85 }}>{ev.sub}</span>
        </div>
      </div>
    );
  }
  if (ev.type === 'deadline') {
    const s = STATUS[ev.status] || STATUS['not-started'];
    return (
      <div onClick={onClick} role={onClick ? 'button' : undefined} style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, background: '#fff', border: '1px solid #E6E9EF', borderLeft: `3px solid ${s.c}`, borderRadius: 5, padding: '3px 6px', minWidth: 0 }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', flexShrink: 0, background: s.c }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#33415A', fontWeight: 500 }}>{ev.title}</span>
      </div>
    );
  }
  const isSync = ev.type === 'sync';
  return (
    <div onClick={onClick} role={onClick ? 'button' : undefined} style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5, borderRadius: 5, padding: '3px 6px', minWidth: 0, background: isSync ? '#e8effc' : '#eef1f6', color: isSync ? '#2c4f86' : '#33415A' }}>
      <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600, flexShrink: 0 }}>{ev.time}</span>
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>{ev.title}</span>
      {ev.zoom && (
        <span style={{ marginLeft: 'auto', fontSize: 8.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', background: '#2563CE', color: '#fff', borderRadius: 3, padding: '1px 4px', flexShrink: 0 }}>Zoom</span>
      )}
    </div>
  );
}
```

- [ ] Replace `EventChip` with the version above

---

### Step 2: Update CalCell to forward onEventClick and onMoreClick

Replace `function CalCell(...)` with this version (adds `onEventClick` and `onMoreClick` props):

```jsx
function CalCell({ d, cursor, todayISO, events, overlay, onEventClick, onMoreClick }) {
  const iso = toISO(d);
  const inMonth = d.getMonth() === cursor.m;
  const isToday = iso === todayISO;
  const isWeekend = d.getDay() === 0 || d.getDay() === 6;
  const evs = events[iso] || [];
  const visible = evs.slice(0, 3);
  const more = evs.length - visible.length;
  const bands = overlay && inMonth && !isWeekend ? dayBands(d.getDate()) : [];

  let cellBg = '#fff';
  if (!inMonth) cellBg = '#fafbfc';
  else if (isToday) cellBg = '#fdf6ef';
  else if (isWeekend) cellBg = '#fcfcfd';

  return (
    <div style={{ position: 'relative', borderRight: '1px solid #E6E9EF', borderBottom: '1px solid #E6E9EF', padding: '7px 7px 6px', minWidth: 0, display: 'flex', flexDirection: 'column', background: cellBg, boxShadow: isToday ? 'inset 0 0 0 2px #DD7A36' : 'none' }}>
      {bands.length > 0 && (
        <div style={{ position: 'absolute', inset: '30px 6px 6px', display: 'flex', flexDirection: 'column', gap: 5, zIndex: 0, pointerEvents: 'none' }}>
          {bands.map((p, bi) => (
            <span key={bi} style={{ height: 13, borderRadius: 4, opacity: 0.16, background: p.tone }} title={p.name} />
          ))}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5, position: 'relative', zIndex: 1 }}>
        {isToday ? (
          <span style={{ background: '#DD7A36', color: '#fff', width: 22, height: 22, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 700 }}>{d.getDate()}</span>
        ) : (
          <span style={{ fontSize: 12.5, fontWeight: 600, color: inMonth ? '#33415A' : '#9AA6B8', fontVariantNumeric: 'tabular-nums' }}>{d.getDate()}</span>
        )}
        {isToday && <span style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: '#B85F22' }}>Today</span>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, position: 'relative', zIndex: 1, minWidth: 0 }}>
        {visible.map((ev, ei) => (
          <EventChip key={ei} ev={ev} onClick={inMonth ? () => onEventClick(ev) : undefined} />
        ))}
        {more > 0 && (
          <button
            onClick={() => onMoreClick && onMoreClick(iso)}
            style={{ fontSize: 10.5, color: '#69768B', fontWeight: 600, textAlign: 'left', padding: '2px 6px', borderRadius: 5, background: 'none', border: 'none', cursor: 'pointer' }}
          >
            +{more} more
          </button>
        )}
      </div>
    </div>
  );
}
```

- [ ] Replace `CalCell` with the version above

---

### Step 3: Add MonthView component (wraps existing grid logic)

Add this new component immediately after `CalCell`. It replaces the inline grid that was previously in the `Calendar` return JSX:

```jsx
function MonthView({ cursor, todayISO, events, overlay, onEventClick, onMoreClick }) {
  const first = new Date(cursor.y, cursor.m, 1);
  const gridStart = new Date(cursor.y, cursor.m, 1 - first.getDay());
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push(d);
  }
  return (
    <div style={{ background: '#fff', border: '1px solid #E6E9EF', borderRadius: 14, boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)', overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', background: '#fafbfc', borderBottom: '1px solid #E6E9EF' }}>
        {WEEKDAYS.map((w) => (
          <div key={w} style={{ padding: '10px 12px', fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '.1em', color: '#69768B', fontWeight: 700 }}>{w}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridAutoRows: 'minmax(116px, auto)' }}>
        {cells.map((d, i) => (
          <CalCell
            key={i} d={d} cursor={cursor} todayISO={todayISO}
            events={events} overlay={overlay}
            onEventClick={onEventClick} onMoreClick={onMoreClick}
          />
        ))}
      </div>
    </div>
  );
}
```

- [ ] Add `MonthView` after `CalCell`

---

### Step 4: Add EventDetailModal component

Add this after `MonthView`:

```jsx
function EventDetailModal({ event, onClose, onEdit }) {
  const { c, bg } = KIND_COLOR[event.type] || KIND_COLOR.deadline;
  const isRegulatory = event.type === 'regulatory';

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(16,27,45,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 14, width: 480, maxWidth: '90vw', boxShadow: '0 20px 60px rgba(16,27,45,0.25)', border: '1px solid #E6E9EF', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #E6E9EF', borderLeft: isRegulatory ? '4px solid #C0271F' : '4px solid transparent' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 7px', borderRadius: 5, background: bg, color: c, fontSize: 10.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase' }}>
              {isRegulatory && <Shield size={10} />}
              {KIND_LABEL[event.type] || event.type}
            </span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#69768B', padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center' }}>
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '16px 20px' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#101B2D', margin: '0 0 10px', lineHeight: 1.3 }}>{event.title}</h3>

          <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: '#69768B' }}>{formatDate(event.date)}</span>
            {event.time && <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: '#69768B' }}>{event.time}</span>}
          </div>

          {/* Attendees */}
          {event.attendees && event.attendees.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.07em', color: '#69768B', marginBottom: 8 }}>Attendees</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {event.attendees.map((id) => {
                  const p = by(id);
                  return p ? (
                    <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 24, height: 24, borderRadius: '50%', background: p.tone, color: '#fff', fontSize: 9.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{p.initials}</span>
                      <span style={{ fontSize: 12.5, color: '#33415A', fontWeight: 500 }}>{p.name}</span>
                      <span style={{ fontSize: 11, color: '#69768B' }}>{p.role}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          )}

          {/* Description */}
          {event.description && (
            <p style={{ fontSize: 13.5, color: '#33415A', lineHeight: 1.6, margin: '0 0 14px', padding: '10px 12px', background: '#F9FAFB', borderRadius: 8, border: '1px solid #E6E9EF' }}>
              {event.description}
            </p>
          )}

          {/* Zoom link */}
          {event.zoom && (
            <a href="https://zoom.us/j/99512345678" target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', borderRadius: 9, background: '#2D8CFF', color: '#fff', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
              <Video size={14} />
              Start Zoom call
            </a>
          )}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 20px', borderTop: '1px solid #E6E9EF' }}>
          <button onClick={onClose} style={{ padding: '8px 14px', borderRadius: 9, border: '1.5px solid #E6E9EF', background: '#fff', color: '#33415A', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Close
          </button>
          {!isRegulatory && (
            <button onClick={onEdit} style={{ padding: '8px 14px', borderRadius: 9, border: 'none', background: '#162338', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              Edit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] Add `EventDetailModal` after `MonthView`

---

### Step 5: Verify in browser — month view clicks and detail modal

With `npm run dev` running at `http://127.0.0.1:5173`, navigate to `/calendar` and verify:

- [ ] Clicking any event chip on the month grid opens a detail modal
- [ ] Modal shows the correct type badge, title, date, time, and attendees
- [ ] Zoom meetings (standup / CISO sync) show a blue "Start Zoom call" button
- [ ] Regulatory events show a red left border and NO "Edit" button
- [ ] Deadlines and meetings show an "Edit" button (it does nothing yet — wired in Task 5)
- [ ] Clicking the backdrop, X button, or pressing ESC closes the modal
- [ ] "+N more" button in month cells switches to Day view for that date

---

### Step 6: Commit Task 3

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): add EventDetailModal, clickable EventChips, MonthView wrapper"
```

- [ ] Commit Task 3

---

## Task 4: Add WeekView and DayView

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`

Adds the two new view components and wires the view tabs to render them.

### Step 1: Add WeekView component

Add this after `EventDetailModal`:

```jsx
function WeekView({ selectedDay, todayISO, events, onEventClick, onDayClick }) {
  const anchor = new Date(selectedDay + 'T00:00:00');
  const sunday = new Date(anchor);
  sunday.setDate(anchor.getDate() - anchor.getDay());
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return d;
  });

  return (
    <div style={{ background: '#fff', border: '1px solid #E6E9EF', borderRadius: 14, boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)', overflow: 'hidden' }}>
      {/* Header row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid #E6E9EF', background: '#fafbfc' }}>
        {days.map((d, i) => {
          const iso = toISO(d);
          const isToday = iso === todayISO;
          return (
            <button key={i} onClick={() => onDayClick(iso)}
              style={{ padding: '12px 10px', textAlign: 'center', border: 'none', borderRight: i < 6 ? '1px solid #E6E9EF' : 'none', background: 'none', cursor: 'pointer' }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: isToday ? '#DD7A36' : '#69768B', marginBottom: 6 }}>
                {WEEKDAYS[d.getDay()]}
              </div>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: isToday ? '#DD7A36' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', fontSize: 16, fontWeight: 700, color: isToday ? '#fff' : '#33415A' }}>
                {d.getDate()}
              </div>
            </button>
          );
        })}
      </div>
      {/* Body columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', minHeight: 280 }}>
        {days.map((d, i) => {
          const iso = toISO(d);
          const dayEvs = events[iso] || [];
          return (
            <div key={i} style={{ borderRight: i < 6 ? '1px solid #E6E9EF' : 'none', padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {dayEvs.length === 0
                ? <span style={{ fontSize: 11, color: '#D0D7E2', textAlign: 'center', paddingTop: 20 }}>—</span>
                : dayEvs.map((ev, ei) => <EventChip key={ei} ev={ev} onClick={() => onEventClick(ev)} />)
              }
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] Add `WeekView` after `EventDetailModal`

---

### Step 2: Add DayView component

Add this after `WeekView`:

```jsx
function DayView({ selectedDay, todayISO, events, onEventClick }) {
  const iso = selectedDay;
  const dayEvs = events[iso] || [];
  const d = new Date(iso + 'T00:00:00');
  const isToday = iso === todayISO;

  return (
    <div style={{ background: '#fff', border: '1px solid #E6E9EF', borderRadius: 14, boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)', overflow: 'hidden' }}>
      {/* Day header */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid #E6E9EF', background: '#fafbfc', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 48, height: 48, borderRadius: '50%', background: isToday ? '#DD7A36' : '#EEF1F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: isToday ? '#fff' : '#33415A', flexShrink: 0 }}>
          {d.getDate()}
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#101B2D' }}>
            {WEEKDAYS[d.getDay()]}, {MONTHS[d.getMonth()]} {d.getDate()}, {d.getFullYear()}
          </div>
          <div style={{ fontSize: 12, color: '#69768B', marginTop: 2 }}>
            {dayEvs.length} event{dayEvs.length !== 1 ? 's' : ''} scheduled
          </div>
        </div>
      </div>

      {/* Event list */}
      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {dayEvs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#9AA6B8', fontSize: 13 }}>
            No events scheduled for this day
          </div>
        ) : dayEvs.map((ev, ei) => (
          <button key={ei} onClick={() => onEventClick(ev)}
            style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 10, border: '1px solid #E6E9EF', background: '#fff', cursor: 'pointer', textAlign: 'left', width: '100%', boxShadow: '0 1px 3px rgba(16,27,45,.04)', fontFamily: 'inherit' }}>
            <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, fontWeight: 600, color: '#101B2D', flexShrink: 0, minWidth: 64 }}>
              {ev.time || '—'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#101B2D', marginBottom: 3 }}>{ev.title}</div>
              {ev.attendees && ev.attendees.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {ev.attendees.slice(0, 5).map((id) => {
                    const p = by(id);
                    return p ? (
                      <span key={id} style={{ width: 20, height: 20, borderRadius: '50%', background: p.tone, color: '#fff', fontSize: 8.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p.initials}</span>
                    ) : null;
                  })}
                  {ev.attendees.length > 5 && <span style={{ fontSize: 11, color: '#69768B' }}>+{ev.attendees.length - 5}</span>}
                </div>
              )}
            </div>
            {ev.zoom && <span style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', background: '#2563CE', color: '#fff', borderRadius: 4, padding: '2px 6px', flexShrink: 0 }}>Zoom</span>}
            {ev.type === 'regulatory' && <Shield size={14} style={{ color: '#C0271F', flexShrink: 0 }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] Add `DayView` after `WeekView`

---

### Step 3: Wire view tabs in Calendar return JSX

In the `Calendar` component's return JSX, replace the single `<MonthView ... />` with this conditional block (place it where `<MonthView>` currently is):

```jsx
{activeView === 'month' && (
  <MonthView
    cursor={cursor}
    todayISO={todayISO}
    events={events}
    overlay={overlay}
    onEventClick={handleEventClick}
    onMoreClick={(iso) => { setSelectedDay(iso); setActiveView('day'); }}
  />
)}
{activeView === 'week' && (
  <WeekView
    selectedDay={selectedDay}
    todayISO={todayISO}
    events={events}
    onEventClick={handleEventClick}
    onDayClick={(iso) => { setSelectedDay(iso); setActiveView('day'); }}
  />
)}
{activeView === 'day' && (
  <DayView
    selectedDay={selectedDay}
    todayISO={todayISO}
    events={events}
    onEventClick={handleEventClick}
  />
)}
```

- [ ] Replace the single `<MonthView>` with the three-way conditional above

---

### Step 4: Verify all three views in browser

- [ ] Month tab shows the existing calendar grid; event clicks open detail modal
- [ ] Week tab shows 7 columns for the current week; event chips are clickable; clicking a day header switches to Day view for that date
- [ ] Day tab shows a single day's events as full-width cards; clicking a card opens the detail modal
- [ ] Prev/next arrows step one month / one week / one day depending on active view
- [ ] Today button returns to today in all views
- [ ] Toolbar title updates correctly for each view

---

### Step 5: Commit Task 4

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): add WeekView and DayView with columnar event lists"
```

- [ ] Commit Task 4

---

## Task 5: Add EventEditModal + sync + build verify

**Files:**
- Modify: `REACT DESIGN/src/screens/Calendar.jsx`
- Sync: `src/screens/Calendar.jsx` (copy from REACT DESIGN)

### Step 1: Add EventEditModal component

Add this after `DayView` and before `export default function Calendar`:

```jsx
function EventEditModal({ event, onSave, onCancel }) {
  const [title, setTitle]           = useState(event.title || '');
  const [date, setDate]             = useState(event.date || '');
  const [time, setTime]             = useState(event.time || '');
  const [description, setDescription] = useState(event.description || '');
  const [attendees, setAttendees]   = useState(event.attendees ? [...event.attendees] : []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onCancel]);

  const toggleAttendee = (id) =>
    setAttendees((a) => a.includes(id) ? a.filter((x) => x !== id) : [...a, id]);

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
          <span style={{ fontSize: 15, fontWeight: 700, color: '#101B2D' }}>Edit event</span>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#69768B', padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center' }}>
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <div style={{ padding: '20px' }}>
          {/* Title */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />
          </div>

          {/* Date + Time */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Time</label>
              <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="e.g. 9:00 AM" style={inputStyle} />
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              placeholder="Add notes or context…"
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
          <button onClick={() => onSave({ title, date, time, description, attendees })}
            style={{ padding: '8px 14px', borderRadius: 9, border: 'none', background: '#162338', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] Add `EventEditModal` after `DayView`

---

### Step 2: Verify full edit flow in browser

- [ ] Click any non-regulatory event chip → detail modal opens
- [ ] Click "Edit" in detail modal → edit form opens (detail modal closes)
- [ ] Title, date, time, description fields are pre-filled from the event
- [ ] Attendees list shows all 9 roster members; existing attendees are pre-checked with colored border + checkmark
- [ ] Toggle attendees on/off — styling updates immediately
- [ ] Click "Cancel" → edit form closes, detail modal re-opens for the same event unchanged
- [ ] Click "Save changes" → edit form closes, detail modal re-opens showing updated title/time/description/attendees
- [ ] Updated event is reflected in the calendar grid (title/time changes visible on event chips)
- [ ] Regulatory events still show no "Edit" button

---

### Step 3: Sync to root src and verify build

```bash
# Copy the updated Calendar.jsx to the build source
cp "REACT DESIGN/src/screens/Calendar.jsx" "src/screens/Calendar.jsx"

# Verify the build passes
npm run build
```

Expected output ends with `✓ built in X.XXs` and no errors (only the expected chunk-size advisory is acceptable).

- [ ] Copy `REACT DESIGN/src/screens/Calendar.jsx` → `src/screens/Calendar.jsx`
- [ ] Run `npm run build` and confirm it succeeds

---

### Step 4: Final commit

```bash
git add "REACT DESIGN/src/screens/Calendar.jsx"
git commit -m "feat(calendar): add EventEditModal with title/date/time/description/attendees editing

Clicking Edit on any non-regulatory event opens a form pre-filled with
the event's current data. Saves persist in local React state for the
demo session. All three views reflect edits immediately."
```

- [ ] Final commit

---

## Self-Review Notes

**Spec coverage check:**
- ✅ Event detail modal — Task 3
- ✅ Zoom link ("Start Zoom call") — Task 3, EventDetailModal
- ✅ Month view (unchanged, wrapped in MonthView) — Task 3
- ✅ Week view (7-column columnar list) — Task 4
- ✅ Day view (single-day card list) — Task 4
- ✅ View tabs in toolbar — Task 2
- ✅ Prev/next navigation works per-view — Task 2
- ✅ Today button resets in all views — Task 2
- ✅ Edit: title, date, time, description — Task 5
- ✅ Edit: invite team members — Task 5
- ✅ Edits persist in local state — Task 5 (eventEdits map)
- ✅ Regulatory events are view-only — Task 3 (no Edit button) + Task 5 (no edit form)
- ✅ buildEventsRange covers week-straddles-month-boundary case — Task 1
- ✅ date field stamped on all events (needed by edit form pre-fill) — Task 1

**Type consistency:**
- `handleEventClick` → sets `selectedEvent` → `EventDetailModal` receives `event` prop ✓
- `handleEdit` → sets `editingEvent = selectedEvent`, clears `selectedEvent` → `EventEditModal` receives `event` prop ✓
- `handleSave(updates)` → merges into `eventEdits[editingEvent.id]`, restores `selectedEvent = editingEvent` ✓
- `handleEditCancel` → restores `selectedEvent = editingEvent`, clears `editingEvent` ✓
- `onMoreClick(iso)` → sets `selectedDay(iso)` + `setActiveView('day')` ✓
- `onDayClick(iso)` in WeekView → sets `selectedDay(iso)` + `setActiveView('day')` ✓
