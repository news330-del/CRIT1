import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { AlertTriangle, Network, Shield } from 'lucide-react';
import { stakeholderMap } from '../data';
import { useTicker, fmtCountdown } from '../lib/time';
import { useCopilot } from '../components/Layout';
import Avatar from '../components/Avatar';

const { systems, stakeholders, SYS_STATE, STATUS, copilot } = stakeholderMap;

// Total mapped impacts = sum of each stakeholder's systems array length
const totalImpacts = stakeholders.reduce((sum, k) => sum + k.systems.length, 0);

// ---- Deadline tone ----
function smDeadlineTone(sec) {
  if (sec < 2 * 86400) return '#C0271F';
  if (sec < 12 * 86400) return '#9A6207';
  return '#52677F';
}

// ---- Status chip (uses stakeholderMap STATUS, not tokens STATUS) ----
function StakeStatus({ status }) {
  const s = STATUS[status] || STATUS['not-started'];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '3px 9px', borderRadius: 6,
      background: s.bg, color: s.c,
      border: `1px solid ${s.b}`,
      fontSize: 11, fontWeight: 700,
      whiteSpace: 'nowrap', lineHeight: 1.3,
    }}>
      {s.check
        ? (
          <svg viewBox="0 0 24 24" width={12} height={12} fill="none"
            stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7" />
          </svg>
        )
        : <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.c, flexShrink: 0 }} />}
      {s.label}
    </span>
  );
}

// ---- System card (left column) ----
function SystemCard({ s, innerRef, affects, hovered, linked, onHover }) {
  const st = SYS_STATE[s.state] || SYS_STATE['isolated'];

  // System icon
  const SysIcon = s.icon === 'doc' ? Shield : s.icon === 'network' ? Network : Shield;

  return (
    <div
      ref={innerRef}
      onMouseEnter={() => onHover({ kind: 'system', id: s.id })}
      onMouseLeave={() => onHover(null)}
      style={{
        background: '#fff',
        border: `1px solid #E6E9EF`,
        borderLeft: '4px solid #b3271f',
        borderRadius: 13,
        boxShadow: hovered
          ? '0 0 0 2px #DD7A36, 0 8px 30px rgba(16,27,45,.10)'
          : linked
          ? '0 0 0 1.5px #DD7A36'
          : '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        padding: '14px 15px',
        cursor: 'default',
        transition: 'box-shadow .18s, transform .18s',
        transform: hovered ? 'translateX(-2px)' : 'none',
      }}
    >
      {/* top row: icon + name + state */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 9, flexWrap: 'wrap' }}>
        <span style={{
          width: 30, height: 30, borderRadius: 8,
          background: '#FCEBEA', color: '#C0271F',
          display: 'grid', placeItems: 'center',
          border: '1px solid #F3C9C5', flexShrink: 0,
        }}>
          <SysIcon size={16} />
        </span>
        <code style={{
          fontSize: 13, fontWeight: 600, color: '#101B2D',
          background: '#f1f3f7', borderRadius: 6, padding: '3px 8px',
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
        }}>
          {s.name}
        </code>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          fontSize: 10.5, fontWeight: 700,
          padding: '3px 8px', borderRadius: 6,
          color: st.c, background: st.c + '16',
          marginLeft: 'auto',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.c, flexShrink: 0 }} />
          {st.label}
        </span>
      </div>

      {/* label */}
      <div style={{ fontSize: 12.5, color: '#33415A', lineHeight: 1.4, marginBottom: 11 }}>
        {s.label}
      </div>

      {/* footer */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
        paddingTop: 10, borderTop: '1px solid #E6E9EF',
      }}>
        <span style={{ fontSize: 11, color: '#69768B' }}>{s.detail}</span>
        <span style={{
          fontSize: 11, fontWeight: 700, color: '#B85F22',
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          background: '#fdf6ef', border: '1px solid #f0e0cf',
          borderRadius: 6, padding: '2px 8px', flexShrink: 0,
        }}>
          {affects} groups
        </span>
      </div>
    </div>
  );
}

