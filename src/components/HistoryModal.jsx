import React, { useMemo, useState } from 'react';
import { History, Search, Trash2, X, ExternalLink } from 'lucide-react';

export default function HistoryModal({
  isOpen,
  onClose,
  theme,
  accent,
  historyItems,
  onOpenUrl,
  onClearHistory,
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return historyItems;
    return historyItems.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) || item.url?.toLowerCase().includes(q)
    );
  }, [historyItems, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl max-h-[82vh] flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-5 space-y-4 animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4" style={{ color: accent.hex }} />
            <h2 className={`text-sm font-semibold ${theme.textPrimary}`}>Browsing History</h2>
          </div>
          <div className="flex items-center gap-1.5">
            {historyItems.length > 0 && (
              <button
                onClick={onClearHistory}
                className="px-2.5 py-1 rounded-full text-[11px] text-rose-400 hover:bg-rose-500/15 flex items-center gap-1 transition"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear All</span>
              </button>
            )}
            <button onClick={onClose} className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className={`flex items-center gap-2 px-3 py-2 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
          <Search className={`w-3.5 h-3.5 ${theme.textMuted}`} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter history by title or URL..."
            className={`w-full bg-transparent outline-none text-xs ${theme.textPrimary} placeholder:text-zinc-500`}
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filtered.length === 0 ? (
            <p className={`text-xs text-center py-10 ${theme.textMuted}`}>
              No history entries yet. (Private tabs are never recorded.)
            </p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onOpenUrl(item.url);
                  onClose();
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} text-left transition group`}
              >
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-medium truncate ${theme.textPrimary}`}>{item.title}</div>
                  <div className={`text-[10px] truncate mt-0.5 ${theme.textMuted}`}>{item.url}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-[10px] font-mono ${theme.textMuted}`}>{item.visitedAt}</span>
                  <ExternalLink className={`w-3 h-3 opacity-0 group-hover:opacity-100 transition ${theme.textMuted}`} />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
