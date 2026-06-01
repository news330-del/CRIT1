import { useState } from 'react';
import { Sparkles, Check } from 'lucide-react';

export default function AICard({ card, onAccept }) {
  const [state, setState] = useState('open'); // open | accepted | dismissed | editing
  if (state === 'dismissed') return null;

  return (
    <div style={{
      background: state === 'accepted' ? '#fbfdfc' : '#fff',
      border: `1px solid ${state === 'accepted' ? '#cfe6d8' : '#DDD6F6'}`,
      borderRadius: 12,
      padding: 14,
      boxShadow: '0 2px 10px rgba(106,91,208,.06)',
    }}>
      {/* Head: AI pill + accepted badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em',
          color: '#6A5BD0', background: '#F2EFFC', padding: '3px 8px', borderRadius: 6, lineHeight: 1.3,
        }}>
          <Sparkles size={10} /> AI · review required
        </span>
        {state === 'accepted' && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#1F7A4D' }}>
            <Check size={11} strokeWidth={2.4} /> Accepted
          </span>
        )}
      </div>

      {/* Title */}
      <div style={{ fontSize: 14, fontWeight: 600, color: '#101B2D', marginBottom: 6 }}>{card.title}</div>

      {/* Body */}
      <p style={{ fontSize: 12.5, color: '#33415A', lineHeight: 1.55, margin: '0 0 11px', textWrap: 'pretty' }}>{card.body}</p>

      {/* Severity block */}
      {card.severity && (
        <div style={{ background: '#fceceb', border: '1px solid #f3c9c5', borderRadius: 9, padding: 11, marginBottom: 11 }}>
          <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.1em', color: '#6A5BD0', fontWeight: 700 }}>
            {card.severity.label}
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 9, fontSize: 17, fontWeight: 700, color: '#fff',
            background: 'linear-gradient(120deg,#d83a30,#b3271f)', borderRadius: 8,
            padding: '9px 13px', marginTop: 6, boxShadow: '0 1px 4px #c0271f33',
          }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#fff', boxShadow: '0 0 0 3px #ffffff44', display: 'inline-block', flexShrink: 0 }} />
            {card.severity.value}
          </div>
        </div>
      )}

      {/* Fields grid */}
      {card.fields && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1, background: '#E6E9EF', border: '1px solid #E6E9EF', borderRadius: 9, overflow: 'hidden', marginBottom: 11 }}>
          {card.fields.map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, background: '#fff', padding: '9px 11px' }}>
              <span style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '.07em', color: '#9AA6B8', fontWeight: 700, flexShrink: 0 }}>{f.label}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#101B2D', textAlign: 'right' }}>{f.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Recommendation block */}
      {card.recommendation && (
        <div style={{ background: '#F2EFFC', border: '1px solid #DDD6F6', borderRadius: 9, padding: 11, marginBottom: 11 }}>
          <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.1em', color: '#6A5BD0', fontWeight: 700 }}>{card.recommendation.label}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 15, fontWeight: 700, color: '#b3271f', margin: '4px 0 6px' }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#C0271F', display: 'inline-block', flexShrink: 0 }} />
            {card.recommendation.value}
          </div>
          <div style={{ fontSize: 11.5, color: '#33415A', lineHeight: 1.5 }}>{card.recommendation.rationale}</div>
        </div>
      )}

      {/* Compare block */}
      {card.compare && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 11 }}>
          <div style={{ background: '#fff', border: '1px solid #E6E9EF', borderRadius: 9, padding: '9px 11px' }}>
            <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 4, color: '#9A6207' }}>{card.compare.a.label}</span>
            <span style={{ display: 'block', fontSize: 11.5, color: '#33415A', lineHeight: 1.45, fontStyle: 'italic' }}>{card.compare.a.quote}</span>
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#9AA6B8', textAlign: 'center', letterSpacing: '.08em' }}>vs</div>
          <div style={{ background: '#fff', border: '1px solid #E6E9EF', borderRadius: 9, padding: '9px 11px' }}>
            <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 4, color: '#C0271F' }}>{card.compare.b.label}</span>
            <span style={{ display: 'block', fontSize: 11.5, color: '#33415A', lineHeight: 1.45, fontStyle: 'italic' }}>{card.compare.b.quote}</span>
          </div>
        </div>
      )}

      {/* Actions */}
      {state !== 'accepted' && (
        <div style={{ display: 'flex', gap: 7 }}>
          <button
            onClick={() => { setState('accepted'); onAccept?.(card); }}
            style={{
              flex: 1.3, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              gap: 5, height: 33, borderRadius: 8, fontSize: 12, fontWeight: 600,
              background: '#6A5BD0', color: '#fff', border: '1px solid #6A5BD0', cursor: 'pointer',
            }}
          >
            {card.primaryLabel
              ? <><Sparkles size={13} /> {card.primaryLabel}</>
              : <><Check size={13} strokeWidth={2.2} /> Accept</>
            }
          </button>
          <button
            onClick={() => setState('editing')}
            style={{
              flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              gap: 5, height: 33, borderRadius: 8, fontSize: 12, fontWeight: 600,
              background: '#fff', color: '#33415A', border: '1px solid #D9DEE7', cursor: 'pointer',
            }}
          >
            Edit
          </button>
          <button
            onClick={() => setState('dismissed')}
            style={{
              flex: 0.8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              height: 33, borderRadius: 8, fontSize: 12, fontWeight: 600,
              background: 'transparent', color: '#69768B', border: 'none', cursor: 'pointer',
            }}
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
