import { useState, useEffect } from 'react';

export function fmtElapsed(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

export function fmtCountdown(s) {
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function useTicker(initial, dir = 1) {
  const [v, setV] = useState(initial);
  useEffect(() => {
    const id = setInterval(() => setV((x) => (dir > 0 ? x + 1 : Math.max(0, x - 1))), 1000);
    return () => clearInterval(id);
  }, []);
  return v;
}