// ---- Stakeholder card (right column) — each has its own ticker ----
function StakeCard({ k, innerRef, hovered, linked, onHover }) {
  const sec = useTicker(k.secondsLeft || 0, -1);
  const tone = k.noClock ? '#52677F' : smDeadlineTone(sec);

  const sysCountLabel = k.systems.length === 1 ? '1 system' : `${k.systems.length} systems`;

  return (
    <div
      ref={innerRef}
      onMouseEnter={() => onHover({ kind: 'stake', id: k.id })}
      onMouseLeave={() => onHover(null)}
      style={{
        background: '#fff',
        border: '1px solid #E6E9EF',
        borderRadius: 13,
        boxShadow: hovered
          ? '0 0 0 2px #DD7A36, 0 8px 30px rgba(16,27,45,.10)'
          : linked
          ? '0 0 0 1.5px #DD7A36'
          : '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        padding: '11px 14px',
        cursor: 'default',
        transition: 'box-shadow .18s, transform .18s',
        transform: hovered ? 'translateX(2px)' : 'none',
      }}
    >
      {/* head: who + system count badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 5 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#101B2D', letterSpacing: '-.01em' }}>
          {k.who}
        </div>
        <span style={{
          fontSize: 9.5, fontWeight: 600, color: '#69768B',
          background: '#f1f3f7', borderRadius: 11, padding: '2px 8px',
          flexShrink: 0, textTransform: 'uppercase', letterSpacing: '.04em', whiteSpace: 'nowrap',
        }}>
          {sysCountLabel}
        </span>
      </div>

      {/* count + unit */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginBottom: 7 }}>
        <span style={{
          fontSize: 19, fontWeight: 700, lineHeight: 1,
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          letterSpacing: '-.02em', color: '#101B2D',
        }}>
          {k.count}
        </span>
        <span style={{ fontSize: 11, color: '#69768B' }}>{k.unit}</span>
      </div>

      {/* required */}
      <div style={{
        fontSize: 11.5, color: '#33415A', lineHeight: 1.4,
        paddingBottom: 9, borderBottom: '1px solid #E6E9EF', marginBottom: 9,
      }}>
        <span style={{
          display: 'inline', fontSize: 9, textTransform: 'uppercase',
          letterSpacing: '.08em', color: '#9AA6B8', fontWeight: 700, marginRight: 6,
        }}>
          Required ·
        </span>
        {k.required}
      </div>

      {/* footer: deadline + status + owners */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{
            fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '.07em',
            color: '#9AA6B8', fontWeight: 700,
          }}>
            {k.deadlineLabel}
          </span>
          <span style={{
            fontSize: 13.5, fontWeight: 600, color: tone,
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            fontVariantNumeric: 'tabular-nums',
          }}>
            {k.noClock ? '—' : fmtCountdown(sec)}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <StakeStatus status={k.status} />
          <div style={{ display: 'flex', flexDirection: 'row-reverse' }}>
            {k.owners.map((o) => (
              <div key={o} style={{ marginLeft: -6, borderRadius: '50%', boxShadow: '0 0 0 2px #fff' }}>
                <Avatar personId={o} size={24} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Legend ----
function Legend() {
  const order = ['not-started', 'in-draft', 'drafted', 'in-review', 'approved', 'approved-holding', 'sent'];
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
      background: '#fff', border: '1px solid #E6E9EF', borderRadius: 10,
      padding: '9px 14px',
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
    }}>
      <span style={{
        fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '.1em',
        color: '#69768B', fontWeight: 700,
      }}>
        Notification status
      </span>
      {order.map((k) => {
        const s = STATUS[k];
        if (!s) return null;
        return (
          <span key={k} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 11.5, fontWeight: 500, color: '#33415A',
          }}>
            {s.check
              ? (
                <svg viewBox="0 0 24 24" width={12} height={12} fill="none"
                  stroke={s.c} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7" />
                </svg>
              )
              : <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.c, flexShrink: 0 }} />}
            {s.label}
          </span>
        );
      })}
    </div>
  );
}

