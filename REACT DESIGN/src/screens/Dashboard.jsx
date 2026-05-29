import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield, AlertTriangle, FileText, ArrowRight, Plus,
  Clock, MessageSquare, AlertCircle, Radio, X,
} from 'lucide-react';
import { activeIncident, deadlines, roster, by, copilot as defaultCopilot, dashboard } from '../data';
import { useTicker, fmtElapsed, fmtCountdown } from '../lib/time';
import { useCopilot } from '../components/Layout';
import Avatar from '../components/Avatar';
import TierChip from '../components/TierChip';
import StatusChip from '../components/StatusChip';
import DeliveryChip from '../components/DeliveryChip';
import FactChip from '../components/FactChip';

const { otherIncidents, inbox, tiles } = dashboard;

const SYS_STYLE = {
  isolated: { dot: '#52677F', badge: '#52677F', label: 'Isolated', bg: '#EEF1F6' },
  degraded:  { dot: '#9A6207', badge: '#9A6207', label: 'Degraded',  bg: '#FBF1DD' },
  exposed:   { dot: '#C0271F', badge: '#C0271F', label: 'Exposed',   bg: '#FCEBEA' },
};

// Matches design reference: trigger=red, task=slate, deadline=amber, review=blue
const KIND_STYLE = {
  trigger:  { c: '#C0271F', bg: '#FCEBEA', label: 'Trigger' },
  task:     { c: '#52677F', bg: '#EEF1F6', label: 'Action' },
  deadline: { c: '#9A6207', bg: '#FBF1DD', label: 'Deadline' },
  review:   { c: '#2563CE', bg: '#E8EFFC', label: 'Review' },
};

const ITEM_ROUTES = {
  'trigger-soc': { path: '/trigger',         label: 'Open Trigger Screen' },
  'in-legal':    { path: '/project',          label: 'Open Project' },
  'in-cisa':     { path: '/calendar',         label: 'Open Calendar' },
  'in-comms':    { path: '/communications',   label: 'Open Communications' },
};

// ── InboxDetailModal ──────────────────────────────────────────────────────────
function InboxDetailModal({ item, onClose }) {
  const k = KIND_STYLE[item.kind];
  const route = ITEM_ROUTES[item.id];

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(16,27,45,0.45)',
        zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white', borderRadius: 14,
          width: 480, maxWidth: '90vw',
          boxShadow: '0 20px 60px rgba(16,27,45,0.25)',
          border: '1px solid #E6E9EF',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 16px',
          borderBottom: '1px solid #E6E9EF',
          background: item.flagged ? '#FFF5F5' : 'white',
          borderLeft: item.flagged ? '4px solid #C0271F' : '4px solid transparent',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '2px 7px', borderRadius: 5,
              background: k.bg, color: k.c,
              fontSize: 10.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase',
            }}>
              {item.flagged && <AlertCircle size={10} />}
              {k.label}
            </span>
            {item.flagged && (
              <span style={{ fontSize: 11.5, color: '#C0271F', fontWeight: 700 }}>
                ● Flagged
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#69768B', padding: 4, borderRadius: 6,
              display: 'flex', alignItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '16px 20px' }}>
          <h3 style={{
            fontSize: 16, fontWeight: 700, color: '#101B2D',
            margin: '0 0 10px', lineHeight: 1.3,
          }}>
            {item.title}
          </h3>
          <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
            <span style={{ fontSize: 12, color: '#69768B' }}>
              <strong style={{ color: '#52677F' }}>From:</strong> {item.from}
            </span>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: '#69768B' }}>
              {item.time}
            </span>
          </div>
          <p style={{
            fontSize: 14, color: '#33415A', lineHeight: 1.6, margin: 0,
            padding: '12px 14px',
            background: '#F9FAFB', borderRadius: 8, border: '1px solid #E6E9EF',
          }}>
            {item.preview}
          </p>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: 8,
          padding: '12px 20px', borderTop: '1px solid #E6E9EF',
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 14px', borderRadius: 9,
              border: '1.5px solid #E6E9EF', background: 'white',
              color: '#33415A', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            Close
          </button>
          {route && (
            <Link
              to={route.path}
              onClick={onClose}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 14px', borderRadius: 9,
                background: '#2563CE', color: 'white',
                fontSize: 13, fontWeight: 600, textDecoration: 'none',
              }}
            >
              {route.label} <ArrowRight size={13} strokeWidth={2} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// ── InboxPanel ────────────────────────────────────────────────────────────────
