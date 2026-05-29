import { TIER } from '../lib/tokens';

export default function TierChip({ tier, full = false }) {
  const t = TIER[tier];
  if (!t) return null;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 9px",
      borderRadius: 6, background: t.bg, color: t.c, border: "1px solid " + t.b,
      fontSize: 11.5, fontWeight: 600, letterSpacing: ".02em", whiteSpace: "nowrap",
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: t.c, flexShrink: 0 }} />
      {full ? "Tier " + tier : t.label}
    </span>
  );
}
