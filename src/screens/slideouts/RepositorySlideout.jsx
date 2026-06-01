import { useState } from 'react';
import { ChevronRight, Shield, Network, MessageSquare, BookOpen, FileText, Sparkles, ListChecks } from 'lucide-react';
import Drawer from '../../components/Drawer';
import Avatar from '../../components/Avatar';
import StatusChip from '../../components/StatusChip';
import { by } from '../../data';
import { folders, documents, defaultFolder, defaultDoc } from '../../data/repo';

const EXEC_BRIEF_FOLDER_ID = 'exec-brief';

function cardToDoc(card) {
  const sections = [{ h: 'Executive Status', body: card.body }];
  if (card.recommendation) {
    sections.push({ h: card.recommendation.label, body: `${card.recommendation.value} — ${card.recommendation.rationale}` });
  }
  return {
    id: `exec-${card.id}`,
    name: `exec-brief-${card.id}.md`,
    ai: true,
    author: 'dana',
    summary: card.body.slice(0, 110) + (card.body.length > 110 ? '…' : ''),
    created: 'Just now',
    updated: 'Just now',
    sections,
  };
}

const FOLDER_ICON = { network: Network, shield: Shield, message: MessageSquare, ledger: BookOpen };

function findFolderLabel(id, list) {
  for (const f of list) {
    if (f.id === id) return f.label;
    if (f.children) {
      const found = findFolderLabel(id, f.children);
      if (found) return found;
    }
  }
  return id;
}

function DocCard({ doc, selected, onSelect }) {
  const author = by(doc.author);
  return (
    <button
      onClick={() => onSelect(doc.id)}
      style={{
        display: 'flex', flexDirection: 'column', gap: 5,
        textAlign: 'left', width: '100%',
        border: `1px solid ${selected ? '#DD7A36' : doc.ai ? '#DDD6F6' : '#E6E9EF'}`,
        borderRadius: 10, padding: '10px 11px',
        background: selected ? '#fffdfb' : doc.ai ? '#faf9fe' : '#fff',
        boxShadow: selected ? '0 0 0 1px #DD7A36' : 'none',
        cursor: 'pointer', transition: 'border-color .12s, background .12s',
      }}
    >
      {/* top row: icon + name + restricted */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{
          width: 22, height: 22, borderRadius: 6, flexShrink: 0,
          background: doc.ai ? '#F2EFFC' : '#EEF1F6',
          color: doc.ai ? '#6A5BD0' : '#69768B',
          display: 'grid', placeItems: 'center',
        }}>
          {doc.ai ? <Sparkles size={13} /> : <FileText size={13} />}
        </span>
        <code style={{
          fontSize: 11.5, fontWeight: 600, color: '#101B2D',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0,
          fontFamily: '"IBM Plex Mono", monospace',
        }}>{doc.name}</code>
        {doc.restricted && (
          <Shield size={11} style={{ flexShrink: 0, color: '#9A6207' }} title={doc.privileged ? 'Privileged' : 'Restricted'} />
        )}
      </div>

      {/* AI badge */}
      {doc.ai && (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 4, alignSelf: 'flex-start',
          fontSize: 9.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase',
          color: '#6A5BD0', background: '#F2EFFC', border: '1px solid #DDD6F6',
          borderRadius: 5, padding: '1px 6px',
        }}>
          <Sparkles size={9} /> AI-generated · review required
        </span>
      )}

      {/* summary */}
      <div style={{ fontSize: 11.5, color: '#33415A', lineHeight: 1.45 }}>{doc.summary}</div>

      {/* task meta */}
      {doc.task && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            fontSize: 10.5, color: '#69768B',
            background: '#f1f3f7', borderRadius: 5, padding: '2px 7px',
          }}>
            <ListChecks size={11} style={{ flexShrink: 0 }} /> {doc.task}
          </span>
        </div>
      )}

      {/* footer: avatar + name + dates */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
        paddingTop: 6, borderTop: '1px solid #E6E9EF',
      }}>
        {author && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#33415A', fontWeight: 500 }}>
            <Avatar personId={doc.author} size={18} />
            {author.name.split(' ')[0]}
          </span>
        )}
        <span style={{
          fontSize: 9.5, color: '#9AA6B8', textAlign: 'right',
          fontFamily: '"IBM Plex Mono", monospace',
        }}>
          Created {doc.created} · Updated {doc.updated}
        </span>
      </div>
    </button>
  );
}

