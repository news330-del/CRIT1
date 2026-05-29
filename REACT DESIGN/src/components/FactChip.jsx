import { FACT } from '../lib/tokens';

export default function FactChip({ kind }) {
  const f = FACT[kind] || FACT.unverified;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 8px",
      borderRadius: 5, background: f.bg, color: f.c, fontSize: 10.5, fontWeight: 700,
      letterSpacing: ".04em", textTransform: "uppercase", whiteSpace: "nowrap",
    }}>{f.label}</span>
  );
}
