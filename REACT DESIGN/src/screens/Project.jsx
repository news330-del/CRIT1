import { useState, useEffect, useCallback } from 'react';
import { Plus, SlidersHorizontal, GripVertical } from 'lucide-react';
import { groups, tasks as initialTasks, views, copilot } from '../data/project';
import { by } from '../data';
import { useCopilot } from '../components/Layout';
import StatusChip from '../components/StatusChip';
import Avatar from '../components/Avatar';
import TaskCard from './project/TaskCard';
import TaskDrawer from './project/TaskDrawer';

// ---- Page Head ----
function PageHead({ taskCount, completeCount }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: 20,
    }}>
      <div>
        <div style={{
          fontSize: 11,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.13em',
          color: '#69768B',
          marginBottom: 5,
        }}>
          Project · CRIT-2026-0147
        </div>
        <h1 style={{
          fontSize: 27,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: '#101B2D',
          margin: 0,
          lineHeight: 1.2,
        }}>
          Incident Project Board
        </h1>
        <p style={{ fontSize: 13.5, color: '#69768B', marginTop: 5 }}>
          {taskCount} tasks across 4 workstreams · {completeCount} complete.
        </p>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          padding: '8px 14px', borderRadius: 9, fontSize: 13, fontWeight: 600,
          color: '#33415A', background: '#fff',
          border: '1px solid #E6E9EF',
          cursor: 'pointer',
        }}>
          <SlidersHorizontal size={15} /> Filter
        </button>
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          padding: '8px 14px', borderRadius: 9, fontSize: 13, fontWeight: 600,
          color: '#fff', background: '#162338',
          border: '1px solid #162338',
          cursor: 'pointer',
        }}>
          <Plus size={15} strokeWidth={2.2} /> Add task
        </button>
      </div>
    </div>
  );
}

// ---- View Tabs ----
function ViewTabs({ activeView, onSetView }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      borderBottom: '1px solid #E6E9EF',
      marginBottom: 16,
    }}>
      {views.map((v) => (
        <button
          key={v}
          onClick={() => onSetView(v)}
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            height: 38,
            padding: '0 14px',
            fontSize: 13,
            fontWeight: 600,
            color: activeView === v ? '#101B2D' : '#69768B',
            borderBottom: activeView === v ? '2px solid #DD7A36' : '2px solid transparent',
            marginBottom: -1,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            transition: 'color .12s',
          }}
        >
          {v}
          {v !== 'Board' && v !== 'List' && (
            <span style={{
              fontSize: 9,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: '#9AA6B8',
              background: '#EEF1F5',
              borderRadius: 5,
              padding: '1px 5px',
            }}>
              demo
            </span>
          )}
        </button>
      ))}
      {activeView === 'Board' && (
        <div style={{
          marginLeft: 'auto',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 11,
          color: '#9AA6B8',
        }}>
          <GripVertical size={13} /> Drag cards between columns
        </div>
      )}
    </div>
  );
}

const DUE_TONE = {
  overdue: { c: '#C0271F', bg: '#FCEBEA' },
  today:   { c: '#9A6207', bg: '#FBF1DD' },
  soon:    { c: '#52677F', bg: '#EEF1F5' },
  ok:      { c: '#697587', bg: '#F1F3F7' },
  done:    { c: '#1F7A4D', bg: '#E7F4ED' },
};

const STATUS_PROGRESS = {
  complete: 100,
  'on-track': 80,
  'at-risk': 60,
  behind: 30,
  'not-started': 0,
};

const STATUS_BAR_COLOR = {
  complete: '#1F7A4D',
  'on-track': '#1F7A4D',
  'at-risk': '#9A6207',
  behind: '#C0271F',
  'not-started': '#9AA6B8',
};

