import React from 'react';
import {
  PanelLeft,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Columns2,
  Sparkles,
  UploadCloud,
  Timer,
  Music2,
  StickyNote,
  Shield,
  Star,
  Download,
  User,
  SlidersHorizontal,
  Minus,
  Square,
  X,
  BookOpen,
  KeyRound,
  QrCode,
  Maximize2,
  Minimize2,
  Expand,
  Lock,
  ArrowDownCircle,
} from 'lucide-react';
import KansoLogo from './KansoLogo';

export default function TopBar({
  theme,
  accent,
  sidebarPinned,
  onToggleSidebarPin,
  activeTab,
  onBack,
  onForward,
  onReload,
  onHome,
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
  onOpenSettings,
  onOpenReader,
  onOpenPasswords,
  onOpenPageTools,
  onBackContext,
  onToggleFullscreen,
  isMaximized = false,
  onLockBrowser,
  updateStatus,
  onInstallUpdate,
  onReplayIntro,
}) {
  const [refreshSpin, setRefreshSpin] = React.useState(false);
  const isNewTab = !activeTab || activeTab.url === 'kanso://newtab';

  const handleReloadClick = () => {
    setRefreshSpin(true);
    onReload?.();
    setTimeout(() => setRefreshSpin(false), 650);
  };

  return (
    <div className="px-3 pt-2.5 z-30 relative">
      <header
        className={`drag-region h-12 px-3 flex items-center justify-between rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border transition-all relative overflow-hidden`}
      >
        {activeTab?.loading && (
          <div
            className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full animate-pulse"
            style={{
              background: `linear-gradient(90deg, transparent, ${accent.hex}, #30d158, transparent)`,
            }}
          />
        )}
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
              onContextMenu={(e) => {
                e.preventDefault();
                onBackContext?.();
              }}
              disabled={!activeTab?.canGoBack}
              title="Back (Right-click for history)"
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
              onClick={handleReloadClick}
              title="Reload (Ctrl+R)"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted} ${
                refreshSpin ? 'scale-110' : ''
              }`}
            >
              <RotateCw
                className={`w-3.5 h-3.5 transition-transform duration-500 ${
                  activeTab?.loading || refreshSpin ? 'animate-spin' : ''
                }`}
                style={refreshSpin ? { color: accent.hex } : undefined}
              />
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

        {/* Right: Update Indicator + Feature Capsules + Window Orbs */}
        <div className="no-drag flex items-center gap-1.5">
          {updateStatus?.state === 'checking' && (
            <div
              className={`px-2.5 h-7 rounded-full border ${theme.border} ${theme.surfaceBg} flex items-center gap-1.5 text-[10px] font-medium ${theme.textMuted}`}
              title="Checking GitHub Releases for Kanso updates"
            >
              <RotateCw className="w-3 h-3 animate-spin" style={{ color: accent.hex }} />
              <span>Checking...</span>
            </div>
          )}
          {updateStatus?.state === 'downloading' && (
            <div
              className={`px-2.5 h-7 rounded-full border ${theme.border} ${theme.surfaceBg} flex items-center gap-2 text-[10px] font-medium ${theme.textPrimary}`}
              title="Downloading Kanso update in background"
            >
              <ArrowDownCircle className="w-3 h-3 animate-bounce shrink-0" style={{ color: accent.hex }} />
              <div className="flex flex-col gap-0.5 min-w-[82px]">
                <div className="flex items-center justify-between gap-1 leading-none">
                  <span>Updating {updateStatus.percent || 0}%</span>
                  {updateStatus.bytesPerSecond > 0 && (
                    <span className={`text-[9px] ${theme.textMuted}`}>
                      {(updateStatus.bytesPerSecond / (1024 * 1024)).toFixed(1)}MB/s
                    </span>
                  )}
                </div>
                <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, Math.min(100, updateStatus.percent || 0))}%`,
                      backgroundColor: accent.hex,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
          {updateStatus?.state === 'ready' && (
            <button
              onClick={onInstallUpdate}
              className="px-2.5 h-7 rounded-full text-[10px] font-semibold text-white flex items-center gap-1 shadow-md animate-pulse"
              style={{ backgroundColor: '#30d158' }}
              title="Click to restart and finish installing update"
            >
              <ArrowDownCircle className="w-3 h-3" />
              <span>Restart to Update</span>
            </button>
          )}
          {updateStatus?.state === 'up-to-date' && (
            <div
              className={`px-2.5 h-7 rounded-full border ${theme.border} ${theme.surfaceBg} flex items-center gap-1 text-[10px] font-medium text-emerald-400`}
              title={`Kanso ${updateStatus.version || ''} is up to date`}
            >
              <span>Up to date</span>
            </div>
          )}
          {updateStatus?.state === 'error' && (
            <div
              className="px-2.5 h-7 rounded-full border border-amber-500/30 bg-amber-500/10 flex items-center gap-1 text-[10px] font-medium text-amber-300 max-w-[140px] truncate"
              title={updateStatus.message || 'Update check failed'}
            >
              <span className="truncate">{updateStatus.message || 'Update failed'}</span>
            </div>
          )}
          {!isNewTab && (
            <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full border ${theme.border} ${theme.surfaceBg}`}>
              {zoomPercent !== 100 && (
                <button
                  onClick={onResetZoom}
                  title="Reset Zoom (Ctrl+0)"
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${theme.textPrimary} font-mono`}
                >
                  {zoomPercent}%
                </button>
              )}
              <button
                onClick={onOpenReader}
                title="Reader Mode & Read Aloud"
                className={`p-1 rounded-full transition ${theme.surfaceHover} ${theme.textMuted}`}
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onOpenPasswords}
                title="Password Vault & Autofill"
                className={`p-1 rounded-full transition ${theme.surfaceHover} ${theme.textMuted}`}
              >
                <KeyRound className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onOpenPageTools}
                title="Page Tools (QR, Screenshot, PiP, Dark Mode, Mobile View)"
                className={`p-1 rounded-full transition ${theme.surfaceHover} ${theme.textMuted}`}
              >
                <QrCode className="w-3.5 h-3.5" />
              </button>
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
            </div>
          )}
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
            onClick={onLockBrowser}
            title="Lock Browser (Ctrl+Shift+L) — Unlock from PC or Mobile"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <Lock className="w-3.5 h-3.5" />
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
            onClick={onToggleFullscreen}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition ${theme.surfaceHover} ${theme.textMuted}`}
            title="Complete Fullscreen Mode (F11)"
          >
            <Expand className="w-3 h-3" />
          </button>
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
            title={isMaximized ? 'Screen Small (Restore Window)' : 'Screen Big (Maximize Window)'}
          >
            {isMaximized ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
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
