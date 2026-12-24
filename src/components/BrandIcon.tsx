import React from 'react';

interface BrandIconProps {
  className?: string;
  size?: number;
  animatedNeedle?: boolean;
}

/**
 * Custom automotive instrument-cluster icon for АвтоПульт:
 * Sculpted dark-graphite dial with amber bezel, tachometer ticks, redline arc, and sweep needle.
 */
export const BrandIcon: React.FC<BrandIconProps> = ({
  className = '',
  size = 36,
  animatedNeedle = false,
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="apBezelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id="apDialGrad" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#27272a" />
          <stop offset="70%" stopColor="#141417" />
          <stop offset="100%" stopColor="#09090b" />
        </radialGradient>
        <linearGradient id="apArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="70%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
      </defs>

      {/* Outer metallic amber-gold rounded squircle */}
      <rect x="4" y="4" width="120" height="120" rx="30" fill="url(#apBezelGrad)" />
      {/* Inner dark carbon dial */}
      <rect x="10" y="10" width="108" height="108" rx="24" fill="url(#apDialGrad)" />

      {/* Subtle top glass gloss */}
      <path
        d="M 24 14 H 104 C 110 14 114 18 114 24 V 44 C 86 34 42 34 14 44 V 24 C 14 18 18 14 24 14 Z"
        fill="#ffffff"
        fillOpacity="0.06"
      />

      {/* Tachometer outer scale arc (225 deg sweep) */}
      <path
        d="M 32 94 A 42 42 0 1 1 96 94"
        fill="none"
        stroke="#3f3f46"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Active glowing amber-to-redline arc */}
      <path
        d="M 32 94 A 42 42 0 1 1 102 68"
        fill="none"
        stroke="url(#apArcGrad)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Precision scale tick marks */}
      <g stroke="#e4e4e7" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
        <line x1="27" y1="78" x2="33" y2="75" />
        <line x1="26" y1="54" x2="32" y2="56" />
        <line x1="41" y1="32" x2="45" y2="38" />
        <line x1="64" y1="24" x2="64" y2="31" />
        <line x1="87" y1="32" x2="83" y2="38" />
        <line x1="102" y1="54" x2="96" y2="56" stroke="#f87171" />
        <line x1="101" y1="78" x2="95" y2="75" stroke="#ef4444" />
      </g>

      {/* Needle assembly */}
      <g className={animatedNeedle ? 'origin-[64px_68px] animate-[ap-needle-sweep_1.4s_cubic-bezier(0.22,1,0.36,1)_infinite_alternate]' : ''}>
        <polygon points="61,72 67,72 65.5,31 62.5,31" fill="#fbbf24" transform="rotate(42 64 68)" />
      </g>

      {/* Brushed steel center cap */}
      <circle cx="64" cy="68" r="10" fill="#27272a" stroke="#f59e0b" strokeWidth="2.5" />
      <circle cx="64" cy="68" r="4" fill="#fbbf24" />

      {/* Lower digital badge bar */}
      <rect x="44" y="92" width="40" height="12" rx="6" fill="#27272a" stroke="#3f3f46" strokeWidth="1.5" />
      <text
        x="64"
        y="101"
        textAnchor="middle"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="700"
        fontSize="8.5"
        letterSpacing="1"
        fill="#fbbf24"
      >
        АП
      </text>
    </svg>
  );
};