// ---- Board Column ----
function BoardColumn({ group, tasks, onOpen, onDragOver, onDragLeave, onDrop, isOver, dragId, onDragStart, onDragEnd }) {
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); onDragOver(group.id); }}
      onDragLeave={onDragLeave}
      onDrop={(e) => { e.preventDefault(); onDrop(group.id); }}
      style={{
        background: isOver ? '#fdf3ea' : '#F1F3F7',
        border: isOver
          ? '1px solid #e7c8a8'
          : '1px solid #E6E9EF',
        boxShadow: isOver ? 'inset 0 0 0 1.5px rgba(221,122,54,0.4)' : 'none',
        borderRadius: 13,
        display: 'flex',
        flexDirection: 'column',
        transition: 'background .15s, border-color .15s, box-shadow .15s',
        minHeight: 120,
      }}
    >
      {/* Column header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '13px 14px 11px',
      }}>
        <span style={{
          width: 9, height: 9, borderRadius: '50%',
          background: group.color,
          flexShrink: 0,
        }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: '#101B2D' }}>
          {group.name}
        </span>
        <span style={{
          fontSize: 11,
          fontWeight: 600,
          color: '#69768B',
          background: '#fff',
          border: '1px solid #E6E9EF',
          borderRadius: 10,
          padding: '1px 8px',
        }}>
          {tasks.length}
        </span>
        <button
          style={{
            marginLeft: 'auto',
            width: 24,
            height: 24,
            borderRadius: 7,
            display: 'grid',
            placeItems: 'center',
            color: '#69768B',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
          title="Add task"
        >
          <Plus size={15} strokeWidth={2.2} />
        </button>
      </div>

      {/* Column body */}
      <div style={{
        padding: '0 9px 10px',
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
        flex: 1,
      }}>
        {tasks.length === 0 && (
          <div style={{
            fontSize: 11.5,
            color: '#9AA6B8',
            textAlign: 'center',
            padding: '18px 8px',
            border: '1.5px dashed #D9DEE7',
            borderRadius: 10,
          }}>
            Drop tasks here
          </div>
        )}
        {tasks.map((t) => (
          <TaskCard
            key={t.id}
            task={t}
            onOpen={onOpen}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            isDragging={dragId === t.id}
          />
        ))}

        {/* Add task ghost button at bottom */}
        <button style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          width: '100%',
          padding: '9px 10px',
          borderRadius: 9,
          fontSize: 12,
          fontWeight: 600,
          color: '#69768B',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          transition: 'background .12s, color .12s',
        }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#fff';
            e.currentTarget.style.color = '#33415A';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'none';
            e.currentTarget.style.color = '#69768B';
          }}
        >
          <Plus size={14} strokeWidth={2.2} /> Add task
        </button>
      </div>
    </div>
  );
}

// ---- Board View ----
function BoardView({ tasks, onOpen, onTasksChange }) {
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  const handleDragOver = useCallback((groupId) => {
    setOverId(groupId);
  }, []);

  const handleDragLeave = useCallback(() => {
    setOverId(null);
  }, []);

  const handleDrop = useCallback((groupId) => {
    if (!dragId) return;
    const moved = tasks.find((t) => t.id === dragId);
    if (moved && moved.groupId !== groupId) {
      onTasksChange(tasks.map((t) =>
        t.id === dragId ? { ...t, groupId } : t
      ));
    }
    setDragId(null);
    setOverId(null);
  }, [dragId, tasks, onTasksChange]);

  const handleDragStart = useCallback((e, id) => {
    setDragId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDragId(null);
    setOverId(null);
  }, []);

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14,
      alignItems: 'start',
      flex: 1,
    }}>
      {groups.map((g) => (
        <BoardColumn
          key={g.id}
          group={g}
          tasks={tasks.filter((t) => t.groupId === g.id)}
          onOpen={onOpen}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          isOver={overId === g.id}
          dragId={dragId}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        />
      ))}
    </div>
  );
}

// ---- List View ----
const COL_WIDTHS = ['1fr', '130px', '140px', '110px', '140px'];

