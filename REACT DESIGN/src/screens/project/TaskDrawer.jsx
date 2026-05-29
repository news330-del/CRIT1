import { Calendar, FileText, Shield, X, Check } from 'lucide-react';
import Drawer from '../../components/Drawer';
import StatusChip from '../../components/StatusChip';
import Avatar from '../../components/Avatar';
import { by } from '../../data';
import { groups } from '../../data/project';

function FieldRow({ label, children }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '100px 1fr',
      alignItems: 'center',
      gap: 10,
      padding: '8px 0',
      borderBottom: '1px solid #F0F2F6',
    }}>
      <span style={{ fontSize: 11.5, fontWeight: 600, color: '#69768B' }}>{label}</span>
      <div style={{ fontSize: 13, color: '#101B2D' }}>{children}</div>
    </div>
  );
}

function Section({ label, count, children }) {
  return (
    <div style={{ marginTop: 20 }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        fontSize: 11.5,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        color: '#69768B',
        marginBottom: 10,
      }}>
        {label}
        {count !== undefined && (
          <span style={{
            fontSize: 10.5,
            fontWeight: 600,
            color: '#9AA6B8',
            background: '#F0F2F6',
            borderRadius: 8,
            padding: '1px 7px',
          }}>
            {count}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export default function TaskDrawer({ taskId, tasks, onClose }) {
  const task = tasks.find((t) => t.id === taskId) ?? null;
  const group = task ? (groups.find((g) => g.id === task.groupId) ?? null) : null;

  return (
    <Drawer open={!!task} onClose={onClose} width={520}>
      {task && (
        <>
          {/* Custom header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 16,
            paddingBottom: 14,
            borderBottom: '1px solid #E6E9EF',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <StatusChip status={task.status} />
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 10.5,
                fontWeight: 600,
                color: '#69768B',
                background: '#F0F2F6',
                border: '1px solid #E6E9EF',
                borderRadius: 6,
                padding: '2px 8px',
              }}>
                <Shield size={11} /> Read-only preview
              </span>
            </div>
            <button
              onClick={onClose}
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 30, height: 30, borderRadius: 8,
                border: '1px solid #E6E9EF', background: '#fff',
                color: '#69768B', cursor: 'pointer', flexShrink: 0,
              }}
            >
              <X size={15} strokeWidth={2.2} />
            </button>
          </div>

          {/* Task title */}
          <h2 style={{
            fontSize: 19,
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: '#101B2D',
            margin: '0 0 14px',
            lineHeight: 1.3,
          }}>
            {task.name}
          </h2>

          {/* Fields */}
          <div style={{
            background: '#FAFBFC',
            border: '1px solid #E6E9EF',
            borderRadius: 10,
            padding: '4px 14px',
            marginBottom: 4,
          }}>
            <FieldRow label="Assignee">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {task.assignees.map((a) => (
                  <span key={a} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Avatar personId={a} size={20} />
                    <span style={{ fontSize: 12.5, fontWeight: 500, color: '#33415A' }}>
                      {by(a)?.name ?? a}
                    </span>
                  </span>
                ))}
              </div>
            </FieldRow>
            <FieldRow label="Due date">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={13} style={{ color: '#69768B' }} />
                {task.due.text}
              </span>
            </FieldRow>
            {group && (
              <FieldRow label="Project">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <span style={{
                    width: 9, height: 9, borderRadius: '50%',
                    background: group.color, flexShrink: 0,
                  }} />
                  {group.name}
                </span>
              </FieldRow>
            )}
            <FieldRow label="Status">
              <StatusChip status={task.status} />
            </FieldRow>
          </div>

          {/* Description */}
          {task.description && (
            <Section label="Description">
              <p style={{
                fontSize: 13.5,
                color: '#33415A',
                lineHeight: 1.6,
                margin: 0,
              }}>
                {task.description}
              </p>
            </Section>
          )}

          {/* Subtasks */}
          {task.subtasks?.length > 0 && (
            <Section
              label="Subtasks"
              count={`${task.subtasks.filter((s) => s.done).length}/${task.subtasks.length}`}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {task.subtasks.map((s, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 13,
                    color: s.done ? '#9AA6B8' : '#33415A',
                    textDecoration: s.done ? 'line-through' : 'none',
                  }}>
                    <span style={{
                      width: 16, height: 16, borderRadius: 4,
                      border: s.done ? '1.5px solid #1F7A4D' : '1.5px solid #C8D0DC',
                      background: s.done ? '#1F7A4D' : '#fff',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {s.done && <Check size={10} color="#fff" strokeWidth={3} />}
                    </span>
                    {s.t}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Related decisions */}
          {task.decisions?.length > 0 && (
            <Section label="Related Decision Log entries">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {task.decisions.map((d, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    background: '#F3F6FB',
                    border: '1px solid #E6E9EF',
                    borderRadius: 8,
                    padding: '8px 12px',
                  }}>
                    <span style={{
                      fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
                      letterSpacing: '0.06em', color: '#2563CE',
                      background: '#E8EFFC', border: '1px solid #C9D9F5',
                      borderRadius: 5, padding: '2px 7px', flexShrink: 0,
                    }}>
                      Decision
                    </span>
                    <span style={{ fontSize: 12.5, color: '#33415A', flex: 1, lineHeight: 1.4 }}>
                      {d.t}
                    </span>
                    <Avatar personId={d.who} size={20} />
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Attachments */}
          {task.attachments?.length > 0 && (
            <Section label="Attachments">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {task.attachments.map((a, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '7px 10px',
                    background: '#FAFBFC',
                    border: '1px solid #E6E9EF',
                    borderRadius: 8,
                  }}>
                    <span style={{
                      width: 28, height: 28, borderRadius: 7,
                      background: '#EEF1F5', display: 'inline-flex',
                      alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <FileText size={14} color="#69768B" />
                    </span>
                    <code style={{
                      fontSize: 12,
                      fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
                      color: '#33415A',
                    }}>
                      {a.name}
                    </code>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Comments */}
          <Section label="Comments" count={task.comments?.length ?? 0}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(!task.comments || task.comments.length === 0) && (
                <div style={{ fontSize: 12.5, color: '#9AA6B8' }}>No comments yet.</div>
              )}
              {task.comments?.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: 10 }}>
                  <Avatar personId={c.who} size={28} />
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4,
                    }}>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: '#101B2D' }}>
                        {by(c.who)?.name ?? c.who}
                      </span>
                      <span style={{
                        fontSize: 11,
                        color: '#9AA6B8',
                        fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
                      }}>
                        {c.time} ago
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: '#33415A', lineHeight: 1.5 }}>
                      {c.text}
                    </div>
                  </div>
                </div>
              ))}

              {/* Stub comment input */}
              <div style={{
                display: 'flex', gap: 10, alignItems: 'center',
                marginTop: 4,
              }}>
                <Avatar personId="dana" size={28} />
                <div style={{
                  flex: 1,
                  padding: '8px 12px',
                  border: '1px solid #E6E9EF',
                  borderRadius: 9,
                  fontSize: 13,
                  color: '#9AA6B8',
                  cursor: 'text',
                  background: '#FAFBFC',
                }}>
                  Write a comment…
                </div>
              </div>
            </div>
          </Section>

          <div style={{ height: 24 }} />
        </>
      )}
    </Drawer>
  );
}