function hl(text) {
  if (!text) return text;
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((p, i) =>
    /^\[.+\]$/.test(p) ? (
      <span key={i} style={{
        fontSize: '10.5px', fontWeight: 700, fontFamily: '"IBM Plex Mono", monospace',
        color: '#9A6207', background: '#FBF1DD', borderRadius: 4, padding: '1px 6px', whiteSpace: 'nowrap',
      }}>{p}</span>
    ) : p
  );
}

function DocReader({ doc }) {
  const author = by(doc.author);
  return (
    <>
      <div style={{ padding: '15px 18px 13px', borderBottom: '1px solid #E6E9EF', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 9 }}>
          <span style={{
            width: 28, height: 28, borderRadius: 6, flexShrink: 0,
            background: doc.ai ? '#F2EFFC' : '#EEF1F6',
            color: doc.ai ? '#6A5BD0' : '#69768B',
            display: 'grid', placeItems: 'center',
          }}>
            {doc.ai ? <Sparkles size={15} /> : <FileText size={15} />}
          </span>
          <code style={{
            fontSize: 14, fontWeight: 700, color: '#101B2D',
            fontFamily: '"IBM Plex Mono", monospace',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{doc.name}</code>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap', marginBottom: 6 }}>
          {author && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#33415A', fontWeight: 500 }}>
              <Avatar personId={doc.author} size={20} />
              {author.name}
            </span>
          )}
          {doc.version && (
            <span style={{
              fontSize: '10.5px', fontWeight: 700, fontFamily: '"IBM Plex Mono", monospace',
              color: '#69768B', background: '#f1f3f7', borderRadius: 5, padding: '2px 7px',
            }}>{doc.version}</span>
          )}
          {doc.status && <StatusChip status={doc.status} />}
          {doc.restricted && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '10.5px', fontWeight: 700,
              color: '#9A6207', background: '#FBF1DD', border: '1px solid #EFD8AC',
              borderRadius: 5, padding: '2px 8px',
            }}>
              <Shield size={11} style={{ flexShrink: 0 }} />
              {doc.privileged ? 'Privileged' : 'Restricted'}
            </span>
          )}
        </div>
        <div style={{ fontSize: '10.5px', color: '#9AA6B8' }}>
          Created {doc.created} · Last updated {doc.updated}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
        {doc.ai && (
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 9,
            background: '#F2EFFC', border: '1px solid #DDD6F6', borderRadius: 10,
            padding: '11px 12px', marginBottom: 16, fontSize: '11.5px', color: '#33415A', lineHeight: 1.45,
          }}>
            <Sparkles size={14} style={{ color: '#6A5BD0', flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong style={{ color: '#6A5BD0' }}>AI-generated by Crisis Co-pilot.</strong>
              {' '}Assembled from logged Facts and Decisions — review before distribution.
            </div>
          </div>
        )}
        {doc.sections
          ? doc.sections.map((s, i) => (
              <div key={i} style={{ marginBottom: 15 }}>
                <div style={{
                  fontSize: 12, fontWeight: 700, color: '#101B2D', marginBottom: 5,
                  fontFamily: '"IBM Plex Mono", monospace',
                }}>{s.h}</div>
                <p style={{ fontSize: '12.5px', color: '#33415A', lineHeight: 1.65, margin: '0 0 11px' }}>
                  {hl(s.body)}
                </p>
              </div>
            ))
          : (doc.body || []).map((p, i) => (
              <p key={i} style={{ fontSize: '12.5px', color: '#33415A', lineHeight: 1.65, margin: '0 0 11px' }}>
                {hl(p)}
              </p>
            ))
        }
      </div>

      <div style={{
        display: 'flex', gap: 8, padding: '12px 18px',
        borderTop: '1px solid #E6E9EF', background: '#fafbfc', flexShrink: 0,
      }}>
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontSize: 12, fontWeight: 600, color: '#fff', background: '#162338',
          border: 'none', borderRadius: 9, padding: '6px 12px', cursor: 'pointer',
        }}>
          <FileText size={13} /> Open in editor
        </button>
        <button style={{
          fontSize: 12, fontWeight: 600, color: '#33415A', background: '#fff',
          border: '1px solid #E6E9EF', borderRadius: 9, padding: '6px 12px', cursor: 'pointer',
        }}>Download</button>
        <button style={{
          fontSize: 12, fontWeight: 600, color: '#33415A', background: '#fff',
          border: '1px solid #E6E9EF', borderRadius: 9, padding: '6px 12px', cursor: 'pointer',
        }}>Share</button>
      </div>
    </>
  );
}

