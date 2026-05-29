import { by } from '../data';

export default function Avatar({ personId, size = 30, ring = false }) {
  const p = typeof personId === "string" ? by(personId) : personId;
  if (!p) return null;
  return (
    <div
      title={`${p.name} · ${p.role}`}
      style={{
        width: size, height: size, borderRadius: "50%", background: p.tone,
        color: "#fff", display: "grid", placeItems: "center", flexShrink: 0,
        fontWeight: 600, fontSize: size * 0.36, letterSpacing: ".02em",
        fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
        boxShadow: ring
          ? `0 0 0 2px #fff, 0 0 0 3.5px ${p.tone}55`
          : "none",
      }}
    >
      {p.initials}
    </div>
  );
}
