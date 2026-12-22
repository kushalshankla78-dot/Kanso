import React, { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, X, BarChart3 } from 'lucide-react';

export default function FocusDrawer({
  theme,
  accent,
  workspaces,
  workspaceSeconds,
  onClose,
}) {
  const [durationMins, setDurationMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const selectPreset = (mins) => {
    setRunning(false);
    setDurationMins(mins);
    setSecondsLeft(mins * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const totalTracked = Object.values(workspaceSeconds).reduce((a, b) => a + b, 0) || 1;

  const formatDuration = (totalSec) => {
    if (totalSec < 60) return `${totalSec}s`;
    const m = Math.floor(totalSec / 60);
    return `${m}m ${totalSec % 60}s`;
  };

  return (
    <aside
      className={`w-80 shrink-0 flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden animate-fade-in`}
    >
      <div className={`h-11 px-3.5 flex items-center justify-between border-b ${theme.border}`}>
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4" style={{ color: accent.hex }} />
          <span className={`text-xs font-semibold ${theme.textPrimary}`}>Focus & Analytics</span>
        </div>
        <button onClick={onClose} className={`p-1 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}>
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-5 overflow-y-auto flex-1">
        {/* Study Timer Card */}
        <div className={`p-4 rounded-2xl border ${theme.border} ${theme.surfaceBg} text-center`}>
          <span className={`text-[10px] font-semibold uppercase tracking-widest ${theme.textMuted}`}>
            Study Timer
          </span>
          <div className={`text-4xl font-light tracking-tight my-3 font-mono ${theme.textPrimary}`}>
            {mins}:{secs}
          </div>

          <div className="flex items-center justify-center gap-2 mb-3">
            {[15, 25, 50].map((m) => (
              <button
                key={m}
                onClick={() => selectPreset(m)}
                className={`px-2.5 py-1 rounded-lg text-[11px] border transition ${
                  durationMins === m
                    ? 'text-white border-transparent'
                    : `${theme.border} ${theme.textMuted} ${theme.surfaceHover}`
                }`}
                style={durationMins === m ? { backgroundColor: accent.hex } : undefined}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setRunning((r) => !r)}
              className="flex-1 py-2 rounded-xl text-xs font-medium text-white flex items-center justify-center gap-1.5 shadow-sm transition"
              style={{ backgroundColor: accent.hex }}
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{running ? 'Pause' : 'Start Focus'}</span>
            </button>
            <button
              onClick={() => selectPreset(durationMins)}
              className={`p-2 rounded-xl border ${theme.border} ${theme.surfaceHover} ${theme.textMuted}`}
              title="Reset Timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Workspace Focus Analytics */}
        <div>
          <div className="flex items-center gap-1.5 mb-2.5">
            <BarChart3 className="w-3.5 h-3.5" style={{ color: accent.hex }} />
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
              Workspace Time (Live)
            </span>
          </div>

          <div className="space-y-2.5">
            {workspaces.map((ws) => {
              const sec = workspaceSeconds[ws.id] || 0;
              const pct = Math.round((sec / totalTracked) * 100);
              return (
                <div key={ws.id} className={`p-2.5 rounded-xl border ${theme.border} ${theme.surfaceBg}`}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className={theme.textPrimary}>
                      {ws.emoji} {ws.name}
                    </span>
                    <span className={`font-mono text-[11px] ${theme.textMuted}`}>
                      {formatDuration(sec)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-black/20 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: accent.hex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
