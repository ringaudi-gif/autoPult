import React, { useEffect, useRef, useState } from 'react';
import { useAndroidBack, useBodyScrollLock } from '../utils/mobileViewport';

interface MobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  zIndexClass?: string;
  alignMobileBottom?: boolean;
}

/**
 * Shared mobile-optimized modal shell:
 * - Participates in Android native Back gesture history stack
 * - Locks background body scrolling safely across nested modals
 * - Adapts height cleanly to virtual keyboards via dvh & --kb-height
 * - Supports downward swipe gesture on the top drag bar / header on touch devices
 */
export const MobileModal: React.FC<MobileModalProps> = ({
  isOpen,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
  zIndexClass = 'z-50',
  alignMobileBottom = true,
}) => {
  useAndroidBack(isOpen, onClose);
  useBodyScrollLock(isOpen);

  const [dragOffsetY, setDragOffsetY] = useState(0);
  const touchStartYRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      setDragOffsetY(0);
      touchStartYRef.current = null;
      isDraggingRef.current = false;
      return;
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    // Only initiate swipe-dismiss when touching the drag handle or modal header bar
    if (!target.closest('[data-modal-drag-zone="true"]')) return;
    if (e.touches.length !== 1) return;
    touchStartYRef.current = e.touches[0].clientY;
    isDraggingRef.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || touchStartYRef.current === null) return;
    const deltaY = e.touches[0].clientY - touchStartYRef.current;
    if (deltaY > 0) {
      setDragOffsetY(Math.min(deltaY, 220));
    }
  };

  const handleTouchEnd = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    touchStartYRef.current = null;
    if (dragOffsetY > 75) {
      setDragOffsetY(0);
      onClose();
    } else {
      setDragOffsetY(0);
    }
  };

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex ${
        alignMobileBottom ? 'items-end sm:items-center' : 'items-center'
      } justify-center keyboard-safe-overlay bg-black/70 backdrop-blur-xs animate-in fade-in duration-150`}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={
          dragOffsetY > 0
            ? { transform: `translateY(${dragOffsetY}px)`, transition: 'none' }
            : { transition: 'transform 160ms ease-out' }
        }
        className={`relative w-full ${maxWidthClass} bg-panel border border-edge ${
          alignMobileBottom ? 'rounded-t-2xl sm:rounded-2xl' : 'rounded-2xl'
        } shadow-2xl overflow-hidden z-10 max-h-[calc(100dvh-1.5rem-var(--kb-height,0px))] sm:max-h-[90dvh] flex flex-col safe-bottom`}
        role="dialog"
        aria-modal="true"
      >
        {/* Mobile bottom-sheet drag indicator */}
        <div
          data-modal-drag-zone="true"
          className="sm:hidden flex justify-center pt-2 pb-0.5 shrink-0 cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        >
          <span className="w-10 h-1 rounded-full bg-edge-strong" />
        </div>

        {children}
      </div>
    </div>
  );
};
