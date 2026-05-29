import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Check, Sparkles, Radio, Network, MessageSquare, BookOpen, ListChecks, Clock, ArrowRight, UserCog, AlertTriangle } from 'lucide-react';
import { assessment } from '../data';

const { tiers, categories, playbook, cascade } = assessment;

const IA_TONE = {
  bad:  { c: '#C0271F', bg: '#FCEBEA', border: '#F3C9C5' },
  warn: { c: '#9A6207', bg: '#FBF1DD', border: '#EFD8AC' },
  info: { c: '#2563CE', bg: '#E8EFFC', border: '#C7D8F4' },
};

const CASCADE_ICON = {
  radio:   Radio,
  shield:  Shield,
  exec:    UserCog,
  message: MessageSquare,
  tasks:   ListChecks,
  network: Network,
  clock:   Clock,
};

function TierCard({ t, selected, onSelect, locked }) {
  const tn = IA_TONE[t.tone];
  return (
    <button
      onClick={() => !locked && onSelect(t.id)}
      style={{
        position: 'relative',
        background: '#fff',
        border: selected ? `1.5px solid ${tn.c}` : '1.5px solid #E6E9EF',
        borderRadius: 12,
        padding: '18px 18px 16px',
        textAlign: 'left',
        cursor: locked ? 'default' : 'pointer',
        flex: 1,
        minWidth: 0,
        boxShadow: selected ? `0 0 0 2px ${tn.c}` : '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        transition: 'all .15s',
        overflow: 'hidden',
      }}
    >
      {/* colored left bar */}
      <span style={{
        position: 'absolute',
        left: 0, top: 0, bottom: 0,
        width: 4,
        background: tn.c,
        borderRadius: '12px 0 0 12px',
      }} />

      {/* Recommended chip */}
      {t.recommended && (
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontSize: 10.5,
          fontWeight: 700,
          color: '#6A5BD0',
          background: '#F2EFFC',
          border: '1px solid #DDD6F6',
          borderRadius: 6,
          padding: '3px 8px',
          marginBottom: 12,
          letterSpacing: '.02em',
        }}>
          <Sparkles size={10} />
          Co-pilot recommended
        </div>
      )}
      {!t.recommended && <div style={{ height: t.recommended ? 0 : 28 }} />}

      {/* Tier head */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: tn.c,
          flexShrink: 0,
        }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: '#101B2D' }}>{t.label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: tn.c }}>{t.name}</span>
        {/* Radio button */}
        <span style={{
          marginLeft: 'auto',
          width: 18,
          height: 18,
          borderRadius: '50%',
          border: selected ? `2px solid ${tn.c}` : '2px solid #D9DEE7',
          background: selected ? tn.c : '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'all .15s',
        }}>
          {selected && <Check size={11} color="#fff" strokeWidth={3} />}
        </span>
      </div>

      {/* Description */}
      <div style={{
        fontSize: 12.5,
        color: '#69768B',
        lineHeight: 1.5,
      }}>
        {t.desc}
      </div>
    </button>
  );
}

