import React, { useState } from 'react';
import {
  Download,
  FolderOpen,
  ExternalLink,
  Trash2,
  X,
  FileCheck2,
  Pause,
  Play,
  AlertTriangle,
} from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatEta(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return '';
  if (sec < 60) return `${sec}s left`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s left`;
}

export default function DownloadsDrawer({
  theme,
  accent,
  downloads,
  onClearDownloads,
  onClose,
}) {
  const [confirmRiskId, setConfirmRiskId] = useState(null);

  return (
    <aside
      className={`w-80 shrink-0 flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden animate-fade-in`}
    >
      <div className={`h-11 px-3.5 flex items-center justify-between border-b ${theme.border}`}>
        <div className="flex items-center gap-2">
          <Download className="w-4 h-4" style={{ color: accent.hex }} />
          <span className={`text-xs font-semibold ${theme.textPrimary}`}>Downloads</span>
        </div>
        <div className="flex items-center gap-1">
          {downloads.length > 0 && (
            <button
              onClick={onClearDownloads}
              title="Clear List"
              className={`p-1 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={onClose} className={`p-1 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {downloads.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 opacity-70">
            <FileCheck2 className={`w-8 h-8 mb-2 ${theme.textMuted}`} />
            <p className={`text-xs font-medium ${theme.textPrimary}`}>No downloads yet</p>
            <p className={`text-[11px] mt-1 ${theme.textMuted}`}>
              Files you download from any website appear here with speed, ETA, pause/resume, and safety checks.
            </p>
          </div>
        ) : (
          downloads.map((dl) => {
            const pct =
              dl.totalBytes > 0
                ? Math.min(100, Math.round((dl.receivedBytes / dl.totalBytes) * 100))
                : dl.state === 'completed'
                ? 100
                : 0;
            const done = dl.state === 'completed';
            const cancelled = dl.state === 'cancelled';
            const active = !done && !cancelled;
            const speedText = dl.speedBps > 0 ? `${formatBytes(dl.speedBps)}/s` : '';
            const etaText = formatEta(dl.etaSeconds);

            return (
              <div
                key={dl.id}
                className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {dl.isRisky && (
                        <AlertTriangle
                          className="w-3.5 h-3.5 text-amber-400 shrink-0"
                          title="Executable / potentially risky file type"
                        />
                      )}
                      <div className={`text-xs font-semibold truncate ${theme.textPrimary}`}>
                        {dl.filename}
                      </div>
                    </div>
                    <div className={`text-[10px] mt-0.5 font-mono ${theme.textMuted}`}>
                      {done
                        ? `${formatBytes(dl.totalBytes || dl.receivedBytes)} • Completed • ${dl.startedAt}`
                        : cancelled
                        ? 'Cancelled'
                        : `${formatBytes(dl.receivedBytes)} / ${formatBytes(dl.totalBytes)} (${pct}%)${
                            dl.isPaused ? ' • Paused' : speedText ? ` • ${speedText}` : ''
                          }${etaText && !dl.isPaused ? ` • ${etaText}` : ''}`}
                    </div>
                  </div>
                </div>

                {active && (
                  <>
                    <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: dl.isPaused ? '#f59e0b' : accent.hex,
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <button
                        onClick={() =>
                          dl.isPaused
                            ? window.kansoAPI?.resumeDownload?.(dl.id)
                            : window.kansoAPI?.pauseDownload?.(dl.id)
                        }
                        className={`px-2.5 py-1 rounded-lg text-[10px] border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} flex items-center gap-1`}
                      >
                        {dl.isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                        <span>{dl.isPaused ? 'Resume' : 'Pause'}</span>
                      </button>
                      <button
                        onClick={() => window.kansoAPI?.cancelDownload?.(dl.id)}
                        className="px-2.5 py-1 rounded-lg text-[10px] border border-rose-500/30 bg-rose-500/10 text-rose-400 flex items-center gap-1"
                      >
                        <X className="w-3 h-3" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </>
                )}

                {done && dl.savePath && (
                  <div className="space-y-1.5 pt-1">
                    {confirmRiskId === dl.id ? (
                      <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 space-y-1.5">
                        <p className="text-[10px] text-amber-200 font-medium">
                          This executable file could harm your PC. Open anyway?
                        </p>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => {
                              setConfirmRiskId(null);
                              window.kansoAPI?.openDownload?.(dl.savePath);
                            }}
                            className="flex-1 py-1 rounded-lg bg-amber-500 text-black text-[10px] font-semibold"
                          >
                            Open Anyway
                          </button>
                          <button
                            onClick={() => setConfirmRiskId(null)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] border ${theme.border} ${theme.textPrimary}`}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            if (dl.isRisky) setConfirmRiskId(dl.id);
                            else window.kansoAPI?.openDownload?.(dl.savePath);
                          }}
                          className="flex-1 py-1.5 rounded-xl text-[11px] font-medium text-white flex items-center justify-center gap-1 transition hover:brightness-110"
                          style={{ backgroundColor: dl.isRisky ? '#d97706' : accent.hex }}
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{dl.isRisky ? 'Open (Risky)' : 'Open'}</span>
                        </button>
                        <button
                          onClick={() => window.kansoAPI?.showDownloadInFolder?.(dl.savePath)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] border ${theme.border} ${theme.surfaceHover} ${theme.textPrimary} flex items-center gap-1`}
                        >
                          <FolderOpen className="w-3 h-3" />
                          <span>Folder</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