function FolderRow({ f, child, selectedFolderId, expanded, onPickFolder, onToggleExpand }) {
  const hasKids = f.children && f.children.length > 0;
  const isSel = selectedFolderId === f.id;
  const isOpen = expanded[f.id];
  const FolderIcon = !child && FOLDER_ICON[f.icon];
  const docCount = (documents[f.id] || []).length;

  return (
    <>
      <button
        onClick={() => {
          if (hasKids) onToggleExpand(f.id);
          onPickFolder(f.id);
        }}
        style={{
          display: 'flex', alignItems: 'center', gap: 7,
          width: '100%', textAlign: 'left',
          padding: child ? '8px 12px 8px 30px' : '8px 12px',
          fontSize: child ? 12 : 12.5,
          fontWeight: isSel ? 600 : 500,
          color: isSel ? '#B85F22' : '#33415A',
          background: isSel ? '#fdf3ea' : 'transparent',
          boxShadow: isSel ? 'inset 2px 0 0 #DD7A36' : 'none',
          border: 'none', cursor: 'pointer', transition: 'background .1s',
        }}
      >
        {hasKids ? (
          <ChevronRight
            size={13}
            strokeWidth={2.2}
            style={{
              flexShrink: 0,
              color: '#9AA6B8',
              transform: isOpen ? 'rotate(90deg)' : 'none',
              transition: 'transform .15s',
            }}
          />
        ) : (
          <span style={{ width: 13, flexShrink: 0 }} />
        )}
        {FolderIcon ? (
          <FolderIcon size={15} style={{ flexShrink: 0, color: isSel ? '#DD7A36' : '#69768B' }} />
        ) : child ? (
          <FileText size={13} style={{ flexShrink: 0, color: isSel ? '#DD7A36' : '#9AA6B8' }} />
        ) : null}
        <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {f.label}
        </span>
        {f.restricted && (
          <Shield size={12} style={{ flexShrink: 0, color: '#9A6207' }} title="Restricted" />
        )}
        {docCount > 0 && (
          <span style={{ fontSize: 10, color: '#9AA6B8', fontFamily: '"IBM Plex Mono", monospace' }}>
            {docCount}
          </span>
        )}
      </button>
      {hasKids && isOpen && f.children.map(c => (
        <FolderRow
          key={c.id}
          f={c}
          child
          selectedFolderId={selectedFolderId}
          expanded={expanded}
          onPickFolder={onPickFolder}
          onToggleExpand={onToggleExpand}
        />
      ))}
    </>
  );
}

