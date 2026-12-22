import React, { useEffect, useState } from 'react';
import { Search, Globe, ArrowRight, History, Sparkles } from 'lucide-react';
import { normalizeUrl } from '../data/defaults';
import { searchHistorySemantic } from '../utils/backend';

export default function CommandPalette({
  isOpen,
  onClose,
  theme,
  accent,
  tabs,
  backendOnline,
  onNavigate,
  onSelectTab,
}) {
  const [input, setInput] = useState('');
  const [historyResults, setHistoryResults] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setInput('');
      if (backendOnline) {
        searchHistorySemantic('').then((d) => setHistoryResults(d.results || [])).catch(() => {});
      }
    }
  }, [isOpen, backendOnline]);

  useEffect(() => {
    if (!isOpen || !backendOnline) return;
    const id = setTimeout(() => {
      searchHistorySemantic(input)
        .then((d) => setHistoryResults(d.results || []))
        .catch(() => {});
    }, 150);
    return () => clearTimeout(id);
  }, [input, isOpen, backendOnline]);

  if (!isOpen) return null;

  const matchingTabs = tabs.filter(
    (t) =>
      t.title?.toLowerCase().includes(input.toLowerCase()) ||
      t.url?.toLowerCase().includes(input.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onNavigate(normalizeUrl(input));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-24 px-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border shadow-2xl overflow-hidden animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className={`flex items-center gap-3 px-4 py-3.5 border-b ${theme.border}`}>
          <Search className={`w-4 h-4 shrink-0 ${theme.textMuted}`} />
          <input
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
            }}
            placeholder={
              backendOnline
                ? 'Search URL, open tabs, or semantic history (e.g. "ml transformers")...'
                : 'Type a URL, search Google, or switch to an open tab...'
            }
            className={`w-full bg-transparent outline-none text-sm ${theme.textPrimary} placeholder:text-zinc-500`}
          />
          <button
            type="submit"
            className="px-3 py-1 rounded-full text-xs font-medium text-white shrink-0"
            style={{ backgroundColor: accent.hex }}
          >
            Go
          </button>
        </form>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {input.trim() && (
            <button
              onClick={handleSubmit}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left ${theme.surfaceHover} transition`}
            >
              <div className="flex items-center gap-2.5">
                <ArrowRight className="w-4 h-4" style={{ color: accent.hex }} />
                <span className={`text-xs ${theme.textPrimary}`}>
                  Open or search: <strong>{input}</strong>
                </span>
              </div>
              <span className={`text-[10px] ${theme.textMuted}`}>Enter</span>
            </button>
          )}

          {matchingTabs.length > 0 && (
            <div className="pt-1">
              <div className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                Open Tabs
              </div>
              {matchingTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    onSelectTab(tab.id, tab.workspaceId);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left ${theme.surfaceHover} transition`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Globe className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
                    <span className={`text-xs truncate ${theme.textPrimary}`}>{tab.title || 'New Tab'}</span>
                  </div>
                  <span className={`text-[10px] truncate max-w-[160px] ${theme.textMuted}`}>{tab.url}</span>
                </button>
              ))}
            </div>
          )}

          {historyResults.length > 0 && (
            <div className="pt-1">
              <div className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5 ${theme.textMuted}`}>
                <Sparkles className="w-3 h-3" style={{ color: accent.hex }} />
                <span>{input.trim() ? 'Semantic History Matches' : 'Recent History'}</span>
              </div>
              {historyResults.slice(0, 6).map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    onNavigate(h.url);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left ${theme.surfaceHover} transition`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <History className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
                    <span className={`text-xs truncate ${theme.textPrimary}`}>{h.title}</span>
                  </div>
                  <span className={`text-[10px] truncate max-w-[160px] ${theme.textMuted}`}>
                    {h.score ? `sim ${h.score}` : h.visited_at}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
