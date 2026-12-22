import React from 'react';
import { Download, FolderOpen, ExternalLink, Trash2, X, FileCheck2 } from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DownloadsDrawer({
  theme,
  accent,
  downloads,
  onClearDownloads,
  onClose,
}) {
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
              Files you download from any website appear here with progress and quick open actions.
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

            return (
              <div
                key={dl.id}
                className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className={`text-xs font-semibold truncate ${theme.textPrimary}`}>
                      {dl.filename}
                    </div>
                    <div className={`text-[10px] mt-0.5 font-mono ${theme.textMuted}`}>
                      {done
                        ? `${formatBytes(dl.totalBytes || dl.receivedBytes)} • Completed • ${dl.startedAt}`
                        : `${formatBytes(dl.receivedBytes)} / ${formatBytes(dl.totalBytes)} (${pct}%)`}
                    </div>
                  </div>
                </div>

                {!done && (
                  <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: accent.hex }}
                    />
                  </div>
                )}

                {done && dl.savePath && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      onClick={() => window.kansoAPI?.openDownload?.(dl.savePath)}
                      className="flex-1 py-1.5 rounded-xl text-[11px] font-medium text-white flex items-center justify-center gap-1 transition hover:brightness-110"
                      style={{ backgroundColor: accent.hex }}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open</span>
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
            );
          })
        )}
      </div>
    </aside>
  );
}