function InboxPanel({ onItemClick }) {
  return (
    <section style={{
      background: 'white',
      borderRadius: 14,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      border: '1px solid #E6E9EF',
      width: 340,
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 16px 12px',
        borderBottom: '1px solid #E6E9EF',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 700, color: '#101B2D' }}>
          <MessageSquare size={15} style={{ color: '#52677F' }} />
          CRIT1 Inbox
        </div>
        <span style={{ fontSize: 11.5, color: '#69768B', fontWeight: 500 }}>4 items · 1 flagged</span>
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {inbox.map((it) => {
          const k = KIND_STYLE[it.kind];
          const isFlag = it.flagged;

          return (
            <button
              key={it.id}
              onClick={() => onItemClick(it)}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '12px 16px',
                borderTop: 'none', borderRight: 'none',
                borderBottom: '1px solid #E6E9EF',
                borderLeft: isFlag ? '3px solid #C0271F' : '3px solid transparent',
                background: isFlag ? '#FFF5F5' : 'transparent',
                cursor: 'pointer',
                color: 'inherit',
                fontFamily: 'inherit',
              }}
            >
              {/* Row 1: chip + time */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '2px 7px', borderRadius: 5,
                  background: k.bg, color: k.c,
                  fontSize: 10.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase',
                }}>
                  {isFlag && <AlertCircle size={10} />}
                  {k.label}
                </span>
                <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 10.5, color: '#69768B' }}>
                  {it.time}
                </span>
              </div>
              {/* Row 2: title */}
              <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D', marginBottom: 3, lineHeight: 1.3 }}>
                {it.title}
              </div>
              {/* Row 3: preview */}
              <div style={{ fontSize: 12.5, color: '#52677F', marginBottom: 6, lineHeight: 1.45 }}>
                {it.preview}
              </div>
              {/* Row 4: from + opens hint */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11.5, color: '#69768B' }}>from: {it.from}</span>
                {ITEM_ROUTES[it.id] && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 3,
                    fontSize: 11.5, color: '#2563CE', fontWeight: 600,
                  }}>
                    {ITEM_ROUTES[it.id].label} <ArrowRight size={11} strokeWidth={2} />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ── ReadoutTiles ───────────────────────────────────────────────────────────────
