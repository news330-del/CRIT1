import { useState, useEffect, useRef } from 'react';
import TeamSlideout from './slideouts/TeamSlideout';
import RepositorySlideout from './slideouts/RepositorySlideout';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Shield, UserCog, MessageSquare, Calendar, ArrowRight,
  FileText, BookOpen, Network, AlertTriangle, ListChecks,
  Check, Users, Sparkles, Bell,
} from 'lucide-react';
import { activeIncident, deadlines, warRoom, roster, by, copilot as defaultCopilot } from '../data';
import { STATUS } from '../lib/tokens';
import { useTicker, fmtElapsed, fmtCountdown } from '../lib/time';
import Avatar from '../components/Avatar';
import FactChip from '../components/FactChip';
import Toast from '../components/Toast';
import { useCopilot } from '../components/Layout';

// ---- helpers ----
const GROUP_ICON = { network: Network, shield: Shield, message: MessageSquare, ledger: BookOpen };

function StatusDot({ status }) {
  const s = STATUS[status] || STATUS['not-started'];
  return (
    <span style={{ width: 7, height: 7, borderRadius: '50%', background: s.c, flexShrink: 0, display: 'inline-block' }} />
  );
}

function healthBand(pct) {
  if (pct < 34) return { c: '#C0271F', label: 'Critical' };
  if (pct < 67) return { c: '#C9871A', label: 'Stabilizing' };
  return { c: '#1F8A52', label: 'Contained' };
}

function deadlineTone(sec) {
  if (sec < 4 * 3600) return { c: '#C0271F', bg: '#2a1614', b: '#5a2a26' };
  if (sec < 24 * 3600) return { c: '#E0A33A', bg: '#241d12', b: '#5a4a26' };
  return { c: '#9fb0c6', bg: '#ffffff0a', b: '#ffffff14' };
}

// ---- shared panel shell ----
const CARD_STYLE = {
  background: '#fff',
  borderRadius: 14,
  border: '1px solid #E6E9EF',
  boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
  marginBottom: 16,
  breakInside: 'avoid',
  overflow: 'hidden',
};

