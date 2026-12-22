import React from 'react';
import {
  Plus,
  Search,
  Columns2,
  Sparkles,
  UploadCloud,
  Timer,
  Music2,
  StickyNote,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';

export default function FloatingDock({
  theme,
  accent,
  rightPanel,
  splitEnabled,
  onNewTab,
  onNewPrivateTab,
  onOpenPalette,
  onToggleSplit,
  onToggleRightPanel,
  onOpenSettings,
}) {
  const dockItems = [
    { id: 'new', icon: Plus, label: 'New Tab (Ctrl+T)', action: onNewTab, active: false },
    { id: 'private', icon: Shield, label: 'Private Tab (Ctrl+Shift+N)', action: onNewPrivateTab, active: false },
    { id: 'search', icon: Search, label: 'Spotlight (Ctrl+K)', action: onOpenPalette, active: false },
    { id: 'split', icon: Columns2, label: 'Split View (Ctrl+\\)', action: onToggleSplit, active: splitEnabled },
    { id: 'notes', icon: StickyNote, label: 'Kanso Notes (Ctrl+J)', action: () => onToggleRightPanel('notes'), active: rightPanel === 'notes' },
    { id: 'ai', icon: Sparkles, label: 'Kanso Mind (Ctrl+M)', action: () => onToggleRightPanel('ai'), active: rightPanel === 'ai' },
    { id: 'spotify', icon: Music2, label: 'Spotify Sync', action: () => onToggleRightPanel('spotify'), active: rightPanel === 'spotify' },
    { id: 'drop', icon: UploadCloud, label: 'Sync & Remote', action: () => onToggleRightPanel('drop'), active: rightPanel === 'drop' },
    { id: 'focus', icon: Timer, label: 'Focus Timer', action: () => onToggleRightPanel('focus'), active: rightPanel === 'focus' },
    { id: 'settings', icon: SlidersHorizontal, label: 'Control Center (Ctrl+,)', action: onOpenSettings, active: false },
  ];

  return (
    <div className="pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-full border glass-prism-border transition-all duration-300 shadow-2xl"
      style={{
        backgroundColor: theme.isLight ? 'rgba(255,255,255,0.62)' : 'rgba(18,22,34,0.52)',
        backdropFilter: 'blur(36px) saturate(220%)',
        WebkitBackdropFilter: 'blur(36px) saturate(220%)',
      }}
    >
      {dockItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={item.action}
            title={item.label}
            className={`group relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-125 ${
              item.active
                ? 'text-white shadow-lg'
                : `${theme.textPrimary} ${theme.surfaceBg} ${theme.surfaceHover}`
            }`}
            style={
              item.active
                ? { backgroundColor: accent.hex, boxShadow: `0 6px 20px ${accent.hex}88` }
                : undefined
            }
          >
            <Icon className="w-4 h-4" />
            {item.active && (
              <span
                className="absolute -bottom-1 w-1 h-1 rounded-full"
                style={{ backgroundColor: accent.hex }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
