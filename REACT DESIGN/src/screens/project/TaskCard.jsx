import { GripVertical, Check, Paperclip, MessageSquare } from 'lucide-react';
import StatusChip from '../../components/StatusChip';
import Avatar from '../../components/Avatar';

const DUE_TONE = {
  overdue: { c: '#C0271F', bg: '#FCEBEA' },
  today:   { c: '#9A6207', bg: '#FBF1DD' },
  soon:    { c: '#52677F', bg: '#EEF1F5' },
  ok:      { c: '#697587', bg: '#F1F3F7' },
  done:    { c: '#1F7A4D', bg: '#E7F4ED' },
};

export default function TaskCard({ task, onOpen, onDragStart, onDragEnd, isDragging }) {
  const due = DUE_TONE[task.due.tone] || DUE_TONE.ok;
  const doneSubs = task.subtasks.filter((s) => s.done).length;
  const totalSubs = task.subtasks.length;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(task.id)}
      style={{
        position: 'relative',
        background: '#fff',
        border: '1px solid #E6E9EF',
        borderRadius: 11,
        boxShadow: '0 1px 2px rgba(16,27,45,.05)',
        padding: 12,
        cursor: 'pointer',
        transition: 'box-shadow .13s, border-color .13s, transform .13s',
        opacity: isDragging ? 0.4 : 1,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 1px 2px rgba(16,27,45,.04), 0 4px 14px rgba(16,27,45,.05)';
        e.currentTarget.style.borderColor = '#D9DEE7';
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 1px 2px rgba(16,27,45,.05)';
        e.currentTarget.style.borderColor = '#E6E9EF';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* drag handle — top-right, appears on hover */}
      <span style={{
        position: 'absolute', top: 9, right: 9,
        color: '#9AA6B8', cursor: 'grab',
        display: 'flex', alignItems: 'center',
      }}>
        <GripVertical size={14} />
      </span>

      {/* top row: status chip + due date chip */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <StatusChip status={task.status} />
        <span style={{
          marginLeft: 'auto',
          fontSize: 10.5,
          fontWeight: 700,
          padding: '2px 8px',
          borderRadius: 5,
          color: due.c,
          background: due.bg,
          whiteSpace: 'nowrap',
        }}>
          {task.due.text}
        </span>
      </div>

      {/* title */}
      <div style={{
        fontSize: 13,
        fontWeight: 600,
        color: '#101B2D',
        lineHeight: 1.4,
        marginBottom: 5,
        paddingRight: 16,
      }}>
        {task.name}
      </div>

      {/* brief description — max 2 lines via line-clamp */}
      <div style={{
        fontSize: 11.5,
        color: '#69768B',
        lineHeight: 1.45,
        marginBottom: 11,
        overflow: 'hidden',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
      }}>
        {task.brief}
      </div>

      {/* footer: meta + assignees */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        {/* meta counts */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {totalSubs > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#69768B', fontWeight: 500 }}>
              <Check size={12} strokeWidth={2.2} />
              {doneSubs}/{totalSubs}
            </span>
          )}
          {task.attachments.length > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#69768B', fontWeight: 500 }}>
              <Paperclip size={12} />
              {task.attachments.length}
            </span>
          )}
          {task.comments.length > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#69768B', fontWeight: 500 }}>
              <MessageSquare size={12} />
              {task.comments.length}
            </span>
          )}
        </div>

        {/* assignee avatar stack (right-to-left overlap) */}
        <div style={{ display: 'flex', flexDirection: 'row-reverse' }}>
          {task.assignees.map((a) => (
            <div key={a} style={{ marginLeft: -6, boxShadow: '0 0 0 2px #fff', borderRadius: '50%' }}>
              <Avatar personId={a} size={22} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
