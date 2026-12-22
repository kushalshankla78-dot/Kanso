import React, { useState } from 'react';
import {
  UploadCloud,
  X,
  File,
  Send,
  Smartphone,
  Trash2,
  Gamepad2,
  Play,
  ArrowUp,
  ArrowDown,
  RotateCw,
  MonitorSmartphone,
  Download,
  QrCode,
  SkipForward,
} from 'lucide-react';
import AppleSwitch from './AppleSwitch';
import { getDropDownloadUrl } from '../utils/backend';

export default function DropZoneDrawer({
  theme,
  accent,
  activeTab,
  backendOnline,
  mobileCount,
  pairingInfo,
  dropItems,
  onUploadFile,
  onSendNote,
  onDeleteItem,
  onScrollPage,
  onReloadPage,
  onSendMobileCommand,
  onRefreshPairing,
  onClose,
}) {
  const [subTab, setSubTab] = useState('drop'); // 'drop' | 'remote'
  const [note, setNote] = useState('');
  const [dragging, setDragging] = useState(false);
  const [liveSyncOn, setLiveSyncOn] = useState(true);
  const [allowRemoteOn, setAllowRemoteOn] = useState(true);
  const [showQr, setShowQr] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files || []);
    files.forEach((f) => onUploadFile(f));
  };

  const addNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    onSendNote('note', 'From PC', note.trim());
    setNote('');
  };

  const pushCurrentTab = () => {
    if (!activeTab || activeTab.url === 'kanso://newtab' || activeTab.isPrivate) return;
    onSendNote('link', activeTab.title || 'Shared Tab', activeTab.url);
  };

  return (
    <aside
      className={`w-80 shrink-0 flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden animate-fade-in`}
    >
      {/* Header */}
      <div className={`h-11 px-3.5 flex items-center justify-between border-b ${theme.border}`}>
        <div className="flex items-center gap-2">
          <MonitorSmartphone className="w-4 h-4" style={{ color: accent.hex }} />
          <span className={`text-xs font-semibold ${theme.textPrimary}`}>Sync & Remote</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full ${
              mobileCount > 0
                ? 'bg-emerald-500/20 text-emerald-400'
                : backendOnline
                ? 'bg-sky-500/20 text-sky-400'
                : 'bg-zinc-500/20 text-zinc-400'
            }`}
          >
            {mobileCount > 0 ? `${mobileCount} Phone` : backendOnline ? 'Online' : 'Offline'}
          </span>
          <button onClick={onClose} className={`p-1 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className={`p-2 flex gap-1.5 border-b ${theme.border}`}>
        <button
          onClick={() => setSubTab('drop')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition ${
            subTab === 'drop' ? 'text-white shadow-sm' : `${theme.surfaceBg} ${theme.textMuted}`
          }`}
          style={subTab === 'drop' ? { backgroundColor: accent.hex } : undefined}
        >
          <UploadCloud className="w-3.5 h-3.5" />
          <span>Drop Zone</span>
        </button>
        <button
          onClick={() => setSubTab('remote')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition ${
            subTab === 'remote' ? 'text-white shadow-sm' : `${theme.surfaceBg} ${theme.textMuted}`
          }`}
          style={subTab === 'remote' ? { backgroundColor: accent.hex } : undefined}
        >
          <Gamepad2 className="w-3.5 h-3.5" />
          <span>Pair & Remote</span>
        </button>
      </div>

      {subTab === 'drop' ? (
        <>
          <div className="p-3 space-y-2.5">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`block p-4 rounded-2xl border-2 border-dashed text-center cursor-pointer transition ${
                dragging ? 'border-sky-400 bg-sky-500/10' : `${theme.border} ${theme.surfaceBg}`
              }`}
            >
              <UploadCloud className={`w-6 h-6 mx-auto mb-1 ${theme.textMuted}`} />
              <p className={`text-xs font-medium ${theme.textPrimary}`}>Drop or click to share file</p>
              <p className={`text-[10px] mt-0.5 ${theme.textMuted}`}>
                {backendOnline ? 'Syncs live to your phone over Wi-Fi' : 'Start Python backend for phone sync'}
              </p>
              <input
                type="file"
                multiple
                onChange={(e) => {
                  Array.from(e.target.files || []).forEach((f) => onUploadFile(f));
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>

            <button
              onClick={pushCurrentTab}
              className={`w-full py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2 border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} transition`}
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Send Current Tab to Phone</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 space-y-2 pb-3">
            {dropItems.map((item) => (
              <div
                key={item.id}
                className={`p-2.5 rounded-xl border ${theme.border} ${theme.surfaceBg} flex items-start justify-between gap-2 group`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <File className="w-3 h-3 shrink-0" style={{ color: accent.hex }} />
                    <span className={`text-xs font-medium truncate ${theme.textPrimary}`}>{item.name}</span>
                  </div>
                  <p className={`text-[11px] mt-1 break-all ${theme.textMuted}`}>{item.detail}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-zinc-500">{item.created_at || item.time}</span>
                    {item.kind === 'file' && backendOnline && (
                      <a
                        href={getDropDownloadUrl(item.id)}
                        download={item.name}
                        className="text-[10px] flex items-center gap-0.5 hover:underline"
                        style={{ color: accent.hex }}
                      >
                        <Download className="w-2.5 h-2.5" />
                        <span>Save</span>
                      </a>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-rose-400 text-zinc-500 transition"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addNote} className={`p-3 border-t ${theme.border}`}>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceBg}`}>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Send quick note or link..."
                className={`w-full bg-transparent outline-none text-xs ${theme.textPrimary} placeholder:text-zinc-500`}
              />
              <button
                type="submit"
                disabled={!note.trim()}
                className="p-1.5 rounded-lg text-white disabled:opacity-40 transition"
                style={{ backgroundColor: accent.hex }}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </>
      ) : (
        <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3 overflow-y-auto">
          <div className="space-y-3">
            {/* QR Pairing Card */}
            <div className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2.5`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold ${theme.textPrimary}`}>Pair Phone via Wi-Fi</span>
                <button
                  onClick={() => {
                    onRefreshPairing();
                    setShowQr((q) => !q);
                  }}
                  className="text-[10px] px-2.5 py-1 rounded-full text-white flex items-center gap-1"
                  style={{ backgroundColor: accent.hex }}
                >
                  <QrCode className="w-3 h-3" />
                  <span>{showQr ? 'Hide QR' : 'Show QR'}</span>
                </button>
              </div>

              {pairingInfo?.mobileUrl ? (
                <>
                  <p className={`text-[10px] break-all font-mono ${theme.textMuted}`}>{pairingInfo.mobileUrl}</p>
                  {showQr && pairingInfo.qrSvg && (
                    <div
                      className="p-3 bg-white rounded-2xl flex items-center justify-center [&>svg]:w-40 [&>svg]:h-40"
                      dangerouslySetInnerHTML={{ __html: pairingInfo.qrSvg }}
                    />
                  )}
                </>
              ) : (
                <p className={`text-[11px] ${theme.textMuted}`}>
                  Start the Python backend (`npm run dev:full`) to generate your live phone QR code.
                </p>
              )}

              <div className={`pt-2 border-t ${theme.border} space-y-1.5`}>
                <AppleSwitch
                  label="Live Two-Way Sync"
                  checked={liveSyncOn}
                  onChange={setLiveSyncOn}
                  accentHex={accent.hex}
                />
                <AppleSwitch
                  label="Allow Phone Remote"
                  checked={allowRemoteOn}
                  onChange={setAllowRemoteOn}
                  accentHex={accent.hex}
                />
              </div>
            </div>

            {/* Quick Remote Controls */}
            <div>
              <span className={`text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted} block mb-2`}>
                PC Page & Media Controls
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onScrollPage('up')}
                  className={`p-2 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center justify-center gap-1.5 text-xs ${theme.textPrimary}`}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>Scroll Up</span>
                </button>
                <button
                  onClick={() => onScrollPage('down')}
                  className={`p-2 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center justify-center gap-1.5 text-xs ${theme.textPrimary}`}
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span>Scroll Down</span>
                </button>
                <button
                  onClick={onReloadPage}
                  className={`p-2 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center justify-center gap-1.5 text-xs ${theme.textPrimary}`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Reload Tab</span>
                </button>
                <button
                  onClick={pushCurrentTab}
                  className={`p-2 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center justify-center gap-1.5 text-xs ${theme.textPrimary}`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Push Tab</span>
                </button>
                <button
                  onClick={() => onSendMobileCommand('spotify_toggle')}
                  className={`p-2 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center justify-center gap-1.5 text-xs ${theme.textPrimary}`}
                >
                  <Play className="w-3.5 h-3.5 text-[#1DB954]" />
                  <span>Spotify Play</span>
                </button>
                <button
                  onClick={() => onSendMobileCommand('spotify_next')}
                  className={`p-2 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center justify-center gap-1.5 text-xs ${theme.textPrimary}`}
                >
                  <SkipForward className="w-3.5 h-3.5 text-[#1DB954]" />
                  <span>Spotify Next</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
