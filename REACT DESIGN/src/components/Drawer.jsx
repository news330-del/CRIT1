import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function Drawer({ open, onClose, width, title, subtitle, flush, children }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26 }}
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(16,27,45,.34)', zIndex: 65 }}
          />
          <motion.aside
            key="panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0,
              width: width || 464,
              maxWidth: width ? undefined : '94vw',
              background: '#fff',
              zIndex: 66,
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '-14px 0 50px rgba(16,27,45,.18)',
            }}
          >
            {(title || subtitle) && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '18px 20px', borderBottom: '1px solid #E6E9EF', flexShrink: 0,
              }}>
                <div>
                  {title && (
                    <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.01em', color: '#101B2D' }}>
                      {title}
                    </div>
                  )}
                  {subtitle && (
                    <div style={{ fontSize: 12, color: '#69768B', marginTop: 2 }}>{subtitle}</div>
                  )}
                </div>
                <button
                  onClick={onClose}
                  style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    width: 32, height: 32, borderRadius: 8, border: '1px solid #E6E9EF',
                    background: '#fff', color: '#69768B', cursor: 'pointer', flexShrink: 0,
                  }}
                >
                  <X size={16} strokeWidth={2.2} />
                </button>
              </div>
            )}
            <div style={{
              flex: 1,
              overflowY: flush ? 'hidden' : 'auto',
              padding: flush ? 0 : '18px 20px',
              display: flush ? 'flex' : undefined,
              minHeight: flush ? 0 : undefined,
            }}>
              {children}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
