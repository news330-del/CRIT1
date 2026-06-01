import { useState, useEffect } from 'react';
import { Shield, ChevronLeft, ChevronRight, Plus, X, Video, Check } from 'lucide-react';
import { calendar, roster } from '../data';
import { by } from '../data';
import { useCopilot } from '../components/Layout';
import { STATUS } from '../lib/tokens';

const { config, recurring, regulatory, deadlines, overlayTeam, copilot } = calendar;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

const pad2 = (n) => String(n).padStart(2, '0');
const toISO = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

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

function dayBands(dayNum) {
  return overlayTeam
    .map((id, i) => ({ id, show: ((dayNum * 7 + i * 11) % 5) < 2 }))
    .filter((b) => b.show)
    .slice(0, 3)
    .map((b) => by(b.id));
}

function EventChip({ ev, onClick }) {
  const baseStyle = { cursor: onClick ? 'pointer' : 'default', width: '100%' };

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
  const isSync = ev.type === 'sync' || ev.type === 'meeting';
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
    <div style={{
      position: 'relative',
      borderRight: '1px solid #E6E9EF',
      borderBottom: '1px solid #E6E9EF',
      padding: '7px 7px 6px',
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      background: cellBg,
      boxShadow: isToday ? 'inset 0 0 0 2px #DD7A36' : 'none',
    }}>
      {bands.length > 0 && (
        <div style={{
          position: 'absolute',
          inset: '30px 6px 6px',
          display: 'flex',
          flexDirection: 'column',
          gap: 5,
          zIndex: 0,
          pointerEvents: 'none',
        }}>
          {bands.map((p, bi) => (
            <span key={bi} style={{
              height: 13,
              borderRadius: 4,
              opacity: 0.16,
              background: p.tone,
            }} title={p.name} />
          ))}
        </div>
      )}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        marginBottom: 5,
        position: 'relative',
        zIndex: 1,
      }}>
        {isToday ? (
          <span style={{
            background: '#DD7A36',
            color: '#fff',
            width: 22,
            height: 22,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontSize: 12.5,
            fontWeight: 700,
          }}>{d.getDate()}</span>
        ) : (
          <span style={{
            fontSize: 12.5,
            fontWeight: 600,
            color: inMonth ? '#33415A' : '#9AA6B8',
            fontVariantNumeric: 'tabular-nums',
          }}>{d.getDate()}</span>
        )}
        {isToday && (
          <span style={{
            fontSize: 9.5,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '.06em',
            color: '#B85F22',
          }}>Today</span>
        )}
      </div>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        position: 'relative',
        zIndex: 1,
        minWidth: 0,
      }}>
        {visible.map((ev, ei) => (
          <EventChip key={ei} ev={ev} onClick={inMonth ? () => onEventClick(ev) : undefined} />
        ))}
        {more > 0 && (
          <button
            onClick={() => onMoreClick && onMoreClick(iso)}
            style={{ fontSize: 10.5, color: '#69768B', fontWeight: 600, textAlign: 'left', padding: '2px 6px', borderRadius: 5, background: 'none', border: 'none', cursor: 'pointer' }}
          >+{more} more</button>
        )}
      </div>
    </div>
  );
}

// ── MonthView ─────────────────────────────────────────────────────────────────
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
          <CalCell key={i} d={d} cursor={cursor} todayISO={todayISO} events={events} overlay={overlay} onEventClick={onEventClick} onMoreClick={onMoreClick} />
        ))}
      </div>
    </div>
  );
}

