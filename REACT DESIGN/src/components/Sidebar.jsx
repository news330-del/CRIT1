import { NavLink } from 'react-router-dom';
import {
  Home, Radio, ListChecks, Calendar, MessageSquare, Network,
  Shield, BookOpen, UserCog, Zap, ClipboardList,
} from 'lucide-react';
import { nav } from '../data';

const ICON_MAP = {
  home:     Home,
  radio:    Radio,
  tasks:    ListChecks,
  calendar: Calendar,
  message:  MessageSquare,
  network:  Network,
  shield:   Shield,
  ledger:   BookOpen,
  exec:     UserCog,
};

const ROUTE_MAP = {
  dashboard:    '/',
  warroom:      '/war-room',
  project:      '/project',
  calendar:     '/calendar',
  comms:        '/communications',
  stakeholders: '/stakeholder-map',
  regulatory:   '/regulatory-posture',
  reporting:    '/reporting',
  ciso:         '/ciso-view',
};

const EXTRA_NAV = [
  { id: 'trigger',            label: 'Trigger Signal',     Icon: Zap,           path: '/trigger' },
  { id: 'initial-assessment', label: 'Initial Assessment', Icon: ClipboardList, path: '/initial-assessment' },
];

export default function Sidebar({ muted }) {
  const mainItems = nav
    .map((item) => ({
      id: item.id,
      label: item.label,
      Icon: ICON_MAP[item.icon],
      path: ROUTE_MAP[item.id],
      end: item.id === 'dashboard',
    }))
    .filter((item) => item.Icon && item.path);

  return (
    <nav
      style={{
        width: 250, flexShrink: 0, display: 'flex', flexDirection: 'column',
        background: '#162338', color: '#cdd6e4', padding: '20px 14px',
        height: '100%',
      }}
    >
      {/* Wordmark */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px 18px' }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'linear-gradient(150deg,#2a3e60,#172238)',
          display: 'grid', placeItems: 'center',
          boxShadow: 'inset 0 0 0 1px #ffffff14',
          flexShrink: 0,
        }}>
          <div style={{
            width: 11, height: 11, borderRadius: '50%',
            background: '#DD7A36', boxShadow: '0 0 0 3px #dd7a3633',
          }} />
        </div>
        <span style={{ fontSize: 19, fontWeight: 700, letterSpacing: '.04em', color: '#fff' }}>
          CRIT<span style={{ color: '#DD7A36' }}>1</span>
        </span>
      </div>

      {/* Section label */}
      <div style={{
        fontSize: 10, textTransform: 'uppercase', letterSpacing: '.14em',
        color: '#6c7c96', padding: '6px 10px',
      }}>
        Incident workspace
      </div>

      {/* Nav items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 4 }}>
        {mainItems.map((item) => (
          <NavItem key={item.id} {...item} muted={muted} />
        ))}

        <div style={{ height: 1, background: '#ffffff0d', margin: '8px 0 6px' }} />

        {EXTRA_NAV.map((item) => (
          <NavItem key={item.id} {...item} muted={muted} />
        ))}
      </div>

      {/* Footer incident chip */}
      <div style={{ marginTop: 'auto', paddingTop: 14 }}>
        <div style={{
          background: '#ffffff0c', border: '1px solid #ffffff14',
          borderRadius: 10, padding: '11px 12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: '#e0564b', flexShrink: 0,
              animation: 'pulse 2.4s infinite',
            }} />
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: '#cdd6e4' }}>
              CRIT-2026-0147
            </span>
          </div>
          <div style={{ fontSize: 10.5, color: '#8895ac', marginTop: 3 }}>Active · Tier 1</div>
        </div>
      </div>
    </nav>
  );
}

function NavItem({ path, label, Icon, end, muted }) {
  const to = path;
  return (
    <NavLink
      to={to}
      end={end}
      style={({ isActive }) => ({
        display: 'flex', alignItems: 'center', gap: 11,
        padding: '9px 11px', borderRadius: 8,
        fontSize: 13, fontWeight: 500,
        textAlign: 'left', width: '100%',
        transition: 'all .12s', position: 'relative',
        whiteSpace: 'nowrap', lineHeight: 1.3,
        textDecoration: 'none', cursor: 'pointer',
        background: isActive ? '#1E2E48' : 'transparent',
        color: isActive ? '#fff' : '#b3bed0',
        boxShadow: isActive ? 'inset 0 0 0 1px #ffffff12' : 'none',
        opacity: !isActive && muted ? 0.4 : 1,
      })}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span style={{
              position: 'absolute', left: -14, top: '50%',
              transform: 'translateY(-50%)',
              width: 3, height: 20, borderRadius: '0 3px 3px 0',
              background: '#DD7A36',
            }} />
          )}
          <Icon
            size={18}
            strokeWidth={1.7}
            style={{ color: isActive ? '#DD7A36' : 'currentColor', flexShrink: 0 }}
          />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}
