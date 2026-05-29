import { DELIVERY } from '../lib/tokens';

export default function DeliveryChip({ status }) {
  const d = DELIVERY[status] || DELIVERY["not-started"];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 8px",
      borderRadius: 5, background: d.bg, color: d.c, fontSize: 10.5, fontWeight: 700,
      letterSpacing: ".04em", textTransform: "uppercase", whiteSpace: "nowrap",
    }}>{d.label}</span>
  );
}
