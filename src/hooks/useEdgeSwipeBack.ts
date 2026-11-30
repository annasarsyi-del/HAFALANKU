import { useCallback, useRef, useState } from 'react';
import type React from 'react';

const EDGE_TRIGGER_MAX_X_PX = 28; // Strictly far-left edge (<= 28px) to avoid horizontal scroll strips
const SWIPE_TRIGGER_DISTANCE_PX = 70; // Minimum rightward swipe distance (px)
const MAX_VERTICAL_DRIFT_PX = 58; // Vertical tolerance so vertical scrolling is never interrupted
const VISUAL_MAX_OFFSET_PX = 110;

interface UseEdgeSwipeBackOptions {
  enabled: boolean;
  onTriggerBack: () => void;
}

export interface EdgeSwipeVisualState {
  active: boolean;
  progress: number; // 0..1
  offsetX: number; // px for subtle edge pill translation
  ready: boolean; // true once dx >= 70px
}

/**
 * Detects a mobile left-edge rightward swipe gesture (`clientX <= 28px`,
 * rightward drag `>= 70px` with tight vertical tolerance) on the main app
 * container without interfering with vertical scroll or horizontal pill strips.
 */
export function useEdgeSwipeBack({
  enabled,
  onTriggerBack,
}: UseEdgeSwipeBackOptions) {
  const [visual, setVisual] = useState<EdgeSwipeVisualState>({
    active: false,
    progress: 0,
    offsetX: 0,
    ready: false,
  });

  const gestureRef = useRef<{
    tracking: boolean;
    startX: number;
    startY: number;
    currentDx: number;
    currentDy: number;
    hapticFired: boolean;
  }>({
    tracking: false,
    startX: 0,
    startY: 0,
    currentDx: 0,
    currentDy: 0,
    hapticFired: false,
  });

  const resetGesture = useCallback(() => {
    if (!gestureRef.current.tracking) return;
    gestureRef.current.tracking = false;
    gestureRef.current.currentDx = 0;
    gestureRef.current.currentDy = 0;
    gestureRef.current.hapticFired = false;
    setVisual({ active: false, progress: 0, offsetX: 0, ready: false });
  }, []);

  const onTouchStart = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!enabled || e.touches.length !== 1) {
        resetGesture();
        return;
      }

      const touch = e.touches[0];
      // Strictly limit trigger zone to the far-left screen edge (<= 28px)
      if (touch.clientX > EDGE_TRIGGER_MAX_X_PX) {
        return;
      }

      // Never intercept touches on sliders or controls explicitly opting out
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-no-edge-back="true"]')) {
        return;
      }

      gestureRef.current = {
        tracking: true,
        startX: touch.clientX,
        startY: touch.clientY,
        currentDx: 0,
        currentDy: 0,
        hapticFired: false,
      };
    },
    [enabled, resetGesture]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const state = gestureRef.current;
      if (!state.tracking) return;
      if (e.touches.length !== 1) {
        resetGesture();
        return;
      }

      const touch = e.touches[0];
      const dx = touch.clientX - state.startX;
      const dy = touch.clientY - state.startY;
      const absDy = Math.abs(dy);

      state.currentDx = dx;
      state.currentDy = dy;

      // Cancel immediately if user is scrolling vertically or dragging leftward
      if (
        dx < -8 ||
        absDy > MAX_VERTICAL_DRIFT_PX ||
        (absDy > 18 && absDy > Math.max(0, dx) * 0.72)
      ) {
        resetGesture();
        return;
      }

      if (dx > 10) {
        const clampedDx = Math.min(VISUAL_MAX_OFFSET_PX, dx);
        const progress = Math.min(1, dx / SWIPE_TRIGGER_DISTANCE_PX);
        const ready = dx >= SWIPE_TRIGGER_DISTANCE_PX;

        if (ready && !state.hapticFired) {
          state.hapticFired = true;
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate(10);
            } catch {
              // Ignore unsupported vibration
            }
          }
        } else if (!ready && state.hapticFired) {
          state.hapticFired = false;
        }

        setVisual({
          active: true,
          progress,
          offsetX: clampedDx,
          ready,
        });
      }
    },
    [resetGesture]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const state = gestureRef.current;
      if (!state.tracking) return;

      const touch = e.changedTouches[0];
      const dx = touch ? touch.clientX - state.startX : state.currentDx;
      const dy = touch ? touch.clientY - state.startY : state.currentDy;
      const absDy = Math.abs(dy);

      const shouldNavigateBack =
        dx >= SWIPE_TRIGGER_DISTANCE_PX &&
        absDy <= MAX_VERTICAL_DRIFT_PX &&
        dx > absDy * 1.4;

      resetGesture();

      if (shouldNavigateBack) {
        onTriggerBack();
      }
    },
    [onTriggerBack, resetGesture]
  );

  const onTouchCancel = useCallback(() => {
    resetGesture();
  }, [resetGesture]);

  return {
    edgeSwipeHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel,
    },
    edgeSwipeVisual: visual,
  };
}