function ReadoutTiles() {
  const t = tiles;
  const pct = Math.round((t.tasks.done / t.tasks.total) * 100);

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 14,
      marginBottom: 16,
    }}>
      {/* Tasks completed */}
      <section style={{
        background: 'white', borderRadius: 14,
        boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        border: '1px solid #E6E9EF', padding: '16px 18px',
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#69768B', marginBottom: 8 }}>
          {t.tasks.label}
        </div>
        <div style={{ fontSize: 34, fontWeight: 700, color: '#101B2D', lineHeight: 1.1, marginBottom: 10 }}>
          {t.tasks.done}
          <span style={{ fontSize: 20, fontWeight: 500, color: '#69768B', marginLeft: 4 }}>/ {t.tasks.total}</span>
        </div>
        {/* Progress bar */}
        <div style={{
          height: 6, borderRadius: 4, background: '#EEF1F6', overflow: 'hidden', marginBottom: 8,
        }}>
          <div style={{ height: '100%', width: pct + '%', background: '#1F7A4D', borderRadius: 4 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
          <span style={{ color: '#9A6207', fontWeight: 600 }}>● {t.tasks.atRisk} at risk</span>
          <span style={{ color: '#69768B' }}>{pct}% complete</span>
        </div>
      </section>

      {/* Open questions */}
      <section style={{
        background: 'white', borderRadius: 14,
        boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        border: '1px solid #E6E9EF', padding: '16px 18px',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#69768B', marginBottom: 8 }}>
          {t.questions.label}
        </div>
        <div style={{ fontSize: 34, fontWeight: 700, color: '#101B2D', lineHeight: 1.1, marginBottom: 10 }}>
          {t.questions.open}
          <span style={{ fontSize: 16, fontWeight: 600, color: '#2563CE', marginLeft: 8 }}>+{t.questions.new} new</span>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: '#697587' }}>
            <FactChip kind="unverified" /> 3
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: '#9A6207' }}>
            <FactChip kind="speculation" /> 2
          </span>
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end' }}>
          <Link to="/war-room" style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            fontSize: 12, color: '#2563CE', fontWeight: 600, textDecoration: 'none',
          }}>
            View in War Room <ArrowRight size={12} strokeWidth={2} />
          </Link>
        </div>
      </section>

      {/* Comms drafts — spans 2 columns */}
      <section style={{
        background: 'white', borderRadius: 14,
        boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        border: '1px solid #E6E9EF', padding: '16px 18px',
        gridColumn: 'span 2',
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#69768B', marginBottom: 12 }}>
          {t.comms.label}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {t.comms.items.map((c, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '7px 10px', borderRadius: 8, background: '#F9FAFB', border: '1px solid #E6E9EF',
            }}>
              <DeliveryChipDot status={c.status} />
              <span style={{ flex: 1, fontSize: 13, color: '#33415A', fontWeight: 500 }}>{c.name}</span>
              <DeliveryChip status={c.status} />
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming sessions — spans 2 columns */}
      <section style={{
        background: 'white', borderRadius: 14,
        boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        border: '1px solid #E6E9EF', padding: '16px 18px',
        gridColumn: 'span 2',
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#69768B', marginBottom: 12 }}>
          {t.sessions.label}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {t.sessions.items.map((s, i) => {
            const hostId = roster.find((r) => r.name === s.host)?.id;
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '8px 10px', borderRadius: 8, background: '#F9FAFB', border: '1px solid #E6E9EF',
              }}>
                <span style={{
                  fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, fontWeight: 700,
                  color: '#101B2D', flexShrink: 0, minWidth: 44,
                }}>
                  {s.time}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D', lineHeight: 1.25 }}>{s.name}</div>
                  <div style={{ fontSize: 11.5, color: '#69768B', marginTop: 1 }}>{s.host}</div>
                </div>
                {hostId && <Avatar personId={hostId} size={26} />}
                <span style={{
                  fontSize: 11.5, color: '#2563CE', fontWeight: 600, flexShrink: 0,
                  background: '#E8EFFC', padding: '2px 8px', borderRadius: 5,
                }}>
                  {s.when}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Repository activity — spans 2 columns */}
      <section style={{
        background: 'white', borderRadius: 14,
        boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        border: '1px solid #E6E9EF', padding: '16px 18px',
        gridColumn: 'span 2',
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#69768B', marginBottom: 12 }}>
          {t.repo.label}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {t.repo.items.map((r, i) => {
            const person = by(r.who);
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '7px 10px', borderRadius: 8, background: '#F9FAFB', border: '1px solid #E6E9EF',
              }}>
                <Avatar personId={r.who} size={28} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, color: '#33415A', lineHeight: 1.35 }}>
                    <strong style={{ color: '#101B2D' }}>{person?.name.split(' ')[0]}</strong> {r.action}{' '}
                    <code style={{
                      fontFamily: 'IBM Plex Mono, monospace', fontSize: 11.5,
                      color: '#52677F', background: '#EEF1F6', padding: '1px 5px', borderRadius: 4,
                    }}>
                      {r.file}
                    </code>
                  </div>
                </div>
                <span style={{
                  fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: '#69768B', flexShrink: 0,
                }}>
                  {r.time} ago
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// Small colored dot for comms rows (mirrors the DeliveryChip color)
function DeliveryChipDot({ status }) {
  const COLOR = {
    'draft':       '#9A6207',
    'in-review':   '#2563CE',
    'not-started': '#94A3B8',
    'sent':        '#1F7A4D',
  };
  return (
    <span style={{
      width: 8, height: 8, borderRadius: '50%',
      background: COLOR[status] || '#94A3B8', flexShrink: 0,
    }} />
  );
}

// ── PageHead ──────────────────────────────────────────────────────────────────
function PageHead() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 22 }}>
      <div>
        <div style={{
          fontSize: 11, fontWeight: 700, letterSpacing: '.13em', textTransform: 'uppercase',
          color: '#69768B', marginBottom: 4,
        }}>
          Crisis Manager workspace
        </div>
        <h1 style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-.02em', color: '#101B2D', margin: 0, lineHeight: 1.2 }}>
          Good morning, Dana
        </h1>
        <p style={{ fontSize: 13.5, color: '#69768B', margin: '6px 0 0', lineHeight: 1.45 }}>
          One active Tier 1 crisis and four monitored incidents. The regulatory clock is running.
        </p>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <button style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
          borderRadius: 9, border: '1.5px solid #E6E9EF', background: 'white',
          color: '#33415A', fontSize: 13, fontWeight: 600, cursor: 'pointer',
        }}>
          <FileText size={14} /> Situation report
        </button>
        <button style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
          borderRadius: 9, border: 'none', background: '#DD7A36',
          color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer',
        }}>
          <Plus size={14} strokeWidth={2.2} /> Declare incident
        </button>
      </div>
    </div>
  );
}