// ---- SVG connector map ----
function ImpactMap({ railOpen, hover, onHover }) {
  const mapRef = useRef(null);
  const sysRefs = useRef({});
  const stkRefs = useRef({});
  const [paths, setPaths] = useState([]);
  const [dim, setDim] = useState({ w: 0, h: 0 });

  const compute = () => {
    const map = mapRef.current;
    if (!map) return;
    const mb = map.getBoundingClientRect();
    const lines = [];
    stakeholders.forEach((stk) => {
      const stkEl = stkRefs.current[stk.id];
      if (!stkEl) return;
      const sb = stkEl.getBoundingClientRect();
      const x2 = sb.left - mb.left;
      const y2 = sb.top - mb.top + sb.height / 2;
      stk.systems.forEach((sysId) => {
        const sysEl = sysRefs.current[sysId];
        if (!sysEl) return;
        const ab = sysEl.getBoundingClientRect();
        const x1 = ab.right - mb.left;
        const y1 = ab.top - mb.top + ab.height / 2;
        const dx = Math.max(46, (x2 - x1) * 0.46);
        const d = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
        lines.push({ id: `${sysId}-${stk.id}`, sysId, stkId: stk.id, d, x1, y1, x2, y2 });
      });
    });
    setDim({ w: mb.width, h: mb.height });
    setPaths(lines);
  };

  useLayoutEffect(() => {
    compute();
    const ro = new ResizeObserver(compute);
    if (mapRef.current) ro.observe(mapRef.current);
    window.addEventListener('resize', compute);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(compute);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, []);

  // Recompute when the co-pilot rail opens/closes (changes layout width)
  useEffect(() => {
    const t = setTimeout(compute, 360);
    return () => clearTimeout(t);
  }, [railOpen]);

  // Determine which lines are active vs. dim
  const lineActive = (l) =>
    !hover ||
    (hover.kind === 'system' && hover.id === l.sysId) ||
    (hover.kind === 'stake' && hover.id === l.stkId);

  // Build linked sets for card highlighting
  const linkedSys = {};
  const linkedStk = {};
  if (hover) {
    stakeholders.forEach((stk) =>
      stk.systems.forEach((sysId) => {
        if (hover.kind === 'system' && hover.id === sysId) linkedStk[stk.id] = true;
        if (hover.kind === 'stake' && hover.id === stk.id) linkedSys[sysId] = true;
      })
    );
  }

  return (
    <div
      ref={mapRef}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'stretch',
        gap: 130,
        padding: '4px 2px',
        // leave headroom for the column labels (absolute positioned 26px above)
        marginTop: 32,
      }}
    >
      {/* SVG connector layer */}
      <svg
        width={dim.w}
        height={dim.h}
        viewBox={`0 0 ${dim.w} ${dim.h}`}
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          overflow: 'visible',
        }}
      >
        {paths.map((l) => {
          const active = lineActive(l);
          const isActive = active && hover;
          const isDim = hover && !active;
          return (
            <g key={l.id}>
              <path
                d={l.d}
                fill="none"
                stroke={isActive ? '#DD7A36' : '#162338'}
                strokeWidth={isActive ? 2.4 : 1.4}
                opacity={isDim ? 0.05 : isActive ? 0.95 : 0.16}
                style={{ transition: 'stroke .2s, opacity .2s, stroke-width .2s' }}
              />
              <circle
                cx={l.x1} cy={l.y1} r={3}
                fill={isActive ? '#DD7A36' : '#162338'}
                opacity={isDim ? 0.05 : isActive ? 1 : 0.3}
                style={{ transition: 'fill .2s, opacity .2s' }}
              />
              <circle
                cx={l.x2} cy={l.y2} r={3}
                fill={isActive ? '#DD7A36' : '#162338'}
                opacity={isDim ? 0.05 : isActive ? 1 : 0.3}
                style={{ transition: 'fill .2s, opacity .2s' }}
              />
            </g>
          );
        })}
      </svg>

      {/* Left column: compromised systems */}
      <div style={{
        position: 'relative', zIndex: 2,
        display: 'flex', flexDirection: 'column',
        flex: '0 0 286px', justifyContent: 'center', gap: 26,
      }}>
        <div style={{
          position: 'absolute', top: -26, left: 2,
          fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '.12em',
          color: '#69768B', fontWeight: 700,
          display: 'flex', alignItems: 'center', gap: 7,
        }}>
          <AlertTriangle size={13} color="#C0271F" />
          Compromised systems
        </div>
        {systems.map((s) => {
          const affects = stakeholders.filter((k) => k.systems.includes(s.id)).length;
          return (
            <SystemCard
              key={s.id}
              s={s}
              affects={affects}
              innerRef={(el) => { sysRefs.current[s.id] = el; }}
              hovered={hover && hover.kind === 'system' && hover.id === s.id}
              linked={!!linkedSys[s.id]}
              onHover={onHover}
            />
          );
        })}
      </div>

      {/* Right column: affected stakeholders */}
      <div style={{
        position: 'relative', zIndex: 2,
        display: 'flex', flexDirection: 'column',
        flex: 1, minWidth: 0, gap: 13,
      }}>
        <div style={{
          position: 'absolute', top: -26, left: 2,
          fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '.12em',
          color: '#69768B', fontWeight: 700,
          display: 'flex', alignItems: 'center', gap: 7,
        }}>
          <Network size={13} color="#9AA6B8" />
          Affected stakeholders
        </div>
        {stakeholders.map((k) => (
          <StakeCard
            key={k.id}
            k={k}
            innerRef={(el) => { stkRefs.current[k.id] = el; }}
            hovered={hover && hover.kind === 'stake' && hover.id === k.id}
            linked={!!linkedStk[k.id]}
            onHover={onHover}
          />
        ))}
      </div>
    </div>
  );
}