function Panel({ icon: Icon, title, meta, action, onAction, actionLink, children, scrollBody }) {
  return (
    <section style={CARD_STYLE}>
      <div style={{
        padding: '13px 16px',
        borderBottom: '1px solid #E6E9EF',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: 13.5, color: '#101B2D' }}>
          {Icon && <Icon size={15} style={{ color: '#69768B' }} />}
          {title}
        </div>
        <span style={{ fontSize: 12, color: '#9AA6B8' }}>{meta}</span>
      </div>

      <div style={scrollBody ? { maxHeight: 280, overflowY: 'auto' } : { padding: '14px 16px' }}>
        {children}
      </div>

      {action && (
        <div style={{ padding: '10px 16px', borderTop: '1px solid #E6E9EF' }}>
          {actionLink ? (
            <Link to={actionLink} style={{
              color: '#2563CE', fontSize: 13, fontWeight: 600,
              display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none',
            }}>
              {action} <ArrowRight size={13} />
            </Link>
          ) : (
            <button onClick={onAction} style={{
              color: '#2563CE', fontSize: 13, fontWeight: 600,
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              display: 'inline-flex', alignItems: 'center', gap: 4,
            }}>
              {action} <ArrowRight size={13} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function PresenceDot({ id, size = 9 }) {
  const active = warRoom.presence[id] === 'active';
  return (
    <span style={{
      position: 'absolute', bottom: 0, right: 0,
      width: size, height: size, borderRadius: '50%',
      background: active ? '#1F7A4D' : '#9AA6B8',
      border: '1.5px solid #fff',
    }} />
  );
}

// ====================== CLOCK BAR ======================
function ClockBar() {
  const elapsed = useTicker(activeIncident.elevatedSecondsAgo, 1);
  const d0 = useTicker(deadlines[0].secondsLeft, -1);
  const d1 = useTicker(deadlines[1].secondsLeft, -1);
  const deadVals = [d0, d1];
  const pct = warRoom.overallPct;
  const band = healthBand(pct);
  const completedTasks = warRoom.allTasks.filter((t) => t.status === 'complete').length;
  const totalTasks = warRoom.allTasks.length;

  return (
    <section style={{
      position: 'relative', overflow: 'hidden',
      background: '#0e1828', borderRadius: 14,
      padding: '20px 24px', marginBottom: 18,
      boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)',
    }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: 'linear-gradient(#d83a30, #b3271f)' }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, textTransform: 'uppercase', letterSpacing: '.14em', color: '#8a98ad', fontWeight: 600 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#e0564b', boxShadow: '0 0 0 3px #e0564b22', animation: 'pulse 2.4s infinite', display: 'inline-block', flexShrink: 0 }} />
            Time since elevation
          </div>
          <div style={{ fontFamily: '"IBM Plex Mono", ui-monospace, monospace', fontSize: 52, fontWeight: 600, letterSpacing: '.01em', fontVariantNumeric: 'tabular-nums', color: '#fff', lineHeight: 1.05, margin: '6px 0 5px' }}>
            {fmtElapsed(elapsed)}
          </div>
          <div style={{ fontSize: 12, color: '#aeb9c9' }}>
            Tier 1 · elevated 14 hours ago · {activeIncident.id}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, flexShrink: 0 }}>
          {deadlines.map((dl, i) => {
            const tone = deadlineTone(deadVals[i]);
            return (
              <div key={dl.id} style={{ border: `1px solid ${tone.b}`, borderRadius: 11, padding: '11px 14px', minWidth: 148, background: tone.bg }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#c4cdda', fontWeight: 500 }}>
                  <Shield size={12} style={{ color: '#DD7A36', flexShrink: 0 }} />
                  {dl.label}
                </div>
                <div style={{ fontFamily: '"IBM Plex Mono", ui-monospace, monospace', fontSize: 19, fontWeight: 600, fontVariantNumeric: 'tabular-nums', margin: '5px 0 2px', color: tone.c }}>
                  {fmtCountdown(deadVals[i])}
                </div>
                <div style={{ fontSize: 10, color: '#8a98ad' }}>{dl.sub}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid #ffffff14' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 }}>
          <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.13em', color: '#9fb0c6', fontWeight: 600 }}>
            Incident Resolution Health
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, fontFamily: '"IBM Plex Mono", ui-monospace, monospace', color: band.c }}>
            {pct}% · {band.label}
          </span>
        </div>
        <div style={{ position: 'relative', height: 12, borderRadius: 7, background: '#ffffff14', overflow: 'hidden' }}>
          <div style={{ position: 'relative', height: '100%', borderRadius: 7, width: `${pct}%`, background: band.c, transition: 'width .6s cubic-bezier(.4,0,.2,1)', overflow: 'hidden' }}>
            <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #ffffff00, #ffffff33, #ffffff00)', transform: 'translateX(-100%)', animation: 'shine 3.2s ease-in-out infinite' }} />
          </div>
          <span style={{ position: 'absolute', top: 0, bottom: 0, left: '34%', width: 2, background: '#0e1828', opacity: 0.6 }} />
          <span style={{ position: 'absolute', top: 0, bottom: 0, left: '67%', width: 2, background: '#0e1828', opacity: 0.6 }} />
        </div>
        <div style={{ fontSize: 10.5, color: '#8a98ad', marginTop: 8 }}>
          Containment rises with overall project completion · {completedTasks}/{totalTasks} tasks complete
        </div>
      </div>
    </section>
  );
}

// ====================== TEAM PANEL ======================
function TeamPanel({ onOpen }) {
  const activeCount = roster.filter((p) => warRoom.presence[p.id] === 'active').length;
  return (
    <Panel icon={UserCog} title="Team" meta={`${activeCount} active`} action="Open Team" onAction={onOpen}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {roster.map((p) => (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <Avatar personId={p.id} size={30} ring={p.you} />
              <PresenceDot id={p.id} size={9} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.name}{p.you ? ' (you)' : ''}
              </div>
              <div style={{ fontSize: 11.5, color: '#69768B' }}>{p.role}</div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ====================== COMMUNICATIONS FEED ======================
function CommsFeed() {
  return (
    <Panel icon={MessageSquare} title="Communications feed" meta="Live · newest first" action="View Communications" actionLink="/communications" scrollBody>
      <div style={{ padding: '0 16px' }}>
        {warRoom.feed.map((m, i) => {
          const person = by(m.who);
          return (
            <div key={m.id} style={{
              display: 'flex', gap: 10,
              padding: '12px 0',
              borderBottom: i < warRoom.feed.length - 1 ? '1px solid #E6E9EF' : 'none',
            }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <Avatar personId={m.who} size={28} />
                <PresenceDot id={m.who} size={8} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#101B2D' }}>{person?.name}</span>
                  <FactChip kind={m.fact} />
                  <span style={{ fontSize: 11, color: '#9AA6B8', marginLeft: 'auto', fontFamily: '"IBM Plex Mono", monospace' }}>{m.time}</span>
                </div>
                <div style={{ fontSize: 13, color: '#33415A', lineHeight: 1.45, marginBottom: 3 }}>{m.text}</div>
                <div style={{ fontSize: 11, color: '#9AA6B8', fontFamily: '"IBM Plex Mono", monospace' }}>{m.source}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

// ====================== CALENDAR PANEL ======================
function CalendarPanel() {
  const KIND_C = { meeting: '#2563CE', deadline: '#C0271F', task: '#9A6207' };
  return (
    <Panel icon={Calendar} title="Calendar" meta="Next up" action="Open Calendar" actionLink="/calendar">
      <div>
        {warRoom.calendar.map((c, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 0',
            borderBottom: i < warRoom.calendar.length - 1 ? '1px solid #E6E9EF' : 'none',
          }}>
            <span style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: KIND_C[c.kind] || '#9AA6B8', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D' }}>{c.title}</div>
              <div style={{ fontSize: 11.5, color: '#69768B', marginTop: 2 }}>{c.when}</div>
            </div>
            <span style={{ fontSize: 12, color: c.urgent ? '#C0271F' : '#69768B', fontWeight: 500, flexShrink: 0 }}>
              {c.in}
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ====================== PROJECT PANEL ======================
const RISK_BG = { 'at-risk': '#FBF1DD', behind: '#FCEBEA' };

function ProjectPanel({ onOpen }) {
  return (
    <Panel icon={ListChecks} title="Project summary" meta={`${warRoom.overallPct}% overall`}
      action="Open Project" onAction={onOpen}>
      <div style={{ height: 9, borderRadius: 5, background: '#E6E9EF', overflow: 'hidden', marginBottom: 14 }}>
        <div style={{ height: '100%', borderRadius: 5, width: `${warRoom.overallPct}%`, background: '#1F7A4D', transition: 'width .6s' }} />
      </div>
      {warRoom.groups.map((g) => {
        const gp = warRoom.groupPct(g);
        const GIcon = GROUP_ICON[g.icon] || Shield;
        return (
          <div key={g.id} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: '#33415A' }}>
                <GIcon size={13} style={{ color: '#69768B' }} />
                {g.name}
              </div>
              <span style={{ fontSize: 12, color: '#69768B', fontFamily: '"IBM Plex Mono", monospace' }}>{gp}%</span>
            </div>
            <div style={{ height: 5, borderRadius: 3, background: '#E6E9EF', overflow: 'hidden', marginBottom: 7 }}>
              <div style={{ height: '100%', borderRadius: 3, width: `${gp}%`, background: '#2563CE' }} />
            </div>
            {g.tasks.map((t, i) => {
              const risk = t.status === 'at-risk' || t.status === 'behind';
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 8,
                  padding: '6px 8px', borderRadius: 7, marginBottom: 3,
                  background: risk ? RISK_BG[t.status] : 'transparent',
                  animation: risk ? 'riskpulse 2.6s infinite' : 'none',
                }}>
                  <div style={{ paddingTop: 4, flexShrink: 0 }}><StatusDot status={t.status} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                      <span style={{ fontSize: 12.5, color: '#101B2D', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</span>
                      <span style={{ fontSize: 11.5, color: '#69768B', fontFamily: '"IBM Plex Mono", monospace', flexShrink: 0 }}>{t.pct}%</span>
                    </div>
                    {t.note && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: t.status === 'behind' ? '#C0271F' : '#9A6207', marginTop: 2 }}>
                        <AlertTriangle size={10} style={{ flexShrink: 0 }} />
                        <span>{t.note} · <strong>{by(t.owner)?.name?.split(' ')[0]}</strong></span>
                      </div>
                    )}
                  </div>
                  <div style={{ flexShrink: 0, paddingTop: 2 }}><Avatar personId={t.owner} size={20} /></div>
                </div>
              );
            })}
          </div>
        );
      })}
    </Panel>
  );
}

// ====================== REPOSITORY PANEL ======================
function RepoPanel({ onOpen }) {
  const items = warRoom.repo.slice(0, 5);
  return (
    <Panel icon={FileText} title="Repository" meta="Recent posts" action="Open Repository" onAction={onOpen}>
      <div>
        {items.map((r, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '9px 0',
            borderBottom: i < items.length - 1 ? '1px solid #E6E9EF' : 'none',
          }}>
            <span style={{ background: '#EEF1F6', borderRadius: 7, padding: 6, display: 'flex', flexShrink: 0 }}>
              <FileText size={13} style={{ color: '#69768B' }} />
            </span>
            <div style={{ minWidth: 0 }}>
              <code style={{ fontSize: 12, color: '#101B2D', fontWeight: 500, fontFamily: '"IBM Plex Mono", monospace', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {r.file}
              </code>
              <div style={{ fontSize: 11, color: '#9AA6B8', marginTop: 2 }}>
                {r.type} · {by(r.who)?.name?.split(' ')[0]} · {r.time}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ====================== DECISION LOG PANEL ======================
function DecisionPanel() {
  return (
    <Panel icon={BookOpen} title="Decision log" meta="Last 3" action="View Full Log" actionLink="/reporting">
      <div>
        {warRoom.decisions.map((d, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, paddingBottom: i < warRoom.decisions.length - 1 ? 14 : 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: 16 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#2563CE', flexShrink: 0, marginTop: 3 }} />
              {i < warRoom.decisions.length - 1 && (
                <span style={{ flex: 1, width: 2, background: '#E6E9EF', marginTop: 4 }} />
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0, paddingBottom: i < warRoom.decisions.length - 1 ? 0 : 0 }}>
              <FactChip kind="decision" />
              <div style={{ fontSize: 13, color: '#101B2D', fontWeight: 500, marginTop: 5, marginBottom: 4, lineHeight: 1.45 }}>{d.text}</div>
              <div style={{ fontSize: 11.5, color: '#9AA6B8', fontFamily: '"IBM Plex Mono", monospace' }}>
                {d.time} · <strong style={{ color: '#33415A' }}>{by(d.by)?.name}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ====================== STAKEHOLDER PANEL ======================
const STAKE_TONE_C = { bad: '#C0271F', warn: '#9A6207', info: '#2563CE' };

function StakeholderPanel() {
  return (
    <Panel icon={Network} title="Stakeholder impact" meta="By category" action="View Impact Map" actionLink="/stakeholder-map">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {warRoom.stakeholders.map((s, i) => (
          <div key={i} style={{ padding: '12px 14px', borderRadius: 10, background: '#F4F6F9', border: '1px solid #E6E9EF' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: STAKE_TONE_C[s.tone] || '#101B2D', fontFamily: '"IBM Plex Mono", monospace', lineHeight: 1.1 }}>{s.count}</div>
            <div style={{ fontSize: 12.5, color: '#101B2D', fontWeight: 600, marginTop: 4 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: '#69768B', marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ====================== LIVE TOASTS ======================
const EVENT_STYLE = {
  task:     { c: '#1F8A52', icon: Check },
  fact:     { c: '#1F8A52', icon: FileText },
  presence: { c: '#2563CE', icon: Users },
  ai:       { c: '#6A5BD0', icon: Sparkles },
  decision: { c: '#2563CE', icon: BookOpen },
  alert:    { c: '#C0271F', icon: Bell },
};

function LiveToasts({ railOpen }) {
  const [items, setItems] = useState([]);
  const idxRef = useRef(0);

  useEffect(() => {
    let alive = true;
    function fire() {
      const ev = warRoom.events[idxRef.current % warRoom.events.length];
      idxRef.current += 1;
      const key = `toast-${idxRef.current}-${Date.now()}`;
      setItems((cur) => [...cur, { ...ev, key }].slice(-4));
      setTimeout(() => { if (alive) setItems((cur) => cur.filter((x) => x.key !== key)); }, 4200);
    }
    const first = setTimeout(fire, 1400);
    const iv = setInterval(fire, 3600);
    return () => { alive = false; clearTimeout(first); clearInterval(iv); };
  }, []);

  return (
    <div style={{
      position: 'fixed',
      right: railOpen ? 402 : 22,
      bottom: 22,
      zIndex: 55,
      display: 'flex', flexDirection: 'column', gap: 10,
      alignItems: 'flex-end', pointerEvents: 'none',
      transition: 'right .28s cubic-bezier(.4,0,.2,1)',
    }}>
      <AnimatePresence mode="popLayout">
        {items.map((it) => {
          const st = EVENT_STYLE[it.kind] || EVENT_STYLE.fact;
          return <Toast key={it.key} text={it.text} iconBg={st.c} icon={st.icon} />;
        })}
      </AnimatePresence>
    </div>
  );
}

// ====================== WAR ROOM ======================
export default function WarRoom() {
  const { setCopilotState, railOpen, execBriefItems } = useCopilot();
  const [showTeam, setShowTeam] = useState(false);
  const [showRepo, setShowRepo] = useState(false);

  useEffect(() => {
    setCopilotState({
      cards: warRoom.copilot.cards,
      context: 'War Room',
      previewLabel: warRoom.copilot.previewLabel,
      previewCount: warRoom.copilot.previewCount,
    });
    return () => {
      setCopilotState({
        cards: defaultCopilot.cards,
        context: 'Dashboard',
        previewLabel: defaultCopilot.previewLabel,
        previewCount: defaultCopilot.previewCount,
      });
    };
  }, []);

  return (
    <div>
      <ClockBar />
      <div className="columns-1 md:columns-2 xl:columns-3" style={{ columnGap: 16 }}>
        <TeamPanel onOpen={() => setShowTeam(true)} />
        <CommsFeed />
        <ProjectPanel onOpen={() => {}} />
        <CalendarPanel />
        <RepoPanel onOpen={() => setShowRepo(true)} />
        <DecisionPanel />
        <StakeholderPanel />
      </div>
      <LiveToasts railOpen={railOpen} />
      <TeamSlideout open={showTeam} onClose={() => setShowTeam(false)} />
      <RepositorySlideout open={showRepo} onClose={() => setShowRepo(false)} execBriefItems={execBriefItems} />
    </div>
  );
}
