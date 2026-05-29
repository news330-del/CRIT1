import { motion } from 'framer-motion';

export default function Toast({ text, iconBg, icon: Icon }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 18, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 18, scale: 0.96 }}
      transition={{ duration: 0.34, ease: [0.34, 1.3, 0.5, 1] }}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: '#fff', border: '1px solid #E6E9EF',
        borderRadius: 11, padding: '9px 14px 9px 10px',
        boxShadow: '0 8px 30px rgba(16,27,45,.10)',
        maxWidth: 320, pointerEvents: 'auto',
      }}
    >
      <span style={{
        width: 24, height: 24, borderRadius: 7, background: iconBg,
        display: 'grid', placeItems: 'center', color: '#fff', flexShrink: 0,
      }}>
        <Icon size={13} strokeWidth={2.2} />
      </span>
      <span style={{ fontSize: 12, fontWeight: 500, color: '#33415A', lineHeight: 1.3 }}>
        {text}
      </span>
    </motion.div>
  );
}