// ---- Main screen ----
export default function StakeholderMap() {
  const { setCopilotState } = useCopilot();
  const [hover, setHover] = useState(null);

  // Get railOpen from copilot context for layout recompute
  const ctx = useCopilot();
  const railOpen = ctx?.railOpen ?? false;

  useEffect(() => {
    setCopilotState({
      cards: copilot.cards,
      context: 'Stakeholder Map',
      previewLabel: copilot.previewLabel,
      previewCount: copilot.previewCount,
    });
  }, []);

  return (
    <div style={{ fontFamily: "'IBM Plex Sans', system-ui, sans-serif" }}>
      {/* Page head */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        gap: 16, marginBottom: 24,
      }}>
        <div>
          <div style={{
            fontSize: 11, textTransform: 'uppercase', letterSpacing: '.13em',
            fontWeight: 600, color: '#69768B', marginBottom: 6,
          }}>
            Impact mapping
          </div>
          <h1 style={{
            fontSize: 27, fontWeight: 700, letterSpacing: '-0.02em',
            color: '#101B2D', margin: 0, marginBottom: 6,
          }}>
            Stakeholder Impact Map
          </h1>
          <p style={{ fontSize: 13.5, color: '#69768B', margin: 0 }}>
            How the technical compromise fans out into notification obligations —{' '}
            {systems.length} systems, {stakeholders.length} stakeholder groups, {totalImpacts} mapped impacts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0, paddingTop: 4 }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 9, fontSize: 13, fontWeight: 600,
            background: '#fff', border: '1px solid #E6E9EF', color: '#33415A', cursor: 'pointer',
          }}>
            <Shield size={15} />
            Regulatory posture
          </button>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 9, fontSize: 13, fontWeight: 600,
            background: '#162338', border: '1px solid #162338', color: '#fff', cursor: 'pointer',
          }}>
            <Network size={15} />
            Notification tracker
          </button>
        </div>
      </div>

      {/* Toolbar: legend + hint */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 16, marginBottom: 18, flexWrap: 'wrap',
      }}>
        <Legend />
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          fontSize: 12, color: '#69768B',
        }}>
          <Network size={13} color="#9AA6B8" />
          Hover a system or stakeholder to trace its connections
        </div>
      </div>

      {/* Main impact map */}
      <ImpactMap railOpen={railOpen} hover={hover} onHover={setHover} />

      {/* Bottom spacer */}
      <div style={{ height: 24 }} />
    </div>
  );
}
