import { useEffect } from 'react';
import {
  AlertTriangle,
  Shield,
  Network,
  FileText,
  AlertCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { trigger, copilot as defaultCopilot } from '../data';
import { useCopilot } from '../components/Layout';

const { identity, systems, logLines, impact, timeline, meta, copilot } = trigger;

// Keywords to highlight in log lines
const HOT_RE = /Tbilisi|REUSED|impossible_travel|ESCALATE|rows~=/;

function PackageHeader() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 18,
      padding: '18px 22px',
      borderBottom: '1px solid #E6E9EF',
      background: '#fafbfc',
      flexWrap: 'wrap',
    }}>
      <div>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          fontSize: 11.5,
          fontWeight: 600,
          color: '#b3271f',
          marginBottom: 6,
        }}>
          {/* Live dot */}
          <span style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#b3271f',
            flexShrink: 0,
            animation: 'pulse 2.4s infinite',
          }} />
          {meta.source}
        </div>
        <h2 style={{
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          margin: 0,
          color: '#101B2D',
        }}>
          Trigger Signal Package — from SOC
        </h2>
      </div>

      {/* Meta grid */}
      <div style={{ display: 'flex', gap: 22, flexShrink: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '.09em', color: '#9AA6B8', fontWeight: 700 }}>Case</span>
          <code style={{ fontSize: 12, color: '#101B2D', fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontWeight: 600 }}>{meta.case}</code>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '.09em', color: '#9AA6B8', fontWeight: 700 }}>Received</span>
          <span style={{ fontSize: 12, color: '#33415A', fontWeight: 500 }}>{meta.received}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '.09em', color: '#9AA6B8', fontWeight: 700 }}>Confidence</span>
          <strong style={{ fontSize: 12, color: '#b3271f', fontWeight: 700 }}>{meta.confidence}</strong>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ icon: Icon, children }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      fontSize: 11,
      textTransform: 'uppercase',
      letterSpacing: '.08em',
      color: '#69768B',
      fontWeight: 700,
      marginBottom: 11,
    }}>
      <Icon size={13} color="#9AA6B8" />
      {children}
    </div>
  );
}

function IdentitySection() {
  return (
    <div>
      <SectionLabel icon={AlertCircle}>Compromised identity</SectionLabel>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 15,
        border: '1px solid #f3c9c5',
        background: '#fdf6f5',
        borderRadius: 12,
        padding: '15px 16px',
        flexWrap: 'wrap',
      }}>
        {/* Avatar */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div style={{
            width: 52,
            height: 52,
            borderRadius: 13,
            background: 'linear-gradient(140deg, #c0392f, #9a2820)',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
            fontSize: 18,
            fontWeight: 700,
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          }}>
            MR
          </div>
          {/* Alert badge */}
          <div style={{
            position: 'absolute',
            right: -5,
            bottom: -5,
            width: 21,
            height: 21,
            borderRadius: '50%',
            background: '#fff',
            color: '#c0271f',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,.2)',
          }}>
            <AlertTriangle size={11} />
          </div>
        </div>

        {/* Main info */}
        <div style={{ flex: 1, minWidth: 160 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#101B2D', letterSpacing: '-0.01em' }}>
            {identity.name}
          </div>
          <div style={{ fontSize: 12.5, color: '#33415A', margin: '1px 0 5px' }}>
            {identity.role}
          </div>
          <code style={{
            fontSize: 11,
            color: '#69768B',
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          }}>
            {identity.account}
          </code>
        </div>

        {/* Chips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, alignItems: 'flex-end', flexShrink: 0 }}>
          {/* Privilege chip — red gradient */}
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11.5,
            fontWeight: 700,
            color: '#fff',
            background: 'linear-gradient(120deg, #d83a30, #b3271f)',
            borderRadius: 7,
            padding: '5px 11px',
            whiteSpace: 'nowrap',
          }}>
            <Shield size={12} />
            {identity.privilege}
          </span>
          {/* MFA chip — amber */}
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11,
            fontWeight: 600,
            color: '#9A6207',
            background: '#FBF1DD',
            border: '1px solid #EFD8AC',
            borderRadius: 7,
            padding: '4px 10px',
            whiteSpace: 'nowrap',
          }}>
            <AlertTriangle size={11} />
            {identity.mfa}
          </span>
        </div>
      </div>
    </div>
  );
}

