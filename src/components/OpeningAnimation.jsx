import React, { useEffect, useState } from 'react';
import KansoLogo from './KansoLogo';

export default function OpeningAnimation({ theme, accentHex, onComplete }) {
  const [phase, setPhase] = useState('enter'); // 'enter' -> 'reveal' -> 'exit'

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('reveal'), 180);
    const t2 = setTimeout(() => setPhase('exit'), 1750);
    const t3 = setTimeout(() => onComplete(), 2300);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      title="Click anywhere to skip"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        theme.isLight ? 'bg-[#e6ecf8]/85' : 'bg-[#04060d]/85'
      }`}
      style={{
        backdropFilter: phase === 'exit' ? 'blur(0px)' : 'blur(42px) saturate(200%)',
        WebkitBackdropFilter: phase === 'exit' ? 'blur(0px)' : 'blur(42px) saturate(200%)',
        opacity: phase === 'exit' ? 0 : 1,
        transform: phase === 'exit' ? 'scale(1.06)' : 'scale(1)',
        pointerEvents: phase === 'exit' ? 'none' : 'auto',
      }}
    >
      {/* Expanding Liquid Light Halo */}
      <div
        className="absolute w-72 h-72 rounded-full blur-3xl transition-all duration-1000 ease-out"
        style={{
          background: `radial-gradient(circle, ${accentHex}66 0%, #bf5af244 50%, transparent 75%)`,
          transform: phase === 'enter' ? 'scale(0.4)' : 'scale(1.25)',
          opacity: phase === 'enter' ? 0 : 0.9,
        }}
      />

      {/* Orbital Ring + Zen Enso Logo */}
      <div
        className="relative flex items-center justify-center transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform:
            phase === 'enter'
              ? 'scale(0.6) rotate(-35deg) translateY(14px)'
              : 'scale(1) rotate(0deg) translateY(0)',
          opacity: phase === 'enter' ? 0 : 1,
        }}
      >
        <div
          className="absolute w-32 h-32 rounded-full border border-white/20 animate-ping"
          style={{ animationDuration: '1.8s' }}
        />

        <div
          className="relative p-3 rounded-full"
          style={{
            filter: `drop-shadow(0 16px 40px ${accentHex}66)`,
          }}
        >
          <KansoLogo size={88} accentHex={accentHex} />
        </div>
      </div>

      {/* Wordmark Reveal */}
      <div
        className="relative z-10 mt-5 text-center transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: phase === 'enter' ? 'translateY(12px)' : 'translateY(0)',
          opacity: phase === 'enter' ? 0 : 1,
        }}
      >
        <h1
          className={`font-display text-4xl font-bold tracking-[0.28em] uppercase ${
            theme.isLight
              ? 'text-zinc-900'
              : 'bg-gradient-to-b from-white via-white to-white/55 bg-clip-text text-transparent'
          }`}
        >
          Kanso
        </h1>
        <p className={`font-sans text-[11px] font-medium tracking-[0.32em] uppercase mt-2 ${theme.textMuted}`}>
          Spatial Liquid Browser
        </p>
      </div>
    </div>
  );
}