function CascadeRow({ step, visible }) {
  const Icon = CASCADE_ICON[step.icon] || Shield;
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '9px 0',
      borderBottom: '1px solid #F0F2F6',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(6px)',
      transition: 'opacity .22s ease, transform .22s ease',
    }}>
      {/* Check icon */}
      <span style={{
        width: 20,
        height: 20,
        borderRadius: '50%',
        background: visible ? '#E7F4ED' : '#F4F6F9',
        border: `1.5px solid ${visible ? '#1F7A4D' : '#E6E9EF'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        transition: 'all .22s ease',
      }}>
        {visible && <Check size={11} color="#1F7A4D" strokeWidth={3} />}
      </span>
      {/* Step icon */}
      <span style={{
        width: 28,
        height: 28,
        borderRadius: 8,
        background: '#F4F6F9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={14} color="#69768B" />
      </span>
      {/* Text */}
      <span style={{ fontSize: 13.5, color: '#101B2D', fontWeight: 500, flex: 1 }}>
        {step.text}
      </span>
      {/* Detail */}
      {step.detail && (
        <span style={{
          fontSize: 11.5,
          color: '#69768B',
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          background: '#F4F6F9',
          borderRadius: 5,
          padding: '2px 7px',
        }}>
          {step.detail}
        </span>
      )}
    </div>
  );
}

export default function InitialAssessment() {
  const navigate = useNavigate();
  const [selectedTier, setSelectedTier] = useState(1);
  const [confirmed, setConfirmed] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!confirmed) return;
    setShown(0);
    let n = 0;
    const iv = setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= cascade.length) clearInterval(iv);
    }, 330);
    return () => clearInterval(iv);
  }, [confirmed]);

  const done = shown >= cascade.length;
  const selTier = tiers.find((t) => t.id === selectedTier);

  function handleConfirm() {
    setConfirmed(true);
  }

  function handleReplay() {
    setConfirmed(false);
    setShown(0);
    setTimeout(() => setConfirmed(true), 60);
  }

  return (
    <div style={{ padding: '26px 30px 24px', minHeight: '100%', boxSizing: 'border-box' }}>
      {/* Page head */}
      <div style={{ marginBottom: 24 }}>
        <div style={{
          fontSize: 11,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '.13em',
          color: '#69768B',
          marginBottom: 5,
        }}>
          Incident setup · Crisis Manager + CISO
        </div>
        <h1 style={{
          fontSize: 27,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: '#101B2D',
          margin: 0,
          marginBottom: 5,
        }}>
          Initial Assessment
        </h1>
        <p style={{ fontSize: 13.5, color: '#69768B', margin: 0 }}>
          Set the initial severity and category, then spin up the crisis workspace.
        </p>
      </div>

      {/* Selector card */}
      <section style={{
        background: '#fff',
        borderRadius: 14,
        border: '1px solid #E6E9EF',
        boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
        marginBottom: 20,
        overflow: 'hidden',
        opacity: confirmed ? 0.72 : 1,
        transition: 'opacity .2s',
      }}>
        {/* Severity tier */}
        <div style={{ padding: '18px 22px 16px' }}>
          <div style={{
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '.1em',
            color: '#69768B',
            marginBottom: 14,
          }}>
            Severity tier
          </div>
          <div style={{ display: 'flex', gap: 14 }}>
            {tiers.map((t) => (
              <TierCard
                key={t.id}
                t={t}
                selected={selectedTier === t.id}
                onSelect={setSelectedTier}
                locked={confirmed}
              />
            ))}
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid #E6E9EF' }} />

        {/* Incident categories */}
        <div style={{ padding: '16px 22px' }}>
          <div style={{
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '.1em',
            color: '#69768B',
            marginBottom: 12,
          }}>
            Incident categories · {selTier.label}
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 8,
            marginBottom: 12,
          }}>
            {categories.map((cat, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '8px 12px',
                borderRadius: 8,
                border: `1px solid ${cat.checked ? '#BFE3CE' : '#E6E9EF'}`,
                background: cat.checked ? '#E7F4ED' : '#FAFBFC',
              }}>
                <span style={{
                  width: 17,
                  height: 17,
                  borderRadius: 4,
                  border: `1.5px solid ${cat.checked ? '#1F7A4D' : '#D9DEE7'}`,
                  background: cat.checked ? '#1F7A4D' : '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {cat.checked && <Check size={10} color="#fff" strokeWidth={3} />}
                </span>
                <span style={{ fontSize: 13, color: cat.checked ? '#101B2D' : '#69768B', fontWeight: cat.checked ? 500 : 400 }}>
                  {cat.label}
                </span>
              </div>
            ))}
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11.5,
            color: '#9AA6B8',
            fontStyle: 'italic',
          }}>
            <AlertTriangle size={12} color="#9AA6B8" />
            Severity configuration is customer-editable in production — display only in this prototype.
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid #E6E9EF' }} />

        {/* Playbook + Confirm button */}
        <div style={{
          padding: '16px 22px',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
        }}>
          {/* Matched playbook */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flex: 1,
          }}>
            <span style={{
              width: 36,
              height: 36,
              borderRadius: 9,
              background: '#E8EFFC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Shield size={17} color="#2563CE" />
            </span>
            <div>
              <div style={{
                fontSize: 10.5,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '.1em',
                color: '#9AA6B8',
                marginBottom: 2,
              }}>
                Matched playbook
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: '#101B2D' }}>
                {playbook}
              </div>
            </div>
          </div>

          {/* Confirm button */}
          <button
            onClick={handleConfirm}
            disabled={confirmed}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              borderRadius: 9,
              background: confirmed ? '#9AA6B8' : '#DD7A36',
              color: '#fff',
              border: 'none',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: confirmed ? 'not-allowed' : 'pointer',
              letterSpacing: '-.01em',
              transition: 'background .15s',
              whiteSpace: 'nowrap',
            }}
          >
            {confirmed
              ? <><Check size={15} strokeWidth={2.4} /> Confirmed</>
              : <>Confirm and spin up War Room <ArrowRight size={15} strokeWidth={2} /></>
            }
          </button>
        </div>
      </section>

      {/* Cascade card */}
      {confirmed && (
        <section style={{
          background: '#fff',
          borderRadius: 14,
          border: '1px solid #E6E9EF',
          boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 22px',
            borderBottom: '1px solid #E6E9EF',
            background: '#fafbfd',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 14.5,
              fontWeight: 700,
              color: '#101B2D',
            }}>
              {done ? (
                <>
                  <span style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#1F7A4D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <Check size={14} color="#fff" strokeWidth={3} />
                  </span>
                  Crisis workspace ready
                </>
              ) : (
                <>
                  <span style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    border: '2.5px solid #DD7A36',
                    borderTopColor: 'transparent',
                    animation: 'spin 0.8s linear infinite',
                    flexShrink: 0,
                  }} />
                  Spinning up the crisis workspace…
                </>
              )}
            </div>
            <span style={{
              fontSize: 13,
              fontWeight: 600,
              color: '#69768B',
              fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            }}>
              {Math.min(shown, cascade.length)} / {cascade.length}
            </span>
          </div>

          {/* Steps list */}
          <div style={{ padding: '8px 22px 4px' }}>
            {cascade.map((step, i) => (
              <CascadeRow key={i} step={step} visible={i < shown} />
            ))}
          </div>

          {/* Footer actions when done */}
          {done && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '16px 22px',
              borderTop: '1px solid #E6E9EF',
              background: '#fafbfd',
            }}>
              <button
                onClick={handleReplay}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 16px',
                  borderRadius: 9,
                  border: '1px solid #E6E9EF',
                  background: '#fff',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#33415A',
                  cursor: 'pointer',
                }}
              >
                <Radio size={13} />
                Replay
              </button>
              <button
                onClick={() => navigate('/war-room')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 20px',
                  borderRadius: 9,
                  background: '#DD7A36',
                  color: '#fff',
                  border: 'none',
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  letterSpacing: '-.01em',
                }}
              >
                Enter War Room
                <ArrowRight size={16} strokeWidth={2.2} />
              </button>
            </div>
          )}
        </section>
      )}

      <div style={{ height: 24 }} />

      {/* Spinner keyframes injected inline */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
