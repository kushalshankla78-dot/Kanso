import React, { useState } from 'react';
import { X, Search, Globe, RotateCcw, VolumeX, Pin } from 'lucide-react';
import { getDomainLabel } from '../data/defaults';

export default function TabSearchModal({
  isOpen,
  onClose,
  theme,
  accent,
  tabs,
  closedTabs,
  workspaces,
  onSelectTab,
  onReopenClosed,
}) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedOpen = tabs.filter(
    (t) =>
      !q ||
      (t.title || '').toLowerCase().includes(q) ||
      (t.url || '').toLowerCase().includes(q)
  );
  const matchedClosed = closedTabs.filter(
    (t) =>
      !q ||
      (t.title || '').toLowerCase().includes(q) ||
      (t.url || '').toLowerCase().includes(q)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-start justify-center pt-20 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden shadow-2xl animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`px-4 py-3 border-b ${theme.border} flex items-center gap-2.5`}>
          <Search className={`w-4 h-4 ${theme.textMuted}`} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search open & recently closed tabs (Ctrl+Shift+A)..."
            className={`w-full bg-transparent outline-none text-xs ${theme.textPrimary} placeholder:text-zinc-400`}
          />
          <button onClick={onClose} className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-2">
          <div>
            <p className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
              Open Tabs ({matchedOpen.length})
            </p>
            {matchedOpen.map((tab) => {
              const ws = workspaces.find((w) => w.id === tab.workspaceId);
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    onSelectTab(tab.id, tab.workspaceId);
                    onClose();
                  }}
                  className={`w-full px-3 py-2 rounded-2xl flex items-center justify-between gap-2 ${theme.surfaceHover} text-left`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Globe className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
                    <div className="min-w-0">
                      <p className={`text-xs font-medium truncate ${theme.textPrimary}`}>
                        {tab.title || 'New Tab'}
                      </p>
                      <p className={`text-[10px] truncate ${theme.textMuted}`}>
                        {ws?.emoji} {ws?.name} • {getDomainLabel(tab.url)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {tab.pinned && <Pin className="w-3 h-3" style={{ color: accent.hex }} />}
                    {tab.muted && <VolumeX className="w-3 h-3 text-amber-400" />}
                    {tab.sleeping && <span className="text-[10px]">💤</span>}
                  </div>
                </button>
              );
            })}
          </div>

          {matchedClosed.length > 0 && (
            <div>
              <p className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                Recently Closed ({matchedClosed.length})
              </p>
              {matchedClosed.slice(0, 6).map((tab, idx) => (
                <button
                  key={`${tab.id}-${idx}`}
                  onClick={() => {
                    onReopenClosed(tab);
                    onClose();
                  }}
                  className={`w-full px-3 py-2 rounded-2xl flex items-center justify-between gap-2 ${theme.surfaceHover} text-left`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <RotateCcw className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
                    <div className="min-w-0">
                      <p className={`text-xs font-medium truncate ${theme.textPrimary}`}>
                        {tab.title || getDomainLabel(tab.url)}
                      </p>
                      <p className={`text-[10px] truncate ${theme.textMuted}`}>{tab.url}</p>
                    </div>
                  </div>
                  <span className="text-[10px]" style={{ color: accent.hex }}>Reopen</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
