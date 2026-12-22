import React from 'react';
import { X, Keyboard } from 'lucide-react';

const SHORTCUT_GROUPS = [
  {
    title: 'Tabs & Navigation (Chrome Parity)',
    items: [
      { keys: 'Ctrl + T', desc: 'Open New Tab' },
      { keys: 'Ctrl + Shift + T', desc: 'Reopen Last Closed Tab' },
      { keys: 'Ctrl + Shift + N', desc: 'Open Private Tab' },
      { keys: 'Ctrl + W', desc: 'Close Current Tab' },
      { keys: 'Ctrl + Tab / Ctrl + Shift + Tab', desc: 'Next / Previous Tab' },
      { keys: 'Ctrl + 1..9', desc: 'Jump to Tab 1–9' },
      { keys: 'Ctrl + K / Ctrl + L', desc: 'Spotlight / Address Bar' },
      { keys: 'Ctrl + R / F5 / Ctrl + Shift + R', desc: 'Reload / Hard Reload' },
      { keys: 'Alt + Left / Right', desc: 'Back / Forward' },
    ],
  },
  {
    title: 'Page Tools, Bookmarks & History',
    items: [
      { keys: 'Ctrl + F', desc: 'Find in Page' },
      { keys: 'Ctrl + D', desc: 'Bookmark Current Page' },
      { keys: 'Ctrl + Shift + B', desc: 'Toggle Bookmarks Bar' },
      { keys: 'Ctrl + H', desc: 'Open Browsing History' },
      { keys: 'Ctrl + Shift + J', desc: 'Open Downloads' },
      { keys: 'Ctrl + + / - / 0', desc: 'Zoom In / Out / Reset' },
      { keys: 'Ctrl + P', desc: 'Print Page' },
      { keys: 'F12 / Ctrl + Shift + I', desc: 'Developer Tools' },
    ],
  },
  {
    title: 'Workspace, Notes & AI',
    items: [
      { keys: 'Ctrl + B', desc: 'Pin / Unpin Floating Sidebar' },
      { keys: 'Ctrl + \\', desc: 'Toggle Split-Screen View' },
      { keys: 'Ctrl + J', desc: 'Toggle Kanso Notes' },
      { keys: 'Ctrl + M', desc: 'Toggle Kanso Mind (AI)' },
      { keys: 'Ctrl + ,', desc: 'Open Control Center' },
      { keys: 'Ctrl + /', desc: 'Show Keyboard Shortcuts' },
    ],
  },
];

export default function ShortcutsModal({ isOpen, onClose, theme, accent }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-5 space-y-5 animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4" style={{ color: accent.hex }} />
            <h2 className={`text-sm font-semibold ${theme.textPrimary}`}>Kanso Keyboard Shortcuts</h2>
          </div>
          <button onClick={onClose} className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>
                {group.title}
              </h3>
              <div className={`rounded-2xl border ${theme.border} ${theme.surfaceBg} divide-y ${theme.isLight ? 'divide-black/5' : 'divide-white/5'}`}>
                {group.items.map((item) => (
                  <div key={item.keys} className="flex items-center justify-between px-3.5 py-2">
                    <span className={`text-xs ${theme.textPrimary}`}>{item.desc}</span>
                    <kbd
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-lg border ${theme.border} ${theme.surfaceBg} ${theme.textMuted}`}
                    >
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
