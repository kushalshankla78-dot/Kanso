import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Youtube,
} from 'lucide-react';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function YouTubeFullscreenBar({
  visible,
  theme,
  accent,
  ytNowPlaying,
  onTogglePlay,
  onSeekDelta,
  onToggleMute,
  onFocusTab,
}) {
  const [collapsed, setCollapsed] = useState(false);

  if (!visible || !ytNowPlaying) return null;

  const { title, channel, isPlaying, currentTime, duration, muted, videoId } = ytNowPlaying;
  const pct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const thumbUrl = videoId ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` : null;

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        title="Expand YouTube Now Playing"
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border flex items-center gap-2 shadow-2xl hover:scale-105 transition`}
      >
        <Youtube className="w-4 h-4 text-rose-500" />
        <span className={`text-xs font-medium max-w-[180px] truncate ${theme.textPrimary}`}>
          {title || 'YouTube Playing'}
        </span>
        <ChevronUp className={`w-3.5 h-3.5 ${theme.textMuted}`} />
      </button>
    );
  }

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,460px)] rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-3 shadow-2xl transition-all duration-300`}
    >
      <div className="flex items-center gap-3">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt=""
            className="w-12 h-9 rounded-xl object-cover shrink-0 border border-white/10"
          />
        ) : (
          <div className="w-12 h-9 rounded-xl bg-rose-500/20 flex items-center justify-center shrink-0">
            <Youtube className="w-5 h-5 text-rose-500" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
            <p className={`text-xs font-semibold truncate ${theme.textPrimary}`}>
              {title || 'YouTube Video'}
            </p>
          </div>
          <p className={`text-[10px] truncate ${theme.textMuted}`}>
            {channel || 'YouTube'} · {formatTime(currentTime)} / {formatTime(duration)}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onSeekDelta?.(-10)}
            title="Back 10s"
            className={`w-7 h-7 rounded-full flex items-center justify-center ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onTogglePlay}
            title={isPlaying ? 'Pause' : 'Play'}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md"
            style={{ backgroundColor: accent.hex }}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <button
            onClick={() => onSeekDelta?.(10)}
            title="Forward 10s"
            className={`w-7 h-7 rounded-full flex items-center justify-center ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleMute}
            title={muted ? 'Unmute' : 'Mute'}
            className={`w-7 h-7 rounded-full flex items-center justify-center ${theme.surfaceHover} ${theme.textMuted}`}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onFocusTab}
            title="Switch to YouTube Tab"
            className={`w-7 h-7 rounded-full flex items-center justify-center ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setCollapsed(true)}
            title="Minimize Now Playing"
            className={`w-7 h-7 rounded-full flex items-center justify-center ${theme.surfaceHover} ${theme.textMuted}`}
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Live Progress Bar */}
      <div className="mt-2 h-1 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: '#ff375f' }}
        />
      </div>
    </div>
  );
}
