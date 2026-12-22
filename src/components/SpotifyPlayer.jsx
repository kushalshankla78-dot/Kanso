import React, { useState } from 'react';
import {
  Music2,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Link2,
  Check,
  Copy,
  LogOut,
  X,
  Disc3,
  ExternalLink,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import {
  SPOTIFY_REDIRECT_URI,
  PRESET_PLAYLISTS,
  parseSpotifyEmbedUrl,
  formatMs,
} from '../utils/spotify';

export default function SpotifyPlayer({
  variant = 'floating', // 'floating' (bottom-right compact) | 'drawer'
  theme,
  accent,
  spotifyState,
  onConnectApi,
  onDisconnectApi,
  onControl,
  onSetEmbedUrl,
  onOpenSpotifyWeb,
  onClose,
}) {
  const [minimized, setMinimized] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [setupMode, setSetupMode] = useState(spotifyState.connected ? 'api' : 'embed');
  const [clientIdInput, setClientIdInput] = useState(spotifyState.clientId || '');
  const [embedInput, setEmbedInput] = useState(spotifyState.embedUrl || PRESET_PLAYLISTS[0].url);
  const [copied, setCopied] = useState(false);
  const [authError, setAuthError] = useState('');

  const playback = spotifyState.playback;
  const embedSrc = parseSpotifyEmbedUrl(spotifyState.embedUrl);
  const progressPct = playback
    ? Math.min(100, Math.round((playback.progressMs / Math.max(playback.durationMs, 1)) * 100))
    : 0;

  const copyRedirect = () => {
    navigator.clipboard?.writeText(SPOTIFY_REDIRECT_URI);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleConnect = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!clientIdInput.trim()) {
      setAuthError('Enter your Spotify Client ID first.');
      return;
    }
    try {
      await onConnectApi(clientIdInput.trim());
      setShowSetup(false);
    } catch (err) {
      setAuthError(err.message || 'Spotify authorization failed.');
    }
  };

  const handleApplyEmbed = (e) => {
    e.preventDefault();
    const parsed = parseSpotifyEmbedUrl(embedInput.trim());
    if (!parsed) {
      setAuthError('Paste a valid open.spotify.com playlist, album, or track URL.');
      return;
    }
    setAuthError('');
    onSetEmbedUrl(embedInput.trim());
    setShowSetup(false);
  };

  const renderSetupPanel = () => (
    <div className={`mb-2.5 p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2.5 text-left animate-fade-in`}>
      <div className={`grid grid-cols-2 p-1 rounded-xl border ${theme.border} ${theme.surfaceBg}`}>
        <button
          type="button"
          onClick={() => {
            setSetupMode('embed');
            setAuthError('');
          }}
          className={`py-1 rounded-lg text-[10px] font-medium transition ${
            setupMode === 'embed' ? 'text-white' : theme.textMuted
          }`}
          style={setupMode === 'embed' ? { backgroundColor: '#1DB954' } : undefined}
        >
          Instant Player
        </button>
        <button
          type="button"
          onClick={() => {
            setSetupMode('api');
            setAuthError('');
          }}
          className={`py-1 rounded-lg text-[10px] font-medium transition ${
            setupMode === 'api' ? 'text-white' : theme.textMuted
          }`}
          style={setupMode === 'api' ? { backgroundColor: '#1DB954' } : undefined}
        >
          Live Account Sync
        </button>
      </div>

      {setupMode === 'embed' ? (
        <form onSubmit={handleApplyEmbed} className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {PRESET_PLAYLISTS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setEmbedInput(p.url);
                  onSetEmbedUrl(p.url);
                  setShowSetup(false);
                }}
                className={`px-2 py-0.5 rounded-full text-[10px] border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary}`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <input
              value={embedInput}
              onChange={(e) => setEmbedInput(e.target.value)}
              placeholder="Paste open.spotify.com link..."
              className={`flex-1 min-w-0 px-2.5 py-1 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-[11px] outline-none`}
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-xl text-[11px] font-medium text-white bg-[#1DB954]"
            >
              Load
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleConnect} className="space-y-2">
          <p className={`text-[10px] leading-snug ${theme.textMuted}`}>
            Add this Redirect URI in Spotify Developer Dashboard:
          </p>
          <div className={`flex items-center justify-between gap-2 px-2 py-1 rounded-xl border ${theme.border} ${theme.surfaceBg}`}>
            <code className="text-[10px] truncate text-emerald-400">{SPOTIFY_REDIRECT_URI}</code>
            <button type="button" onClick={copyRedirect} className={`p-1 rounded ${theme.surfaceHover} ${theme.textMuted}`}>
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
          <div className="flex gap-1.5">
            <input
              value={clientIdInput}
              onChange={(e) => setClientIdInput(e.target.value)}
              placeholder="Spotify Client ID..."
              className={`flex-1 min-w-0 px-2.5 py-1 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-[11px] outline-none`}
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-xl text-[11px] font-medium text-white bg-[#1DB954]"
            >
              Login
            </button>
          </div>
          {spotifyState.connected && (
            <button
              type="button"
              onClick={onDisconnectApi}
              className="flex items-center gap-1 text-[10px] text-rose-400 hover:underline"
            >
              <LogOut className="w-3 h-3" />
              <span>Disconnect Account</span>
            </button>
          )}
        </form>
      )}

      {authError && <p className="text-[10px] text-rose-400">{authError}</p>}
    </div>
  );

  // Right Drawer Mode
  if (variant === 'drawer') {
    return (
      <aside
        className={`w-80 shrink-0 flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden animate-fade-in`}
      >
        <div className={`h-11 px-3.5 flex items-center justify-between border-b ${theme.border}`}>
          <div className="flex items-center gap-2">
            <Music2 className="w-4 h-4 text-[#1DB954]" />
            <span className={`text-xs font-semibold ${theme.textPrimary}`}>Spotify Sync</span>
          </div>
          <button onClick={onClose} className={`p-1 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 flex-1 overflow-y-auto space-y-3">
          {showSetup && renderSetupPanel()}

          {spotifyState.connected && playback ? (
            <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-3`}>
              <div className="flex items-center gap-3">
                {playback.albumArt ? (
                  <img src={playback.albumArt} alt="" className="w-14 h-14 rounded-2xl object-cover shadow-lg" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-[#1DB954]/20 flex items-center justify-center">
                    <Disc3 className="w-7 h-7 text-[#1DB954] animate-spin" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-semibold truncate ${theme.textPrimary}`}>{playback.track}</div>
                  <div className={`text-[11px] truncate ${theme.textMuted}`}>{playback.artist}</div>
                  <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-[#1DB954]/15 text-[#1DB954]">
                    {playback.deviceName}
                  </span>
                </div>
              </div>

              <div>
                <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full bg-[#1DB954] transition-all" style={{ width: `${progressPct}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-zinc-400 mt-1 font-mono">
                  <span>{formatMs(playback.progressMs)}</span>
                  <span>{formatMs(playback.durationMs)}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => onControl('previous')}
                  className={`p-2 rounded-full ${theme.surfaceHover} ${theme.textPrimary}`}
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onControl(playback.isPlaying ? 'pause' : 'play')}
                  className="w-10 h-10 rounded-full bg-[#1DB954] text-white flex items-center justify-center shadow-lg hover:scale-105 transition"
                >
                  {playback.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button
                  onClick={() => onControl('next')}
                  className={`p-2 rounded-full ${theme.surfaceHover} ${theme.textPrimary}`}
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : embedSrc ? (
            <div className="rounded-2xl overflow-hidden border border-white/15 shadow-lg">
              <iframe
                src={embedSrc}
                width="100%"
                height="352"
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                title="Spotify Player"
              />
            </div>
          ) : null}

          <div className="flex gap-2">
            <button
              onClick={() => setShowSetup((s) => !s)}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} flex items-center justify-center gap-1.5`}
            >
              <Link2 className="w-3.5 h-3.5 text-[#1DB954]" />
              <span>{showSetup ? 'Hide Setup' : 'Sync / Change'}</span>
            </button>
            <button
              onClick={onOpenSpotifyWeb}
              className={`py-2 px-3 rounded-xl text-xs border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textMuted} flex items-center gap-1`}
              title="Open open.spotify.com in a Kanso Tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Web</span>
            </button>
          </div>
        </div>
      </aside>
    );
  }

  // Compact Minimized Pill (Bottom-Right)
  if (minimized) {
    return (
      <div
        className={`flex items-center gap-2.5 px-3 py-2 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border shadow-2xl animate-fade-in`}
      >
        <div className="w-6 h-6 rounded-full bg-[#1DB954]/20 flex items-center justify-center">
          <Music2 className="w-3.5 h-3.5 text-[#1DB954]" />
        </div>
        <span className={`text-xs font-medium max-w-[130px] truncate ${theme.textPrimary}`}>
          {playback ? playback.track : 'Spotify'}
        </span>
        {spotifyState.connected && playback && (
          <button
            onClick={() => onControl(playback.isPlaying ? 'pause' : 'play')}
            className="w-6 h-6 rounded-full bg-[#1DB954] text-white flex items-center justify-center"
          >
            {playback.isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
          </button>
        )}
        <button
          onClick={() => setMinimized(false)}
          className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
          title="Expand Spotify Player"
        >
          <Maximize2 className="w-3 h-3" />
        </button>
      </div>
    );
  }

  // Compact Floating Bottom-Right Card
  return (
    <div
      className={`w-[320px] p-3 rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border text-left relative overflow-hidden shadow-2xl animate-fade-in`}
    >
      {/* Subtle Spotify Aura */}
      <div
        className="pointer-events-none absolute -right-8 -bottom-8 w-28 h-28 rounded-full blur-2xl opacity-20"
        style={{ backgroundColor: '#1DB954' }}
      />

      {showSetup && renderSetupPanel()}

      {/* Compact Top Row */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Music2 className="w-3.5 h-3.5 text-[#1DB954] shrink-0" />
          <span className={`text-[11px] font-semibold truncate ${theme.textPrimary}`}>
            {spotifyState.connected && playback ? playback.deviceName : 'Spotify'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onOpenSpotifyWeb}
            title="Open Spotify Web Tab"
            className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <ExternalLink className="w-3 h-3" />
          </button>
          <button
            onClick={() => setShowSetup((s) => !s)}
            className="px-2 py-0.5 rounded-full text-[10px] font-medium text-white bg-[#1DB954] hover:brightness-110 transition"
          >
            {showSetup ? 'Close' : 'Sync'}
          </button>
          <button
            onClick={() => setMinimized(true)}
            title="Minimize Player"
            className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <Minimize2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {spotifyState.connected && playback ? (
        <div className="relative z-10 flex items-center gap-2.5">
          {playback.albumArt ? (
            <img src={playback.albumArt} alt="" className="w-11 h-11 rounded-xl object-cover shadow-md shrink-0" />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-[#1DB954]/20 flex items-center justify-center shrink-0">
              <Disc3 className="w-5 h-5 text-[#1DB954] animate-spin" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className={`text-xs font-semibold truncate ${theme.textPrimary}`}>{playback.track}</div>
            <div className={`text-[10px] truncate ${theme.textMuted}`}>{playback.artist}</div>
            <div className="mt-1.5 w-full h-1 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full bg-[#1DB954] rounded-full transition-all" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={() => onControl('previous')}
              className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textPrimary}`}
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onControl(playback.isPlaying ? 'pause' : 'play')}
              className="w-8 h-8 rounded-full bg-[#1DB954] text-white flex items-center justify-center shadow-md hover:scale-105 transition"
            >
              {playback.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <button
              onClick={() => onControl('next')}
              className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textPrimary}`}
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        embedSrc && (
          <div className="relative z-10 rounded-2xl overflow-hidden border border-white/10">
            <iframe
              src={embedSrc}
              width="100%"
              height="80"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              title="Spotify Mini Player"
            />
          </div>
        )
      )}
    </div>
  );
}
