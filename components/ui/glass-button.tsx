'use client';

import React, { useCallback, useRef, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type MorphState = 'idle' | 'loading' | 'success';

export interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  magnetic?: boolean;
  textRoll?: boolean;
  morphState?: MorphState;
  progress?: number; // 0..100 when morphState === 'loading'
  successLabel?: string;
}

/**
 * Signature FirstCV glass button supporting:
 * - orange gradient primary with border-chase glow & liquid sheen sweep
 * - desktop-only magnetic hover
 * - 3D press scale
 * - tap ripple
 * - progress-morph (idle -> progress bar -> checkmark)
 * - accessible keyboard focus ring
 */
export function GlassButton({
  variant = 'primary',
  size = 'md',
  magnetic = false,
  textRoll = false,
  morphState = 'idle',
  progress,
  successLabel = 'Done',
  className,
  children,
  onClick,
  onMouseMove,
  onMouseLeave,
  disabled,
  type = 'button',
  ...props
}: GlassButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number; size: number }>>([]);
  const rippleCounter = useRef(0);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (magnetic && btnRef.current && window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const rect = btnRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        setOffset({
          x: Math.max(-5, Math.min(5, (e.clientX - cx) * 0.14)),
          y: Math.max(-4, Math.min(4, (e.clientY - cy) * 0.16)),
        });
      }
      onMouseMove?.(e);
    },
    [magnetic, onMouseMove],
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (magnetic) setOffset({ x: 0, y: 0 });
      onMouseLeave?.(e);
    },
    [magnetic, onMouseLeave],
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (btnRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const rect = btnRef.current.getBoundingClientRect();
        const rippleSize = Math.max(rect.width, rect.height);
        const id = ++rippleCounter.current;
        setRipples((prev) => [
          ...prev.slice(-2),
          {
            id,
            x: e.clientX - rect.left - rippleSize / 2,
            y: e.clientY - rect.top - rippleSize / 2,
            size: rippleSize,
          },
        ]);
        setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        }, 560);
      }
      onClick?.(e);
    },
    [onClick],
  );

  const sizeClass =
    size === 'sm'
      ? 'min-h-[40px] px-4 py-2 text-sm rounded-xl'
      : size === 'lg'
        ? 'min-h-[52px] px-7 py-3.5 text-base rounded-2xl'
        : 'min-h-[44px] px-5 py-2.5 text-sm rounded-xl';

  const variantClass =
    variant === 'primary'
      ? 'btn-primary-glass'
      : variant === 'secondary'
        ? 'btn-secondary-glass'
        : 'hover:bg-white/10 text-[var(--fg)] border border-transparent transition-colors';

  const clampedProgress =
    typeof progress === 'number' ? Math.max(8, Math.min(100, progress)) : 45;

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled || morphState === 'loading'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={
        magnetic && (offset.x !== 0 || offset.y !== 0)
          ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
          : undefined
      }
      className={cn(
        'group inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-50',
        sizeClass,
        variantClass,
        className,
      )}
      {...props}
    >
      {morphState === 'loading' ? (
        <span className="relative flex w-full min-w-[120px] flex-col items-center gap-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Working…
          </span>
          <span className="h-1.5 w-full overflow-hidden rounded-full bg-black/20">
            <span
              className="block h-full rounded-full bg-current transition-all duration-300"
              style={{ width: `${clampedProgress}%` }}
            />
          </span>
        </span>
      ) : morphState === 'success' ? (
        <span className="inline-flex items-center gap-1.5 font-bold">
          <Check className="h-4 w-4" aria-hidden="true" />
          {successLabel}
        </span>
      ) : textRoll ? (
        <span className="relative inline-flex overflow-hidden leading-none">
          <span className="btn-roll-inner btn-roll-top">{children}</span>
          <span
            aria-hidden="true"
            className="btn-roll-inner btn-roll-bottom absolute inset-0 translate-y-[112%]"
          >
            {children}
          </span>
        </span>
      ) : (
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      )}

      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="btn-ripple"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}
    </button>
  );
}
