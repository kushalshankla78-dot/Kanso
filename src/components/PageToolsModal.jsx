import React, { useState } from 'react';
import {
  X,
  QrCode,
  Copy,
  Check,
  Camera,
  PictureInPicture2,
  Moon,
  Smartphone,
  ShieldCheck,
  ClipboardList,
} from 'lucide-react';
import { getDomainLabel } from '../data/defaults';

export default function PageToolsModal({
  isOpen,
  onClose,
  theme,
  accent,
  activeTab,
  clipboardHistory,
  onCopyCleanUrl,
  onCaptureScreenshot,
  onTogglePiP,
  onToggleForceDark,
  onToggleMobileView,
  onNavigate,
}) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [shotSaved, setShotSaved] = useState(false);

  if (!isOpen) return null;

  const url = activeTab?.url || '';
  const isWebPage = url && !url.startsWith('kanso://');
  const domain = getDomainLabel(url);
  const qrSrc = isWebPage
    ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(url)}`
    : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-5 space-y-4 animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`text-sm font-semibold ${theme.textPrimary}`}>Page Tools & Permissions</h2>
            <p className={`text-[11px] ${theme.textMuted} truncate max-w-[260px]`}>
              {isWebPage ? domain : 'New Tab'}
            </p>
          </div>
          <button onClick={onClose} className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {isWebPage && (
          <>
            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onCopyCleanUrl(url);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center gap-2 text-xs font-medium ${theme.textPrimary}`}
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" style={{ color: accent.hex }} />}
                <span>{copied ? 'Clean URL Copied' : 'Copy Clean URL'}</span>
              </button>

              <button
                onClick={async () => {
                  const ok = await onCaptureScreenshot();
                  if (ok) {
                    setShotSaved(true);
                    setTimeout(() => setShotSaved(false), 2000);
                  }
                }}
                className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center gap-2 text-xs font-medium ${theme.textPrimary}`}
              >
                <Camera className="w-4 h-4" style={{ color: accent.hex }} />
                <span>{shotSaved ? 'Saved to Downloads!' : 'Page Screenshot'}</span>
              </button>

              <button
                onClick={() => {
                  onTogglePiP();
                  onClose();
                }}
                className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center gap-2 text-xs font-medium ${theme.textPrimary}`}
              >
                <PictureInPicture2 className="w-4 h-4" style={{ color: accent.hex }} />
                <span>Picture-in-Picture</span>
              </button>

              <button
                onClick={() => setShowQr((s) => !s)}
                className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} flex items-center gap-2 text-xs font-medium ${theme.textPrimary}`}
              >
                <QrCode className="w-4 h-4" style={{ color: accent.hex }} />
                <span>QR Code for Phone</span>
              </button>

              <button
                onClick={() => onToggleForceDark(activeTab.id)}
                className={`p-3 rounded-2xl border ${theme.border} ${
                  activeTab.forceDark ? 'text-white border-transparent' : `${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary}`
                } flex items-center gap-2 text-xs font-medium`}
                style={activeTab.forceDark ? { backgroundColor: accent.hex } : undefined}
              >
                <Moon className="w-4 h-4" />
                <span>Force Dark Mode</span>
              </button>

              <button
                onClick={() => onToggleMobileView(activeTab.id)}
                className={`p-3 rounded-2xl border ${theme.border} ${
                  activeTab.mobileView ? 'text-white border-transparent' : `${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary}`
                } flex items-center gap-2 text-xs font-medium`}
                style={activeTab.mobileView ? { backgroundColor: accent.hex } : undefined}
              >
                <Smartphone className="w-4 h-4" />
                <span>Mobile View (390px)</span>
              </button>
            </div>

            {showQr && qrSrc && (
              <div className={`p-4 rounded-2xl border ${theme.border} ${theme.surfaceBg} flex flex-col items-center gap-2`}>
                <img src={qrSrc} alt="Page QR Code" className="w-36 h-36 rounded-2xl bg-white p-1.5" />
                <span className={`text-[11px] ${theme.textMuted}`}>Scan with your phone to open {domain}</span>
              </div>
            )}

            {/* Site Permissions Badge */}
            <div className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <div>
                  <p className={`text-xs font-semibold ${theme.textPrimary}`}>Site Permissions</p>
                  <p className={`text-[10px] ${theme.textMuted}`}>
                    Media, Fullscreen & Clipboard allowed • HTTPS Protected
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Clipboard History */}
        <div className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}>
          <div className="flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5" style={{ color: accent.hex }} />
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
              Clipboard History ({clipboardHistory.length})
            </span>
          </div>
          {clipboardHistory.length === 0 ? (
            <p className={`text-[11px] ${theme.textMuted}`}>Copied links will appear here.</p>
          ) : (
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {clipboardHistory.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (/^https?:\/\//i.test(item)) {
                      onNavigate(item);
                      onClose();
                    } else {
                      navigator.clipboard?.writeText(item);
                    }
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-xl text-left text-[11px] truncate ${theme.surfaceHover} ${theme.textPrimary}`}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
