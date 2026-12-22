import React, { useEffect, useState } from 'react';
import { X, BookOpen, Volume2, Pause, Square, Minus, Plus } from 'lucide-react';

export default function ReaderModal({
  isOpen,
  onClose,
  theme,
  accent,
  article,
}) {
  const [fontSize, setFontSize] = useState(17);
  const [paper, setPaper] = useState(() => (theme.isLight ? 'light' : 'dark'));
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);

  useEffect(() => {
    if (!isOpen && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      setPaused(false);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  if (!isOpen) return null;

  const fullText = `${article?.title || ''}. ${article?.content || ''}`.trim();

  const handlePlay = () => {
    if (!window.speechSynthesis || !fullText) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
      setSpeaking(true);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(fullText.slice(0, 12000));
    utter.rate = rate;
    utter.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };
    utter.onerror = () => {
      setSpeaking(false);
      setPaused(false);
    };
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
    setPaused(false);
  };

  const handlePause = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.pause();
    setPaused(true);
    setSpeaking(false);
  };

  const handleStop = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  const paperStyles =
    paper === 'sepia'
      ? 'bg-[#f4ecd8] text-[#3d3020]'
      : paper === 'light'
      ? 'bg-[#fafafa] text-zinc-900'
      : 'bg-[#0b0e16] text-zinc-100';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-3xl h-[86vh] flex flex-col rounded-3xl border ${theme.border} ${paperStyles} shadow-2xl overflow-hidden animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Reader Toolbar */}
        <div className="px-5 py-3 border-b border-current/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" style={{ color: accent.hex }} />
            <span className="text-xs font-semibold">Reader Mode & Read Aloud</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Read Aloud Controls */}
            <div className="flex items-center gap-1 px-2 py-1 rounded-full border border-current/15">
              {!speaking ? (
                <button
                  onClick={handlePlay}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium text-white flex items-center gap-1"
                  style={{ backgroundColor: accent.hex }}
                >
                  <Volume2 className="w-3 h-3" />
                  <span>{paused ? 'Resume' : 'Read Aloud'}</span>
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium text-white flex items-center gap-1"
                  style={{ backgroundColor: accent.hex }}
                >
                  <Pause className="w-3 h-3" />
                  <span>Pause</span>
                </button>
              )}

              {(speaking || paused) && (
                <button onClick={handleStop} title="Stop" className="p-1 rounded-full hover:opacity-75">
                  <Square className="w-3 h-3" />
                </button>
              )}

              <select
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="bg-transparent text-[11px] font-mono outline-none cursor-pointer pl-1"
              >
                <option value={0.8} className="text-black">0.8x</option>
                <option value={1} className="text-black">1.0x</option>
                <option value={1.25} className="text-black">1.25x</option>
                <option value={1.5} className="text-black">1.5x</option>
              </select>
            </div>

            {/* Font Size */}
            <div className="flex items-center gap-1 px-2 py-1 rounded-full border border-current/15">
              <button onClick={() => setFontSize((s) => Math.max(13, s - 1))} className="p-0.5">
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-[11px] font-mono px-1">{fontSize}px</span>
              <button onClick={() => setFontSize((s) => Math.min(26, s + 1))} className="p-0.5">
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Paper Theme */}
            <div className="flex items-center gap-1">
              {[
                { id: 'light', bg: '#fafafa', label: 'Light' },
                { id: 'sepia', bg: '#f4ecd8', label: 'Sepia' },
                { id: 'dark', bg: '#0b0e16', label: 'Dark' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPaper(p.id)}
                  title={p.label}
                  className={`w-5 h-5 rounded-full border ${
                    paper === p.id ? 'ring-2 ring-[#0a84ff] scale-110' : 'border-current/25'
                  }`}
                  style={{ backgroundColor: p.bg }}
                />
              ))}
            </div>

            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-current/10">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Article Body */}
        <div className="flex-1 overflow-y-auto px-8 sm:px-14 py-8">
          <div className="max-w-2xl mx-auto space-y-5">
            {article?.url && (
              <p className="text-[11px] opacity-60 truncate">{article.url}</p>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
              {article?.title || 'Reader View'}
            </h1>
            <div
              className="leading-relaxed whitespace-pre-line opacity-90"
              style={{ fontSize: `${fontSize}px` }}
            >
              {article?.content || 'No readable article text detected on this page.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
