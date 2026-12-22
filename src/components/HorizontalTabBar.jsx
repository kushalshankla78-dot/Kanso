import React, { useState } from 'react';
import { Plus, X, Globe, Shield, Pin, Volume2, VolumeX, Search } from 'lucide-react';

export default function HorizontalTabBar({
  visible,
  theme,
  accent,
  tabs,
  activeWorkspaceId,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onOpenTabSearch,
  onToggleMuteTab,
  onReorderTabs,
}) {
  const [dragTabId, setDragTabId] = useState(null);
  if (!visible) return null;

  const workspaceTabs = tabs
    .filter((t) => t.workspaceId === activeWorkspaceId)
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <div className="px-3 pt-1.5 z-20">
      <div
        className={`h-9 px-2 flex items-center gap-1.5 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} overflow-x-auto`}
      >
        {workspaceTabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              draggable
              onDragStart={() => setDragTabId(tab.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragTabId && dragTabId !== tab.id) onReorderTabs?.(dragTabId, tab.id);
                setDragTabId(null);
              }}
              onMouseDown={(e) => {
                if (e.button === 1) {
                  e.preventDefault();
                  onCloseTab(tab.id);
                }
              }}
              onClick={() => onSelectTab(tab.id)}
              className={`group flex items-center gap-1.5 h-7 px-2.5 rounded-full cursor-pointer shrink-0 max-w-[175px] border transition-all ${
                isActive
                  ? `${theme.surfaceBg} ${theme.textPrimary} ${theme.border} shadow-sm`
                  : `border-transparent ${theme.textMuted} ${theme.surfaceHover}`
              } ${tab.sleeping ? 'opacity-55' : ''}`}
            >
              {tab.tagColor && (
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: tab.tagColor }} />
              )}
              {tab.isPrivate ? (
                <Shield className="w-3 h-3 shrink-0 text-[#bf5af2]" />
              ) : tab.favicon ? (
                <img src={tab.favicon} alt="" className="w-3 h-3 rounded-sm shrink-0" />
              ) : (
                <Globe className="w-3 h-3 shrink-0 opacity-60" />
              )}
              <span className="text-[11px] font-medium truncate">{tab.title || 'New Tab'}</span>
              {tab.pinned && <Pin className="w-2.5 h-2.5 shrink-0 opacity-70" />}
              {(tab.audible || tab.muted) && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMuteTab?.(tab.id);
                  }}
                  className="p-0.5 rounded-full hover:bg-white/15"
                >
                  {tab.muted ? <VolumeX className="w-2.5 h-2.5 text-amber-400" /> : <Volume2 className="w-2.5 h-2.5 text-emerald-400" />}
                </button>
              )}
              {!tab.pinned && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded-full hover:bg-rose-500/20 hover:text-rose-400 transition"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          );
        })}

        <button
          onClick={() => onNewTab('kanso://newtab')}
          title="New Tab (Ctrl+T)"
          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${theme.surfaceHover} ${theme.textMuted}`}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onOpenTabSearch}
          title="Search Tabs (Ctrl+Shift+A)"
          className={`ml-auto w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${theme.surfaceHover} ${theme.textMuted}`}
        >
          <Search className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