export default function RepositorySlideout({ open, onClose, execBriefItems = [] }) {
  const [selectedFolderId, setSelectedFolderId] = useState(defaultFolder);
  const [selectedDocId, setSelectedDocId] = useState(defaultDoc);
  const [expanded, setExpanded] = useState({ legal: true, regulatory: true });

  const execBriefDocs = execBriefItems.map(cardToDoc);
  const docsForFolder = selectedFolderId === EXEC_BRIEF_FOLDER_ID
    ? execBriefDocs
    : (documents[selectedFolderId] || []);
  const selectedDoc = docsForFolder.find(d => d.id === selectedDocId) || null;

  const pickFolder = (id) => {
    setSelectedFolderId(id);
    const docs = id === EXEC_BRIEF_FOLDER_ID ? execBriefDocs : (documents[id] || []);
    setSelectedDocId(docs[0] ? docs[0].id : null);
  };

  const toggleExpand = (id) => {
    setExpanded(e => ({ ...e, [id]: !e[id] }));
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="min(960px,96vw)"
      title="Repository — CRIT-2026-0147"
      subtitle="All documents · folders, tasks & reading pane"
      flush
    >
      <div style={{ display: 'flex', width: '100%', minHeight: 0, flex: 1 }}>

        {/* LEFT — folder tree */}
        <div style={{
          flex: '0 0 196px',
          borderRight: '1px solid #E6E9EF',
          background: '#fafbfc',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div style={{
            fontSize: 10,
            textTransform: 'uppercase',
            letterSpacing: '.09em',
            color: '#69768B',
            fontWeight: 700,
            padding: '12px 14px 9px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            borderBottom: '1px solid #E6E9EF',
            flexShrink: 0,
          }}>
            Folders
          </div>
          {folders.map(f => (
            <FolderRow
              key={f.id}
              f={f}
              selectedFolderId={selectedFolderId}
              expanded={expanded}
              onPickFolder={pickFolder}
              onToggleExpand={toggleExpand}
            />
          ))}
          {execBriefDocs.length > 0 && (
            <button
              onClick={() => pickFolder(EXEC_BRIEF_FOLDER_ID)}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                width: '100%', textAlign: 'left',
                padding: '8px 12px',
                fontSize: 12.5,
                fontWeight: selectedFolderId === EXEC_BRIEF_FOLDER_ID ? 600 : 500,
                color: selectedFolderId === EXEC_BRIEF_FOLDER_ID ? '#B85F22' : '#33415A',
                background: selectedFolderId === EXEC_BRIEF_FOLDER_ID ? '#fdf3ea' : 'transparent',
                boxShadow: selectedFolderId === EXEC_BRIEF_FOLDER_ID ? 'inset 2px 0 0 #DD7A36' : 'none',
                border: 'none', cursor: 'pointer', transition: 'background .1s',
              }}
            >
              <span style={{ width: 13, flexShrink: 0 }} />
              <Sparkles size={15} style={{ flexShrink: 0, color: selectedFolderId === EXEC_BRIEF_FOLDER_ID ? '#DD7A36' : '#6A5BD0' }} />
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Exec Brief
              </span>
              <span style={{ fontSize: 10, color: '#9AA6B8', fontFamily: '"IBM Plex Mono", monospace' }}>
                {execBriefDocs.length}
              </span>
            </button>
          )}
        </div>

        {/* CENTER — document list */}
        <div style={{
          flex: '0 0 312px',
          borderRight: '1px solid #E6E9EF',
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          background: '#fff',
        }}>
          {/* pane label */}
          <div style={{
            fontSize: 10, textTransform: 'uppercase', letterSpacing: '.09em',
            color: '#69768B', fontWeight: 700,
            padding: '12px 14px 9px',
            display: 'flex', alignItems: 'center', gap: 8,
            borderBottom: '1px solid #E6E9EF', flexShrink: 0,
          }}>
            {selectedFolderId === EXEC_BRIEF_FOLDER_ID ? 'Exec Brief' : findFolderLabel(selectedFolderId, folders)}
            <span style={{ fontWeight: 500, color: '#9AA6B8', letterSpacing: 0, textTransform: 'none', fontSize: 11, marginLeft: 2 }}>
              · {docsForFolder.length} {docsForFolder.length === 1 ? 'document' : 'documents'}
            </span>
          </div>

          {/* scrollable doc list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '10px 10px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {docsForFolder.length === 0 ? (
              <div style={{ fontSize: 12.5, color: '#9AA6B8', textAlign: 'center', paddingTop: 32 }}>
                This folder has no documents.
              </div>
            ) : (
              docsForFolder.map(doc => (
                <DocCard
                  key={doc.id}
                  doc={doc}
                  selected={selectedDocId === doc.id}
                  onSelect={setSelectedDocId}
                />
              ))
            )}
          </div>
        </div>

        {/* RIGHT — reading pane */}
        <div style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          background: '#fff',
        }}>
          {selectedDoc ? (
            <DocReader doc={selectedDoc} />
          ) : (
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 11,
              color: '#9AA6B8', fontSize: '12.5px',
            }}>
              <span style={{
                width: 46, height: 46, borderRadius: 12, background: '#eef1f5',
                display: 'grid', placeItems: 'center',
              }}>
                <FileText size={22} style={{ color: '#9AA6B8' }} />
              </span>
              <div>Select a document to preview it here.</div>
            </div>
          )}
        </div>

      </div>
    </Drawer>
  );
}