function ListRow({ task, onOpen }) {
  const due = DUE_TONE[task.due.tone] || DUE_TONE.ok;
  const pct = STATUS_PROGRESS[task.status] ?? 0;
  const barColor = STATUS_BAR_COLOR[task.status] || '#9AA6B8';

  return (
    <div
      onClick={() => onOpen(task.id)}
      style={{
        display: 'grid',
        gridTemplateColumns: COL_WIDTHS.join(' '),
        alignItems: 'center',
        gap: 0,
        padding: '10px 14px',
        borderBottom: '1px solid #E6E9EF',
        cursor: 'pointer',
        transition: 'background .11s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = '#FAFBFC'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
    >
      {/* Task name + brief */}
      <div style={{ minWidth: 0, paddingRight: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#101B2D', lineHeight: 1.35, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {task.name}
        </div>
        <div style={{ fontSize: 11.5, color: '#69768B', lineHeight: 1.4, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {task.brief}
        </div>
      </div>

      {/* Status */}
      <div>
        <StatusChip status={task.status} />
      </div>

      {/* Assignees */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <div style={{ display: 'flex', flexDirection: 'row-reverse' }}>
          {task.assignees.map((a) => (
            <div key={a} style={{ marginLeft: -6, boxShadow: '0 0 0 2px #fff', borderRadius: '50%' }}>
              <Avatar personId={a} size={22} />
            </div>
          ))}
        </div>
        <span style={{ fontSize: 12, color: '#33415A', fontWeight: 500, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {task.assignees.map((a) => by(a)?.name?.split(' ')[0]).filter(Boolean).join(', ')}
        </span>
      </div>

      {/* Due */}
      <div>
        <span style={{
          fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 5,
          color: due.c, background: due.bg, whiteSpace: 'nowrap',
        }}>
          {task.due.text}
        </span>
      </div>

      {/* Progress bar + label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <div style={{ flex: 1, height: 6, background: '#EEF1F5', borderRadius: 99, overflow: 'hidden', maxWidth: 90 }}>
          <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: 99, transition: 'width .2s' }} />
        </div>
        <span style={{ fontSize: 11, color: '#69768B', fontWeight: 600, minWidth: 28 }}>{pct}%</span>
      </div>
    </div>
  );
}

function ListView({ tasks, onOpen }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #E6E9EF', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)' }}>
      {/* Table header */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: COL_WIDTHS.join(' '),
        gap: 0,
        padding: '8px 14px',
        borderBottom: '2px solid #E6E9EF',
        background: '#FAFBFC',
      }}>
        {['Task', 'Status', 'Assignee', 'Due', 'Progress'].map((h) => (
          <div key={h} style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#69768B' }}>
            {h}
          </div>
        ))}
      </div>

      {/* Group sections */}
      {groups.map((g) => {
        const groupTasks = tasks.filter((t) => t.groupId === g.id);
        return (
          <div key={g.id}>
            {/* Group header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 14px 7px',
              background: '#F7F9FB',
              borderTop: '1px solid #E6E9EF',
              borderBottom: '1px solid #E6E9EF',
            }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: g.color, flexShrink: 0 }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#101B2D' }}>{g.name}</span>
              <span style={{
                fontSize: 10.5, fontWeight: 600, color: '#69768B',
                background: '#fff', border: '1px solid #E6E9EF',
                borderRadius: 9, padding: '1px 8px',
              }}>
                {groupTasks.length}
              </span>
            </div>

            {/* Task rows */}
            {groupTasks.map((t) => (
              <ListRow key={t.id} task={t} onOpen={onOpen} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

// ---- Empty state for non-implemented views ----
function EmptyView({ name }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 20px',
      color: '#9AA6B8',
      gap: 8,
    }}>
      <div style={{ fontSize: 15, fontWeight: 600 }}>{name} view</div>
      <div style={{ fontSize: 13 }}>Available in the full product — demo placeholder.</div>
    </div>
  );
}

// ---- Main Project Screen ----
export default function Project() {
  const [activeView, setActiveView] = useState('Board');
  const [tasks, setTasks] = useState(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const { setCopilotState } = useCopilot();

  useEffect(() => {
    setCopilotState({
      cards: copilot.cards,
      context: 'Project',
      previewLabel: copilot.previewLabel,
      previewCount: copilot.previewCount,
    });
  }, [setCopilotState]);

  const completeCount = tasks.filter((t) => t.status === 'complete').length;

  const handleOpen = useCallback((id) => {
    setSelectedTaskId(id);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <PageHead taskCount={tasks.length} completeCount={completeCount} />
      <ViewTabs activeView={activeView} onSetView={setActiveView} />

      {activeView === 'Board' && (
        <BoardView
          tasks={tasks}
          onOpen={handleOpen}
          onTasksChange={setTasks}
        />
      )}
      {activeView === 'List' && (
        <ListView tasks={tasks} onOpen={handleOpen} />
      )}
      {activeView === 'Calendar' && <EmptyView name="Calendar" />}
      {activeView === 'Timeline' && <EmptyView name="Timeline" />}

      <TaskDrawer
        taskId={selectedTaskId}
        tasks={tasks}
        onClose={() => setSelectedTaskId(null)}
      />

      <div style={{ height: 20 }} />
    </div>
  );
}
