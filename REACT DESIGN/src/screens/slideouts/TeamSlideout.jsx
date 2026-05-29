import { useState } from 'react';
import { Calendar, ChevronRight, X, Plus, UserCog, MessageSquare, Network, Mail } from 'lucide-react';
import Drawer from '../../components/Drawer';
import Avatar from '../../components/Avatar';
import StatusChip from '../../components/StatusChip';
import { by } from '../../data';
import { groups, detail, AVAIL } from '../../data/team';
import { warRoom } from '../../data';

function AvailStrip({ str }) {
  return (
    <div>
      <div style={{ position: 'relative', display: 'flex', gap: 2, height: 20 }}>
        {str.split('').map((ch, i) => (
          <span
            key={i}
            style={{
              flex: 1, borderRadius: 2,
              background: (AVAIL[ch] || AVAIL.x).c,
            }}
            title={(AVAIL[ch] || AVAIL.x).label}
          />
        ))}
        {/* "now" marker at position 0 */}
        <span style={{
          position: 'absolute', left: 0, top: -2, bottom: -2,
          width: 2, background: '#101B2D', borderRadius: 2,
        }} />
      </div>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 9.5, color: '#9AA6B8',
        fontFamily: '"IBM Plex Mono", monospace', marginTop: 5,
      }}>
        <span>now</span><span>+6h</span><span>+12h</span><span>+18h</span><span>+24h</span>
      </div>
    </div>
  );
}

function MemberProfile({ id, active }) {
  const d = detail[id];
  if (!d) return null;

  return (
    <div style={{
      padding: '4px 0 14px',
      borderTop: '1px solid #E6E9EF',
      background: '#fcfcfd',
    }}>
      {/* Contact + presence */}
      <div style={{
        display: 'flex', alignItems: 'flex-start',
        justifyContent: 'space-between', gap: 12, padding: '13px 0 12px',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: '#33415A' }}>
            <UserCog size={13} style={{ color: '#9AA6B8', flexShrink: 0 }} />
            <code style={{ fontSize: 11.5, color: '#101B2D', fontFamily: '"IBM Plex Mono", monospace' }}>{d.handle}</code>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: '#33415A' }}>
            <Mail size={13} style={{ color: '#9AA6B8', flexShrink: 0 }} />
            {d.email}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: '#33415A' }}>
            <Network size={13} style={{ color: '#9AA6B8', flexShrink: 0 }} />
            {d.loc} · {d.tz}
          </div>
        </div>
        <span style={{
          fontSize: 10.5, fontWeight: 700, padding: '3px 9px', borderRadius: 6, flexShrink: 0,
          ...(active
            ? { color: '#1F7A4D', background: '#E7F4ED' }
            : { color: '#69768B', background: '#EEF1F6' }
          ),
        }}>
          {active ? 'Active now' : 'Away'}
        </span>
      </div>

      {/* Assignment */}
      <div style={{ padding: '12px 0', borderTop: '1px solid #E6E9EF' }}>
        <div style={{
          fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.09em',
          color: '#69768B', fontWeight: 700, marginBottom: 8,
        }}>
          Assignment on this incident
        </div>
        <div style={{ fontSize: 12.5, color: '#33415A', lineHeight: 1.5, marginBottom: 10 }}>
          {d.assignment}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap',
          background: '#fff', border: '1px solid #E6E9EF', borderRadius: 9, padding: '9px 11px',
        }}>
          <span style={{
            fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em',
            color: '#9AA6B8', fontWeight: 700,
          }}>Current task</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#101B2D', flex: 1, minWidth: 0 }}>
            {d.task}
          </span>
          <StatusChip status={d.taskStatus} />
        </div>
      </div>

      {/* Availability */}
      <div style={{ padding: '12px 0', borderTop: '1px solid #E6E9EF' }}>
        <div style={{
          fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.09em',
          color: '#69768B', fontWeight: 700, marginBottom: 8,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>Availability · next 24 hours</span>
          <span style={{
            marginLeft: 'auto', fontSize: 10.5, fontWeight: 600,
            color: '#1F7A4D', textTransform: 'none', letterSpacing: 0,
          }}>
            {d.nextFree}
          </span>
        </div>
        <AvailStrip str={d.avail} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {d.events.map((ev, i) => (
            <span key={i} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              fontSize: 11, color: '#33415A',
              background: '#fff', border: '1px solid #E6E9EF',
              borderRadius: 7, padding: '4px 9px',
            }}>
              <span style={{
                fontFamily: '"IBM Plex Mono", monospace',
                fontWeight: 600, color: '#69768B', fontSize: 10,
              }}>{ev.at}</span>
              {ev.label}
            </span>
          ))}
        </div>
      </div>

      {/* Footer actions */}
      <div style={{ display: 'flex', gap: 8, paddingTop: 12, borderTop: '1px solid #E6E9EF' }}>
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontSize: 12.5, fontWeight: 600, color: '#fff',
          background: '#162338', border: 'none', borderRadius: 9,
          padding: '7px 14px', cursor: 'pointer',
        }}>
          <MessageSquare size={13} />
          Message
        </button>
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontSize: 12.5, fontWeight: 600, color: '#33415A',
          background: '#fff', border: '1px solid #E6E9EF', borderRadius: 9,
          padding: '7px 14px', cursor: 'pointer',
        }}>
          Full profile
        </button>
      </div>
    </div>
  );
}

