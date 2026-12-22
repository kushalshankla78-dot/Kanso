import React, { useEffect, useState } from 'react';
import { StickyNote, Plus, Trash2, Link, Copy, Check, Download, X } from 'lucide-react';

const DEFAULT_NOTES = [
  {
    id: 'note-welcome',
    title: 'Quick Scratchpad',
    content: 'Use Kanso Notes to jot down ideas, lecture notes, or clip any webpage link in one click.',
    updatedAt: 'Just now',
  },
];

export default function NotesDrawer({ theme, accent, activeTab, onClose }) {
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_notes');
      return saved ? JSON.parse(saved) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });
  const [selectedId, setSelectedId] = useState(() => notes[0]?.id || null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    localStorage.setItem('kanso_notes', JSON.stringify(notes));
  }, [notes]);

  const activeNote = notes.find((n) => n.id === selectedId) || notes[0];

  const updateActiveNote = (patch) => {
    if (!activeNote) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? { ...n, ...patch, updatedAt: now } : n))
    );
  };

  const createNote = () => {
    const fresh = {
      id: `note-${Date.now()}`,
      title: `Note ${notes.length + 1}`,
      content: '',
      updatedAt: 'Just now',
    };
    setNotes((prev) => [fresh, ...prev]);
    setSelectedId(fresh.id);
  };

  const deleteNote = (id) => {
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      if (next.length === 0) {
        const fallback = { id: `note-${Date.now()}`, title: 'Untitled', content: '', updatedAt: 'Just now' };
        setSelectedId(fallback.id);
        return [fallback];
      }
      if (selectedId === id) setSelectedId(next[0].id);
      return next;
    });
  };

  const clipCurrentPage = () => {
    if (!activeTab || activeTab.url === 'kanso://newtab') return;
    const snippet = `\n[${activeTab.title || 'Page'}](${activeTab.url})\n`;
    updateActiveNote({ content: (activeNote?.content || '') + snippet });
  };

  const copyContent = () => {
    if (!activeNote) return;
    navigator.clipboard?.writeText(`# ${activeNote.title}\n\n${activeNote.content}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const exportMarkdown = () => {
    if (!activeNote) return;
    const blob = new Blob([`# ${activeNote.title}\n\n${activeNote.content}`], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeNote.title || 'kanso-note').replace(/[^a-z0-9-_]/gi, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const words = (activeNote?.content || '').trim() ? activeNote.content.trim().split(/\s+/).length : 0;

  return (
    <aside
      className={`w-80 shrink-0 flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden animate-fade-in`}
    >
      {/* Header */}
      <div className={`h-11 px-3.5 flex items-center justify-between border-b ${theme.border}`}>
        <div className="flex items-center gap-2">
          <StickyNote className="w-4 h-4" style={{ color: accent.hex }} />
          <span className={`text-xs font-semibold ${theme.textPrimary}`}>Kanso Notes</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={createNote}
            title="New Note"
            className={`p-1 rounded-lg ${theme.surfaceHover} ${theme.textPrimary}`}
          >
            <Plus className="w-4 h-4" />
          </button>
          <button onClick={onClose} className={`p-1 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Note Switcher Pills */}
      <div className={`px-3 py-2 flex gap-1.5 overflow-x-auto border-b ${theme.border}`}>
        {notes.map((n) => {
          const active = n.id === activeNote?.id;
          return (
            <div
              key={n.id}
              onClick={() => setSelectedId(n.id)}
              className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] cursor-pointer shrink-0 transition border ${
                active
                  ? 'text-white border-transparent shadow-sm'
                  : `${theme.border} ${theme.surfaceBg} ${theme.textMuted} ${theme.surfaceHover}`
              }`}
              style={active ? { backgroundColor: accent.hex } : undefined}
            >
              <span className="max-w-[90px] truncate">{n.title || 'Untitled'}</span>
              {notes.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(n.id);
                  }}
                  className="opacity-60 hover:opacity-100"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Editor */}
      {activeNote && (
        <div className="flex-1 flex flex-col p-3.5 min-h-0">
          <input
            value={activeNote.title}
            onChange={(e) => updateActiveNote({ title: e.target.value })}
            placeholder="Note title..."
            className={`w-full bg-transparent outline-none text-sm font-semibold mb-2 ${theme.textPrimary}`}
          />
          <textarea
            value={activeNote.content}
            onChange={(e) => updateActiveNote({ content: e.target.value })}
            placeholder="Write notes, ideas, or markdown..."
            className={`flex-1 w-full bg-transparent outline-none resize-none text-xs leading-relaxed ${theme.textPrimary} placeholder:text-zinc-500`}
          />
        </div>
      )}

      {/* Footer Toolbar */}
      <div className={`px-3 py-2.5 border-t ${theme.border} flex items-center justify-between gap-2`}>
        <span className={`text-[10px] font-mono ${theme.textMuted}`}>
          {words}w • {activeNote?.updatedAt}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={clipCurrentPage}
            disabled={!activeTab || activeTab.url === 'kanso://newtab'}
            title="Clip Current Webpage Link"
            className={`px-2 py-1 rounded-lg text-[10px] font-medium border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} disabled:opacity-35 flex items-center gap-1`}
          >
            <Link className="w-3 h-3" style={{ color: accent.hex }} />
            <span>Clip Page</span>
          </button>
          <button
            onClick={copyContent}
            title="Copy Note"
            className={`p-1.5 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={exportMarkdown}
            title="Export as Markdown (.md)"
            className={`p-1.5 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
