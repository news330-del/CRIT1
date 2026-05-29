import { useState, useRef } from 'react';
import { Sparkles, Check } from 'lucide-react';
import { FACT } from '../lib/tokens';
import { by } from '../data';

const CHIP_EXTRA = {
  fact:        { b: "#BFE3CE", desc: "Verified, sourced" },
  speculation: { b: "#EFD8AC", desc: "Informed guess, not yet confirmed" },
  unverified:  { b: "#D7DEE9", desc: "Claim not yet evaluated" },
  decision:    { b: "#C7D8F4", desc: "Explicit decision made" },
};

const CLASS_ORDER = ["fact", "speculation", "unverified", "decision"];

function getDef(kind) {
  const base = FACT[kind] || FACT.unverified;
  const extra = CHIP_EXTRA[kind] || CHIP_EXTRA.unverified;
  return { ...base, ...extra };
}

export default function ClassifierChip({ kind, src, onReclassify }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const closeTimer = useRef(null);

  const def = getDef(kind);
  const srcLabel = src?.auto
    ? "Auto-classified by Co-pilot"
    : src?.by
      ? `Set by ${by(src.by)?.name ?? src.by}`
      : "—";

  const enter = () => { clearTimeout(closeTimer.current); setOpen(true); };
  const leave = () => {
    closeTimer.current = setTimeout(() => { setOpen(false); setMenu(false); }, 160);
  };

  return (
    <span style={{ position: 'relative', display: 'inline-flex' }} onMouseEnter={enter} onMouseLeave={leave}>
      {/* inline chip */}
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px',
        borderRadius: 5, background: def.bg, color: def.c, border: `1px solid ${def.b}`,
        fontSize: 10.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase',
        whiteSpace: 'nowrap', cursor: 'default', userSelect: 'none',
      }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: def.c, flexShrink: 0 }} />
        {def.label}
      </span>

      {/* hover popover */}
      {open && (
        <span
          style={{
            position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 200,
            background: '#fff', border: '1px solid #E6E9EF', borderRadius: 10,
            boxShadow: '0 8px 30px rgba(16,27,45,.10)',
            padding: '11px 13px', minWidth: 234, display: 'flex', flexDirection: 'column', gap: 9,
          }}
          onMouseEnter={enter} onMouseLeave={leave}
        >
          {/* arrow */}
          <span style={{
            position: 'absolute', top: -5, left: 14, width: 8, height: 8,
            background: '#fff', border: '1px solid #E6E9EF',
            borderRight: 'none', borderBottom: 'none',
            transform: 'rotate(45deg)',
          }} />

          {/* larger chip + desc */}
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px',
              borderRadius: 6, background: def.bg, color: def.c, border: `1px solid ${def.b}`,
              fontSize: 12, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: def.c, flexShrink: 0 }} />
              {def.label}
            </span>
            <span style={{ fontSize: 12, color: '#69768B', lineHeight: 1.3 }}>{def.desc}</span>
          </span>

          {/* source line */}
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#69768B' }}>
            {src?.auto
              ? <Sparkles size={12} color="#6A5BD0" />
              : <Check size={12} color="#1F7A4D" />
            }
            {srcLabel}
          </span>

          {/* reclassify button / menu */}
          {!menu ? (
            <button
              onClick={() => setMenu(true)}
              style={{
                textAlign: 'left', background: '#F4F6F9', border: 'none', borderRadius: 6,
                padding: '5px 10px', fontSize: 11.5, fontWeight: 600, color: '#33415A',
                cursor: 'pointer',
              }}
            >
              Reclassify
            </button>
          ) : (
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {CLASS_ORDER.map((k) => {
                const d = getDef(k);
                const isCurrent = k === kind;
                return (
                  <button
                    key={k}
                    onClick={() => { onReclassify?.(k); setMenu(false); setOpen(false); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 7,
                      padding: '5px 8px', borderRadius: 5, border: 'none',
                      background: isCurrent ? '#F4F6F9' : 'transparent',
                      fontWeight: 600, fontSize: 12, color: d.c, cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: d.c, flexShrink: 0 }} />
                    {d.label}
                    {isCurrent && (
                      <span style={{ marginLeft: 'auto', fontSize: 10.5, color: '#9AA6B8', fontWeight: 400 }}>
                        current
                      </span>
                    )}
                  </button>
                );
              })}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
