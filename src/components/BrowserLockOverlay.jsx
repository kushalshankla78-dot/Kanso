import React, { useEffect, useRef, useState } from 'react';
import { Lock, Unlock, Smartphone, ShieldCheck } from 'lucide-react';
import KansoLogo from './KansoLogo';

export default function BrowserLockOverlay({
  isLocked,
  theme,
  accent,
  hasPin,
  onVerifyPin,
  onUnlockNoPin,
  mobileCount = 0,
  backendOnline = false,
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isLocked) {
      setPin('');
      setError(false);
      return;
    }
    const id = setInterval(() => setNow(new Date()), 15000);
    setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearInterval(id);
  }, [isLocked]);

  if (!isLocked) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!hasPin) {
      onUnlockNoPin?.();
      return;
    }
    const ok = onVerifyPin?.(pin);
    if (!ok) {
      setError(true);
      setPin('');
      setTimeout(() => setError(false), 600);
    }
  };

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 select-none animate-fade-in"
      style={{
        background: 'rgba(5, 7, 13, 0.86)',
        backdropFilter: 'blur(42px) saturate(180%)',
        WebkitBackdropFilter: 'blur(42px) saturate(180%)',
      }}
    >
      <div
        className={`w-full max-w-sm rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-7 flex flex-col items-center text-center shadow-2xl transition-transform ${
          error ? 'animate-[shake_0.35s_ease-in-out]' : ''
        }`}
      >
        <div className="mb-3">
          <KansoLogo size={42} accentHex={accent.hex} />
        </div>

        <div className={`text-4xl font-bold tracking-tight ${theme.textPrimary} mb-1`}>
          {timeStr}
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-medium text-zinc-200 mb-5">
          <Lock className="w-3 h-3" style={{ color: accent.hex }} />
          <span>Kanso Browser Locked</span>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-3">
          {hasPin ? (
            <>
              <input
                ref={inputRef}
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="Enter Lock PIN"
                className={`w-full px-4 py-3 rounded-2xl border text-center tracking-[0.25em] text-sm outline-none transition ${
                  error
                    ? 'border-rose-500/80 bg-rose-500/10 text-rose-200'
                    : `${theme.border} ${theme.surfaceBg} ${theme.textPrimary}`
                }`}
              />
              {error && (
                <p className="text-[11px] text-rose-400 font-medium">
                  Incorrect PIN. Try again or unlock from Kanso Mobile.
                </p>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-lg"
                style={{ backgroundColor: accent.hex }}
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Unlock Browser</span>
              </button>
            </>
          ) : (
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-lg"
              style={{ backgroundColor: accent.hex }}
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>Unlock Browser</span>
            </button>
          )}
        </form>

        <div className={`mt-5 pt-4 border-t ${theme.border} w-full flex items-center justify-center gap-2 text-[11px] ${theme.textMuted}`}>
          {mobileCount > 0 ? (
            <>
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Kanso Mobile connected — remote unlock ready</span>
            </>
          ) : backendOnline ? (
            <>
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: accent.hex }} />
              <span>Cloud sync active — unlockable from Kanso Mobile</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Set or change your Lock PIN in Settings</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
