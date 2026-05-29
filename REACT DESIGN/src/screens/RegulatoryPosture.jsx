import { useEffect } from 'react';
import { Shield, Check, AlertTriangle, FileText, ArrowRight, Plus, Network, BookOpen } from 'lucide-react';
import { regulatory } from '../data';
import { by } from '../data';
import { useTicker } from '../lib/time';
import { useCopilot } from '../components/Layout';
import Avatar from '../components/Avatar';

const { reports, STATUS, copilot } = regulatory;

function rgTone(sec) {
  if (sec < 4 * 3600) return {
    c: '#C0271F', bg: '#2a1614', ring: '#C0271F', chip: 'Critical — under 4h',
  };
  if (sec < 24 * 3600) return {
    c: '#E0A33A', bg: '#241d12', ring: '#E0A33A', chip: 'Approaching — under 24h',
  };
  return {
    c: '#3a9466', bg: '#0e2018', ring: '#3a9466', chip: 'On track',
  };
}

const KIND_STYLE = {
  fact:       { c: '#1F7A4D', bg: '#E7F4ED' },
  decision:   { c: '#2563CE', bg: '#E8EFFC' },
  speculation:{ c: '#9A6207', bg: '#FBF1DD' },
};

function KindTag({ kind, link }) {
  const m = KIND_STYLE[kind] || KIND_STYLE.fact;
  return (
    <span style={{
      display: 'inline-flex', alignSelf: 'flex-start',
      fontSize: 10, fontWeight: 700, fontFamily: 'IBM Plex Mono, monospace',
      padding: '2px 7px', borderRadius: 5,
      color: m.c, background: m.bg,
      letterSpacing: '.01em',
    }}>
      {link}
    </span>
  );
}

