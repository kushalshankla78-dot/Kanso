import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Key,
  Image as ImageIcon,
  Upload,
  Shuffle,
  Search,
  Palette,
  Layout,
  Music2,
  Shield,
  Trash2,
  Keyboard,
  KeyRound,
  Lock,
} from 'lucide-react';
import {
  THEMES,
  ACCENTS,
  FONTS,
  WALLPAPERS,
  WALLPAPER_CATEGORIES,
  SEARCH_ENGINES,
} from '../data/defaults';
import AppleSwitch from './AppleSwitch';

const SECTIONS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'search', label: 'Search engine', icon: Search },
  { id: 'layout', label: 'Dock & Layout', icon: Layout },
  { id: 'music', label: 'Music player', icon: Music2 },
  { id: 'adblock', label: 'Ad Blocker', icon: Shield },
  { id: 'passwords', label: 'Passwords', icon: KeyRound },
  { id: 'privacy', label: 'Privacy & Data', icon: Trash2 },
  { id: 'ai', label: 'AI & System', icon: Key },
];

export default function SettingsModal({
  isOpen,
  onClose,
  theme,
  accent,
  themeId,
  onSelectTheme,
  accentId,
  onSelectAccent,
  fontId,
  onSelectFont,
  wallpaperId,
  onSelectWallpaper,
  onShuffleWallpaper,
  customWallpaperUrl,
  onChangeCustomWallpaper,
  glassOpacity,
  onChangeGlassOpacity,
  sidebarPinned,
  onToggleSidebarPin,
  tabLayout = 'vertical',
  onChangeTabLayout,
  showDock,
  onToggleShowDock,
  ambientGlow,
  onToggleAmbientGlow,
  bookmarksBarOpen,
  onToggleBookmarksBar,
  adBlock,
  onToggleAdBlock,
  antiFingerprint = true,
  onToggleAntiFingerprint,
  cookieBlocker = true,
  onToggleCookieBlocker,
  sleepingTabs = true,
  onToggleSleepingTabs,
  splitEnabled,
  onToggleSplit,
  searchEngineId = 'google',
  onSelectSearchEngine,
  musicWidgetMode = 'spotify',
  onChangeMusicWidgetMode,
  passwordCount = 0,
  onOpenPasswords,
  onClearHistory,
  onClearDownloads,
  onOpenShortcuts,
  onCheckForUpdates,
  updateStatus,
  onInstallUpdate,
  geminiKey,
  onChangeGeminiKey,
  lockPin = '',
  onChangeLockPin,
  onLockNow,
  httpsOnly = true,
  onToggleHttpsOnly,
  wipeOnExit = false,
  onToggleWipeOnExit,
  activeOrigin = '',
  onClearSiteData,
  onImportBookmarks,
  onExportBookmarks,
}) {
  const [section, setSection] = useState('appearance');
  const [settingsSearch, setSettingsSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [pinDraft, setPinDraft] = useState(lockPin);
  const [siteClearOrigin, setSiteClearOrigin] = useState(activeOrigin);

  if (!isOpen) return null;

  const activeWp = WALLPAPERS.find((w) => w.id === wallpaperId);
  const filteredWallpapers =
    category === 'All' ? WALLPAPERS : WALLPAPERS.filter((w) => w.category === category);

  const visibleSections = settingsSearch.trim()
    ? SECTIONS.filter((s) => s.label.toLowerCase().includes(settingsSearch.trim().toLowerCase()))
    : SECTIONS;

  const activeSection = visibleSections.some((s) => s.id === section)
    ? section
    : visibleSections[0]?.id || 'appearance';

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeCustomWallpaper(reader.result);
        onSelectWallpaper('custom');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-3xl h-[82vh] flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Google/Chrome-Style Header + Search Settings Bar */}
        <div className={`px-5 py-3.5 border-b ${theme.border} flex items-center justify-between gap-4`}>
          <div className="flex items-center gap-2 shrink-0">
            <Sparkles className="w-4 h-4" style={{ color: accent.hex }} />
            <h2 className={`text-sm font-semibold ${theme.textPrimary}`}>Settings</h2>
          </div>

          <div
            className={`flex items-center gap-2 flex-1 max-w-xs px-3 py-1.5 rounded-full border ${theme.border} ${theme.surfaceBg}`}
          >
            <Search className={`w-3.5 h-3.5 ${theme.textMuted}`} />
            <input
              value={settingsSearch}
              onChange={(e) => setSettingsSearch(e.target.value)}
              placeholder="Search settings"
              className={`w-full bg-transparent outline-none text-xs ${theme.textPrimary} placeholder:text-zinc-400`}
            />
          </div>

          <button onClick={onClose} className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Pane Chrome-Style Layout */}
        <div className="flex-1 flex min-h-0">
          {/* Left Navigation Rail */}
          <aside className={`w-48 shrink-0 border-r ${theme.border} p-3 space-y-1 overflow-y-auto`}>
            {visibleSections.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id)}
                  className={`w-full px-3 py-2 rounded-2xl flex items-center gap-2.5 text-xs font-medium transition ${
                    active
                      ? 'text-white shadow-sm'
                      : `${theme.textMuted} ${theme.surfaceHover}`
                  }`}
                  style={active ? { backgroundColor: accent.hex, color: accent.isLightAccent ? '#0f172a' : '#ffffff' } : undefined}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Right Settings Content */}
          <div className="flex-1 p-5 overflow-y-auto space-y-5">
            {activeSection === 'appearance' && (
              <>
                <div>
                  <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block mb-2`}>
                    Appearance
                  </label>
                  <div className={`grid grid-cols-2 p-1 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
                    {Object.values(THEMES).map((t) => {
                      const active = themeId === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => onSelectTheme(t.id)}
                          className={`py-2 rounded-xl text-xs font-medium transition-all ${
                            active ? 'text-white shadow-md' : `${theme.textMuted} hover:opacity-90`
                          }`}
                          style={active ? { backgroundColor: accent.hex, color: accent.isLightAccent ? '#0f172a' : '#ffffff' } : undefined}
                        >
                          {t.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" style={{ color: accent.hex }} />
                      <span className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                        Theme:
                      </span>
                      <span className={`text-xs font-medium ${theme.textPrimary}`}>
                        {wallpaperId === 'custom' ? 'Custom Image' : activeWp?.name || 'Charcoal Velvet'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={onShuffleWallpaper}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} flex items-center gap-1 transition`}
                      >
                        <Shuffle className="w-3 h-3" style={{ color: accent.hex }} />
                        <span>Shuffle</span>
                      </button>

                      <label
                        className="text-[11px] font-medium cursor-pointer flex items-center gap-1 hover:underline"
                        style={{ color: accent.hex }}
                      >
                        <Upload className="w-3 h-3" />
                        <span>Upload</span>
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 mb-2.5 overflow-x-auto pb-0.5">
                    {WALLPAPER_CATEGORIES.map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          onClick={() => setCategory(cat)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 transition ${
                            active
                              ? 'text-white shadow-sm'
                              : `${theme.surfaceBg} ${theme.textMuted} ${theme.surfaceHover}`
                          }`}
                          style={active ? { backgroundColor: accent.hex, color: accent.isLightAccent ? '#0f172a' : '#ffffff' } : undefined}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  <div className={`p-2 rounded-2xl border ${theme.border} ${theme.surfaceBg} max-h-40 overflow-y-auto`}>
                    <div className="grid grid-cols-5 gap-2">
                      {filteredWallpapers.map((wp) => {
                        const active = wallpaperId === wp.id;
                        return (
                          <button
                            key={wp.id}
                            onClick={() => onSelectWallpaper(wp.id)}
                            title={`${wp.name} (${wp.category})`}
                            className="group flex flex-col items-center gap-1"
                          >
                            <div
                              className={`w-full h-9 rounded-xl border transition-all ${
                                active
                                  ? 'ring-2 ring-white scale-105 border-white shadow-md'
                                  : `${theme.border} opacity-80 group-hover:opacity-100 group-hover:scale-105`
                              }`}
                              style={{ background: wp.preview }}
                            />
                            <span className={`text-[9px] truncate w-full text-center ${theme.textMuted}`}>
                              {wp.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    value={customWallpaperUrl}
                    onChange={(e) => {
                      onChangeCustomWallpaper(e.target.value);
                      if (e.target.value.trim()) onSelectWallpaper('custom');
                    }}
                    placeholder="Or paste custom image URL (https://...)"
                    className={`w-full mt-2 px-3 py-1.5 rounded-full border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 items-center">
                  <div>
                    <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block mb-2`}>
                      Tint Color
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      {ACCENTS.map((a) => (
                        <button
                          key={a.id}
                          onClick={() => onSelectAccent(a.id)}
                          title={a.name}
                          className={`w-6 h-6 rounded-full border border-black/15 transition-transform ${
                            accentId === a.id ? 'ring-2 ring-white scale-110 shadow-lg' : 'opacity-80 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: a.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                        Glass Frost
                      </label>
                      <span className={`text-[10px] font-mono ${theme.textMuted}`}>{glassOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="90"
                      value={glassOpacity}
                      onChange={(e) => onChangeGlassOpacity(Number(e.target.value))}
                      className="w-full accent-[#0a84ff] cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block mb-2`}>
                    Typography
                  </label>
                  <div className={`grid grid-cols-3 p-1 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
                    {FONTS.map((f) => {
                      const active = fontId === f.id;
                      return (
                        <button
                          key={f.id}
                          onClick={() => onSelectFont(f.id)}
                          className={`py-1.5 rounded-xl text-xs font-medium transition-all ${
                            active ? 'text-white shadow-sm' : `${theme.textMuted} hover:opacity-90`
                          }`}
                          style={{
                            fontFamily: f.display,
                            ...(active ? { backgroundColor: accent.hex } : {}),
                          }}
                        >
                          {f.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeSection === 'search' && (
              <div className="space-y-3">
                <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block`}>
                  Search engine used in the New Tab & address bar
                </label>
                <div className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}>
                  {SEARCH_ENGINES.map((engine) => {
                    const active = searchEngineId === engine.id;
                    return (
                      <button
                        key={engine.id}
                        onClick={() => onSelectSearchEngine?.(engine.id)}
                        className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between text-xs font-medium border transition ${
                          active
                            ? 'text-white border-transparent shadow-sm'
                            : `${theme.border} ${theme.surfaceHover} ${theme.textPrimary}`
                        }`}
                        style={active ? { backgroundColor: accent.hex, color: accent.isLightAccent ? '#0f172a' : '#ffffff' } : undefined}
                      >
                        <span>{engine.name}</span>
                        <span className={`text-[10px] ${active ? 'text-white/80' : theme.textMuted}`}>
                          {active ? 'Default' : 'Select'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeSection === 'layout' && (
              <div className="space-y-4">
                <div>
                  <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block mb-2`}>
                    Tab Layout
                  </label>
                  <div className={`grid grid-cols-2 p-1 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
                    {[
                      { id: 'vertical', label: 'Vertical Sidebar' },
                      { id: 'horizontal', label: 'Horizontal Top Tabs' },
                    ].map((opt) => {
                      const active = tabLayout === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => onChangeTabLayout?.(opt.id)}
                          className={`py-2 rounded-xl text-xs font-medium transition-all ${
                            active ? 'text-white shadow-sm' : `${theme.textMuted}`
                          }`}
                          style={active ? { backgroundColor: accent.hex, color: accent.isLightAccent ? '#0f172a' : '#ffffff' } : undefined}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-3 divide-y ${theme.isLight ? 'divide-black/5' : 'divide-white/5'}`}>
                <AppleSwitch
                  label="Show Floating Bottom Dock"
                  description="Display the quick-action dock bar at the bottom of the screen"
                  checked={showDock}
                  onChange={onToggleShowDock}
                  accentHex={accent.hex}
                />
                <div className="pt-2.5">
                  <AppleSwitch
                    label="Auto-Hide Floating Sidebar"
                    description="Slide out cleanly when hovering the left edge"
                    checked={!sidebarPinned}
                    onChange={(autoHide) => onToggleSidebarPin(!autoHide)}
                    accentHex={accent.hex}
                  />
                </div>
                <div className="pt-2.5">
                  <AppleSwitch
                    label="Bookmarks Bar"
                    description="Pin favorite websites below the TopBar (Ctrl+Shift+B)"
                    checked={bookmarksBarOpen}
                    onChange={onToggleBookmarksBar}
                    accentHex={accent.hex}
                  />
                </div>
                <div className="pt-2.5">
                  <AppleSwitch
                    label="Liquid Ambient Mesh"
                    description="Animated light refraction behind glass surfaces"
                    checked={ambientGlow}
                    onChange={onToggleAmbientGlow}
                    accentHex={accent.hex}
                  />
                </div>
                <div className="pt-2.5">
                  <AppleSwitch
                    label="Sleeping Tabs (RAM Saver)"
                    description="Automatically sleep inactive background tabs after 5 minutes to save memory"
                    checked={sleepingTabs}
                    onChange={onToggleSleepingTabs}
                    accentHex={accent.hex}
                  />
                </div>
                <div className="pt-2.5">
                  <AppleSwitch
                    label="Split-Screen View"
                    description="View two tabs side-by-side"
                    checked={splitEnabled}
                    onChange={onToggleSplit}
                    accentHex={accent.hex}
                  />
                </div>
              </div>
              </div>
            )}

            {activeSection === 'music' && (
              <div className="space-y-3">
                <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block`}>
                  New Tab Music Player (Bottom-Right)
                </label>
                <div className={`grid grid-cols-3 p-1 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
                  {[
                    { id: 'spotify', label: 'Spotify' },
                    { id: 'apple', label: 'Apple Music' },
                    { id: 'none', label: 'Removed (Off)' },
                  ].map((opt) => {
                    const active = musicWidgetMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => onChangeMusicWidgetMode?.(opt.id)}
                        className={`py-2 rounded-xl text-xs font-medium transition-all ${
                          active ? 'text-white shadow-md' : `${theme.textMuted} hover:opacity-90`
                        }`}
                        style={active ? { backgroundColor: accent.hex, color: accent.isLightAccent ? '#0f172a' : '#ffffff' } : undefined}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className={`text-xs ${theme.textMuted}`}>
                  Choose Spotify, replace it with Apple Music, or hide the bottom-right player completely.
                </p>
              </div>
            )}

            {activeSection === 'adblock' && (
              <div className="space-y-3">
                <div className={`p-4 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-3`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4" style={{ color: adBlock ? '#30d158' : accent.hex }} />
                      <span className={`text-xs font-semibold ${theme.textPrimary}`}>
                        Kanso Ad & Tracker Shield
                      </span>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        adBlock ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-500/20 text-zinc-400'
                      }`}
                    >
                      {adBlock ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  <AppleSwitch
                    label="Block Ads & Trackers"
                    description="Automatically blocks ad networks, analytics trackers, and pop-up ad scripts across all tabs"
                    checked={adBlock}
                    onChange={onToggleAdBlock}
                    accentHex={accent.hex}
                  />
                  <div className="pt-2 border-t border-white/10">
                    <AppleSwitch
                      label="Anti-Fingerprinting Shield"
                      description="Randomize Canvas & Audio signatures so websites cannot track your hardware"
                      checked={antiFingerprint}
                      onChange={onToggleAntiFingerprint}
                      accentHex={accent.hex}
                    />
                  </div>
                  <div className="pt-2 border-t border-white/10">
                    <AppleSwitch
                      label="Cookie-Banner & Cosmetic Blocker"
                      description="Automatically hide annoying cookie popups and empty ad boxes"
                      checked={cookieBlocker}
                      onChange={onToggleCookieBlocker}
                      accentHex={accent.hex}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'passwords' && (
              <div className="space-y-3">
                <div className={`p-4 rounded-2xl border ${theme.border} ${theme.surfaceBg} flex items-center justify-between gap-3`}>
                  <div>
                    <p className={`text-xs font-semibold ${theme.textPrimary}`}>Kanso Password Vault</p>
                    <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-xs font-semibold ${theme.textPrimary}`}>App Updates</p>
                      <p className={`text-[11px] ${theme.textMuted}`}>
                        {updateStatus?.state === 'checking'
                          ? 'Checking GitHub Releases for updates...'
                          : updateStatus?.state === 'downloading'
                          ? `Downloading update (${updateStatus.percent || 0}%)...`
                          : updateStatus?.state === 'ready'
                          ? 'Update downloaded and ready to install!'
                          : updateStatus?.state === 'up-to-date'
                          ? `You are on the latest version (${updateStatus.version || ''})`
                          : updateStatus?.state === 'error'
                          ? updateStatus.message || 'Could not check for updates'
                          : 'Check for the latest Kanso release'}
                      </p>
                    </div>
                    {updateStatus?.state === 'ready' ? (
                      <button
                        onClick={() => onInstallUpdate?.()}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white"
                        style={{ backgroundColor: '#30d158' }}
                      >
                        Restart to Update
                      </button>
                    ) : (
                      <button
                        onClick={() => onCheckForUpdates?.()}
                        className={`px-3 py-1.5 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium`}
                      >
                        {updateStatus?.state === 'checking' ? 'Checking...' : 'Check Now'}
                      </button>
                    )}
                  </div>
                  {updateStatus?.state === 'downloading' && (
                    <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, Math.min(100, updateStatus.percent || 0))}%`,
                          backgroundColor: accent.hex,
                        }}
                      />
                    </div>
                  )}
                </div>

                <p className={`text-[11px] ${theme.textMuted}`}>
                      {passwordCount} saved {passwordCount === 1 ? 'login' : 'logins'} ready for 1-click autofill
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenPasswords?.();
                    }}
                    className="px-3.5 py-2 rounded-full text-xs font-medium text-white flex items-center gap-1.5"
                    style={{ backgroundColor: accent.hex }}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Open Vault</span>
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'privacy' && (
              <div className="space-y-3">
                <div className={`p-4 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-3`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4" style={{ color: accent.hex }} />
                      <div>
                        <p className={`text-xs font-semibold ${theme.textPrimary}`}>Browser Lock & Cross-Device PIN</p>
                        <p className={`text-[11px] ${theme.textMuted}`}>
                          Lock Kanso from PC (Ctrl+Shift+L) or Kanso Mobile, and unlock from either device
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onLockNow?.();
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium text-white shrink-0"
                      style={{ backgroundColor: accent.hex }}
                    >
                      Lock Now
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      value={pinDraft}
                      onChange={(e) => setPinDraft(e.target.value)}
                      placeholder={lockPin ? 'Change Lock PIN (saved)' : 'Set optional Lock PIN (e.g. 1234)'}
                      className={`flex-1 px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
                    />
                    <button
                      onClick={() => onChangeLockPin?.(pinDraft.trim())}
                      className={`px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium`}
                    >
                      Save PIN
                    </button>
                    {lockPin && (
                      <button
                        onClick={() => {
                          setPinDraft('');
                          onChangeLockPin?.('');
                        }}
                        className="px-3 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs font-medium"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-3`}>
                  <AppleSwitch
                    label="HTTPS-Only Mode"
                    description="Automatically upgrade insecure http:// links to https:// (excluding localhost)"
                    checked={httpsOnly}
                    onChange={onToggleHttpsOnly}
                    accentHex={accent.hex}
                  />
                  <div className="pt-2 border-t border-white/10">
                    <AppleSwitch
                      label="Wipe Browsing Data on Exit"
                      description="Automatically clear cookies, cache, and site storage whenever Kanso closes"
                      checked={wipeOnExit}
                      onChange={onToggleWipeOnExit}
                      accentHex={accent.hex}
                    />
                  </div>
                </div>

                <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2.5`}>
                  <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block`}>
                    Per-Site Cookies & Storage
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      value={siteClearOrigin || activeOrigin}
                      onChange={(e) => setSiteClearOrigin(e.target.value)}
                      placeholder="https://example.com"
                      className={`flex-1 px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
                    />
                    <button
                      onClick={() => onClearSiteData?.(siteClearOrigin || activeOrigin)}
                      className={`px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium`}
                    >
                      Clear Site
                    </button>
                  </div>
                </div>

                <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2.5`}>
                  <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block`}>
                    Bookmarks & Browsing Data
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <label
                      className={`cursor-pointer px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium flex items-center gap-1.5`}
                    >
                      <Upload className="w-3.5 h-3.5" style={{ color: accent.hex }} />
                      <span>Import HTML Bookmarks</span>
                      <input
                        type="file"
                        accept=".html,.htm"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') onImportBookmarks?.(reader.result);
                          };
                          reader.readAsText(file);
                        }}
                      />
                    </label>
                    <button
                      onClick={onExportBookmarks}
                      className={`px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium`}
                    >
                      Export HTML Bookmarks
                    </button>
                    <button
                      onClick={onClearHistory}
                      className={`px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium flex items-center gap-1.5`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Clear Browsing History</span>
                    </button>
                    <button
                      onClick={onClearDownloads}
                      className={`px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium flex items-center gap-1.5`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Clear Downloads List</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'ai' && (
              <div className="space-y-4">
                <div>
                  <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} flex items-center gap-1.5 mb-2`}>
                    <Key className="w-3 h-3" />
                    <span>Gemini API Key (Optional)</span>
                  </label>
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={(e) => onChangeGeminiKey(e.target.value)}
                    placeholder="AIza..."
                    className={`w-full px-3 py-2 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
                  />
                </div>

                <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} flex items-center justify-between`}>
                  <div>
                    <p className={`text-xs font-semibold ${theme.textPrimary}`}>Keyboard Shortcuts</p>
                    <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-xs font-semibold ${theme.textPrimary}`}>App Updates</p>
                      <p className={`text-[11px] ${theme.textMuted}`}>
                        {updateStatus?.state === 'checking'
                          ? 'Checking GitHub Releases for updates...'
                          : updateStatus?.state === 'downloading'
                          ? `Downloading update (${updateStatus.percent || 0}%)...`
                          : updateStatus?.state === 'ready'
                          ? 'Update downloaded and ready to install!'
                          : updateStatus?.state === 'up-to-date'
                          ? `You are on the latest version (${updateStatus.version || ''})`
                          : updateStatus?.state === 'error'
                          ? updateStatus.message || 'Could not check for updates'
                          : 'Check for the latest Kanso release'}
                      </p>
                    </div>
                    {updateStatus?.state === 'ready' ? (
                      <button
                        onClick={() => onInstallUpdate?.()}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white"
                        style={{ backgroundColor: '#30d158' }}
                      >
                        Restart to Update
                      </button>
                    ) : (
                      <button
                        onClick={() => onCheckForUpdates?.()}
                        className={`px-3 py-1.5 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium`}
                      >
                        {updateStatus?.state === 'checking' ? 'Checking...' : 'Check Now'}
                      </button>
                    )}
                  </div>
                  {updateStatus?.state === 'downloading' && (
                    <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, Math.min(100, updateStatus.percent || 0))}%`,
                          backgroundColor: accent.hex,
                        }}
                      />
                    </div>
                  )}
                </div>

                <p className={`text-[11px] ${theme.textMuted}`}>View all Chrome-style shortcuts (Ctrl+/)</p>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenShortcuts?.();
                    }}
                    className={`px-3 py-1.5 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium flex items-center gap-1.5`}
                  >
                    <Keyboard className="w-3.5 h-3.5" />
                    <span>Open</span>
                  </button>
                </div>

                <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-xs font-semibold ${theme.textPrimary}`}>App Updates</p>
                      <p className={`text-[11px] ${theme.textMuted}`}>
                        {updateStatus?.state === 'checking'
                          ? 'Checking GitHub Releases for updates...'
                          : updateStatus?.state === 'downloading'
                          ? `Downloading update (${updateStatus.percent || 0}%)...`
                          : updateStatus?.state === 'ready'
                          ? 'Update downloaded and ready to install!'
                          : updateStatus?.state === 'up-to-date'
                          ? `You are on the latest version (${updateStatus.version || ''})`
                          : updateStatus?.state === 'error'
                          ? updateStatus.message || 'Could not check for updates'
                          : 'Check for the latest Kanso release'}
                      </p>
                    </div>
                    {updateStatus?.state === 'ready' ? (
                      <button
                        onClick={() => onInstallUpdate?.()}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white"
                        style={{ backgroundColor: '#30d158' }}
                      >
                        Restart to Update
                      </button>
                    ) : (
                      <button
                        onClick={() => onCheckForUpdates?.()}
                        className={`px-3 py-1.5 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} text-xs font-medium`}
                      >
                        {updateStatus?.state === 'checking' ? 'Checking...' : 'Check Now'}
                      </button>
                    )}
                  </div>
                  {updateStatus?.state === 'downloading' && (
                    <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, Math.min(100, updateStatus.percent || 0))}%`,
                          backgroundColor: accent.hex,
                        }}
                      />
                    </div>
                  )}
                </div>

                <p className={`text-[11px] ${theme.textMuted}`}>
                  Kanso — Clarity, in motion. • Version 0.3.2
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
