import { useEffect, useId } from 'react';
import { FileText, UserCog, Check, Clock } from 'lucide-react';
import { reporting } from '../data';
import { by } from '../data';
import { useCopilot } from '../components/Layout';
import Avatar from '../components/Avatar';

const RP_TONE = {
  ok:    { c: '#1F7A4D', bg: '#E7F4ED', b: '#BFE3CE' },
  warn:  { c: '#9A6207', bg: '#FBF1DD', b: '#EFD8AC' },
  bad:   { c: '#C0271F', bg: '#FCEBEA', b: '#F3C9C5' },
  info:  { c: '#2563CE', bg: '#E8EFFC', b: '#C7D8F4' },
  muted: { c: '#697587', bg: '#EEF1F5', b: '#D7DEE9' },
};

// ---- Sparkline ----
function Spark({ data, color, target, burndown }) {
  const gid = useId();
  const w = 150, h = 40;
  const allVals = target != null ? [...data, target] : data;
  const min = Math.min(...allVals);
  const max = Math.max(...allVals);
  const rng = (max - min) || 1;
  const X = (i) => (i / (data.length - 1)) * (w - 4) + 2;
  const Y = (v) => h - 3 - ((v - min) / rng) * (h - 6);
  const line = data.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ');
  const area = line + ` L${X(data.length - 1).toFixed(1)},${h} L${X(0).toFixed(1)},${h} Z`;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      style={{ width: '100%', height: 40, display: 'block', marginBottom: 11 }}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {target != null && (
        <line x1="0" y1={Y(target)} x2={w} y2={Y(target)} stroke="#9AA6B8" strokeWidth="1" strokeDasharray="3 3" />
      )}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={X(data.length - 1)} cy={Y(data[data.length - 1])} r="3.2" fill={color} stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}

// ---- Gauge (semicircle) ----
function Gauge({ pct, color }) {
  const w = 104, r = 40, cx = w / 2, cy = 48;
  const arc = `M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`;
  return (
    <svg width={w} height="58" viewBox={`0 0 ${w} 58`} style={{ display: 'block', width: '100%', maxWidth: 104, height: 'auto' }}>
      <path d={arc} fill="none" stroke="#EAEDF2" strokeWidth="9" strokeLinecap="round" />
      <path d={arc} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
        pathLength="100" strokeDasharray="100" strokeDashoffset={100 - pct} />
      <text x={cx} y={cy - 6} textAnchor="middle"
        style={{ fontSize: 15, fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace', fill: color }}>
        {pct}%
      </text>
    </svg>
  );
}

function ToneChip({ tone, children }) {
  const t = RP_TONE[tone];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: 10.5, fontWeight: 700, padding: '3px 9px',
      borderRadius: 6, border: '1px solid', borderColor: t.b,
      background: t.bg, color: t.c, whiteSpace: 'nowrap', lineHeight: 1.3,
    }}>
      {children}
    </span>
  );
}

function TileShell({ span, children }) {
  return (
    <section style={{
      gridColumn: `span ${span}`,
      background: '#fff',
      border: '1px solid #E6E9EF',
      borderRadius: 14,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      padding: '15px 16px',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {children}
    </section>
  );
}

function TileLabel({ label }) {
  return (
    <div style={{
      fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em',
      color: '#69768B', fontWeight: 600, marginBottom: 11, lineHeight: 1.3, minHeight: 28,
    }}>
      {label}
    </div>
  );
}

function TileFoot({ targetText, note }) {
  return (
    <div style={{
      marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 4,
      paddingTop: 11, borderTop: '1px solid #E6E9EF',
    }}>
      {targetText && (
        <span style={{ fontSize: 10.5, fontWeight: 600, color: '#69768B', fontFamily: 'IBM Plex Mono, monospace' }}>
          {targetText}
        </span>
      )}
      <span style={{ fontSize: 11, color: '#69768B', lineHeight: 1.4 }}>{note}</span>
    </div>
  );
}

// ---- MetricTile ----
function MetricTile({ k, span }) {
  const t = RP_TONE[k.tone];
  return (
    <TileShell span={span}>
      <TileLabel label={k.label} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 9, marginBottom: 12 }}>
        <div style={{
          fontSize: 30, fontWeight: 700, letterSpacing: '-.02em',
          color: k.tone === 'muted' ? '#69768B' : '#101B2D',
          fontFamily: 'IBM Plex Mono, monospace', lineHeight: 1,
        }}>
          {k.prefix || ''}{k.value}
          <span style={{ fontSize: 13, fontWeight: 500, color: '#9AA6B8', marginLeft: 5, fontFamily: 'IBM Plex Sans, sans-serif', letterSpacing: 0 }}>
            {k.unit || ''}
          </span>
        </div>
        <ToneChip tone={k.tone}>{k.status}</ToneChip>
      </div>
      {k.spark && <Spark data={k.spark} color={t.c} target={k.target} burndown={k.burndown} />}
      {k.months && (
        <div style={{ display: 'flex', gap: 3, marginBottom: 11 }}>
          {k.months.map((m, i) => (
            <span key={i} style={{
              flex: 1, height: 22, borderRadius: 3,
              background: m ? '#9A6207' : '#eef0f4',
              boxShadow: m ? '0 0 0 1px #fff, 0 0 0 2px #9A620744' : 'none',
            }} />
          ))}
        </div>
      )}
      <TileFoot targetText={k.targetText} note={k.foot} />
    </TileShell>
  );
}

