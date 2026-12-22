import React, { useEffect, useRef } from 'react';

export default function LiquidCanvas({ wallpaper, isLight, ambientGlow, accentHex }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  useEffect(() => {
    const onMove = (e) => {
      mouseRef.current.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouseRef.current.ty = e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const baseOrbs = wallpaper?.orbs?.length ? wallpaper.orbs : ['#5e5ce6', '#32ade6'];
    const colors = accentHex ? [...baseOrbs, accentHex] : baseOrbs;

    const draw = (now) => {
      const t = (now - start) * 0.00035;
      const w = window.innerWidth;
      const h = window.innerHeight;

      // Smooth cursor interpolation
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.04;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.04;

      ctx.clearRect(0, 0, w, h);

      // Base background
      ctx.fillStyle = isLight ? wallpaper?.baseLight || '#e8eef8' : wallpaper?.baseDark || '#05070d';
      ctx.fillRect(0, 0, w, h);

      if (ambientGlow) {
        ctx.globalCompositeOperation = isLight ? 'multiply' : 'screen';

        colors.forEach((col, i) => {
          const phase = i * 1.7;
          const cx =
            w * (0.5 + 0.32 * Math.sin(t * (0.8 + i * 0.15) + phase)) +
            (mouseRef.current.x - 0.5) * (90 + i * 25);
          const cy =
            h * (0.5 + 0.3 * Math.cos(t * (0.7 + i * 0.12) + phase)) +
            (mouseRef.current.y - 0.5) * (90 + i * 25);
          const radius = Math.max(w, h) * (0.44 + 0.06 * Math.sin(t + phase));

          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
          const alphaHex = isLight ? '40' : '68';
          grad.addColorStop(0, `${col}${alphaHex}`);
          grad.addColorStop(0.5, `${col}22`);
          grad.addColorStop(1, 'transparent');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        });

        // Cursor caustic specular highlight
        const mx = mouseRef.current.x * w;
        const my = mouseRef.current.y * h;
        const mGrad = ctx.createRadialGradient(mx, my, 0, mx, my, 260);
        mGrad.addColorStop(0, isLight ? 'rgba(255,255,255,0.55)' : `${accentHex}33`);
        mGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.arc(mx, my, 260, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalCompositeOperation = 'source-over';
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [wallpaper, isLight, ambientGlow, accentHex]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 w-full h-full z-0"
    />
  );
}
