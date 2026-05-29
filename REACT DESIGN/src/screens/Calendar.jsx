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

function dayBands(dayNum) {
  return overlayTeam
    .map((id, i) => ({ id, show: ((dayNum * 7 + i * 11) % 5) < 2 }))
    .filter((b) => b.show)
    .slice(0, 3)
    .map((b) => by(b.id));
}

function EventChip({ ev }) {
  if (ev.type === 'regulatory') {
    const crit = ev.level === 'critical';
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        borderRadius: 6,
        padding: '4px 7px',
        color: '#fff',
        background: crit
          ? 'linear-gradient(120deg,#d83a30,#b3271f)'
          : 'linear-gradient(120deg,#2f8a57,#1f7a4d)',
        boxShadow: crit ? '0 1px 4px #c0271f44' : 'none',
      }}>
        <Shield size={12} style={{ flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1.25 }}>
          <span style={{
            fontSize: 10.5, fontWeight: 700,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{ev.title}</span>
          <span style={{ fontSize: 9, opacity: 0.85 }}>{ev.sub}</span>
        </div>
      </div>
    );
  }
  if (ev.type === 'deadline') {
    const s = STATUS[ev.status] || STATUS['not-started'];
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 10.5,
        background: '#fff',
        border: '1px solid #E6E9EF',
        borderLeft: `3px solid ${s.c}`,
        borderRadius: 5,
        padding: '3px 6px',
        minWidth: 0,
      }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', flexShrink: 0, background: s.c }} />
        <span style={{
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          color: '#33415A', fontWeight: 500,
        }}>{ev.title}</span>
      </div>
    );
  }
  // meeting: standup or sync
  const isSync = ev.type === 'sync';
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 5,
      fontSize: 10.5,
      borderRadius: 5,
      padding: '3px 6px',
      minWidth: 0,
      background: isSync ? '#e8effc' : '#eef1f6',
      color: isSync ? '#2c4f86' : '#33415A',
    }}>
      <span style={{
        fontFamily: 'IBM Plex Mono, monospace',
        fontWeight: 600,
        flexShrink: 0,
      }}>{ev.time}</span>
      <span style={{
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        fontWeight: 500,
      }}>{ev.title}</span>
      {ev.zoom && (
        <span style={{
          marginLeft: 'auto',
          fontSize: 8.5,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '.04em',
          background: '#2563CE',
          color: '#fff',
          borderRadius: 3,
          padding: '1px 4px',
          flexShrink: 0,
        }}>Zoom</span>
      )}
    </div>
  );
}

function CalCell({ d, cursor, todayISO, events, overlay }) {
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
        {visible.map((ev, ei) => <EventChip key={ei} ev={ev} />)}
        {more > 0 && (
          <button style={{
            fontSize: 10.5,
            color: '#69768B',
            fontWeight: 600,
            textAlign: 'left',
            padding: '2px 6px',
            borderRadius: 5,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}>+{more} more</button>
        )}
      </div>
    </div>
  );
}

