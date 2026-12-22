import React, { useEffect, useState } from 'react';
import { Search, ArrowUpRight, Plus, X, Sparkles, Shield, Clock, ClipboardPaste, SlidersHorizontal } from 'lucide-react';
import { normalizeUrl, SEARCH_ENGINES, getDomainLabel } from '../data/defaults';
import SpotifyPlayer from './SpotifyPlayer';
import AppleMusicPlayer from './AppleMusicPlayer';

function GlassSpotlightCard({ children, onClick, className = '', accentHex }) {
  const [pos, setPos] = useState({ x: 50, y: 50, hovering: false });

  return (
    <div
      onClick={onClick}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPos({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
          hovering: true,
        });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, hovering: false }))}
      className={`relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.hovering ? 1 : 0,
          background: `radial-gradient(160px circle at ${pos.x}% ${pos.y}%, ${accentHex}38, transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default function NewTabPage({
  theme,
  accent,
  isPrivate = false,
  workspace,
  shortcuts,
  onAddShortcut,
  onRemoveShortcut,
  onNavigate,
  onToggleRightPanel,
  historyItems = [],
  searchEngineId = 'google',
  onOpenHistory,
  musicWidgetMode = 'spotify',
  onChangeMusicWidgetMode,
  clockConfig = { size: 68, font: 'Outfit', liquidness: 60, showStatusPill: true, showGreeting: true, showShortcuts: true },
  onChangeClockConfig,
  spotifyState,
  onSpotifyConnect,
  onSpotifyDisconnect,
  onSpotifyControl,
  onSetSpotifyEmbedUrl,
  onOpenSpotifyWeb,
  onOpenAppleMusicWeb,
}) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [clockMenuOpen, setClockMenuOpen] = useState(false);
  const [now, setNow] = useState(new Date());
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const activeEngine = SEARCH_ENGINES.find((e) => e.id === searchEngineId) || SEARCH_ENGINES[0];

  const visibleHistory = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? historyItems.filter(
          (h) =>
            (h.title || '').toLowerCase().includes(q) ||
            (h.url || '').toLowerCase().includes(q)
        )
      : historyItems;
    return list.slice(0, 6);
  }, [historyItems, query]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchFocused(false);
    onNavigate(normalizeUrl(query, searchEngineId));
  };

  const handleAddShortcut = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newUrl.trim()) return;
    onAddShortcut(newName.trim(), normalizeUrl(newUrl.trim()));
    setNewName('');
    setNewUrl('');
    setAdding(false);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 pb-24 overflow-y-auto relative">
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center text-center animate-fade-in">
        {/* Floating Glass Status Pill + Inline Clock Customizer Trigger */}
        <div className="flex items-center gap-2 mb-3 group/clock">
          {clockConfig.showStatusPill !== false && (
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border text-[11px] font-medium ${theme.textMuted}`}
            >
              {isPrivate ? (
                <>
                  <Shield className="w-3.5 h-3.5 text-[#bf5af2]" />
                  <span className="text-[#bf5af2] font-semibold">Private Browsing</span>
                  <span>•</span>
                  <span>History & cookies not saved</span>
                </>
              ) : (
                <>
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: accent.hex, boxShadow: `0 0 10px ${accent.hex}` }}
                  />
                  <span className={theme.textPrimary}>{workspace?.emoji} {workspace?.name}</span>
                  <span>•</span>
                  <span>{dateStr}</span>
                </>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => setClockMenuOpen((o) => !o)}
            title="Customize Clock & Home"
            className={`px-2.5 py-1.5 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} text-[10px] font-medium ${theme.textMuted} ${theme.surfaceHover} opacity-45 group-hover/clock:opacity-100 transition flex items-center gap-1`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>Customize</span>
          </button>
        </div>

        {clockMenuOpen && (
          <div
            className={`w-full max-w-md mb-4 p-4 rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border text-left space-y-3 shadow-2xl animate-slide-up relative z-40`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold ${theme.textPrimary}`}>Customize Home &amp; Clock</span>
              <button type="button" onClick={() => setClockMenuOpen(false)} className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className={theme.textMuted}>Clock Size</span>
                  <span className={theme.textPrimary}>{clockConfig.size || 68}px</span>
                </div>
                <input
                  type="range"
                  min="42"
                  max="104"
                  value={clockConfig.size || 68}
                  onChange={(e) => onChangeClockConfig?.({ ...clockConfig, size: Number(e.target.value) })}
                  className="w-full accent-[#0a84ff] cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className={theme.textMuted}>Liquidness</span>
                  <span className={theme.textPrimary}>{clockConfig.liquidness ?? 60}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={clockConfig.liquidness ?? 60}
                  onChange={(e) => onChangeClockConfig?.({ ...clockConfig, liquidness: Number(e.target.value) })}
                  className="w-full accent-[#0a84ff] cursor-pointer"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'Outfit', label: 'Liquid' },
                { id: 'Syne', label: 'Futuristic' },
                { id: 'Space Grotesk', label: 'Geometric' },
                { id: 'Georgia, serif', label: 'Editorial' },
                { id: 'ui-monospace, monospace', label: 'Mono' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChangeClockConfig?.({ ...clockConfig, font: f.id })}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-medium border ${theme.border} ${
                    (clockConfig.font || 'Outfit') === f.id ? 'text-white border-transparent' : `${theme.surfaceBg} ${theme.textMuted}`
                  }`}
                  style={(clockConfig.font || 'Outfit') === f.id ? { backgroundColor: accent.hex, color: accent.isLightAccent ? '#0f172a' : '#fff' } : undefined}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { key: 'showStatusPill', label: 'Status Pill' },
                { key: 'showGreeting', label: 'Greeting' },
                { key: 'showShortcuts', label: 'Shortcuts' },
              ].map((tog) => {
                const on = clockConfig[tog.key] !== false;
                return (
                  <button
                    key={tog.key}
                    type="button"
                    onClick={() => onChangeClockConfig?.({ ...clockConfig, [tog.key]: !on })}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-medium border ${theme.border} ${
                      on ? 'text-white border-transparent' : `${theme.surfaceBg} ${theme.textMuted}`
                    }`}
                    style={on ? { backgroundColor: accent.hex, color: accent.isLightAccent ? '#0f172a' : '#fff' } : undefined}
                  >
                    {on ? '✓ ' : ''}{tog.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Hero Time + Greeting (Customizable Size, Font & Liquidness) */}
        <div
          className={`px-7 py-2 rounded-3xl transition-all mb-1 ${
            (clockConfig.liquidness ?? 60) > 25 ? `border ${theme.border} glass-prism-border` : ''
          }`}
          style={{
            backdropFilter: `blur(${Math.round(((clockConfig.liquidness ?? 60) / 100) * 32)}px) saturate(190%)`,
            WebkitBackdropFilter: `blur(${Math.round(((clockConfig.liquidness ?? 60) / 100) * 32)}px) saturate(190%)`,
            backgroundColor:
              (clockConfig.liquidness ?? 60) > 10
                ? theme.isLight
                  ? `rgba(255,255,255,${((clockConfig.liquidness ?? 60) / 100) * 0.35})`
                  : `rgba(255,255,255,${((clockConfig.liquidness ?? 60) / 100) * 0.08})`
                : 'transparent',
          }}
        >
          <h1
            className={`font-semibold tracking-tight leading-none ${
              theme.isLight ? theme.textPrimary : 'text-white'
            }`}
            style={{
              fontSize: `${clockConfig.size || 68}px`,
              fontFamily: clockConfig.font || 'Outfit',
              opacity: 1 - ((clockConfig.liquidness ?? 60) / 100) * 0.18,
              textShadow: theme.isLight
                ? '0 8px 30px rgba(0,0,0,0.08)'
                : `0 12px 45px ${accent.hex}55`,
            }}
          >
            {timeStr}
          </h1>
        </div>
        {clockConfig.showGreeting !== false && (
          <p className={`text-xs tracking-wide mb-6 mt-1 ${theme.textMuted}`}>
            {greeting} — Spatial workspace ready
          </p>
        )}
        {clockConfig.showGreeting === false && <div className="mb-5" />}

        {/* Prismatic Liquid Glass Search Bar + Visible Search History */}
        <form onSubmit={handleSubmit} className="w-full mb-6 relative z-30">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border focus-within:ring-2 ${accent.ring} transition-all duration-300 hover:scale-[1.01]`}
          >
            <Search className={`w-5 h-5 shrink-0 ${theme.textMuted}`} />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${activeEngine.name} or enter any website...`}
              className={`w-full bg-transparent outline-none text-sm ${theme.textPrimary} placeholder:text-zinc-400`}
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  const text = await navigator.clipboard?.readText();
                  if (text?.trim()) {
                    setQuery(text.trim());
                    setSearchFocused(false);
                    onNavigate(normalizeUrl(text.trim(), searchEngineId));
                  }
                } catch {}
              }}
              title="Paste & Go"
              className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted} transition shrink-0`}
            >
              <ClipboardPaste className="w-4 h-4" />
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full text-xs font-medium shadow-md transition hover:brightness-110"
              style={{
                backgroundColor: accent.hex,
                color: accent.isLightAccent ? '#0f172a' : '#ffffff',
                boxShadow: `0 4px 16px ${accent.hex}66`,
              }}
            >
              Go
            </button>
          </div>

          {searchFocused && visibleHistory.length > 0 && (
            <div
              className={`absolute left-0 right-0 mt-2 rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-2 text-left shadow-2xl animate-fade-in`}
            >
              <div className="flex items-center justify-between px-3 py-1 mb-1">
                <span className={`text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                  Search & Browsing History
                </span>
                {onOpenHistory && (
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchFocused(false);
                      onOpenHistory();
                    }}
                    className="text-[10px] font-medium hover:underline"
                    style={{ color: accent.hex }}
                  >
                    Full History
                  </button>
                )}
              </div>

              <div className="space-y-0.5 max-h-56 overflow-y-auto">
                {visibleHistory.map((item, idx) => (
                  <button
                    key={`${item.url}-${idx}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchFocused(false);
                      onNavigate(item.url);
                    }}
                    className={`w-full px-3 py-2 rounded-2xl flex items-center justify-between gap-3 ${theme.surfaceHover} transition text-left`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Clock className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
                      <div className="min-w-0">
                        <p className={`text-xs font-medium truncate ${theme.textPrimary}`}>
                          {item.title || getDomainLabel(item.url)}
                        </p>
                        <p className={`text-[10px] truncate ${theme.textMuted}`}>{item.url}</p>
                      </div>
                    </div>
                    <ArrowUpRight className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Cursor-Reactive Glass Shortcut Tiles */}
        {clockConfig.showShortcuts !== false && (
        <div className="w-full">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
            {shortcuts.map((item) => (
              <GlassSpotlightCard
                key={item.id}
                onClick={() => onNavigate(item.url)}
                accentHex={accent.hex}
                className={`p-3.5 rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border text-left cursor-pointer group`}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveShortcut(item.id);
                  }}
                  title="Remove shortcut"
                  className="opacity-0 group-hover:opacity-100 absolute top-2.5 right-2.5 z-20 p-1 rounded-full hover:bg-rose-500/25 hover:text-rose-400 transition"
                >
                  <X className="w-3 h-3" />
                </button>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`text-sm font-semibold truncate ${theme.textPrimary}`}>{item.name}</span>
                  <ArrowUpRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition ${theme.textMuted}`} />
                </div>
                <p className={`text-[11px] truncate ${theme.textMuted}`}>{item.desc || item.url}</p>
              </GlassSpotlightCard>
            ))}

            {/* Add Shortcut Tile */}
            <button
              onClick={() => setAdding((a) => !a)}
              className={`p-3.5 rounded-3xl border border-dashed ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.02]`}
            >
              <Plus className={`w-4 h-4 ${theme.textMuted}`} />
              <span className={`text-[11px] font-medium ${theme.textMuted}`}>Add Site</span>
            </button>

            {/* Kanso Mind Quick Tile */}
            <GlassSpotlightCard
              onClick={() => onToggleRightPanel('ai')}
              accentHex={accent.hex}
              className={`p-3.5 rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border text-left cursor-pointer group`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" style={{ color: accent.hex }} />
                <span className={`text-sm font-semibold ${theme.textPrimary}`}>Kanso Mind</span>
              </div>
              <p className={`text-[11px] ${theme.textMuted}`}>Summarize & ask</p>
            </GlassSpotlightCard>
          </div>

          {adding && (
            <form
              onSubmit={handleAddShortcut}
              className={`mt-3 p-3 rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} flex flex-wrap sm:flex-nowrap gap-2 animate-slide-up`}
            >
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Name (e.g. Kaggle)"
                className={`flex-1 px-3 py-1.5 rounded-full border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
              />
              <input
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="URL (e.g. kaggle.com)"
                className={`flex-1 px-3 py-1.5 rounded-full border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full text-xs font-medium text-white"
                style={{ backgroundColor: accent.hex }}
              >
                Save
              </button>
            </form>
          )}
        </div>
        )}
      </div>

      {/* Music Widget docked at Bottom-Right (Spotify / Apple Music / Hidden) */}
      {musicWidgetMode !== 'none' && (
        <div className="absolute bottom-3 right-3 z-20 group">
          {musicWidgetMode === 'spotify' ? (
            <div className="relative">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 right-1 flex items-center gap-1 z-30">
                <button
                  type="button"
                  onClick={() => onChangeMusicWidgetMode?.('apple')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} ${theme.textPrimary} shadow`}
                >
                  Apple Music
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMusicWidgetMode?.('none')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} text-rose-400 shadow`}
                >
                  Hide
                </button>
              </div>
              <SpotifyPlayer
                variant="floating"
                theme={theme}
                accent={accent}
                spotifyState={spotifyState}
                onConnectApi={onSpotifyConnect}
                onDisconnectApi={onSpotifyDisconnect}
                onControl={onSpotifyControl}
                onSetEmbedUrl={onSetSpotifyEmbedUrl}
                onOpenSpotifyWeb={onOpenSpotifyWeb}
              />
            </div>
          ) : (
            <AppleMusicPlayer
              theme={theme}
              accent={accent}
              onOpenAppleMusicWeb={onOpenAppleMusicWeb}
              onSwitchToSpotify={() => onChangeMusicWidgetMode?.('spotify')}
              onHideWidget={() => onChangeMusicWidgetMode?.('none')}
            />
          )}
        </div>
      )}
    </div>
  );
}
