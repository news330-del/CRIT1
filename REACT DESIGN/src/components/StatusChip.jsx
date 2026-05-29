import { STATUS } from '../lib/tokens';

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width={12} height={12} fill="none"
      stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}

export default function StatusChip({ status }) {
  const s = STATUS[status] || STATUS["not-started"];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 8px",
      borderRadius: 6, background: s.bg, color: s.c, fontSize: 11, fontWeight: 600,
      whiteSpace: "nowrap",
    }}>
      {status === "complete"
        ? <CheckIcon />
        : <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.c, flexShrink: 0 }} />}
      {s.label}
    </span>
  );
}
