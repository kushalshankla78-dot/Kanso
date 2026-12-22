import React, { useState } from 'react';
import { Music2, ExternalLink, Maximize2, Minimize2, X, Repeat } from 'lucide-react';

const DEFAULT_APPLE_MUSIC_EMBED =
  'https://embed.music.apple.com/us/playlist/todays-hits/pl.f4d106fed2bd41148aaacabb233eb5eb';

function toAppleEmbedUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return DEFAULT_APPLE_MUSIC_EMBED;
  if (trimmed.includes('embed.music.apple.com')) return trimmed;
  return trimmed.replace('https://music.apple.com', 'https://embed.music.apple.com');
}

export default function AppleMusicPlayer({
  theme,
  accent,
  onOpenAppleMusicWeb,
  onSwitchToSpotify,
  onHideWidget,
}) {
  const [expanded, setExpanded] = useState(false);
  const [embedInput, setEmbedInput] = useState(
    () => localStorage.getItem('kanso_apple_music_url') || DEFAULT_APPLE_MUSIC_EMBED
  );
  const [editingUrl, setEditingUrl] = useState(false);

  const saveUrl = (e) => {
    e.preventDefault();
    const normalized = toAppleEmbedUrl(embedInput);
    setEmbedInput(normalized);
    localStorage.setItem('kanso_apple_music_url', normalized);
    setEditingUrl(false);
  };

  return (
    <div
      className={`rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden transition-all duration-300 shadow-2xl ${
        expanded ? 'w-[340px]' : 'w-[300px]'
      }`}
    >
      {/* Header */}
      <div className={`px-3 py-2 flex items-center justify-between border-b ${theme.border}`}>
        <div className="flex items-center gap-1.5">
          <Music2 className="w-3.5 h-3.5 text-[#fa243c]" />
          <span className={`text-[11px] font-semibold ${theme.textPrimary}`}>Apple Music</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setEditingUrl((v) => !v)}
            title="Change Apple Music playlist URL"
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textMuted}`}
          >
            Playlist
          </button>
          <button
            onClick={onSwitchToSpotify}
            title="Switch to Spotify"
            className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <Repeat className="w-3 h-3" />
          </button>
          <button
            onClick={onOpenAppleMusicWeb}
            title="Open Apple Music Web"
            className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <ExternalLink className="w-3 h-3" />
          </button>
          <button
            onClick={() => setExpanded((e) => !e)}
            title={expanded ? 'Compact' : 'Expand'}
            className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
          <button
            onClick={onHideWidget}
            title="Remove music widget"
            className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted} hover:text-rose-400`}
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {editingUrl && (
        <form onSubmit={saveUrl} className={`p-2 flex gap-1.5 border-b ${theme.border}`}>
          <input
            value={embedInput}
            onChange={(e) => setEmbedInput(e.target.value)}
            placeholder="Paste Apple Music playlist/album link..."
            className={`flex-1 px-2.5 py-1 rounded-full border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-[10px] outline-none`}
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded-full text-[10px] font-medium text-white"
            style={{ backgroundColor: accent.hex }}
          >
            Set
          </button>
        </form>
      )}

      <div className="p-2">
        <iframe
          title="Apple Music Player"
          src={embedInput}
          allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
          sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
          className="w-full rounded-2xl border-0 bg-transparent"
          style={{ height: expanded ? 280 : 152 }}
        />
      </div>
    </div>
  );
}
