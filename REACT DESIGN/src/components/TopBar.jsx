import { useState, useEffect, useRef } from 'react';
import { Bell, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { activeIncident, by, dashboard } from '../data';
import Avatar from './Avatar';
import ResolutionClock from './ResolutionClock';

const ITEM_ROUTES = {
  'trigger-soc': '/trigger',
  'in-legal':    '/project',
  'in-cisa':     '/calendar',
  'in-comms':    '/communications',
};

const KIND_DOT = {
  trigger:  '#C0271F',
  task:     '#52677F',
  deadline: '#9A6207',
  review:   '#2563CE',
};

export default function TopBar({ user = 'dana', unread = 4 }) {
  const u = by(user);
  const navigate = useNavigate();
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);

  useEffect(() => {
    if (!bellOpen) return;
    function handler(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [bellOpen]);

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

        {/* Bell with dropdown */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            className="relative p-1.5 rounded-[9px] hover:bg-bg transition-colors text-ink3"
            onClick={() => setBellOpen(!bellOpen)}
          >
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

          {bellOpen && (
            <div style={{
              position: 'absolute', right: 0, top: 'calc(100% + 6px)',
              width: 320,
              background: 'white',
              borderRadius: 12,
              border: '1px solid #E6E9EF',
              boxShadow: '0 8px 30px rgba(16,27,45,0.15)',
              zIndex: 500,
              overflow: 'hidden',
            }}>
              {/* Popup header */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px 9px',
                borderBottom: '1px solid #E6E9EF',
                fontSize: 12, fontWeight: 700, color: '#101B2D',
              }}>
                <span>CRIT1 Inbox</span>
                <span style={{ fontSize: 11, color: '#69768B', fontWeight: 500 }}>
                  4 items · 1 flagged
                </span>
              </div>

              {/* Inbox items */}
              {dashboard.inbox.map((it, idx) => (
                <button
                  key={it.id}
                  onClick={() => {
                    setBellOpen(false);
                    navigate(ITEM_ROUTES[it.id]);
                  }}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    width: '100%', textAlign: 'left',
                    padding: '10px 14px',
                    background: it.flagged ? '#FFF5F5' : 'transparent',
                    borderTop: 'none', borderRight: 'none',
                    borderBottom: idx < dashboard.inbox.length - 1 ? '1px solid #E6E9EF' : 'none',
                    borderLeft: it.flagged ? '3px solid #C0271F' : '3px solid transparent',
                    cursor: 'pointer',
                    color: 'inherit',
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: KIND_DOT[it.kind],
                    flexShrink: 0, marginTop: 4,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 12.5, fontWeight: 600, color: '#101B2D',
                      lineHeight: 1.3, marginBottom: 2,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {it.title}
                    </div>
                    <div style={{ fontSize: 11, color: '#69768B' }}>
                      {it.from} · {it.time}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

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