// ---- CostTile ----
function CostTile({ k, span }) {
  const total = k.breakdown.reduce((s, b) => s + b.amount, 0);
  return (
    <TileShell span={span}>
      <TileLabel label={k.label} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 9, marginBottom: 12 }}>
        <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-.02em', color: '#101B2D', fontFamily: 'IBM Plex Mono, monospace', lineHeight: 1 }}>
          {k.value}
          <span style={{ fontSize: 13, fontWeight: 500, color: '#9AA6B8', marginLeft: 5, fontFamily: 'IBM Plex Sans, sans-serif', letterSpacing: 0 }}>
            {k.unit}
          </span>
        </div>
        <ToneChip tone={k.tone}>{k.status}</ToneChip>
      </div>
      <div style={{ display: 'flex', height: 14, borderRadius: 7, overflow: 'hidden', marginBottom: 12, gap: 1 }}>
        {k.breakdown.map((b, i) => (
          <span key={i} style={{ width: (b.amount / total * 100) + '%', background: b.c, height: '100%' }} title={`${b.label} $${b.amount}M`} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px 14px', marginBottom: 4 }}>
        {k.breakdown.map((b, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11.5, color: '#33415A' }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: b.c, flexShrink: 0 }} />
            {b.label}
            <strong style={{ color: '#101B2D', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600, marginLeft: 'auto' }}>${b.amount}M</strong>
          </span>
        ))}
      </div>
      <TileFoot note={k.foot} />
    </TileShell>
  );
}

// ---- ComplianceTile ----
function ComplianceTile({ k, span }) {
  return (
    <TileShell span={span}>
      <TileLabel label={k.label} />
      <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
        {k.gauges.map((g, i) => {
          const t = RP_TONE[g.tone];
          return (
            <div key={i} style={{
              flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column',
              alignItems: 'center', textAlign: 'center', gap: 5,
              background: '#fafbfc', border: '1px solid #E6E9EF',
              borderRadius: 11, padding: '12px 6px',
            }}>
              <Gauge pct={g.pct} color={t.c} />
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#101B2D' }}>{g.label}</div>
              <ToneChip tone={g.tone}>{g.status}</ToneChip>
              <div style={{ fontSize: 10, color: '#69768B', lineHeight: 1.35 }}>{g.note}</div>
            </div>
          );
        })}
      </div>
      <TileFoot note={k.foot} />
    </TileShell>
  );
}

// ---- TrustTile ----
function TrustTile({ k, span }) {
  return (
    <TileShell span={span}>
      <TileLabel label={k.label} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 9, marginBottom: 12 }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: '#9AA6B8', fontFamily: 'IBM Plex Mono, monospace', letterSpacing: '-.02em' }}>N/A</div>
        <ToneChip tone="muted">{k.status}</ToneChip>
      </div>
      <TileFoot note={k.foot} />
    </TileShell>
  );
}

// ---- Section label ----
function SectionLabel({ n, children, style }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      fontSize: 12, fontWeight: 700, textTransform: 'uppercase',
      letterSpacing: '.1em', color: '#33415A', marginBottom: 14, ...style,
    }}>
      <span style={{
        display: 'grid', placeItems: 'center', width: 24, height: 24,
        borderRadius: 7, background: '#162338', color: '#fff',
        fontSize: 11, fontFamily: 'IBM Plex Mono, monospace',
      }}>{n}</span>
      {children}
    </div>
  );
}

// ---- Decision Log (Section 02) ----
function DecisionStatus({ status }) {
  const s = reporting.DSTATUS[status];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      fontSize: 11, fontWeight: 700, padding: '4px 10px',
      borderRadius: 6, border: '1px solid', borderColor: s.b,
      background: s.bg, color: s.c, whiteSpace: 'nowrap', lineHeight: 1.3,
    }}>
      {s.check
        ? <Check size={12} strokeWidth={2.4} />
        : <span style={{ width: 7, height: 7, borderRadius: '50%', background: s.c, display: 'inline-block' }} />}
      {s.label}
    </span>
  );
}