// ── EventDetailModal ──────────────────────────────────────────────────────────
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
          {event.description && (
            <p style={{ fontSize: 13.5, color: '#33415A', lineHeight: 1.6, margin: '0 0 14px', padding: '10px 12px', background: '#F9FAFB', borderRadius: 8, border: '1px solid #E6E9EF' }}>
              {event.description}
            </p>
          )}
          {event.zoom && (
            <a href="https://zoom.us/j/99512345678" target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', borderRadius: 9, background: '#2D8CFF', color: '#fff', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
              <Video size={14} /> Start Zoom call
            </a>
          )}
        </div>
        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 20px', borderTop: '1px solid #E6E9EF' }}>
          <button onClick={onClose} style={{ padding: '8px 14px', borderRadius: 9, border: '1.5px solid #E6E9EF', background: '#fff', color: '#33415A', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Close</button>
          {!isRegulatory && (
            <button onClick={onEdit} style={{ padding: '8px 14px', borderRadius: 9, border: 'none', background: '#162338', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Edit</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── WeekView ──────────────────────────────────────────────────────────────────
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

// ── DayView ───────────────────────────────────────────────────────────────────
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

// ── EventEditModal ────────────────────────────────────────────────────────────
function EventEditModal({ event, onSave, onCancel }) {
  const [title, setTitle]               = useState(event.title || '');
  const [date, setDate]                 = useState(event.date || '');
  const [time, setTime]                 = useState(event.time || '');
  const [description, setDescription]   = useState(event.description || '');
  const [attendees, setAttendees]       = useState(event.attendees ? [...event.attendees] : []);
  const [recurrence, setRecurrence]     = useState(event.recurrence || 'none');
  const showRecurrence                  = event.recurrence !== undefined;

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
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />
          </div>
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
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              placeholder="Add notes or context…"
              style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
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
          <button onClick={() => onSave({ title, date, time, description, attendees, ...(showRecurrence ? { recurrence } : {}) })}
            style={{ padding: '8px 14px', borderRadius: 9, border: 'none', background: '#162338', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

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

export default function Calendar() {
  useCopilot(copilot.cards, 'Calendar');

  const [activeView, setActiveView]               = useState('month');
  const [selectedDay, setSelectedDay]             = useState(config.today);
  const [selectedEvent, setSelectedEvent]         = useState(null);
  const [editingEvent, setEditingEvent]           = useState(null);
  const [eventEdits, setEventEdits]               = useState({});
  const [userEvents, setUserEvents]               = useState([]);
  const [showCreateMeeting, setShowCreateMeeting] = useState(false);
  const [overlay, setOverlay]                     = useState(false);
  const [cursor, setCursor]                       = useState({ y: config.year, m: config.month });
  const [activeFilters, setActiveFilters]         = useState(() => new Set(['standup_sync', 'deadline', 'regulatory']));

  const toggleFilter = (key) => setActiveFilters((prev) => {
    const next = new Set(prev);
    next.has(key) ? next.delete(key) : next.add(key);
    return next;
  });

  const viewDate = activeView === 'month'
    ? new Date(cursor.y, cursor.m, 1)
    : new Date(selectedDay + 'T00:00:00');
  const rawEvents = buildEventsRange(viewDate.getFullYear(), viewDate.getMonth());
  const userOccurrences = expandUserEvents(userEvents, Object.keys(rawEvents));
  const allRaw = { ...rawEvents };
  Object.entries(userOccurrences).forEach(([iso, evList]) => {
    allRaw[iso] = [...(allRaw[iso] || []), ...evList];
  });
  const activeTypes = new Set(['meeting']);
  if (activeFilters.has('standup_sync')) { activeTypes.add('standup'); activeTypes.add('sync'); }
  if (activeFilters.has('deadline'))     activeTypes.add('deadline');
  if (activeFilters.has('regulatory'))   activeTypes.add('regulatory');

  const events = {};
  Object.entries(allRaw).forEach(([iso, evList]) => {
    events[iso] = evList
      .map((ev) => eventEdits[ev.id] ? { ...ev, ...eventEdits[ev.id] } : ev)
      .filter((ev) => activeTypes.has(ev.type));
  });

  const todayISO = config.today;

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

  const handleEventClick = (ev) => setSelectedEvent(ev);

  const handleEdit = () => {
    setEditingEvent(selectedEvent);
    setSelectedEvent(null);
  };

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

  const handleEditCancel = () => {
    setSelectedEvent(editingEvent);
    setEditingEvent(null);
  };

  return (
    <div style={{ padding: '26px 30px 24px' }}>
      {/* Page head */}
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
          <button
            onClick={() => setShowCreateMeeting(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 38, padding: '0 14px', background: '#162338', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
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
            { key: 'standup_sync', color: '#3A6098', label: 'Stand-up / sync' },
            { key: 'deadline',     color: '#9A6207', label: 'Task deadline' },
            { key: 'regulatory',   color: '#C0271F', label: 'Regulatory' },
          ].map(({ key, color, label }) => {
            const on = activeFilters.has(key);
            return (
              <button
                key={key}
                onClick={() => toggleFilter(key)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  fontSize: 11.5, fontWeight: 500,
                  color: on ? '#69768B' : '#A0AABB',
                  background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                  transition: 'color .15s',
                }}
              >
                <span style={{
                  width: 9, height: 9, borderRadius: 3, flexShrink: 0,
                  background: on ? color : '#C8CDD6',
                  transition: 'background .15s',
                }} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Overlay legend */}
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

      {/* View content */}
      {activeView === 'month' && (
        <MonthView
          cursor={cursor} todayISO={todayISO} events={events} overlay={overlay}
          onEventClick={handleEventClick}
          onMoreClick={(iso) => { setSelectedDay(iso); setActiveView('day'); }}
        />
      )}
      {activeView === 'week' && (
        <WeekView
          selectedDay={selectedDay} todayISO={todayISO} events={events}
          onEventClick={handleEventClick}
          onDayClick={(iso) => { setSelectedDay(iso); setActiveView('day'); }}
        />
      )}
      {activeView === 'day' && (
        <DayView
          selectedDay={selectedDay} todayISO={todayISO} events={events}
          onEventClick={handleEventClick}
        />
      )}

      <div style={{ height: 24 }} />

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
      {showCreateMeeting && (
        <CreateMeetingModal
          onSchedule={(newEvent) => {
            setUserEvents((prev) => [...prev, newEvent]);
            setShowCreateMeeting(false);
          }}
          onCancel={() => setShowCreateMeeting(false)}
        />
      )}
    </div>
  );
}
