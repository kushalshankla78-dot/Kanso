import React, { useEffect, useState } from 'react';
import { WifiOff, RotateCw } from 'lucide-react';

export default function OfflineDinoGame({ theme, accent, url, onRetry }) {
  const [score, setScore] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [obstacleX, setObstacleX] = useState(100);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (gameOver) return;
    const id = setInterval(() => {
      setObstacleX((prev) => {
        if (prev <= 18 && prev >= 8 && !jumping) {
          setGameOver(true);
          return prev;
        }
        if (prev <= 0) {
          setScore((s) => s + 1);
          return 100;
        }
        return prev - 4;
      });
    }, 55);
    return () => clearInterval(id);
  }, [jumping, gameOver]);

  const jump = () => {
    if (gameOver) {
      setScore(0);
      setObstacleX(100);
      setGameOver(false);
      return;
    }
    if (jumping) return;
    setJumping(true);
    setTimeout(() => setJumping(false), 420);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center select-none">
      <div className={`max-w-md w-full p-6 rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border space-y-4`}>
        <WifiOff className="w-8 h-8 mx-auto text-amber-400" />
        <div>
          <h2 className={`text-base font-semibold ${theme.textPrimary}`}>No Internet Connection</h2>
          <p className={`text-xs ${theme.textMuted} truncate mt-1`}>{url}</p>
        </div>

        {/* Zen Runner Mini-Game */}
        <div
          onClick={jump}
          className={`relative h-24 rounded-2xl border ${theme.border} ${theme.surfaceBg} overflow-hidden cursor-pointer`}
        >
          <span className={`absolute top-2 right-3 text-[10px] font-mono ${theme.textMuted}`}>
            Score: {score}
          </span>
          <div
            className="absolute left-[12%] w-4 h-6 rounded-md transition-all duration-150"
            style={{
              bottom: jumping ? 44 : 8,
              backgroundColor: accent.hex,
            }}
          />
          <div
            className="absolute bottom-2 w-3 h-5 rounded-sm bg-rose-400"
            style={{ left: `${obstacleX}%` }}
          />
          {gameOver && (
            <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-xs font-semibold text-white">
              Tap to Restart
            </div>
          )}
        </div>
        <p className={`text-[10px] ${theme.textMuted}`}>Tap box above to jump</p>

        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-full text-xs font-medium text-white inline-flex items-center gap-1.5"
          style={{ backgroundColor: accent.hex }}
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      </div>
    </div>
  );
}
