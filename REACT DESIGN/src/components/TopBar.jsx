import { Bell, Search } from 'lucide-react';
import { activeIncident, by } from '../data';
import Avatar from './Avatar';
import ResolutionClock from './ResolutionClock';

export default function TopBar({ user = 'dana', unread = 4 }) {
  const u = by(user);
  return (
    <header
      className="flex items-center justify-between px-6 bg-white border-b border-border flex-shrink-0"
      style={{ height: 62 }}
    >
      {/* Left: incident identity */}
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="animate-pulse rounded-full flex-shrink-0"
          style={{ width: 8, height: 8, background: '#C0271F' }}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-sm leading-tight">
            <span className="font-mono text-ink font-medium">{activeIncident.id}</span>
            <span className="text-ink3 mx-0.5">—</span>
            <span className="text-ink font-medium truncate">{activeIncident.title}</span>
          </div>
          <div className="text-[11px] text-ink3 mt-0.5">
            {activeIncident.org} · Tier 1 active incident
          </div>
        </div>
      </div>

      {/* Right: search, clock, bell, user */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Search chip */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-[9px] border border-border text-ink3 text-[13px] cursor-text select-none">
          <Search size={14} strokeWidth={1.8} />
          <span>Search incident…</span>
        </div>

        {/* Resolution clock chip */}
        <ResolutionClock variant="chip" />

        {/* Bell */}
        <button className="relative p-1.5 rounded-[9px] hover:bg-bg transition-colors text-ink3">
          <Bell size={18} strokeWidth={1.8} />
          {unread > 0 && (
            <span
              className="absolute flex items-center justify-center font-bold text-white"
              style={{
                top: 0, right: 0, width: 16, height: 16,
                background: '#C0271F', borderRadius: '50%',
                fontSize: 9, border: '1.5px solid white',
                transform: 'translate(25%, -25%)',
              }}
            >
              {unread}
            </span>
          )}
        </button>

        {/* User */}
        {u && (
          <div className="flex items-center gap-2">
            <Avatar personId={user} size={32} />
            <div>
              <div className="text-[12.5px] font-semibold text-ink leading-tight">{u.name}</div>
              <div className="text-[10.5px] text-ink3 leading-tight">{u.role}</div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
