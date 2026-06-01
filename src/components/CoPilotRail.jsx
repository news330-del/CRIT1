import { Sparkles, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { activeIncident, copilot as defaultCopilot } from '../data';
import AICard from './AICard';

export default function CoPilotRail({ open, onToggle, context, cards, previewLabel, previewCount, onCardAccept }) {
  const railCards = cards ?? defaultCopilot.cards;
  const pLabel = previewLabel ?? defaultCopilot.previewLabel;
  const pCount = previewCount != null ? previewCount : defaultCopilot.previewCount;
  const ctx = context ?? 'Dashboard';

  return (
    <>
      {/* Collapsed tab — vertical strip on right edge */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onToggle}
            title="Open Crisis Co-pilot"
            style={{
              position: 'fixed', right: 0, top: '50%', transform: 'translateY(-50%)',
              zIndex: 30, display: 'flex', flexDirection: 'column', alignItems: 'center',
              gap: 8, padding: '14px 9px',
              background: 'linear-gradient(180deg,#7568d8,#6a5bd0)', color: '#fff',
              borderRadius: '12px 0 0 12px',
              boxShadow: '-4px 4px 18px rgba(106,91,208,.32)',
              border: 'none', cursor: 'pointer',
            }}
          >
            <Sparkles size={16} />
            <span style={{
              fontSize: 11, fontWeight: 700, background: '#ffffff26',
              padding: '2px 7px', borderRadius: 9, whiteSpace: 'nowrap',
            }}>
              {pCount} new
            </span>
            <span style={{
              writingMode: 'vertical-rl', fontSize: 11, fontWeight: 600,
              letterSpacing: '.13em', textTransform: 'uppercase', marginTop: 2,
            }}>
              CRISIS CO-PILOT
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Rail panel */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0, width: 380,
              background: '#faf9fe', borderLeft: '1px solid #DDD6F6',
              zIndex: 31, display: 'flex', flexDirection: 'column',
              boxShadow: '-10px 0 40px rgba(16,27,45,.08)',
            }}
          >
            {/* Header */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '16px 16px 14px', borderBottom: '1px solid #DDD6F6', background: '#fff',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 9, background: '#F2EFFC', color: '#6A5BD0',
                  display: 'grid', placeItems: 'center', border: '1px solid #DDD6F6', flexShrink: 0,
                }}>
                  <Sparkles size={16} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5, color: '#101B2D' }}>Crisis Co-pilot</div>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    fontSize: 10.5, fontWeight: 600, color: '#6A5BD0', marginTop: 2, lineHeight: 1.3,
                  }}>
                    <Sparkles size={10} /> AI-generated · review required
                  </div>
                </div>
              </div>
              <button
                onClick={onToggle}
                style={{
                  padding: 6, borderRadius: 8, border: 'none',
                  background: 'transparent', cursor: 'pointer', color: '#69768B',
                }}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Context strip */}
            <div style={{
              fontSize: 11, color: '#69768B',
              padding: '9px 16px', background: '#fff', borderBottom: '1px solid #DDD6F6',
            }}>
              Context · <strong style={{ color: '#33415A' }}>{ctx}</strong> · {activeIncident.id}
            </div>

            {/* Cards body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 13 }}>
              {railCards.map((card) => (
                <AICard key={card.id} card={card} onAccept={onCardAccept} />
              ))}
              <div style={{
                fontSize: 11, color: '#69768B', lineHeight: 1.5,
                padding: '12px 4px 8px', borderTop: '1px dashed #DDD6F6', marginTop: 'auto',
              }}>
                The co-pilot surfaces contextual suggestions for this screen. It is not a chat — review each item before acting.
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
