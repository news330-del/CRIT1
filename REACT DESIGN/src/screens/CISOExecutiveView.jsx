import { useState } from 'react';
import { Sparkles, Shield, Network, BookOpen, Copy, Check } from 'lucide-react';
import { ciso, activeIncident, by } from '../data';
import { useTicker, fmtElapsed, fmtCountdown } from '../lib/time';
import Avatar from '../components/Avatar';

const { glance, risks, decisions, talkingPoints, stakeholders, STATUS, regulatory } = ciso;

const SEV_COLOR = { bad: '#C0271F', warn: '#9A6207', ok: '#1F7A4D' };
const TONE_COLOR = { bad: '#C0271F', warn: '#9A6207', ok: '#1F7A4D' };

// Sparkle AI header used in risk + talking cards
function AiHead({ title, sub }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 14 }}>
      <span style={{
        width: 32, height: 32, borderRadius: 9, background: '#F2EFFC',
        color: '#6A5BD0', display: 'grid', placeItems: 'center',
        border: '1px solid #DDD6F6', flexShrink: 0,
      }}>
        <Sparkles size={14} />
      </span>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#101B2D', display: 'flex', alignItems: 'center', gap: 8 }}>
          {title}
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 600, color: '#6A5BD0', marginTop: 2 }}>
          <Sparkles size={10} />
          {sub || 'AI-surfaced · fact-checked against the record'}
        </div>
      </div>
    </div>
  );
}

