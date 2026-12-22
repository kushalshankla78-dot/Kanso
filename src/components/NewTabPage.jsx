import React, { useEffect, useState } from 'react';
import { Search, ArrowUpRight, Plus, X, Sparkles, Shield } from 'lucide-react';
import { normalizeUrl } from '../data/defaults';
import SpotifyPlayer from './SpotifyPlayer';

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
  spotifyState,
  onSpotifyConnect,
  onSpotifyDisconnect,
  onSpotifyControl,
  onSetSpotifyEmbedUrl,
  onOpenSpotifyWeb,
}) {
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(new Date());
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');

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
    onNavigate(normalizeUrl(query));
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
        {/* Floating Glass Status Pill */}
        <div
          className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border text-[11px] font-medium mb-3 ${theme.textMuted}`}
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

        {/* Hero Time + Greeting */}
        <h1
          className={`font-display text-6xl sm:text-7xl font-semibold tracking-tight mb-1 ${
            theme.isLight
              ? theme.textPrimary
              : 'bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-transparent'
          }`}
          style={{
            textShadow: theme.isLight
              ? '0 8px 30px rgba(0,0,0,0.08)'
              : `0 12px 45px ${accent.hex}44`,
          }}
        >
          {timeStr}
        </h1>
        <p className={`text-xs tracking-wide mb-6 ${theme.textMuted}`}>
          {greeting} — Spatial workspace ready
        </p>

        {/* Prismatic Liquid Glass Search Bar */}
        <form onSubmit={handleSubmit} className="w-full mb-6">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border focus-within:ring-2 ${accent.ring} transition-all duration-300 hover:scale-[1.01]`}
          >
            <Search className={`w-5 h-5 shrink-0 ${theme.textMuted}`} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Google or enter any website..."
              className={`w-full bg-transparent outline-none text-sm ${theme.textPrimary} placeholder:text-zinc-400`}
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-white shadow-md transition hover:brightness-110"
              style={{
                backgroundColor: accent.hex,
                boxShadow: `0 4px 16px ${accent.hex}66`,
              }}
            >
              Go
            </button>
          </div>
        </form>

        {/* Cursor-Reactive Glass Shortcut Tiles */}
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
      </div>

      {/* Compact Spotify Sync Player docked at Bottom-Right */}
      <div className="absolute bottom-3 right-3 z-20">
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
    </div>
  );
}