function PresenceDot({ active }) {
  return (
    <span style={{
      position: 'absolute', bottom: 1, right: 1,
      width: 9, height: 9, borderRadius: '50%',
      background: active ? '#2FA564' : '#C2CAD6',
      border: '1.5px solid #fff',
      display: 'block',
    }} />
  );
}

function MemberRow({ id, expanded, onToggle, onRemove }) {
  const p = by(id);
  const d = detail[id];
  const active = warRoom.presence[id] === 'active';

  const stopAndDo = (e, fn) => { e.stopPropagation(); fn(); };

  return (
    <div
      data-expanded={expanded ? 'true' : undefined}
      style={{ borderBottom: '1px solid #E6E9EF' }}
    >
      {/* Row */}
      <div
        onClick={() => onToggle(id)}
        style={{
          display: 'flex', alignItems: 'center', gap: 11,
          padding: '10px 0', cursor: 'pointer',
        }}
      >
        {/* Avatar + presence dot */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <Avatar personId={id} size={38} ring={p?.you} />
          <PresenceDot active={active} />
        </div>

        {/* Name + role */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#101B2D', lineHeight: 1.3 }}>
            {p?.name}{p?.you ? ' (you)' : ''}
          </div>
          <div style={{ fontSize: 12, color: '#69768B', marginTop: 1 }}>{p?.role}</div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <button
            title="Work calendar"
            onClick={(e) => stopAndDo(e, () => {})}
            style={actionBtn}
          >
            <Calendar size={14} strokeWidth={2} />
          </button>
          <button
            title="Slack"
            onClick={(e) => stopAndDo(e, () => {})}
            style={{ ...actionBtn, fontSize: 11, fontWeight: 600, padding: '3px 7px', width: 'auto' }}
          >
            Slack
          </button>
          <button
            title="Zoom"
            onClick={(e) => stopAndDo(e, () => {})}
            style={{ ...actionBtn, fontSize: 11, fontWeight: 600, padding: '3px 7px', width: 'auto' }}
          >
            Zoom
          </button>
          <button
            title="Remove from incident"
            onClick={(e) => stopAndDo(e, () => onRemove(id))}
            style={{ ...actionBtn, color: '#C0271F', borderColor: '#F3C9C5' }}
          >
            <X size={13} strokeWidth={2.4} />
          </button>
        </div>

        {/* Chevron */}
        <ChevronRight
          size={16}
          strokeWidth={2}
          style={{
            color: '#9AA6B8',
            flexShrink: 0,
            transition: 'transform 200ms',
            transform: expanded ? 'rotate(90deg)' : 'none',
          }}
        />
      </div>

      {expanded && (
        <MemberProfile id={id} active={active} />
      )}
    </div>
  );
}

const actionBtn = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 28, height: 28, borderRadius: 7,
  border: '1px solid #E6E9EF', background: '#fff',
  color: '#69768B', cursor: 'pointer', flexShrink: 0,
};

export default function TeamSlideout({ open, onClose }) {
  const [removed, setRemoved] = useState({});
  const [expandedId, setExpandedId] = useState('priya');

  const toggle = (id) => setExpandedId((prev) => (prev === id ? null : id));

  const total = groups.reduce((n, g) => n + g.members.filter((id) => !removed[id]).length, 0);
  const activeNow = groups.reduce(
    (n, g) => n + g.members.filter((id) => !removed[id] && warRoom.presence[id] === 'active').length,
    0
  );

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={464}
      title="Crisis Team — CRIT-2026-0147"
      subtitle="Roster, presence & 24-hour availability"
    >
      {/* Summary bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        fontSize: 12.5, color: '#69768B', marginBottom: 18,
        paddingBottom: 14, borderBottom: '1px solid #E6E9EF',
      }}>
        <span><strong style={{ color: '#101B2D' }}>{total}</strong> members</span>
        <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#9AA6B8', display: 'inline-block' }} />
        <span><strong style={{ color: '#101B2D' }}>{activeNow}</strong> active now</span>
        <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#9AA6B8', display: 'inline-block' }} />
        <span>{groups.length} role groups</span>
      </div>

      {/* Group sections */}
      {groups.map((g) => {
        const members = g.members.filter((id) => !removed[id]);
        return (
          <div key={g.id} style={{ marginBottom: 18 }}>
            {/* Group header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              marginBottom: 4,
            }}>
              <span style={{
                fontSize: 10.5, fontWeight: 700, letterSpacing: '0.1em',
                textTransform: 'uppercase', color: '#69768B',
              }}>
                {g.label}
              </span>
              <span style={{
                fontSize: 11, fontWeight: 600, color: '#69768B',
                background: '#EEF1F6', borderRadius: 5, padding: '1px 7px',
              }}>
                {members.length}
              </span>
              <button style={{
                marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4,
                fontSize: 11.5, fontWeight: 600, color: '#69768B',
                background: 'none', border: '1px solid #E6E9EF', borderRadius: 7,
                padding: '3px 9px', cursor: 'pointer',
              }}>
                <Plus size={12} strokeWidth={2.5} />
                Add
              </button>
            </div>

            {/* Members */}
            {members.length === 0 && (
              <div style={{ fontSize: 12, color: '#9AA6B8', padding: '8px 0' }}>
                No members — add one to this group.
              </div>
            )}
            {members.map((id) => (
              <MemberRow
                key={id}
                id={id}
                expanded={expandedId === id}
                onToggle={toggle}
                onRemove={(x) => setRemoved((r) => ({ ...r, [x]: true }))}
              />
            ))}
          </div>
        );
      })}
    </Drawer>
  );
}
