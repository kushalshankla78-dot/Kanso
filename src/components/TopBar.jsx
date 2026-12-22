import React from 'react';
import {
  PanelLeft,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Search,
  Columns2,
  Sparkles,
  UploadCloud,
  Timer,
  Music2,
  StickyNote,
  Shield,
  Star,
  Download,
  Keyboard,
  Shuffle,
  Sun,
  Moon,
  User,
  SlidersHorizontal,
  Minus,
  Square,
  X,
  Lock,
} from 'lucide-react';
import { getDomainLabel } from '../data/defaults';
import KansoLogo from './KansoLogo';

export default function TopBar({
  theme,
  accent,
  sidebarPinned,
  onToggleSidebarPin,
  activeTab,
  activeWorkspace,
  onBack,
  onForward,
  onReload,
  onHome,
  onOpenPalette,
  splitTabId,
  onToggleSplit,
  rightPanel,
  onToggleRightPanel,
  isBookmarked,
  onToggleBookmark,
  hasActiveDownload,
  zoomPercent,
  onResetZoom,
  spotifyPlaying,
  currentUser,
  onOpenAuth,
  onNewPrivateTab,
  onOpenShortcuts,
  onShuffleWallpaper,
  onToggleLightDark,
  onOpenSettings,
  onReplayIntro,
}) {
  const isNewTab = !activeTab || activeTab.url === 'kanso://newtab';
  const domain = getDomainLabel(activeTab?.url);

  return (
    <div className="px-3 pt-2.5 z-30">
      <header
        className={`drag-region h-12 px-3 flex items-center justify-between rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border transition-all`}
      >
        {/* Left: Kanso Logo + Floating Sidebar Pin + Nav Capsule */}
        <div className="no-drag flex items-center gap-1.5">
          <button
            onClick={onReplayIntro}
            title="Kanso Browser (Click to replay opening animation)"
            className="p-0.5 rounded-xl hover:scale-105 transition"
          >
            <KansoLogo size={26} accentHex={accent.hex} />
          </button>

          <button
            onClick={onToggleSidebarPin}
            title={sidebarPinned ? 'Auto-hide Sidebar on Hover' : 'Pin Sidebar Open (Ctrl+B)'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${
              sidebarPinned ? theme.textPrimary : theme.textMuted
            }`}
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className={`flex items-center gap-0.5 p-0.5 rounded-full border ${theme.border} ${theme.surfaceBg}`}>
            <button
              onClick={onBack}
              disabled={!activeTab?.canGoBack}
              title="Back"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                activeTab?.canGoBack ? `${theme.surfaceHover} ${theme.textPrimary}` : 'opacity-30 cursor-default'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onForward}
              disabled={!activeTab?.canGoForward}
              title="Forward"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                activeTab?.canGoForward ? `${theme.surfaceHover} ${theme.textPrimary}` : 'opacity-30 cursor-default'
              }`}
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onReload}
              title="Reload"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
            >
              <RotateCw className={`w-3.5 h-3.5 ${activeTab?.loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onHome}
              title="Home"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                isNewTab ? theme.textPrimary : `${theme.surfaceHover} ${theme.textMuted}`
              }`}
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Center: Dynamic Island Omnibox */}
        <div
          className={`no-drag flex items-center justify-between w-full max-w-lg mx-4 h-8 pl-3.5 pr-2 rounded-full border ${theme.border} ${
            theme.isLight ? 'bg-white/70 hover:bg-white/90' : 'bg-black/45 hover:bg-black/60'
          } transition-all duration-300 shadow-inner group`}
          style={
            activeTab?.loading
              ? { boxShadow: `0 0 18px -3px ${accent.hex}88` }
              : undefined
          }
        >
          <button
            onClick={onOpenPalette}
            className="flex items-center gap-2 min-w-0 flex-1 text-left h-full"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0 transition-transform group-hover:scale-125"
              style={{
                backgroundColor: activeTab?.isPrivate
                  ? '#bf5af2'
                  : activeTab?.loading
                  ? '#30d158'
                  : accent.hex,
                boxShadow: `0 0 8px ${activeTab?.isPrivate ? '#bf5af2' : accent.hex}`,
              }}
            />
            {activeTab?.isPrivate ? (
              <Shield className="w-3.5 h-3.5 shrink-0 text-[#bf5af2]" />
            ) : isNewTab ? (
              <Search className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
            ) : (
              <Lock className="w-3 h-3 shrink-0 text-emerald-400" />
            )}
            <span className={`text-xs truncate ${isNewTab ? theme.textMuted : theme.textPrimary}`}>
              {activeTab?.isPrivate
                ? isNewTab
                  ? 'Private Browsing — History & cookies are never saved'
                  : `Private • ${domain} • ${activeTab.title}`
                : isNewTab
                ? `${activeWorkspace?.emoji || ''} ${activeWorkspace?.name || 'Kanso'} — Search or jump anywhere...`
                : `${domain} • ${activeTab.title}`}
            </span>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            {zoomPercent !== 100 && (
              <button
                onClick={onResetZoom}
                title="Reset Zoom (Ctrl+0)"
                className={`text-[10px] px-1.5 py-0.5 rounded-full border ${theme.border} ${theme.textPrimary} font-mono`}
              >
                {zoomPercent}%
              </button>
            )}
            {!isNewTab && (
              <button
                onClick={onToggleBookmark}
                title={isBookmarked ? 'Remove Bookmark (Ctrl+D)' : 'Bookmark Page (Ctrl+D)'}
                className={`p-1 rounded-full transition ${theme.surfaceHover}`}
              >
                <Star
                  className="w-3.5 h-3.5"
                  style={isBookmarked ? { color: accent.hex, fill: accent.hex } : undefined}
                />
              </button>
            )}
            <kbd
              onClick={onOpenPalette}
              className={`text-[10px] px-2 py-0.5 rounded-full border ${theme.border} ${theme.textMuted} font-mono hidden sm:inline-block cursor-pointer`}
            >
              Ctrl+K
            </kbd>
          </div>
        </div>

        {/* Right: Feature Capsules + Window Orbs */}
        <div className="no-drag flex items-center gap-1.5">
          <div className={`flex items-center gap-0.5 p-0.5 rounded-full border ${theme.border} ${theme.surfaceBg}`}>
            <button
              onClick={onToggleSplit}
              title="Split View (Ctrl+\)"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                splitTabId ? 'text-white shadow-sm' : `${theme.surfaceHover} ${theme.textMuted}`
              }`}
              style={splitTabId ? { backgroundColor: accent.hex } : undefined}
            >
              <Columns2 className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onToggleRightPanel('focus')}
              title="Focus Analytics & Study Timer"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                rightPanel === 'focus' ? 'text-white shadow-sm' : `${theme.surfaceHover} ${theme.textMuted}`
              }`}
              style={rightPanel === 'focus' ? { backgroundColor: accent.hex } : undefined}
            >
              <Timer className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onToggleRightPanel('drop')}
              title="Drop Zone & Device Remote Control"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                rightPanel === 'drop' ? 'text-white shadow-sm' : `${theme.surfaceHover} ${theme.textMuted}`
              }`}
              style={rightPanel === 'drop' ? { backgroundColor: accent.hex } : undefined}
            >
              <UploadCloud className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onNewPrivateTab}
              title="New Private Tab (Ctrl+Shift+N)"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                activeTab?.isPrivate ? 'text-white bg-[#bf5af2] shadow-sm' : `${theme.surfaceHover} ${theme.textMuted}`
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onToggleRightPanel('notes')}
              title="Kanso Notes (Ctrl+J)"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                rightPanel === 'notes' ? 'text-white shadow-sm' : `${theme.surfaceHover} ${theme.textMuted}`
              }`}
              style={rightPanel === 'notes' ? { backgroundColor: accent.hex } : undefined}
            >
              <StickyNote className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onToggleRightPanel('downloads')}
              title="Downloads (Ctrl+Shift+J)"
              className={`relative w-7 h-7 rounded-full flex items-center justify-center transition ${
                rightPanel === 'downloads' ? 'text-white shadow-sm' : `${theme.surfaceHover} ${theme.textMuted}`
              }`}
              style={rightPanel === 'downloads' ? { backgroundColor: accent.hex } : undefined}
            >
              <Download className="w-3.5 h-3.5" />
              {hasActiveDownload && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              )}
            </button>

            <button
              onClick={() => onToggleRightPanel('spotify')}
              title="Spotify Music Sync"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                rightPanel === 'spotify'
                  ? 'text-white shadow-sm bg-[#1DB954]'
                  : spotifyPlaying
                  ? 'text-[#1DB954] bg-[#1DB954]/15'
                  : `${theme.surfaceHover} ${theme.textMuted}`
              }`}
            >
              <Music2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => onToggleRightPanel('ai')}
            title="Kanso Mind"
            className={`px-3 h-8 rounded-full transition flex items-center gap-1.5 text-xs font-medium ${
              rightPanel === 'ai'
                ? 'text-white shadow-lg'
                : `${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} border ${theme.border}`
            }`}
            style={
              rightPanel === 'ai'
                ? { backgroundColor: accent.hex, boxShadow: `0 0 18px -2px ${accent.hex}99` }
                : undefined
            }
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Mind</span>
          </button>

          <button
            onClick={onShuffleWallpaper}
            title="Shuffle Wallpaper Theme (100 Presets)"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleLightDark}
            title={theme.isLight ? 'Switch to Liquid Dark' : 'Switch to Liquid Light'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
          >
            {theme.isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onOpenShortcuts}
            title="Keyboard Shortcuts (Ctrl+/)"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <Keyboard className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onOpenAuth}
            title={currentUser ? `${currentUser.name} (${currentUser.email})` : 'Sign In / Cloud Sync'}
            className={`px-2.5 h-8 rounded-full transition flex items-center gap-1.5 text-[11px] font-medium border ${theme.border} ${
              currentUser ? `${theme.surfaceBg} ${theme.textPrimary}` : `${theme.surfaceHover} ${theme.textMuted}`
            }`}
          >
            <User className="w-3.5 h-3.5" style={currentUser ? { color: accent.hex } : undefined} />
            <span className="hidden lg:inline max-w-[75px] truncate">
              {currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}
            </span>
          </button>

          <button
            onClick={onOpenSettings}
            title="Control Center & Wallpapers"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>

          <div className={`w-px h-4 mx-0.5 ${theme.isLight ? 'bg-black/15' : 'bg-white/15'}`} />

          {/* Minimal Window Controls */}
          <button
            onClick={() => window.kansoAPI?.minimize()}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
            title="Minimize"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => window.kansoAPI?.maximize()}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
            title="Maximize"
          >
            <Square className="w-3 h-3" />
          </button>
          <button
            onClick={() => window.kansoAPI?.close()}
            className="w-7 h-7 rounded-full flex items-center justify-center transition hover:bg-rose-500 hover:text-white text-zinc-400"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>
    </div>
  );
}