function DecisionLog() {
  const COL = '0.62fr 1.85fr 1.25fr 1.7fr 1.7fr 0.85fr';
  return (
    <section style={{
      background: '#fff', border: '1px solid #E6E9EF', borderRadius: 14,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px 12px', borderBottom: '1px solid #E6E9EF',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14, color: '#101B2D' }}>
          <FileText size={16} />
          Decision log
        </div>
        <span style={{ fontSize: 12, color: '#69768B' }}>5 decisions · 4 executed · 1 pending</span>
      </div>
      <div style={{ padding: '4px 6px 8px' }}>
        {/* Table header */}
        <div style={{
          display: 'grid', gridTemplateColumns: COL,
          gap: 14, padding: '8px 12px',
          borderBottom: '1.5px solid #D9DEE7', alignItems: 'center',
          fontSize: 10, textTransform: 'uppercase', letterSpacing: '.09em',
          color: '#69768B', fontWeight: 700,
        }}>
          <div>Timestamp</div><div>Decision</div><div>Made by</div>
          <div>Based on</div><div>Alternatives considered</div><div>Status</div>
        </div>
        {/* Table rows */}
        {reporting.decisions.map((d, i) => (
          <div key={i} style={{
            display: 'grid', gridTemplateColumns: COL,
            gap: 14, padding: '13px 12px',
            borderBottom: i < reporting.decisions.length - 1 ? '1px solid #E6E9EF' : 'none',
            alignItems: 'start',
            background: d.pending ? '#fdf8ee' : 'transparent',
            boxShadow: d.pending ? 'inset 3px 0 0 #9A6207' : 'none',
          }}>
            {/* Timestamp */}
            <div>
              <code style={{
                fontSize: 12, fontWeight: 600, color: '#33415A',
                background: '#f1f3f7', borderRadius: 6, padding: '3px 7px',
                whiteSpace: 'nowrap', fontFamily: 'IBM Plex Mono, monospace',
              }}>{d.t}</code>
            </div>
            {/* Decision */}
            <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D', lineHeight: 1.4 }}>
              {d.title}
              {d.deadline && (
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  fontSize: 11, fontWeight: 600, color: '#9A6207',
                  background: '#FBF1DD', border: '1px solid #EFD8AC',
                  borderRadius: 6, padding: '3px 8px', marginTop: 7,
                }}>
                  <Clock size={11} />
                  {d.deadline}
                </div>
              )}
            </div>
            {/* Made by */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', flexDirection: 'row-reverse', justifyContent: 'flex-end', width: 'max-content' }}>
                {d.by.map((p) => (
                  <div key={p} style={{ marginLeft: -6, boxShadow: '0 0 0 2px #fff', borderRadius: '50%' }}>
                    <Avatar personId={p} size={22} />
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 11, color: '#33415A', lineHeight: 1.4 }}>{d.byLabel}</span>
            </div>
            {/* Based on */}
            <div style={{ fontSize: 11.5, color: '#33415A', lineHeight: 1.45 }}>{d.basis}</div>
            {/* Alternatives */}
            <div style={{ fontSize: 11.5, color: '#33415A', lineHeight: 1.45, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {d.altRejected ? (
                <>
                  <span style={{ color: '#C0271F', fontWeight: 700 }}>✕</span>
                  <span>{d.alt}</span>
                  <span style={{ fontSize: 10.5, color: '#C0271F', fontStyle: 'italic' }}>rejected — {d.altReason}</span>
                </>
              ) : (
                <span>{d.alt}</span>
              )}
            </div>
            {/* Status */}
            <div><DecisionStatus status={d.status} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ---- Main screen ----
export default function Reporting() {
  const { setCopilotState } = useCopilot();
  useEffect(() => {
    setCopilotState({
      cards: reporting.copilot.cards,
      context: 'Reporting & Decisions',
      previewLabel: reporting.copilot.previewLabel,
      previewCount: reporting.copilot.previewCount,
    });
  }, []);

  const K = reporting.kpis;

  return (
    <div style={{ padding: '26px 30px 8px' }}>
      {/* Page head */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.13em', fontWeight: 600, color: '#69768B', marginBottom: 4 }}>
            Reporting &amp; decisions
          </div>
          <h1 style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-.02em', color: '#101B2D', margin: 0, lineHeight: 1.15 }}>
            Reporting &amp; Decision Log
          </h1>
          <p style={{ fontSize: 13.5, color: '#69768B', margin: '6px 0 0' }}>
            Executive metrics and the audit trail of every decision made on CRIT-2026-0147.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0, marginTop: 4 }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 9, border: '1px solid #E6E9EF',
            background: '#fff', fontSize: 13, color: '#33415A', cursor: 'pointer', fontWeight: 500,
          }}>
            <FileText size={15} /> Export report
          </button>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 9, border: 'none',
            background: '#162338', color: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 500,
          }}>
            <UserCog size={15} /> Executive view
          </button>
        </div>
      </div>

      {/* Section 01 */}
      <SectionLabel n="01">Reporting · key metrics</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 16, alignItems: 'stretch', marginBottom: 26 }}>
        <MetricTile k={K.mttd} span={3} />
        <MetricTile k={K.mttr} span={3} />
        <MetricTile k={K.recover} span={3} />
        <MetricTile k={K.recurrence} span={3} />
        <CostTile k={K.cost} span={5} />
        <ComplianceTile k={K.compliance} span={4} />
        <TrustTile k={K.trust} span={3} />
      </div>

      {/* Section 02 */}
      <SectionLabel n="02" style={{ marginTop: 26 }}>Decision log · chronological</SectionLabel>
      <DecisionLog />
      <div style={{ height: 24 }} />
    </div>
  );
}
