import { useEffect, useRef, useState } from 'react';

// ============================================================================
// 1. Android System Back Gesture / Hardware Back Stack (LIFO)
// ============================================================================
type BackEntry = {
  id: string;
  onClose: () => void;
};

const backStack: BackEntry[] = [];
let ignoringPopCount = 0;
let listenerAttached = false;

function ensureGlobalPopListener() {
  if (listenerAttached || typeof window === 'undefined') return;
  listenerAttached = true;

  window.addEventListener('popstate', () => {
    if (ignoringPopCount > 0) {
      ignoringPopCount -= 1;
      return;
    }

    const top = backStack.pop();
    if (top) {
      top.onClose();
    }
  });
}

/**
 * Integrates an open modal, dropdown, or sub-view with Android's native
 * swipe-back / system Back button via History API.
 */
export function useAndroidBack(isActive: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isActive || typeof window === 'undefined') return;
    ensureGlobalPopListener();

    const id = `ap-back-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    backStack.push({
      id,
      onClose: () => onCloseRef.current(),
    });

    try {
      window.history.pushState({ ...(window.history.state || {}), __apBackId: id }, '');
    } catch {
      // Ignore restricted history environments
    }

    return () => {
      const idx = backStack.findIndex((entry) => entry.id === id);
      if (idx !== -1) {
        // Closed via UI button / backdrop instead of system Back
        backStack.splice(idx, 1);
        try {
          if (window.history.state?.__apBackId === id) {
            ignoringPopCount += 1;
            window.history.back();
          }
        } catch {
          // Ignore
        }
      }
    };
  }, [isActive]);
}

// ============================================================================
// 2. Reference-counted Body Scroll Lock for Modals
// ============================================================================
let scrollLockCount = 0;
let previousOverflow = '';

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return;

    if (scrollLockCount === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    scrollLockCount += 1;

    return () => {
      scrollLockCount = Math.max(0, scrollLockCount - 1);
      if (scrollLockCount === 0) {
        document.body.style.overflow = previousOverflow;
      }
    };
  }, [locked]);
}

// ============================================================================
// 3. VisualViewport Keyboard Tracking & Focused Input Auto-Scroll
// ============================================================================
export function useMobileViewport(theme: 'dark' | 'light') {
  // Sync status bar theme-color meta tag with current theme
  useEffect(() => {
    if (typeof document === 'undefined') return;
    let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = theme === 'dark' ? '#0a0a0a' : '#ffffff';

    const appleMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]') as HTMLMetaElement | null;
    if (appleMeta) {
      appleMeta.content = theme === 'dark' ? 'black-translucent' : 'default';
    }
  }, [theme]);

  // Track on-screen keyboard height via VisualViewport API (fallback when browser
  // uses overlay/visual-resize instead of interactive-widget=resizes-content)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    const vv = window.visualViewport;

    const updateKeyboardInset = () => {
      if (!vv) {
        root.style.setProperty('--kb-height', '0px');
        return;
      }
      const occluded = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      // Threshold > 100px filters browser chrome show/hide delta
      root.style.setProperty('--kb-height', occluded > 100 ? `${Math.round(occluded)}px` : '0px');
    };

    updateKeyboardInset();
    if (vv) {
      vv.addEventListener('resize', updateKeyboardInset);
      vv.addEventListener('scroll', updateKeyboardInset);
    }
    window.addEventListener('resize', updateKeyboardInset);

    // Ensure focused form inputs scroll smoothly above virtual keyboard
    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') return;
      if (window.innerWidth >= 1024) return;

      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const visibleHeight = window.visualViewport?.height || window.innerHeight;
        const rect = target.getBoundingClientRect();
        if (rect.bottom > visibleHeight - 20 || rect.top < 72) {
          target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      }, 280);
    };

    document.addEventListener('focusin', handleFocusIn);

    return () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      if (vv) {
        vv.removeEventListener('resize', updateKeyboardInset);
        vv.removeEventListener('scroll', updateKeyboardInset);
      }
      window.removeEventListener('resize', updateKeyboardInset);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, []);
}

// ============================================================================
// 4. Mobile Fullscreen Mode Helper
// ============================================================================
export function useFullscreenMode() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsStandalone(standalone);
    };

    const syncFullscreen = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };

    checkStandalone();
    syncFullscreen();

    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
    };
  }, []);

  const canFullscreen =
    typeof document !== 'undefined' &&
    (document.fullscreenEnabled ||
      Boolean((document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> }).webkitRequestFullscreen));

  const toggleFullscreen = async (): Promise<boolean> => {
    if (typeof document === 'undefined') return false;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void>;
    };
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };

    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      } else {
        if (el.requestFullscreen) {
          await el.requestFullscreen({ navigationUI: 'hide' });
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      }
      return true;
    } catch {
      return false;
    }
  };

  return {
    isFullscreen,
    isStandalone,
    canFullscreen,
    toggleFullscreen,
  };
}

// ============================================================================
// 5. Horizontal Swipe Navigation Hook (Edge & Scroll Conflict Safe)
// ============================================================================
interface UseHorizontalSwipeOptions {
  enabled: boolean;
  canSwipeLeft: boolean;
  canSwipeRight: boolean;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

function hasScrollableHorizontalAncestor(target: EventTarget | null, boundary: EventTarget | null): boolean {
  let el = target as HTMLElement | null;
  while (el && el !== boundary) {
    const tag = el.tagName;
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      el.dataset.noSwipe === 'true' ||
      el.getAttribute('role') === 'slider' ||
      el.closest('[role="dialog"]')
    ) {
      return true;
    }
    const style = window.getComputedStyle(el);
    if (
      (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
      el.scrollWidth > el.clientWidth + 4
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function useHorizontalSwipe({
  enabled,
  canSwipeLeft,
  canSwipeRight,
  onSwipeLeft,
  onSwipeRight,
}: UseHorizontalSwipeOptions) {
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startTimeRef = useRef(0);
  const lockRef = useRef<'none' | 'horizontal' | 'vertical'>('none');
  const activeRef = useRef(false);

  const resetGesture = () => {
    activeRef.current = false;
    lockRef.current = 'none';
    setIsDragging(false);
    setDragOffsetX(0);
  };

  const onTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (!enabled || e.touches.length !== 1) return;
    const touch = e.touches[0];

    // Preserve native Android edge-back swipe zone (26px on left/right edges)
    const edgeMargin = 26;
    if (touch.clientX < edgeMargin || touch.clientX > window.innerWidth - edgeMargin) {
      return;
    }

    if (hasScrollableHorizontalAncestor(e.target, e.currentTarget)) {
      return;
    }

    startXRef.current = touch.clientX;
    startYRef.current = touch.clientY;
    startTimeRef.current = Date.now();
    lockRef.current = 'none';
    activeRef.current = true;
  };

  const onTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (!activeRef.current || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - startXRef.current;
    const dy = touch.clientY - startYRef.current;

    if (lockRef.current === 'none') {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) >= Math.abs(dx) * 0.9) {
        lockRef.current = 'vertical';
        activeRef.current = false;
        return;
      }
      lockRef.current = 'horizontal';
      setIsDragging(true);
    }

    if (lockRef.current === 'horizontal') {
      const movingLeft = dx < 0;
      const allowed = movingLeft ? canSwipeLeft : canSwipeRight;
      const maxOffset = allowed ? 56 : 20;
      const damped = dx * (allowed ? 0.38 : 0.16);
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, damped));
      setDragOffsetX(clamped);
    }
  };

  const onTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!activeRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - startXRef.current;
    const dy = touch.clientY - startYRef.current;
    const elapsed = Date.now() - startTimeRef.current;
    const wasHorizontal = lockRef.current === 'horizontal';

    resetGesture();

    if (!wasHorizontal) return;
    if (Math.abs(dy) > 90) return;

    const isQuickFlick = elapsed < 260 && Math.abs(dx) > 36;
    const isFullSwipe = Math.abs(dx) > 64;

    if (!isQuickFlick && !isFullSwipe) return;

    if (dx < 0 && canSwipeLeft) {
      onSwipeLeft();
    } else if (dx > 0 && canSwipeRight) {
      onSwipeRight();
    }
  };

  const onTouchCancel = () => {
    if (activeRef.current) resetGesture();
  };

  return {
    dragOffsetX,
    isDragging,
    touchHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel,
    },
  };
}