function SystemsSection() {
  return (
    <div>
      <SectionLabel icon={Network}>Affected systems</SectionLabel>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12,
      }}>
        {systems.map((s) => (
          <div
            key={s.id}
            style={{
              border: s.phi ? '1px solid #f3c9c5' : '1px solid #E6E9EF',
              borderTop: '3px solid #C0271F',
              borderRadius: 11,
              padding: '13px 14px',
              background: s.phi ? '#fdf6f5' : '#fff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
              <code style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#101B2D',
                background: '#f1f3f7',
                borderRadius: 6,
                padding: '3px 8px',
                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
              }}>
                {s.id}
              </code>
              <span style={{
                fontSize: 10,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '.04em',
                color: '#C0271F',
                background: '#FCEBEA',
                border: '1px solid #F3C9C5',
                borderRadius: 5,
                padding: '2px 7px',
                whiteSpace: 'nowrap',
              }}>
                {s.crit}
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: '#33415A', lineHeight: 1.4, marginBottom: 4 }}>
              {s.label}
            </div>
            <div style={{ fontSize: 11, color: '#69768B' }}>
              {s.note}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LogSection() {
  return (
    <div>
      <SectionLabel icon={FileText}>Sample log / pattern snippets</SectionLabel>
      <div style={{
        border: '1px solid #1e2a3d',
        borderRadius: 11,
        overflow: 'hidden',
        background: '#0e1828',
      }}>
        {/* Log chrome header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '9px 13px',
          background: '#16243b',
          borderBottom: '1px solid #24344f',
        }}>
          <span style={{ display: 'flex', gap: 5 }}>
            {[0, 1, 2].map((i) => (
              <i key={i} style={{ width: 9, height: 9, borderRadius: '50%', background: '#3a4b66', display: 'block' }} />
            ))}
          </span>
          <span style={{
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            fontSize: 11,
            color: '#9fb0c6',
          }}>
            ad-auth · corp-dc01 · 2026-05-12
          </span>
          <span style={{ marginLeft: 'auto' }}>
            <span style={{
              fontSize: 9.5,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '.05em',
              color: '#f0a59c',
              background: '#3a1f1c',
              border: '1px solid #5a2a26',
              borderRadius: 5,
              padding: '2px 8px',
            }}>
              anomalous
            </span>
          </span>
        </div>

        {/* Log lines */}
        <pre style={{ margin: 0, padding: '12px 0', overflowX: 'auto' }}>
          {logLines.map((ln, i) => {
            const hot = HOT_RE.test(ln);
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: 12,
                  fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                  fontSize: 11,
                  lineHeight: 1.7,
                  color: hot ? '#f0c3bd' : '#aeb9c9',
                  padding: '1px 14px',
                  background: hot ? 'rgba(224, 86, 75, 0.10)' : 'transparent',
                  whiteSpace: 'pre',
                }}
              >
                <span style={{ color: '#56627a', flexShrink: 0, userSelect: 'none' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {ln}
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}

function ImpactSection() {
  return (
    <div>
      <SectionLabel icon={AlertTriangle}>Potential impact</SectionLabel>
      <div style={{
        fontSize: 13.5,
        color: '#101B2D',
        lineHeight: 1.55,
        background: '#fdf6f5',
        border: '1px solid #f3c9c5',
        borderLeft: '3px solid #C0271F',
        borderRadius: 9,
        padding: '13px 15px',
        fontWeight: 500,
      }}>
        {impact}
      </div>
    </div>
  );
}

function TimelineSection() {
  return (
    <div>
      <SectionLabel icon={Clock}>Breach timeline</SectionLabel>
      <div style={{ display: 'flex', alignItems: 'stretch' }}>
        {timeline.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'stretch', flex: 1, minWidth: 0 }}>
            {/* Node */}
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              {/* Dot */}
              <div style={{ position: 'relative', marginBottom: 9 }}>
                <div style={{
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  background: p.state === 'now' ? '#b3271f' : '#fff',
                  border: '2.5px solid #b3271f',
                }} />
                {p.state === 'now' && (
                  <span style={{
                    position: 'absolute',
                    inset: -5,
                    borderRadius: '50%',
                    border: '2px solid #b3271f',
                    animation: 'pulse 2s infinite',
                  }} />
                )}
              </div>

              {/* T label */}
              <div style={{
                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                fontSize: 12,
                fontWeight: 700,
                color: '#101B2D',
                display: 'flex',
                alignItems: 'center',
                gap: 7,
              }}>
                {p.t}
                {p.state === 'now' && (
                  <span style={{
                    fontSize: 9,
                    fontWeight: 700,
                    color: '#fff',
                    background: '#b3271f',
                    borderRadius: 4,
                    padding: '1px 5px',
                    letterSpacing: '.04em',
                  }}>
                    NOW
                  </span>
                )}
              </div>

              {/* Label */}
              <div style={{ fontSize: 12.5, fontWeight: 600, color: '#101B2D', margin: '3px 0 3px' }}>
                {p.label}
              </div>

              {/* Sub */}
              <div style={{ fontSize: 11, color: '#69768B', lineHeight: 1.4, paddingRight: 16 }}>
                {p.sub}
              </div>
            </div>

            {/* Connector — render after each node except the last */}
            {i < timeline.length - 1 && (
              <div style={{
                flexShrink: 0,
                width: 28,
                height: 2,
                background: 'linear-gradient(90deg, #e0b4af, #cdd4df)',
                marginTop: 6,
                alignSelf: 'flex-start',
              }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Trigger() {
  const { setCopilotState } = useCopilot();

  useEffect(() => {
    setCopilotState({
      cards: copilot.cards,
      context: 'Trigger',
      previewLabel: copilot.previewLabel,
      previewCount: copilot.previewCount,
    });
    return () => {
      setCopilotState({
        cards: defaultCopilot.cards,
        context: 'Dashboard',
        previewLabel: defaultCopilot.previewLabel,
        previewCount: defaultCopilot.previewCount,
      });
    };
  }, []);

  return (
    <div>
      {/* Page head */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 22,
        gap: 16,
      }}>
        <div>
          <div style={{
            fontSize: 11,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.13em',
            color: '#69768B',
            marginBottom: 4,
          }}>
            CRIT1 Inbox · incoming signal
          </div>
          <h1 style={{
            fontSize: 27,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: '#101B2D',
            margin: '0 0 6px',
          }}>
            Trigger Signal Package
          </h1>
          <p style={{ fontSize: 13.5, color: '#69768B', margin: 0 }}>
            Received from the SOC · evaluate and decide whether to declare an incident.
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginTop: 4 }}>
          <button style={{
            height: 38,
            padding: '0 16px',
            border: '1px solid #D9DEE7',
            borderRadius: 9,
            background: '#fff',
            fontSize: 13,
            fontWeight: 600,
            color: '#33415A',
            cursor: 'pointer',
          }}>
            Dismiss
          </button>
          <button style={{
            height: 38,
            padding: '0 16px',
            border: 'none',
            borderRadius: 9,
            background: '#DD7A36',
            fontSize: 13,
            fontWeight: 600,
            color: '#fff',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
          }}>
            <ArrowRight size={15} strokeWidth={2} />
            Declare incident
          </button>
        </div>
      </div>

      {/* Main package card */}
      <section style={{
        background: '#fff',
        border: '1px solid #E6E9EF',
        borderLeft: '4px solid #b3271f',
        borderRadius: 14,
        boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        overflow: 'hidden',
      }}>
        <PackageHeader />

        <div style={{
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}>
          <IdentitySection />
          <SystemsSection />
          <LogSection />
          <ImpactSection />
          <TimelineSection />
        </div>
      </section>

      <div style={{ height: 24 }} />
    </div>
  );
}
