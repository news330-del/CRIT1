import { Clock } from 'lucide-react';
import { activeIncident } from '../data';
import { fmtElapsed, useTicker } from '../lib/time';

export default function ResolutionClock({ variant = 'chip' }) {
  const elapsed = useTicker(activeIncident.elevatedSecondsAgo, 1);
  const display = fmtElapsed(elapsed);

  if (variant === 'large') {
    return (
      <div className="font-mono text-4xl font-semibold tracking-tight text-ink">
        {display}
      </div>
    );
  }

  // chip variant — used in TopBar
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[9px] border border-border bg-white text-ink text-xs font-mono select-none">
      <Clock size={13} strokeWidth={1.9} className="text-ink3 flex-shrink-0" />
      <span className="text-ink3 text-[11px] font-sans font-medium">Elevated</span>
      <span className="font-semibold tracking-tight">{display}</span>
    </div>
  );
}
