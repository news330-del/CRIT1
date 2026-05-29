import { useState, useEffect, useRef } from 'react';
import { Search, FileText, BookOpen, ChevronDown, MessageSquare, Calendar, Sparkles, BookMarked } from 'lucide-react';
import { comms } from '../data';
import { FACT } from '../lib/tokens';
import { useCopilot } from '../components/Layout';
import { copilot as defaultCopilot, by } from '../data';
import Avatar from '../components/Avatar';
import ClassifierChip from '../components/ClassifierChip';

const CLASS_ORDER = ["fact", "speculation", "unverified", "decision"];

// border colors for classification chips (not in shared FACT tokens)
const FACT_BORDER = {
  fact:        "#BFE3CE",
  speculation: "#EFD8AC",
  unverified:  "#D7DEE9",
  decision:    "#C7D8F4",
};

// Compute message counts per classification (exclude consistency entries)
function computeCounts(threads) {
  const counts = { all: 0, fact: 0, speculation: 0, unverified: 0, decision: 0 };
  threads.forEach((t) =>
    t.messages.forEach((m) => {
      if (m.consistency) return;
      counts.all++;
      counts[m.fact] = (counts[m.fact] || 0) + 1;
    })
  );
  return counts;
}

// ---- Dropdown select (visual with open/close) ----
function Select({ label, options }) {
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState(options[0]);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '6px 10px', background: '#fff', border: '1px solid #E6E9EF',
          borderRadius: 9, fontSize: 12.5, color: '#33415A', cursor: 'pointer',
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ color: '#9AA6B8', fontSize: 12 }}>{label}:</span>
        {val === options[0] ? <span style={{ color: '#69768B' }}>All</span> : val}
        <ChevronDown size={13} color="#9AA6B8" />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 100,
          background: '#fff', border: '1px solid #E6E9EF', borderRadius: 9,
          boxShadow: '0 8px 30px rgba(16,27,45,.10)', minWidth: 170, overflow: 'hidden',
        }}>
          {options.map((o) => (
            <button
              key={o}
              onMouseDown={() => { setVal(o); setOpen(false); }}
              style={{
                display: 'block', width: '100%', textAlign: 'left', padding: '7px 12px',
                border: 'none', background: o === val ? '#F4F6F9' : 'transparent',
                fontSize: 12.5, color: '#33415A', cursor: 'pointer',
              }}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Contributor select ----
function ContributorSelect() {
  const contributors = ["All", "priya", "tom", "aisha", "carlos", "robert", "dana", "sarah"];
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState("All");
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const label = val === "All" ? "All" : by(val)?.name.split(" ")[0] ?? val;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '6px 10px', background: '#fff', border: '1px solid #E6E9EF',
          borderRadius: 9, fontSize: 12.5, color: '#33415A', cursor: 'pointer',
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ color: '#9AA6B8', fontSize: 12 }}>Contributor:</span>
        <span style={{ color: val === "All" ? '#69768B' : '#101B2D' }}>{label}</span>
        <ChevronDown size={13} color="#9AA6B8" />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 100,
          background: '#fff', border: '1px solid #E6E9EF', borderRadius: 9,
          boxShadow: '0 8px 30px rgba(16,27,45,.10)', minWidth: 190, overflow: 'hidden',
        }}>
          {contributors.map((id) => (
            <button
              key={id}
              onMouseDown={() => { setVal(id); setOpen(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                textAlign: 'left', padding: '7px 12px',
                border: 'none', background: id === val ? '#F4F6F9' : 'transparent',
                fontSize: 12.5, color: '#33415A', cursor: 'pointer',
              }}
            >
              {id === "All" ? (
                <span style={{ color: '#69768B' }}>All contributors</span>
              ) : (
                <>
                  <Avatar personId={id} size={20} />
                  {by(id)?.name ?? id}
                </>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Filter bar card ----
function FilterBar({ activeClass, onFilter, counts }) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #E6E9EF', borderRadius: 14,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 11, marginBottom: 20,
    }}>
      {/* search + dropdowns row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 220px',
          padding: '6px 12px', background: '#F4F6F9', border: '1px solid #E6E9EF',
          borderRadius: 9,
        }}>
          <Search size={15} color="#9AA6B8" />
          <input
            placeholder="Search messages…"
            style={{
              border: 'none', background: 'transparent', outline: 'none',
              fontSize: 13, color: '#101B2D', width: '100%',
            }}
          />
        </div>
        <Select label="Date" options={comms.dates} />
        <Select label="Channel" options={comms.channels} />
        <ContributorSelect />
      </div>

      {/* classification filter row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        {["all", ...CLASS_ORDER].map((k) => {
          const def = k === "all" ? null : FACT[k];
          const isActive = activeClass === k;
          return (
            <button
              key={k}
              onClick={() => onFilter(k)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '5px 11px', borderRadius: 7, fontSize: 12, fontWeight: 600,
                cursor: 'pointer', whiteSpace: 'nowrap',
                border: isActive
                  ? `1.5px solid ${def ? FACT_BORDER[k] : '#162338'}`
                  : '1.5px solid #E6E9EF',
                background: isActive
                  ? (def ? def.bg : '#162338')
                  : '#F4F6F9',
                color: isActive
                  ? (def ? def.c : '#fff')
                  : '#69768B',
                transition: 'all .12s',
              }}
            >
              {def && isActive && (
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: def.c, flexShrink: 0 }} />
              )}
              {k === "all" ? "All" : def.label}
              <span style={{
                fontSize: 11, fontWeight: 700, opacity: .75,
                background: isActive ? 'rgba(0,0,0,.08)' : '#E6E9EF',
                color: isActive ? 'inherit' : '#69768B',
                borderRadius: 4, padding: '1px 5px',
              }}>
                {counts[k]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---- Highlight a word in a quote with a colored background ----
function HighlightedQuote({ text, word, tone }) {
  if (!word || !text.includes(word)) return <>{text}</>;
  const parts = text.split(word);
  const bg = tone === 'warn' ? '#FBF1DD' : '#FCEBEA';
  const color = tone === 'warn' ? '#9A6207' : '#C0271F';
  return (
    <>
      {parts[0]}
      <mark style={{ background: bg, color, padding: '0 2px', borderRadius: 3, fontStyle: 'normal' }}>{word}</mark>
      {parts.slice(1).join(word)}
    </>
  );
}

// ---- Consistency callout (AI co-pilot flag) ----
function ConsistencyCallout({ c }) {
  return (
    <div style={{
      background: '#F2EFFC', border: '1px solid #DDD6F6', borderRadius: 10,
      padding: '12px 14px', margin: '10px 0',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7, flexWrap: 'wrap' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 24, height: 24, borderRadius: 6, background: '#6A5BD0',
        }}>
          <Sparkles size={13} color="#fff" />
        </span>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: '#33415A' }}>{c.title}</span>
        <span style={{
          fontSize: 10.5, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase',
          background: '#6A5BD0', color: '#fff', borderRadius: 4, padding: '2px 7px',
        }}>
          Co-pilot flag
        </span>
        <span style={{ marginLeft: 'auto', fontSize: 11.5, color: '#9AA6B8', fontFamily: '"IBM Plex Mono", monospace' }}>
          {c.time}
        </span>
      </div>
      <p style={{ fontSize: 12.5, color: '#33415A', margin: '0 0 10px', lineHeight: 1.5 }}>{c.body}</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 8, alignItems: 'start' }}>
        {/* column A — warn */}
        <div style={{ background: '#fff', border: '1px solid #DDD6F6', borderRadius: 8, padding: '10px 12px' }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', color: '#9AA6B8', marginBottom: 6 }}>
            {c.a.label}
          </div>
          <div style={{ fontSize: 12.5, color: '#33415A', lineHeight: 1.45, fontStyle: 'italic' }}>
            <HighlightedQuote text={c.a.quote} word="potential" tone="warn" />
          </div>
        </div>
        {/* divider */}
        <div style={{
          fontSize: 17, fontWeight: 700, color: '#9AA6B8', padding: '10px 2px',
          display: 'flex', alignItems: 'center',
        }}>≠</div>
        {/* column B — bad */}
        <div style={{ background: '#fff', border: '1px solid #DDD6F6', borderRadius: 8, padding: '10px 12px' }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', color: '#9AA6B8', marginBottom: 6 }}>
            {c.b.label}
          </div>
          <div style={{ fontSize: 12.5, color: '#33415A', lineHeight: 1.45, fontStyle: 'italic' }}>
            <HighlightedQuote text={c.b.quote} word="confirmed" tone="bad" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Single message row ----
function MsgRow({ m, dimmed }) {
  const [fact, setFact] = useState(m.fact);
  const [src, setSrc] = useState(m.src);
  const reclass = (k) => { setFact(k); setSrc({ by: 'dana' }); };

  return (
    <div style={{
      display: 'flex', gap: 11, padding: '10px 0',
      borderBottom: '1px solid #F4F6F9',
      opacity: dimmed ? 0.28 : 1, transition: 'opacity .15s',
    }}>
      <div style={{ flexShrink: 0, paddingTop: 2 }}>
        <Avatar personId={m.who} size={30} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#101B2D' }}>
            {by(m.who)?.name ?? m.who}
          </span>
          <ClassifierChip kind={fact} src={src} onReclassify={reclass} />
          <span style={{ fontSize: 11.5, color: '#9AA6B8', fontFamily: '"IBM Plex Mono", monospace' }}>
            {m.time}
          </span>
        </div>
        <div style={{ fontSize: 13, color: '#33415A', lineHeight: 1.5 }}>{m.text}</div>
        {m.routed && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 6,
            fontSize: 11, fontWeight: 600, color: '#2563CE',
            background: '#E8EFFC', borderRadius: 4, padding: '2px 7px',
          }}>
            <BookMarked size={11} /> Routed to Decision Log
          </div>
        )}
      </div>
    </div>
  );
}

// ---- Thread card ----
function ThreadCard({ t, activeClass }) {
  const isZoom = t.type === 'zoom';
  const visibleMembers = t.members.slice(0, 5);
  const Icon = isZoom ? Calendar : MessageSquare;

  // Filter logic: when filtering, hide messages that don't match. Keep consistency callouts out too.
  const renderMessages = t.messages.map((m) => {
    if (m.consistency) {
      // hide consistency callouts when filtering
      return { ...m, _hide: activeClass !== 'all' };
    }
    return { ...m, _dimmed: activeClass !== 'all' && m.fact !== activeClass };
  });

  const hasAnyVisible = activeClass === 'all' ||
    t.messages.some((m) => !m.consistency && m.fact === activeClass);

  if (!hasAnyVisible) return null;

  return (
    <div style={{
      background: '#fff', border: '1px solid #E6E9EF', borderRadius: 14,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
      marginBottom: 16, overflow: 'hidden',
    }}>
      {/* Thread header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '13px 18px',
        borderBottom: '1px solid #F4F6F9',
        background: isZoom ? '#F4F6F9' : '#fff',
      }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
          background: isZoom ? '#DDD6F6' : '#E8EFFC',
          color: isZoom ? '#6A5BD0' : '#2563CE',
        }}>
          <Icon size={15} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#101B2D', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {t.title}
            <code style={{
              fontSize: 11.5, fontWeight: 500, color: '#69768B',
              background: '#F4F6F9', borderRadius: 4, padding: '1px 6px',
              fontFamily: '"IBM Plex Mono", monospace',
            }}>
              {t.channel}
            </code>
          </div>
          <div style={{ fontSize: 12, color: '#9AA6B8', marginTop: 2 }}>{t.meta}</div>
        </div>
        {/* member avatars */}
        <div style={{ display: 'flex', gap: -4, flexShrink: 0 }}>
          {visibleMembers.map((id, i) => (
            <span key={id} style={{ marginLeft: i > 0 ? -8 : 0, display: 'block' }}>
              <Avatar personId={id} size={24} />
            </span>
          ))}
        </div>
      </div>

      {/* Thread messages */}
      <div style={{ padding: '0 18px' }}>
        {renderMessages.map((m) => {
          if (m._hide) return null;
          if (m.consistency) return <ConsistencyCallout key={m.id} c={m} />;
          return <MsgRow key={m.id} m={m} dimmed={m._dimmed} />;
        })}
      </div>
    </div>
  );
}

// ====================== COMMUNICATIONS ======================
export default function Communications() {
  const { setCopilotState } = useCopilot();
  const [activeClass, setActiveClass] = useState("all");

  useEffect(() => {
    setCopilotState({
      cards: comms.copilot.cards,
      context: 'Communications',
      previewLabel: comms.copilot.previewLabel,
      previewCount: comms.copilot.previewCount,
    });
    return () => setCopilotState({
      cards: defaultCopilot.cards,
      context: 'Dashboard',
      previewLabel: defaultCopilot.previewLabel,
      previewCount: defaultCopilot.previewCount,
    });
  }, []);

  const counts = computeCounts(comms.threads);

  return (
    <div>
      {/* PageHead */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 22, gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.13em', textTransform: 'uppercase', color: '#69768B', marginBottom: 4 }}>
            Incident communications
          </div>
          <h1 style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-.02em', color: '#101B2D', margin: 0, lineHeight: 1.15 }}>
            Communications
          </h1>
          <p style={{ fontSize: 13.5, color: '#69768B', margin: '5px 0 0', lineHeight: 1.45 }}>
            Every Slack thread and meeting note for CRIT-2026-0147, classified and searchable.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 9, flexShrink: 0, paddingTop: 4 }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', borderRadius: 9, border: '1.5px solid #D9DEE7',
            background: '#fff', fontSize: 13, fontWeight: 600, color: '#33415A', cursor: 'pointer',
          }}>
            <FileText size={14} /> Export transcript
          </button>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', borderRadius: 9, border: 'none',
            background: '#162338', fontSize: 13, fontWeight: 600, color: '#fff', cursor: 'pointer',
          }}>
            <BookOpen size={14} /> Decision Log
          </button>
        </div>
      </div>

      <FilterBar activeClass={activeClass} onFilter={setActiveClass} counts={counts} />

      {/* active filter note */}
      {activeClass !== "all" && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#69768B', marginBottom: 14,
        }}>
          Showing only{' '}
          <strong style={{ color: FACT[activeClass]?.c }}>{FACT[activeClass]?.label}</strong>{' '}
          items · {counts[activeClass]} of {counts.all}
          <button
            onClick={() => setActiveClass("all")}
            style={{
              marginLeft: 4, fontSize: 11.5, fontWeight: 600, color: '#33415A',
              border: '1px solid #D9DEE7', borderRadius: 5, padding: '2px 8px',
              background: '#fff', cursor: 'pointer',
            }}
          >
            Clear
          </button>
        </div>
      )}

      {/* Thread list */}
      <div>
        {comms.threads.map((t) => (
          <ThreadCard key={t.id} t={t} activeClass={activeClass} />
        ))}
      </div>
      <div style={{ height: 24 }} />
    </div>
  );
}
