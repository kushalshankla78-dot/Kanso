import React, { useState } from 'react';
import { Plus, X, Globe, Smartphone, Sparkles, UploadCloud, Columns2, Pin, PinOff, Shield } from 'lucide-react';
import { PINNED_ESSENTIALS } from '../data/defaults';
import KansoLogo from './KansoLogo';

export default function Sidebar({
  theme,
  accent,
  pinned,
  onTogglePin,
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  onAddWorkspace,
  tabs,
  activeTabId,
  splitTabId,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onNewPrivateTab,
  onSetSplitTab,
  onOpenUrlInNewTab,
  onToggleRightPanel,
  backendOnline,
  mobileCount,
}) {
  const [addingWs, setAddingWs] = useState(false);
  const [wsName, setWsName] = useState('');

  const workspaceTabs = tabs.filter((t) => t.workspaceId === activeWorkspaceId);

  const handleCreateWs = (e) => {
    e.preventDefault();
    if (!wsName.trim()) return;
    onAddWorkspace(wsName.trim());
    setWsName('');
    setAddingWs(false);
  };

  return (
    <aside
      className={`w-64 h-full flex flex-col justify-between rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border select-none overflow-hidden`}
    >
      {/* Top Section */}
      <div className="p-3.5 flex flex-col gap-3.5 overflow-y-auto flex-1">
        {/* Kanso Wordmark + Pin toggle */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <KansoLogo size={28} accentHex={accent.hex} />
            <div>
              <span className={`font-display text-sm font-bold tracking-wide block leading-none ${theme.textPrimary}`}>
                Kanso
              </span>
              <span className={`text-[10px] ${theme.textMuted}`}>Spatial Liquid OS</span>
            </div>
          </div>
          <button
            onClick={onTogglePin}
            title={pinned ? 'Unpin (Auto-hide on hover)' : 'Pin Sidebar Open'}
            className={`p-1.5 rounded-full transition ${theme.surfaceHover} ${theme.textMuted}`}
          >
            {pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Workspace Switcher */}
        <div>
          <div className="flex items-center justify-between px-1 mb-1.5">
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
              Workspaces
            </span>
            <button
              onClick={() => setAddingWs(!addingWs)}
              className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
              title="New Workspace"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {addingWs && (
            <form onSubmit={handleCreateWs} className="mb-2">
              <input
                autoFocus
                value={wsName}
                onChange={(e) => setWsName(e.target.value)}
                placeholder="Workspace name..."
                className={`w-full px-3 py-1.5 text-xs rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} outline-none`}
              />
            </form>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            {workspaces.map((ws) => {
              const active = ws.id === activeWorkspaceId;
              return (
                <button
                  key={ws.id}
                  onClick={() => onSelectWorkspace(ws.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-2xl text-xs font-medium transition-all border ${
                    active
                      ? `text-white border-white/30 shadow-md`
                      : `border-transparent ${theme.textMuted} ${theme.surfaceHover}`
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: accent.hex,
                          boxShadow: `0 6px 18px -4px ${accent.hex}88`,
                        }
                      : undefined
                  }
                >
                  <span>{ws.emoji}</span>
                  <span className="truncate">{ws.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pinned Essentials */}
        <div>
          <div className="px-1 mb-1.5">
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
              Essentials
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {PINNED_ESSENTIALS.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpenUrlInNewTab(item.url)}
                title={item.title}
                className={`h-10 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex flex-col items-center justify-center transition hover:scale-105`}
              >
                <span className={`text-xs font-semibold ${theme.textPrimary}`}>{item.short}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tabs List */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between px-1 mb-1.5">
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
              Tabs ({workspaceTabs.length})
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={onNewPrivateTab}
                className={`p-1 rounded-full ${theme.surfaceHover} text-[#bf5af2]`}
                title="New Private Tab (Ctrl+Shift+N)"
              >
                <Shield className="w-3 h-3" />
              </button>
              <button
                onClick={() => onNewTab('kanso://newtab')}
                className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
                title="New Tab (Ctrl+T)"
              >
                <Plus className="w-3 h-3" />
                <span>New</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5 overflow-y-auto pr-0.5">
            {workspaceTabs.map((tab) => {
              const isActive = tab.id === activeTabId;
              const isSplit = tab.id === splitTabId;
              return (
                <div
                  key={tab.id}
                  onClick={() => onSelectTab(tab.id)}
                  className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-2xl cursor-pointer transition-all border ${
                    isActive
                      ? `${theme.surfaceBg} ${theme.textPrimary} ${theme.border} shadow-md`
                      : `border-transparent ${theme.textMuted} ${theme.surfaceHover}`
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isActive && (
                      <span
                        className="w-1.5 h-4 rounded-full shrink-0"
                        style={{
                          backgroundColor: accent.hex,
                          boxShadow: `0 0 8px ${accent.hex}`,
                        }}
                      />
                    )}
                    {tab.isPrivate ? (
                      <Shield className="w-3.5 h-3.5 shrink-0 text-[#bf5af2]" />
                    ) : tab.favicon ? (
                      <img src={tab.favicon} alt="" className="w-3.5 h-3.5 rounded-sm shrink-0" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    )}
                    <span className="text-xs truncate">{tab.title || 'New Tab'}</span>
                  </div>

                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition shrink-0">
                    {!isActive && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSetSplitTab(isSplit ? null : tab.id);
                        }}
                        title="Open in Split View"
                        className={`p-1 rounded-full hover:bg-white/15 ${isSplit ? accent.text : ''}`}
                      >
                        <Columns2 className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseTab(tab.id);
                      }}
                      title="Close Tab"
                      className="p-1 rounded-full hover:bg-rose-500/20 hover:text-rose-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Dock */}
      <div className={`p-3 border-t ${theme.border} space-y-2`}>
        <div className="flex items-center justify-between gap-1.5">
          <button
            onClick={() => onToggleRightPanel('drop')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-2xl text-xs border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} transition`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Sync</span>
          </button>
          <button
            onClick={() => onToggleRightPanel('ai')}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-2xl text-xs text-white font-medium transition shadow-md hover:brightness-110"
            style={{ backgroundColor: accent.hex }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask AI</span>
          </button>
        </div>

        <button
          onClick={() => onToggleRightPanel('drop')}
          className={`w-full flex items-center justify-between px-3 py-1.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} transition`}
        >
          <div className="flex items-center gap-2">
            <Smartphone
              className={`w-3.5 h-3.5 ${
                mobileCount > 0 ? 'text-emerald-400' : backendOnline ? 'text-sky-400' : 'text-zinc-400'
              }`}
            />
            <span className={`text-[11px] ${theme.textMuted}`}>
              {mobileCount > 0
                ? `Phone Connected (${mobileCount})`
                : backendOnline
                ? 'Backend Online • Pair Phone'
                : 'Local Mode (Offline)'}
            </span>
          </div>
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              mobileCount > 0
                ? 'bg-emerald-400 animate-pulse'
                : backendOnline
                ? 'bg-sky-400 animate-pulse'
                : 'bg-zinc-500'
            }`}
          />
        </button>
      </div>
    </aside>
  );
}