function ReportCard({ r }) {
  const sec = useTicker(r.secondsLeft, -1);
  const tone = rgTone(sec);
  const st = STATUS[r.status] || STATUS['not-started'];

  let parts;
  if (r.displayMode === 'days') {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    parts = [['DAYS', d], ['HRS', h], ['MIN', m]];
  } else {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    parts = [['HRS', h], ['MIN', m], ['SEC', s]];
  }

  const owner = by(r.owner);

  return (
    <section style={{
      background: '#fff',
      borderRadius: 14,
      border: '1px solid #E6E9EF',
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        gap: 14, padding: '18px 20px 14px',
      }}>
        <div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '.08em', color: '#69768B',
          }}>
            <Shield size={13} style={{ color: '#DD7A36' }} />
            CISA · CIRCIA
          </div>
          <h2 style={{
            fontSize: 20, fontWeight: 700, letterSpacing: '-.02em',
            margin: '6px 0 3px', color: '#101B2D',
          }}>
            {r.name}
          </h2>
          <div style={{ fontSize: 12, color: '#69768B' }}>{r.regClock}</div>
        </div>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '4px 10px', borderRadius: 7,
          background: st.bg, color: st.c, borderColor: st.b,
          border: '1px solid', fontSize: 11, fontWeight: 700,
          whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          {st.check
            ? <Check size={12} strokeWidth={2.4} />
            : <span style={{ width: 7, height: 7, borderRadius: '50%', background: st.c }} />}
          {st.label}
        </span>
      </div>

      {/* Big countdown */}
      <div style={{
        margin: '0 20px', borderRadius: 14,
        padding: '18px 20px 16px', textAlign: 'center',
        position: 'relative', overflow: 'hidden',
        background: tone.bg,
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          fontSize: 11, fontWeight: 700, padding: '4px 11px',
          borderRadius: 20, border: `1px solid ${tone.c}55`,
          background: 'rgba(255,255,255,.07)', marginBottom: 12,
          color: tone.c,
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%', background: tone.c,
            animation: 'pulse 2.4s infinite',
          }} />
          {tone.chip}
        </div>
        <div style={{
          display: 'flex', alignItems: 'flex-start',
          justifyContent: 'center', gap: 10,
        }}>
          {parts.map(([lbl, val], i) => (
            <div key={lbl} style={{ display: 'contents' }}>
              {i > 0 && (
                <span style={{
                  fontSize: 40, fontWeight: 500, color: '#56627a',
                  fontFamily: 'IBM Plex Mono, monospace', lineHeight: 1, marginTop: 2,
                }}>:</span>
              )}
              <div style={{
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: 4, minWidth: 62,
              }}>
                <span style={{
                  fontSize: 52, fontWeight: 600,
                  fontFamily: 'IBM Plex Mono, monospace',
                  lineHeight: .9, letterSpacing: '-.01em',
                  fontVariantNumeric: 'tabular-nums',
                  color: tone.c,
                }}>
                  {String(val).padStart(2, '0')}
                </span>
                <span style={{
                  fontSize: 10, fontWeight: 700,
                  letterSpacing: '.16em', color: '#8a98ad',
                }}>
                  {lbl}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11.5, color: '#8a98ad', marginTop: 13 }}>
          until {r.name} is due
        </div>
      </div>

      {/* Owner */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 11,
        padding: '15px 20px', marginTop: 16,
        borderTop: '1px solid #E6E9EF', borderBottom: '1px solid #E6E9EF',
        background: '#fafbfc',
      }}>
        <span style={{
          fontSize: 10, textTransform: 'uppercase', letterSpacing: '.12em',
          color: '#9AA6B8', fontWeight: 700, marginRight: 2,
        }}>
          Owner
        </span>
        <Avatar personId={r.owner} size={28} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D', lineHeight: 1.3 }}>
            {owner?.name}
          </div>
          <div style={{ fontSize: 11, color: '#69768B', lineHeight: 1.3 }}>
            {owner?.role}
          </div>
        </div>
        <button style={{
          marginLeft: 'auto', padding: '5px 12px', borderRadius: 7,
          border: '1px solid #E6E9EF', background: '#fff',
          fontSize: 12, fontWeight: 600, color: '#33415A', cursor: 'pointer',
        }}>
          Reassign
        </button>
      </div>

      {/* What the regulation requires */}
      <div style={{ padding: '15px 20px', borderBottom: '1px solid #E6E9EF' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em',
          color: '#69768B', fontWeight: 700, marginBottom: 10,
        }}>
          What the regulation requires
        </div>
        <p style={{
          fontSize: 12.5, color: '#33415A', lineHeight: 1.55,
          margin: '0 0 8px', textWrap: 'pretty',
        }}>
          {r.requires}
        </p>
        <div style={{
          fontSize: 11, color: '#9AA6B8',
          fontFamily: 'IBM Plex Mono, monospace',
        }}>
          {r.authority}
        </div>
      </div>

      {/* Two-col: known / missing */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr',
      }}>
        <div style={{
          padding: '15px 20px', borderBottom: '1px solid #E6E9EF',
          borderRight: '1px solid #E6E9EF',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 7,
            fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em',
            color: '#69768B', fontWeight: 700, marginBottom: 10,
          }}>
            <Check size={13} strokeWidth={2.4} style={{ color: '#1F7A4D' }} />
            What we know so far
          </div>
          <ul style={{
            listStyle: 'none', margin: 0, padding: 0,
            display: 'flex', flexDirection: 'column', gap: 9,
          }}>
            {r.known.map((k, i) => (
              <li key={i} style={{
                display: 'flex', flexDirection: 'column', gap: 5,
                fontSize: 12, color: '#33415A', lineHeight: 1.45,
                paddingLeft: 18, position: 'relative',
              }}>
                <span style={{
                  position: 'absolute', left: 2, top: 6,
                  width: 7, height: 7, borderRadius: '50%', background: '#1F7A4D',
                }} />
                <span>{k.text}</span>
                <KindTag kind={k.kind} link={k.link} />
              </li>
            ))}
          </ul>
        </div>
        <div style={{
          padding: '15px 20px', borderBottom: '1px solid #E6E9EF',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 7,
            fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em',
            color: '#69768B', fontWeight: 700, marginBottom: 10,
          }}>
            <AlertTriangle size={13} style={{ color: '#9A6207' }} />
            What's missing
          </div>
          <ul style={{
            listStyle: 'none', margin: 0, padding: 0,
            display: 'flex', flexDirection: 'column', gap: 9,
          }}>
            {r.missing.map((m, i) => (
              <li key={i} style={{
                display: 'flex', flexDirection: 'column', gap: 5,
                fontSize: 12, color: '#33415A', lineHeight: 1.45,
                paddingLeft: 18, position: 'relative',
              }}>
                <span style={{
                  position: 'absolute', left: 2, top: 4,
                  width: 9, height: 9, borderRadius: '50%',
                  border: '1.6px dashed #9A6207', background: 'transparent',
                }} />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Draft preview */}
      <div style={{ padding: '15px 20px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em',
          color: '#69768B', fontWeight: 700, marginBottom: 10,
        }}>
          Draft preview
          {r.draft.length === 0 && (
            <span style={{
              marginLeft: 'auto', fontSize: 10, fontWeight: 700,
              color: '#9AA6B8', background: '#eef1f5', borderRadius: 5,
              padding: '2px 8px', textTransform: 'none', letterSpacing: 0,
            }}>
              Not started
            </span>
          )}
        </div>
        {r.draft.length > 0 ? (
          <div style={{ position: 'relative' }}>
            <div style={{
              background: '#fcfcfd', border: '1px solid #E6E9EF',
              borderRadius: 11, padding: '14px 15px 0',
              maxHeight: 230, overflow: 'hidden', position: 'relative',
            }}>
              {r.draft.map((d, i) => (
                <div key={i} style={{ marginBottom: 13 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 700, color: '#101B2D',
                    marginBottom: 4, fontFamily: 'IBM Plex Mono, monospace',
                  }}>
                    {d.h}
                  </div>
                  <p style={{
                    fontSize: 11.5, color: '#33415A', lineHeight: 1.55, margin: 0,
                    textWrap: 'pretty',
                  }}>
                    {d.p}
                  </p>
                </div>
              ))}
              {/* Fade overlay */}
              <div style={{
                position: 'absolute', left: 0, right: 0, bottom: 38,
                height: 60,
                background: 'linear-gradient(rgba(252,252,253,0), #fcfcfd)',
                pointerEvents: 'none',
              }} />
              {/* Open full draft button */}
              <button style={{
                position: 'relative', width: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 6, height: 42, fontSize: 12, fontWeight: 600,
                color: '#B85F22', borderTop: '1px solid #E6E9EF',
                background: '#fcfcfd', cursor: 'pointer', border: 'none',
                borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: '#E6E9EF',
              }}>
                Open full draft <ArrowRight size={13} strokeWidth={2} />
              </button>
            </div>
          </div>
        ) : (
          <div style={{
            background: '#fcfcfd', border: '1px solid #E6E9EF',
            borderRadius: 11, padding: '24px 18px',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', textAlign: 'center', gap: 7,
          }}>
            <div style={{
              width: 42, height: 42, borderRadius: 11,
              background: '#eef1f5', color: '#9AA6B8',
              display: 'grid', placeItems: 'center',
            }}>
              <FileText size={20} />
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#33415A' }}>
              No draft yet
            </div>
            <div style={{
              fontSize: 11.5, color: '#69768B', lineHeight: 1.45,
              maxWidth: '34ch', marginBottom: 6,
            }}>
              Begins once the initial report is filed and forensics conclude.
            </div>
            <button style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 13px', borderRadius: 7,
              border: '1px solid #E6E9EF', background: '#fff',
              fontSize: 12, fontWeight: 600, color: '#33415A', cursor: 'pointer',
            }}>
              <Plus size={13} strokeWidth={2.2} /> Start draft
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default function RegulatoryPosture() {
  const { setCopilotState } = useCopilot();

  useEffect(() => {
    setCopilotState({
      cards: copilot.cards,
      context: 'Regulatory Posture',
      previewLabel: copilot.previewLabel,
      previewCount: copilot.previewCount,
    });
    return () => setCopilotState(null);
  }, []);

  return (
    <div style={{ padding: '26px 30px 8px' }}>
      {/* Page head */}
      <div style={{
        display: 'flex', alignItems: 'flex-start',
        justifyContent: 'space-between', gap: 16, marginBottom: 24,
      }}>
        <div>
          <div style={{
            fontSize: 11, fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '.13em', color: '#69768B', marginBottom: 6,
          }}>
            Regulatory posture · CISA
          </div>
          <h1 style={{
            fontSize: 27, fontWeight: 700, letterSpacing: '-.02em',
            color: '#101B2D', margin: 0, lineHeight: 1.15,
          }}>
            Regulatory Posture
          </h1>
          <p style={{
            fontSize: 13.5, color: '#69768B', margin: '6px 0 0', lineHeight: 1.45,
          }}>
            The two CISA reporting obligations for CRIT-2026-0147 — concrete clocks, named owners, and live drafts.{' '}
            HIPAA notifications live on the Stakeholder Impact Map.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0, paddingTop: 4 }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            padding: '7px 14px', borderRadius: 9,
            border: '1px solid #E6E9EF', background: '#fff',
            fontSize: 13, fontWeight: 600, color: '#33415A', cursor: 'pointer',
          }}>
            <Network size={15} /> HIPAA on Impact Map
          </button>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            padding: '7px 14px', borderRadius: 9,
            border: 'none', background: '#162338',
            fontSize: 13, fontWeight: 600, color: '#fff', cursor: 'pointer',
          }}>
            <BookOpen size={15} /> Decision Log
          </button>
        </div>
      </div>

      {/* Report cards grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))',
        gap: 18,
        alignItems: 'start',
      }}>
        {reports.map((r) => (
          <ReportCard key={r.id} r={r} />
        ))}
      </div>

      <div style={{ height: 24 }} />
    </div>
  );
}
