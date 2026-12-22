import React from 'react';
import { Globe, X, Star } from 'lucide-react';

export default function BookmarksBar({
  visible,
  theme,
  accent,
  bookmarks,
  onOpenBookmark,
  onRemoveBookmark,
}) {
  if (!visible) return null;

  return (
    <div className="px-4 pt-1.5 z-20">
      <div
        className={`h-8 px-2.5 flex items-center gap-1.5 overflow-x-auto rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border`}
      >
        {bookmarks.length === 0 ? (
          <div className={`flex items-center gap-1.5 px-2 text-[11px] ${theme.textMuted}`}>
            <Star className="w-3 h-3" style={{ color: accent.hex }} />
            <span>Press Ctrl+D on any website to pin it to your Bookmarks Bar</span>
          </div>
        ) : (
          bookmarks.map((bm) => (
            <div
              key={bm.id}
              onClick={() => onOpenBookmark(bm.url)}
              className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full cursor-pointer shrink-0 transition ${theme.surfaceHover}`}
              title={bm.url}
            >
              {bm.favicon ? (
                <img src={bm.favicon} alt="" className="w-3 h-3 rounded-sm" />
              ) : (
                <Globe className={`w-3 h-3 ${theme.textMuted}`} />
              )}
              <span className={`text-[11px] max-w-[130px] truncate ${theme.textPrimary}`}>{bm.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveBookmark(bm.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-0.5 rounded-full hover:text-rose-400 text-zinc-400 transition"
                title="Remove Bookmark"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
