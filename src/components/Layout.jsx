import { useState, useEffect, createContext, useContext } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import CoPilotRail from './CoPilotRail';
import { copilot as defaultCopilot } from '../data';

// Routes where the rail is open by default
const RAIL_OPEN_ROUTES = new Set(['/war-room', '/trigger']);
// Routes where the rail is hidden entirely
const NO_RAIL_ROUTES = new Set(['/ciso-view', '/initial-assessment']);
// Routes where the sidebar is muted
const MUTED_SIDEBAR_ROUTES = new Set(['/ciso-view']);

export const CopilotCtx = createContext(null);

export function useCopilot() {
  return useContext(CopilotCtx);
}

export default function Layout() {
  const location = useLocation();
  const path = location.pathname;

  const [railOpen, setRailOpen] = useState(() => RAIL_OPEN_ROUTES.has(path));
  const [copilotState, setCopilotState] = useState({
    cards: defaultCopilot.cards,
    context: 'Dashboard',
    previewLabel: defaultCopilot.previewLabel,
    previewCount: defaultCopilot.previewCount,
  });
  const [execBriefItems, setExecBriefItems] = useState([]);
  const addExecBriefItem = (card) => setExecBriefItems((prev) => [...prev, card]);

  // Auto-open the rail when navigating to a default-open route
  useEffect(() => {
    if (RAIL_OPEN_ROUTES.has(path)) {
      setRailOpen(true);
    }
  }, [path]);

  const showRail = !NO_RAIL_ROUTES.has(path);
  const sidebarMuted = MUTED_SIDEBAR_ROUTES.has(path);
  const topBarUser = path === '/ciso-view' ? 'robert' : 'dana';

  return (
    <CopilotCtx.Provider value={{ ...copilotState, setCopilotState, railOpen, setRailOpen, execBriefItems }}>
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#F4F6F9' }}>
        {/* Left sidebar */}
        <Sidebar muted={sidebarMuted} />

        {/* Main content area — shifts left when rail is open */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            marginRight: showRail && railOpen ? 380 : 0,
            transition: 'margin-right .28s cubic-bezier(.4,0,.2,1)',
          }}
        >
          <TopBar user={topBarUser} />
          <main style={{ flex: 1, overflowY: 'auto', padding: '26px 30px 8px' }}>
            <Outlet />
          </main>
        </div>

        {/* Right co-pilot rail */}
        {showRail && (
          <CoPilotRail
            open={railOpen}
            onToggle={() => setRailOpen((o) => !o)}
            context={copilotState.context}
            cards={copilotState.cards}
            previewLabel={copilotState.previewLabel}
            previewCount={copilotState.previewCount}
            onCardAccept={addExecBriefItem}
          />
        )}
      </div>
    </CopilotCtx.Provider>
  );
}