function GlanceBanner() {
  const clock = useTicker(activeIncident.elevatedSecondsAgo, 1);

  return (
    <section style={{
      position: 'relative', overflow: 'hidden', background: '#0e1828',
      borderRadius: 14, padding: '20px 24px', display: 'flex',
      alignItems: 'center', gap: 28, marginBottom: 16,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      flexWrap: 'wrap',
    }}>
      {/* Red left stripe */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 4,
        background: 'linear-gradient(#d83a30, #b3271f)',
      }} />

      {/* ID + title */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 9 }}>
          {/* Tier 1 chip */}
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '0.04em', padding: '2px 8px', borderRadius: 5,
            color: '#C0271F', background: '#FCEBEA', border: '1px solid #F3C9C5',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#C0271F', display: 'inline-block' }} />
            Tier 1
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: '#f0a59c' }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%', background: '#f0a59c',
              display: 'inline-block', animation: 'pulse 2.4s infinite',
            }} />
            Active crisis
          </span>
        </div>
        <h2 style={{ fontSize: 21, fontWeight: 700, letterSpacing: '-0.02em', color: '#fff', margin: '0 0 4px' }}>
          {glance.title}
        </h2>
        <div style={{ fontSize: 12, color: '#aeb9c9', fontFamily: 'IBM Plex Mono, monospace' }}>
          {activeIncident.id} · {glance.org}
        </div>
      </div>

      {/* Clock */}
      <div style={{
        flexShrink: 0, padding: '0 28px',
        borderLeft: '1px solid rgba(255,255,255,0.1)', borderRight: '1px solid rgba(255,255,255,0.1)',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.13em', color: '#8a98ad', fontWeight: 600 }}>
          Incident Resolution Clock
        </div>
        <div style={{
          fontFamily: 'IBM Plex Mono, monospace', fontSize: 40, fontWeight: 600,
          color: '#fff', letterSpacing: '0.01em', fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.1, marginTop: 4,
        }}>
          {fmtElapsed(clock)}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 26, flexShrink: 0 }}>
        <div style={{ minWidth: 108 }}>
          <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8a98ad', fontWeight: 600 }}>Elevated</div>
          <div style={{ fontSize: 21, fontWeight: 700, color: '#fff', fontFamily: 'IBM Plex Mono, monospace', letterSpacing: '-0.01em', margin: '4px 0 2px' }}>
            {glance.elevatedAgo}
          </div>
          <div style={{ fontSize: 10.5, color: '#8a98ad' }}>{glance.elevatedAt}</div>
        </div>
        <div style={{ minWidth: 108 }}>
          <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8a98ad', fontWeight: 600 }}>Projected resolution</div>
          <div style={{ fontSize: 21, fontWeight: 700, color: '#eaa463', fontFamily: 'IBM Plex Mono, monospace', letterSpacing: '-0.01em', margin: '4px 0 2px' }}>
            {glance.projection}
          </div>
          <div style={{ fontSize: 10.5, color: '#8a98ad' }}>on current burn-down</div>
        </div>
        <div style={{ minWidth: 108 }}>
          <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8a98ad', fontWeight: 600 }}>Containment</div>
          <div style={{ fontSize: 21, fontWeight: 700, color: '#fff', fontFamily: 'IBM Plex Mono, monospace', letterSpacing: '-0.01em', margin: '4px 0 2px' }}>
            {glance.containment}%
          </div>
          <div style={{ height: 5, borderRadius: 4, background: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginTop: 6, width: 108 }}>
            <span style={{ display: 'block', height: '100%', borderRadius: 4, background: '#c9871a', width: `${glance.containment}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}

function RisksCard() {
  return (
    <section style={{
      background: '#fff', borderRadius: 14, padding: '16px 18px',
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      border: '1px solid #E6E9EF', gridColumn: 'span 7',
    }}>
      <AiHead title="Top 3 risks right now" />
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
        {risks.map((r, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <span style={{
              width: 24, height: 24, borderRadius: 7, background: SEV_COLOR[r.sev],
              color: '#fff', fontSize: 12, fontWeight: 700,
              display: 'grid', placeItems: 'center', flexShrink: 0,
              fontFamily: 'IBM Plex Mono, monospace',
            }}>
              {i + 1}
            </span>
            <span style={{ fontSize: 13, color: '#101B2D', lineHeight: 1.5, fontWeight: 500, paddingTop: 2 }}>
              {r.text}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function TalkingCard() {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    const text = talkingPoints.map((t) => '• ' + t).join('\n');
    try {
      navigator.clipboard.writeText(text).then(
        () => { setCopied(true); setTimeout(() => setCopied(false), 1800); },
        () => fallback(text),
      );
    } catch {
      fallback(text);
    }
  };

  const fallback = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section style={{
      background: '#fff', borderRadius: 14, padding: '16px 18px',
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      border: '1px solid #E6E9EF', gridColumn: 'span 5',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
        <AiHead title="Exec-ready talking points" sub="AI-generated · fact-only · board-safe" />
        <button
          onClick={copy}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 32, padding: '0 13px', borderRadius: 8,
            background: copied ? '#1F7A4D' : '#162338',
            color: '#fff', fontSize: 12, fontWeight: 600,
            flexShrink: 0, border: 'none', cursor: 'pointer',
            transition: 'background .14s',
          }}
        >
          {copied ? <><Check size={13} strokeWidth={2.4} /> Copied</> : <><Copy size={13} /> Copy all</>}
        </button>
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {talkingPoints.map((t, i) => (
          <li key={i} style={{ position: 'relative', fontSize: 12.5, color: '#33415A', lineHeight: 1.55, paddingLeft: 18 }}>
            <span style={{
              position: 'absolute', left: 0, top: 9,
              width: 9, height: 2, borderRadius: 2, background: '#DD7A36',
            }} />
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}

function DecisionItem({ d }) {
  const sec = useTicker(d.secondsLeft, -1);
  const urgent = sec < 4 * 3600;
  const tone = urgent ? '#C0271F' : '#9A6207';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 16,
      border: `1px solid ${urgent ? '#f3c9c5' : '#E6E9EF'}`,
      borderRadius: 11, padding: '12px 14px',
      background: urgent ? '#fdf6f5' : '#fff',
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#101B2D', marginBottom: 3 }}>{d.title}</div>
        <div style={{ fontSize: 11.5, color: '#69768B', lineHeight: 1.45, marginBottom: 8 }}>{d.detail}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {d.owners.map((o) => (
            <div key={o} style={{ marginRight: -6 }}>
              <Avatar personId={o} size={20} />
            </div>
          ))}
          <span style={{ fontSize: 11, color: '#33415A', fontWeight: 500, marginLeft: 12 }}>
            {d.owners.map((o) => by(o).name.split(' ')[0]).join(' + ')}
          </span>
        </div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{
          fontSize: 20, fontWeight: 600, fontFamily: 'IBM Plex Mono, monospace',
          fontVariantNumeric: 'tabular-nums', lineHeight: 1, color: tone,
        }}>
          {fmtCountdown(sec)}
        </div>
        <div style={{ fontSize: 10.5, color: '#69768B', fontWeight: 600, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {d.due}
        </div>
      </div>
    </div>
  );
}

function DecisionsCard() {
  return (
    <section style={{
      background: '#fff', borderRadius: 14, padding: '16px 18px',
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      border: '1px solid #E6E9EF', gridColumn: 'span 7',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 13 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700, color: '#101B2D' }}>
          <BookOpen size={15} color="#69768B" />
          Decisions awaiting your input
        </div>
        <span style={{
          fontSize: 10.5, fontWeight: 700, color: '#9A6207',
          background: '#FBF1DD', border: '1px solid #EFD8AC',
          borderRadius: 6, padding: '3px 9px',
        }}>
          {decisions.length} pending sign-off
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {decisions.map((d, i) => <DecisionItem key={i} d={d} />)}
      </div>
    </section>
  );
}

function RegItem({ r }) {
  const sec = useTicker(r.secondsLeft, -1);
  const t = TONE_COLOR[r.tone];
  let txt;
  if (r.mode === 'days') {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    txt = d + 'd ' + String(h).padStart(2, '0') + 'h';
  } else {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    txt = h + 'h ' + String(m).padStart(2, '0') + 'm';
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 11,
      border: '1px solid #E6E9EF', borderRadius: 10, padding: '11px 13px',
    }}>
      <span style={{ width: 9, height: 9, borderRadius: '50%', background: t, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: '#101B2D', lineHeight: 1.3 }}>{r.name}</div>
        <div style={{ fontSize: 10.5, color: '#69768B' }}>{r.sub}</div>
      </div>
      <div style={{
        fontSize: 18, fontWeight: 600, fontFamily: 'IBM Plex Mono, monospace',
        fontVariantNumeric: 'tabular-nums', flexShrink: 0, color: t,
      }}>
        {txt}
      </div>
    </div>
  );
}

function RegStrip() {
  return (
    <section style={{
      background: '#fff', borderRadius: 14, padding: '16px 18px',
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      border: '1px solid #E6E9EF', gridColumn: 'span 5',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 13 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700, color: '#101B2D' }}>
          <Shield size={15} color="#69768B" />
          Regulatory posture · CISA
        </div>
        <span style={{ fontSize: 11, color: '#9AA6B8', fontWeight: 500 }}>Full view → Regulatory Posture</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {regulatory.map((r, i) => <RegItem key={i} r={r} />)}
      </div>
    </section>
  );
}

function StakeStrip() {
  return (
    <section style={{
      background: '#fff', borderRadius: 14, padding: '16px 18px',
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      border: '1px solid #E6E9EF', gridColumn: 'span 12',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 13 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700, color: '#101B2D' }}>
          <Network size={15} color="#69768B" />
          Stakeholder notification status
        </div>
        <span style={{ fontSize: 11, color: '#9AA6B8', fontWeight: 500 }}>Full map → Stakeholder Impact</span>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: 10,
      }}>
        {stakeholders.map((s, i) => {
          const st = STATUS[s.status];
          return (
            <div key={i} style={{
              border: '1px solid #E6E9EF', borderRadius: 10, padding: 11,
              background: '#fafbfc', display: 'flex', flexDirection: 'column', gap: 4,
            }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#101B2D', lineHeight: 1.25 }}>{s.who}</div>
              <div style={{
                fontSize: 17, fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace',
                color: '#101B2D', letterSpacing: '-0.02em', lineHeight: 1,
              }}>
                {s.count}
              </div>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5,
                color: st.c, background: st.bg, alignSelf: 'flex-start', lineHeight: 1.3,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: st.c, display: 'inline-block' }} />
                {st.label}
              </span>
              <div style={{ fontSize: 10, color: '#69768B' }}>{s.sub}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function CISOExecutiveView() {
  return (
    <div>
      {/* Page head */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <div style={{
              fontSize: 11, fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.13em', color: '#69768B', marginBottom: 6,
            }}>
              Executive view · read-only
            </div>
            <h1 style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-0.02em', color: '#101B2D', margin: '0 0 6px' }}>
              Good afternoon, Robert
            </h1>
            <p style={{ fontSize: 13.5, color: '#69768B', margin: 0, lineHeight: 1.45 }}>
              Your 90-second brief on CRIT-2026-0147. Prepared for Robert Castellano · CISO — auto-refreshes, updated just now.
            </p>
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            fontSize: 12, fontWeight: 600, color: '#69768B',
            background: '#fff', border: '1px solid #D9DEE7',
            borderRadius: 9, height: 38, padding: '0 14px', flexShrink: 0,
          }}>
            <Shield size={13} color="#9AA6B8" />
            Read-only
          </div>
        </div>
      </div>

      <GlanceBanner />

      {/* 12-column grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 16, alignItems: 'start' }}>
        <RisksCard />
        <TalkingCard />
        <DecisionsCard />
        <RegStrip />
        <StakeStrip />
      </div>

      <div style={{ height: 24 }} />
    </div>
  );
}
