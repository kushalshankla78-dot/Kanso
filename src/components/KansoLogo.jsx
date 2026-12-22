import React, { useId } from 'react';

export default function KansoLogo({ size = 32, accentHex = '#0a84ff', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const ringGrad = `enso-ring-${uid}`;
  const highlightGrad = `enso-hi-${uid}`;
  const orbGrad = `enso-orb-${uid}`;
  const glowFilter = `enso-glow-${uid}`;

  // Precision-cut Zen Enso ring centered at (32, 32), radius 21, with a crisp diagonal gap at top-right (~1:30)
  // Arc starts at -28 deg and sweeps 330 deg clockwise to -58 deg
  const cx = 32;
  const cy = 32;
  const r = 21;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const startAngle = toRad(-26);
  const endAngle = toRad(-58);
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);

  const ringPath = `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 1 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={ringGrad} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.95" />
          <stop offset="42%" stopColor={accentHex} stopOpacity="0.72" />
          <stop offset="75%" stopColor="#94a3b8" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
        </linearGradient>

        <linearGradient id={highlightGrad} x1="14" y1="10" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor={accentHex} stopOpacity="0.75" />
        </linearGradient>

        <radialGradient id={orbGrad} cx="0.35" cy="0.3" r="0.7">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="38%" stopColor={accentHex} stopOpacity="0.95" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.95" />
        </radialGradient>

        <filter id={glowFilter} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer Frosted Glass Enso Ring */}
      <path
        d={ringPath}
        stroke={`url(#${ringGrad})`}
        strokeWidth="9.5"
        strokeLinecap="round"
        opacity="0.92"
      />

      {/* Specular Glass Rim Catching Light */}
      <path
        d={ringPath}
        stroke={`url(#${highlightGrad})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Luminous Floating Glass Sphere Core (Lower-Right Inner Arc) */}
      <g filter={`url(#${glowFilter})`}>
        <circle cx="37.5" cy="40.5" r="6.2" fill={`url(#${orbGrad})`} />
        <circle cx="35.6" cy="38.5" r="1.8" fill="white" fillOpacity="0.85" />
      </g>
    </svg>
  );
}