export default function Calendar() {
  useCopilot(copilot.cards, 'Calendar');

  const [overlay, setOverlay] = useState(false);
  const [cursor, setCursor] = useState({ y: config.year, m: config.month });

  const events = buildEvents(cursor.y, cursor.m);
  const todayISO = config.today;

  const first = new Date(cursor.y, cursor.m, 1);
  const gridStart = new Date(cursor.y, cursor.m, 1 - first.getDay());
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push(d);
  }

  const shift = (delta) => setCursor((c) => {
    const d = new Date(c.y, c.m + delta, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  return (
    <div style={{ padding: '26px 30px 24px' }}>
      {/* Page head */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div style={{
            fontSize: 11, fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '0.13em', color: '#69768B', marginBottom: 5,
          }}>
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
          {/* Toggle */}
          <label style={{
            display: 'inline-flex', alignItems: 'center', gap: 9,
            height: 38, padding: '0 13px',
            border: '1px solid #D9DEE7', borderRadius: 9, background: '#fff',
            cursor: 'pointer',
          }}>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: '#33415A' }}>Team calendars</span>
            <button
              onClick={() => setOverlay((o) => !o)}
              role="switch"
              aria-checked={overlay}
              style={{
                width: 38, height: 22, borderRadius: 12,
                background: overlay ? '#DD7A36' : '#d4dae3',
                position: 'relative', transition: '.16s',
                flexShrink: 0, border: 'none', cursor: 'pointer',
              }}
            >
              <span style={{
                position: 'absolute', top: 2,
                left: overlay ? 18 : 2,
                width: 18, height: 18, borderRadius: '50%',
                background: '#fff',
                boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                transition: '.16s',
              }} />
            </button>
          </label>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            height: 38, padding: '0 14px',
            background: '#162338', color: '#fff',
            border: 'none', borderRadius: 9,
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}>
            <Plus size={15} strokeWidth={2.2} />
            Schedule meeting
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 16, marginBottom: 14, flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => shift(-1)}
            style={{
              width: 34, height: 34, borderRadius: 8,
              border: '1px solid #E6E9EF', background: '#fff',
              display: 'grid', placeItems: 'center', cursor: 'pointer',
            }}
          >
            <ChevronLeft size={18} color="#69768B" />
          </button>
          <div style={{
            fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em',
            minWidth: 140, textAlign: 'center',
          }}>
            {MONTHS[cursor.m]} {cursor.y}
          </div>
          <button
            onClick={() => shift(1)}
            style={{
              width: 34, height: 34, borderRadius: 8,
              border: '1px solid #E6E9EF', background: '#fff',
              display: 'grid', placeItems: 'center', cursor: 'pointer',
            }}
          >
            <ChevronRight size={18} color="#69768B" />
          </button>
          <button
            onClick={() => setCursor({ y: config.year, m: config.month })}
            style={{
              height: 32, padding: '0 12px',
              border: '1px solid #E6E9EF', background: '#fff',
              borderRadius: 8, fontSize: 12.5, fontWeight: 600,
              color: '#33415A', cursor: 'pointer',
            }}
          >
            Today
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          {[
            { cls: 'meet', color: '#3A6098', label: 'Stand-up / sync' },
            { cls: 'dl',   color: '#9A6207', label: 'Task deadline' },
            { cls: 'reg',  color: '#C0271F', label: 'Regulatory' },
          ].map(({ color, label }) => (
            <span key={label} style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              fontSize: 11.5, color: '#69768B', fontWeight: 500,
            }}>
              <span style={{ width: 9, height: 9, borderRadius: 3, background: color, flexShrink: 0 }} />
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Overlay legend */}
      {overlay && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
          background: '#fff', border: '1px solid #E6E9EF',
          borderRadius: 10, padding: '9px 14px', marginBottom: 14,
        }}>
          <span style={{
            fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '.07em', color: '#69768B',
          }}>Work calendars overlaid:</span>
          {overlayTeam.map((id) => {
            const p = by(id);
            return (
              <span key={id} style={{
                display: 'inline-flex', alignItems: 'center', gap: 7,
                fontSize: 12, color: '#33415A', fontWeight: 500,
              }}>
                <span style={{ width: 11, height: 11, borderRadius: 3, background: p.tone }} />
                {p.name.split(' ')[0]}
              </span>
            );
          })}
        </div>
      )}

      {/* Grid */}
      <div style={{
        background: '#fff',
        border: '1px solid #E6E9EF',
        borderRadius: 14,
        boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        overflow: 'hidden',
      }}>
        {/* Weekday headers */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          background: '#fafbfc',
          borderBottom: '1px solid #E6E9EF',
        }}>
          {WEEKDAYS.map((w) => (
            <div key={w} style={{
              padding: '10px 12px',
              fontSize: 10.5,
              textTransform: 'uppercase',
              letterSpacing: '.1em',
              color: '#69768B',
              fontWeight: 700,
            }}>
              {w}
            </div>
          ))}
        </div>
        {/* Cells */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gridAutoRows: 'minmax(116px, auto)',
        }}>
          {cells.map((d, i) => (
            <CalCell
              key={i}
              d={d}
              cursor={cursor}
              todayISO={todayISO}
              events={events}
              overlay={overlay}
            />
          ))}
        </div>
      </div>
      <div style={{ height: 24 }} />
    </div>
  );
}
