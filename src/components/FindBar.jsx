import React, { useEffect, useRef } from 'react';
import { ChevronUp, ChevronDown, X, Search } from 'lucide-react';

export default function FindBar({
  isOpen,
  theme,
  accent,
  query,
  onChangeQuery,
  matchInfo,
  onFindNext,
  onFindPrev,
  onClose,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 20);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed top-16 right-6 z-40 flex items-center gap-2 px-3 py-2 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border shadow-2xl animate-slide-up`}
    >
      <Search className={`w-3.5 h-3.5 shrink-0 ${theme.textMuted}`} />
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => onChangeQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (e.shiftKey) onFindPrev();
            else onFindNext();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
          }
        }}
        placeholder="Find in page..."
        className={`w-44 bg-transparent outline-none text-xs ${theme.textPrimary} placeholder:text-zinc-500`}
      />

      {query && (
        <span className={`text-[10px] font-mono px-1.5 ${theme.textMuted}`}>
          {matchInfo.matches > 0 ? `${matchInfo.activeMatchOrdinal}/${matchInfo.matches}` : '0/0'}
        </span>
      )}

      <div className="flex items-center gap-0.5">
        <button
          onClick={onFindPrev}
          title="Previous Match (Shift+Enter)"
          className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onFindNext}
          title="Next Match (Enter)"
          className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onClose}
          title="Close (Esc)"
          className={`p-1 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
