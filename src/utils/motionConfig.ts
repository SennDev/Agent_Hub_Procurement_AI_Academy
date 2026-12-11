import { useEffect } from 'react';

export const PILL_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 36,
  mass: 0.8,
};

export const OVERLAY_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 34,
};

export const MICRO_FADE_EASE = [0.22, 1, 0.36, 1] as const;

export const MICRO_FADE_TRANSITION = {
  duration: 0.18,
  ease: MICRO_FADE_EASE,
};

export const BACKDROP_TRANSITION = {
  duration: 0.2,
  ease: 'easeOut' as const,
};

export const FIRST_VIEWPORT_STAGGER_COUNT = 6;
export const STAGGER_STEP_SEC = 0.028;
export const STAGGER_MAX_SEC = 0.168;

/**
 * Computes restrained stagger delay strictly for first-viewport items.
 * Scroll-down items beyond the initial viewport render immediately (0s delay)
 * so browsing 12 agents or 139 prompts is never delayed.
 */
export function getStaggerDelay(index: number): number {
  if (!Number.isFinite(index) || index < 0) return 0;
  if (index >= FIRST_VIEWPORT_STAGGER_COUNT) return 0;
  return Math.min(Number((index * STAGGER_STEP_SEC).toFixed(3)), STAGGER_MAX_SEC);
}

let activeScrollLocks = 0;
let previousBodyOverflow = '';
let previousBodyPaddingRight = '';

export function resetScrollLockCounterForTest() {
  activeScrollLocks = 0;
  previousBodyOverflow = '';
  previousBodyPaddingRight = '';
}

export function getActiveScrollLockCount(): number {
  return activeScrollLocks;
}

export function acquireScrollLock(
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined,
  win: Window | undefined = typeof window !== 'undefined' ? window : undefined
): () => void {
  if (!doc || !doc.body) {
    return () => {};
  }

  if (activeScrollLocks === 0) {
    previousBodyOverflow = doc.body.style.overflow;
    previousBodyPaddingRight = doc.body.style.paddingRight;

    const scrollbarWidth =
      win && doc.documentElement
        ? Math.max(0, win.innerWidth - doc.documentElement.clientWidth)
        : 0;
    if (scrollbarWidth > 0) {
      doc.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    doc.body.style.overflow = 'hidden';
  }
  activeScrollLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeScrollLocks = Math.max(0, activeScrollLocks - 1);
    if (activeScrollLocks === 0 && doc.body) {
      doc.body.style.overflow = previousBodyOverflow;
      doc.body.style.paddingRight = previousBodyPaddingRight;
    }
  };
}

export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    return acquireScrollLock();
  }, [locked]);
}
