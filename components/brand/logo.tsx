import React from 'react';
import { cn } from '@/lib/utils';

export interface LogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 28, text: 'text-lg' },
  md: { box: 34, text: 'text-xl' },
  lg: { box: 44, text: 'text-2xl' },
} as const;

/**
 * Single `<Logo />` component matching the uploaded FirstCV squircle icon reference
 * (near-black rounded square, white three-bar rounded "F", orange gradient dot).
 * Swap SVG geometry here once to update the brand mark everywhere.
 */
export function Logo({ showWordmark = true, size = 'md', className }: LogoProps) {
  const { box, text } = SIZE_MAP[size];

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width={box}
        height={box}
        viewBox="0 0 128 128"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_6px_16px_rgba(255,90,31,0.18)]"
      >
        <defs>
          <linearGradient id="fcv-icon-bg" x1="16" y1="8" x2="112" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E1E24" />
            <stop offset="100%" stopColor="#0B0B0F" />
          </linearGradient>
          <linearGradient id="fcv-icon-border" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FF6A1A" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="fcv-icon-dot" x1="86" y1="24" x2="108" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFA23D" />
            <stop offset="100%" stopColor="#FF5A1F" />
          </linearGradient>
        </defs>
        <rect
          x="4"
          y="4"
          width="120"
          height="120"
          rx="30"
          fill="url(#fcv-icon-bg)"
          stroke="url(#fcv-icon-border)"
          strokeWidth="2.5"
        />
        <rect x="30" y="28" width="14" height="72" rx="7" fill="#FFFFFF" />
        <rect x="30" y="28" width="52" height="14" rx="7" fill="#FFFFFF" />
        <rect x="30" y="57" width="42" height="14" rx="7" fill="#FFFFFF" />
        <circle cx="96" cy="35" r="9.5" fill="url(#fcv-icon-dot)" />
      </svg>
      {showWordmark ? (
        <span className={cn('font-extrabold tracking-tight text-[var(--fg)] leading-none', text)}>
          First<span className="text-gradient-orange">CV</span>
        </span>
      ) : null}
    </span>
  );
}
