import React, { useState } from 'react';
import { BookmarkPlus, Trash2 } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { StudyNote } from '../services/localAssistant';

interface LocalNotesCardProps {
  t: TranslationBundle;
  online: boolean;
  notes: StudyNote[];
  onSaveNote: (text: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onApplyParams: (params: Record<string, number>) => void;
}

export const LocalNotesCard: React.FC<LocalNotesCardProps> = ({
  t,
  online,
  notes,
  onSaveNote,
  onDeleteNote,
  onApplyParams,
}) => {
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const trimmed = draft.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    try {
      await onSaveNote(trimmed);
      setDraft('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="notes-card">
      <div className="notes-header">
        <p className="section-label" style={{ margin: 0 }}>
          {t.notes.title}
        </p>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          {online ? t.notes.storageSqlite : t.notes.storageBrowser}
        </span>
      </div>

      <textarea
        className="notes-textarea"
        placeholder={t.notes.placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="primary-btn"
          onClick={handleSave}
          disabled={!draft.trim() || saving}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <BookmarkPlus size={14} />
          <span>{t.notes.saveSnapshot}</span>
        </button>
      </div>

      {notes.length === 0 ? (
        <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          {t.notes.empty}
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {notes.map((n) => (
            <div key={n.id} className="note-entry">
              <p className="note-entry-text">{n.content}</p>
              <div className="note-entry-meta">
                <span>
                  {new Date(n.createdAt).toLocaleString(undefined, {
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <div className="note-entry-actions">
                  <button
                    type="button"
                    className="mini-link-btn"
                    onClick={() => onApplyParams(n.params)}
                  >
                    {t.notes.applyParams}
                  </button>
                  <button
                    type="button"
                    className="mini-link-btn danger"
                    onClick={() => onDeleteNote(n.id)}
                    aria-label={t.notes.delete}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
