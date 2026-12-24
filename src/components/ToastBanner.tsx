import React, { useRef, useState } from 'react';
import { Bell, CheckCircle2, AlertTriangle, X, CalendarClock } from 'lucide-react';

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  variant: 'info' | 'success' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastBannerProps {
  toast: ToastNotification | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  if (!toast) return null;

  const styleMap = {
    success: {
      border: 'border-emerald-500/40',
      iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
      Icon: CheckCircle2,
    },
    warning: {
      border: 'border-amber-500/40',
      iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
      Icon: AlertTriangle,
    },
    info: {
      border: 'border-blue-500/40',
      iconBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
      Icon: Bell,
    },
  }[toast.variant];

  const { Icon } = styleMap;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStartRef.current.x;
    const dy = Math.max(0, e.touches[0].clientY - touchStartRef.current.y);
    setOffset({ x: dx, y: dy });
  };

  const handleTouchEnd = () => {
    if (!touchStartRef.current) return;
    touchStartRef.current = null;
    if (Math.abs(offset.x) > 55 || offset.y > 42) {
      setOffset({ x: 0, y: 0 });
      onDismiss();
    } else {
      setOffset({ x: 0, y: 0 });
    }
  };

  return (
    <div
      className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:w-96 z-[70] safe-bottom pointer-events-none animate-in fade-in duration-150"
      role="status"
      aria-live="polite"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={
          offset.x !== 0 || offset.y !== 0
            ? {
                transform: `translate(${offset.x}px, ${offset.y}px)`,
                opacity: Math.max(0.35, 1 - (Math.abs(offset.x) + offset.y) / 140),
                transition: 'none',
              }
            : { transition: 'transform 160ms ease-out, opacity 160ms ease-out' }
        }
        className={`pointer-events-auto bg-panel/95 backdrop-blur-md border ${styleMap.border} rounded-2xl shadow-2xl p-3.5 flex items-start gap-3 touch-pan-y`}
      >
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${styleMap.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-ink truncate">{toast.title}</div>
          <p className="text-[11px] text-ink-2 mt-0.5 leading-snug line-clamp-2">{toast.message}</p>

          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.();
                onDismiss();
              }}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
            >
              <CalendarClock className="w-3.5 h-3.5 shrink-0" />
              <span>{toast.actionLabel}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-control transition-colors shrink-0 cursor-pointer"
          aria-label="Скрыть уведомление"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