// ── ActiveCrisisCard ──────────────────────────────────────────────────────────
function ActiveCrisisCard() {
  const elapsed = useTicker(activeIncident.elevatedSecondsAgo, 1);
  const d0 = useTicker(deadlines[0].secondsLeft, -1);
  const d1 = useTicker(deadlines[1].secondsLeft, -1);
  const deadlineVals = [d0, d1];

  const commandIds = ['dana', 'robert', 'priya', 'liang', 'sarah'];

  return (
    <section style={{
      background: 'white',
      borderRadius: 14,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      border: '1px solid #E6E9EF',
      overflow: 'hidden',
      position: 'relative',
      flex: '1 1 0',
      minWidth: 0,
    }}>
      {/* Red left stripe */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 4,
        background: 'linear-gradient(180deg, #E63B2E 0%, #C0271F 100%)',
      }} />

      <div style={{ padding: '18px 20px 18px 24px' }}>
        {/* Top row: head + clock */}
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          {/* Left: incident head */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <TierChip tier={1} />
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#C0271F', fontWeight: 600 }}>
                <span style={{
                  width: 7, height: 7, borderRadius: '50%', background: '#C0271F',
                  animation: 'pulse 2.4s infinite',
                }} />
                Active crisis
              </span>
            </div>
            <div style={{
              fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: '#69768B',
              fontWeight: 500, marginBottom: 4, letterSpacing: '.04em',
            }}>
              {activeIncident.id}
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#101B2D', margin: '0 0 4px', lineHeight: 1.25 }}>
              {activeIncident.title}
            </h2>
            <div style={{ fontSize: 12.5, color: '#33415A', marginBottom: 6 }}>
              <strong>{activeIncident.org}</strong>
              <span style={{ color: '#69768B', marginLeft: 6 }}>{activeIncident.orgMeta}</span>
            </div>
            <p style={{ fontSize: 13, color: '#33415A', lineHeight: 1.5, margin: '0 0 6px' }}>
              {activeIncident.summary}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#9A6207' }}>
              <AlertTriangle size={12} />
              {activeIncident.escalation}
            </div>
          </div>

          {/* Right: clock + deadlines */}
          <div style={{
            flexShrink: 0, width: 220, padding: '14px 16px',
            background: '#F4F6F9', borderRadius: 11, border: '1px solid #E6E9EF',
          }}>
            <div style={{ fontSize: 11, color: '#69768B', fontWeight: 600, letterSpacing: '.05em', marginBottom: 4 }}>
              Time since elevation
            </div>
            <div style={{
              fontFamily: 'IBM Plex Mono, monospace', fontSize: 30, fontWeight: 700,
              color: '#101B2D', letterSpacing: '-.01em', lineHeight: 1.1, marginBottom: 4,
            }}>
              {fmtElapsed(elapsed)}
            </div>
            <div style={{ fontSize: 11, color: '#69768B', marginBottom: 12 }}>
              {activeIncident.classification}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {deadlines.map((dl, i) => (
                <div key={dl.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'white', borderRadius: 8, padding: '6px 10px',
                  border: '1px solid #E6E9EF',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Shield size={11} style={{ color: '#69768B' }} />
                    <span style={{ fontSize: 11, color: '#33415A', fontWeight: 500 }}>{dl.label}</span>
                  </div>
                  <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, fontWeight: 700, color: '#101B2D' }}>
                    {fmtCountdown(deadlineVals[i])}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Block grid: identity / systems / command */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, margin: '16px 0' }}>
          {/* Compromised identity */}
          <div style={{ background: '#FBF1DD', borderRadius: 10, padding: '12px 14px', border: '1px solid #EFD8AC' }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', color: '#9A6207', marginBottom: 8 }}>
              Compromised identity
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{
                width: 38, height: 38, borderRadius: '50%', background: '#9A3B2E',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative', flexShrink: 0,
              }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>MR</span>
                <span style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 11, height: 11, borderRadius: '50%',
                  background: '#C0271F', border: '1.5px solid white',
                }} />
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#101B2D', lineHeight: 1.3 }}>
                  {activeIncident.compromisedIdentity.name}
                </div>
                <div style={{ fontSize: 11.5, color: '#69768B', lineHeight: 1.3 }}>
                  {activeIncident.compromisedIdentity.role}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 11.5, color: '#33415A', lineHeight: 1.45 }}>
              {activeIncident.compromisedIdentity.detail}
            </div>
          </div>

          {/* Affected systems */}
          <div style={{ background: '#F4F6F9', borderRadius: 10, padding: '12px 14px', border: '1px solid #E6E9EF' }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', color: '#69768B', marginBottom: 8 }}>
              Affected systems
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {activeIncident.systems.map((s) => {
                const st = SYS_STYLE[s.state];
                return (
                  <div key={s.id} style={{
                    display: 'flex', alignItems: 'center', gap: 7,
                    background: st.bg, borderRadius: 7, padding: '5px 8px', border: '1px solid #E6E9EF',
                  }}>
                    <span style={{
                      width: 7, height: 7, borderRadius: '50%', background: st.dot, flexShrink: 0,
                    }} />
                    <code style={{
                      fontFamily: 'IBM Plex Mono, monospace', fontSize: 10.5, fontWeight: 600,
                      color: '#33415A', flex: '0 0 auto',
                    }}>
                      {s.id}
                    </code>
                    <span style={{ fontSize: 11, color: '#33415A', flex: 1, minWidth: 0 }}>{s.label}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, color: st.badge, flexShrink: 0 }}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Command */}
          <div style={{ background: '#F4F6F9', borderRadius: 10, padding: '12px 14px', border: '1px solid #E6E9EF' }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', color: '#69768B', marginBottom: 8 }}>
              Command
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {commandIds.map((id) => {
                const p = by(id);
                const [first, last] = p.name.split(' ');
                return (
                  <div key={id} style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '4px 6px', borderRadius: 7,
                    background: p.you ? 'rgba(221,122,54,.08)' : 'transparent',
                    border: p.you ? '1px solid rgba(221,122,54,.2)' : '1px solid transparent',
                  }}>
                    <Avatar personId={id} size={26} ring={p.you} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#101B2D', lineHeight: 1.2 }}>
                        {first} {last[0]}.{p.you ? ' (you)' : ''}
                      </div>
                      <div style={{ fontSize: 10.5, color: '#69768B', lineHeight: 1.2 }}>
                        {p.role}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          paddingTop: 12, borderTop: '1px solid #E6E9EF',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#69768B' }}>
            <Clock size={12} />
            Elevated 14 hours ago · Commander <strong style={{ color: '#33415A' }}>Dana Whitfield</strong> · Lead <strong style={{ color: '#33415A' }}>Priya Nair</strong>
          </div>
          <Link
            to="/war-room"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '9px 16px', borderRadius: 9,
              background: '#DD7A36', color: 'white',
              fontSize: 13, fontWeight: 600, textDecoration: 'none',
            }}
          >
            Open War Room <ArrowRight size={14} strokeWidth={2} />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ── IncidentOverview ──────────────────────────────────────────────────────────
const COL = 'gridTemplateColumns';
const TABLE_COLS = '1fr 100px 130px 120px 72px';

function IncidentOverview() {
  return (
    <section style={{
      background: 'white', borderRadius: 14, marginBottom: 24,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      border: '1px solid #E6E9EF', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px 12px', borderBottom: '1px solid #E6E9EF',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 700, color: '#101B2D' }}>
          <Radio size={15} style={{ color: '#52677F' }} />
          Incident overview
        </div>
        <span style={{ fontSize: 11.5, color: '#69768B', fontWeight: 500 }}>
          5 total · 1 active crisis · 2 monitored · 2 resolved
        </span>
      </div>

      {/* Table */}
      <div style={{ padding: '0 18px 6px' }}>
        {/* Column headers */}
        <div style={{
          display: 'grid', [COL]: TABLE_COLS,
          padding: '10px 0 8px',
          borderBottom: '1px solid #E6E9EF',
          fontSize: 11, fontWeight: 700, letterSpacing: '.08em',
          textTransform: 'uppercase', color: '#9AA6B8',
        }}>
          <div>Incident</div>
          <div>Severity</div>
          <div>Status</div>
          <div>Owner</div>
          <div>Updated</div>
        </div>

        {/* Active incident row */}
        <div style={{
          display: 'grid', [COL]: TABLE_COLS,
          padding: '11px 0', borderBottom: '1px solid #E6E9EF',
          background: 'rgba(192,39,31,.03)',
          alignItems: 'center',
        }}>
          {/* Incident */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%', background: '#C0271F',
              flexShrink: 0, animation: 'pulse 2.4s infinite',
            }} />
            <div>
              <code style={{
                fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, fontWeight: 600,
                color: '#69768B', display: 'block', marginBottom: 2,
              }}>
                {activeIncident.id}
              </code>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D', lineHeight: 1.25 }}>
                {activeIncident.title}
              </div>
            </div>
          </div>
          {/* Severity */}
          <div><TierChip tier={1} /></div>
          {/* Status */}
          <div>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '3px 9px', borderRadius: 6,
              background: '#FCEBEA', border: '1px solid #F3C9C5',
              fontSize: 11.5, fontWeight: 700, color: '#C0271F', letterSpacing: '.03em',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#C0271F', animation: 'pulse 2.4s infinite' }} />
              Active crisis
            </span>
          </div>
          {/* Owner */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Avatar personId="dana" size={22} />
            <span style={{ fontSize: 12.5, color: '#33415A', fontWeight: 500 }}>Dana W.</span>
          </div>
          {/* Updated */}
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11.5, color: '#69768B' }}>just now</div>
        </div>

        {/* Other incident rows */}
        {otherIncidents.map((r, i) => {
          const owner = by(r.owner);
          const [first, last] = owner.name.split(' ');
          return (
            <div key={r.id} style={{
              display: 'grid', [COL]: TABLE_COLS,
              padding: '10px 0',
              borderBottom: i < otherIncidents.length - 1 ? '1px solid #E6E9EF' : 'none',
              alignItems: 'center',
            }}>
              {/* Incident */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ width: 7, height: 7, flexShrink: 0 }} />
                <div>
                  <code style={{
                    fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, fontWeight: 600,
                    color: '#69768B', display: 'block', marginBottom: 2,
                  }}>
                    {r.id}
                  </code>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#33415A', lineHeight: 1.25 }}>
                    {r.title}
                  </div>
                </div>
              </div>
              {/* Severity */}
              <div><TierChip tier={r.tier} /></div>
              {/* Status */}
              <div><StatusChip status={r.status} /></div>
              {/* Owner */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Avatar personId={r.owner} size={22} />
                <span style={{ fontSize: 12.5, color: '#33415A', fontWeight: 500 }}>{first} {last[0]}.</span>
              </div>
              {/* Updated */}
              <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11.5, color: '#69768B' }}>{r.updated}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ── Dashboard ──────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { setCopilotState } = useCopilot();
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    setCopilotState({
      cards: defaultCopilot.cards,
      context: 'Dashboard',
      previewLabel: defaultCopilot.previewLabel,
      previewCount: defaultCopilot.previewCount,
    });
  }, []);

  return (
    <div>
      <PageHead />

      {/* Hero row: crisis card + inbox side by side */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 16 }}>
        <ActiveCrisisCard />
        <InboxPanel onItemClick={setSelectedItem} />
      </div>

      <ReadoutTiles />

      <IncidentOverview />

      {selectedItem && (
        <InboxDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}
