import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate, motion, useMotionValue, type PanInfo } from 'motion/react';
import {
  Check,
  Minus,
  Plus,
  Repeat,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const TIKRAR_STORAGE_KEY = 'hafalanku_tikrar_mandiri_v1';
const TIKRAR_DOCK_STORAGE_KEY = 'hafalanku_tikrar_dock_v2';
const LEGACY_TIKRAR_CORNER_STORAGE_KEY = 'hafalanku_tikrar_corner_v1';
const LEGACY_TIKRAR_POS_STORAGE_KEY = 'hafalanku_tikrar_pos_v1';
const TARGET_OPTIONS = [10, 20, 33, 40, 100] as const;

const FLOATING_BTN_SIZE = 50;
const SIDE_MARGIN = 10;
const TOP_SAFE_MARGIN = 64;
const BOTTOM_SAFE_MARGIN = 84;
const DRAG_THRESHOLD_PX = 5;
const AUTO_DIM_DELAY_MS = 1500;

const SNAP_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

type TikrarTarget = (typeof TARGET_OPTIONS)[number];
type DockSide = 'left' | 'right';

interface DockedPosition {
  side: DockSide;
  y: number;
}

interface FloatingPosition {
  x: number;
  y: number;
}

interface ViewportBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface TikrarStoredState {
  count: number;
  target: TikrarTarget;
  soundEnabled: boolean;
}

function getSafeViewportBounds(): ViewportBounds {
  if (typeof window === 'undefined') {
    return {
      left: SIDE_MARGIN,
      right: 300,
      top: TOP_SAFE_MARGIN,
      bottom: 500,
    };
  }
  const left = SIDE_MARGIN;
  const right = Math.max(
    SIDE_MARGIN,
    window.innerWidth - FLOATING_BTN_SIZE - SIDE_MARGIN
  );
  const top = TOP_SAFE_MARGIN;
  const bottom = Math.max(
    TOP_SAFE_MARGIN,
    window.innerHeight - FLOATING_BTN_SIZE - BOTTOM_SAFE_MARGIN
  );
  return { left, right, top, bottom };
}

function clampY(y: number, bounds: ViewportBounds): number {
  return Math.max(bounds.top, Math.min(bounds.bottom, Math.round(y)));
}

function getDockCoordinates(
  dock: DockedPosition,
  bounds: ViewportBounds = getSafeViewportBounds()
): FloatingPosition {
  return {
    x: dock.side === 'left' ? bounds.left : bounds.right,
    y: clampY(dock.y, bounds),
  };
}

function resolveNearestSide(
  x: number,
  bounds: ViewportBounds = getSafeViewportBounds()
): DockSide {
  const midX = (bounds.left + bounds.right) / 2;
  return x < midX ? 'left' : 'right';
}

function loadSavedDock(): DockedPosition {
  const bounds = getSafeViewportBounds();
  const defaultDock: DockedPosition = {
    side: 'right',
    y: clampY(bounds.top + (bounds.bottom - bounds.top) * 0.35, bounds),
  };

  if (typeof window === 'undefined') return defaultDock;

  try {
    const rawDock = window.localStorage.getItem(TIKRAR_DOCK_STORAGE_KEY);
    if (rawDock) {
      const parsed = JSON.parse(rawDock) as Partial<DockedPosition>;
      if (
        (parsed?.side === 'left' || parsed?.side === 'right') &&
        typeof parsed?.y === 'number' &&
        Number.isFinite(parsed.y)
      ) {
        return {
          side: parsed.side,
          y: clampY(parsed.y, bounds),
        };
      }
    }

    // Migrate legacy 4-corner preference if present
    const legacyCorner = window.localStorage.getItem(
      LEGACY_TIKRAR_CORNER_STORAGE_KEY
    );
    if (legacyCorner === 'top-left') return { side: 'left', y: bounds.top };
    if (legacyCorner === 'bottom-left') return { side: 'left', y: bounds.bottom };
    if (legacyCorner === 'top-right') return { side: 'right', y: bounds.top };
    if (legacyCorner === 'bottom-right') return { side: 'right', y: bounds.bottom };

    // Migrate legacy free (x, y) preference if present
    const legacyRaw = window.localStorage.getItem(LEGACY_TIKRAR_POS_STORAGE_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as Partial<FloatingPosition>;
      if (
        typeof parsed?.x === 'number' &&
        Number.isFinite(parsed.x) &&
        typeof parsed?.y === 'number' &&
        Number.isFinite(parsed.y)
      ) {
        return {
          side: resolveNearestSide(parsed.x, bounds),
          y: clampY(parsed.y, bounds),
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return defaultDock;
}

function persistDock(dock: DockedPosition): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TIKRAR_DOCK_STORAGE_KEY, JSON.stringify(dock));
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

function isValidTarget(val: unknown): val is TikrarTarget {
  return (
    typeof val === 'number' &&
    (TARGET_OPTIONS as readonly number[]).includes(val)
  );
}

function loadTikrarState(): TikrarStoredState {
  if (typeof window === 'undefined') {
    return { count: 0, target: 10, soundEnabled: true };
  }
  try {
    const raw = window.localStorage.getItem(TIKRAR_STORAGE_KEY);
    if (!raw) {
      return { count: 0, target: 10, soundEnabled: true };
    }
    const parsed = JSON.parse(raw) as Partial<TikrarStoredState>;
    const count =
      typeof parsed?.count === 'number' &&
      Number.isFinite(parsed.count) &&
      parsed.count >= 0
        ? Math.floor(parsed.count)
        : 0;
    const target: TikrarTarget = isValidTarget(parsed?.target)
      ? parsed.target
      : 10;
    const soundEnabled =
      typeof parsed?.soundEnabled === 'boolean' ? parsed.soundEnabled : true;
    return { count, target, soundEnabled };
  } catch {
    return { count: 0, target: 10, soundEnabled: true };
  }
}

function persistTikrarState(state: TikrarStoredState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TIKRAR_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

export interface TikrarMandiriWidgetProps {
  /** Hide the floating mini trigger when other full-screen modals/drawers are open */
  hidden?: boolean;
  /** Smoothly hide floating trigger in clean Mushaf reading mode */
  overlayHidden?: boolean;
}

export const TikrarMandiriWidget: React.FC<TikrarMandiriWidgetProps> = ({
  hidden = false,
  overlayHidden = false,
}) => {
  const { t } = useLanguage();
  const [tikrar, setTikrar] = useState<TikrarStoredState>(() =>
    loadTikrarState()
  );
  // Always start closed as compact floating button; opens only on explicit tap/click
  const [isOpen, setIsOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [justIncremented, setJustIncremented] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Persisted left/right edge dock + free Y coordinate
  const initialDockRef = useRef<DockedPosition | null>(null);
  if (initialDockRef.current === null) {
    initialDockRef.current = loadSavedDock();
  }
  const initialPos = getDockCoordinates(initialDockRef.current);

  const activeDockRef = useRef<DockedPosition>(initialDockRef.current);
  const dragX = useMotionValue<number>(initialPos.x);
  const dragY = useMotionValue<number>(initialPos.y);
  const [viewportBounds, setViewportBounds] = useState<ViewportBounds>(() =>
    getSafeViewportBounds()
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isBright, setIsBright] = useState(false);
  const dimTimerRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const lastDragEndTsRef = useRef(0);
  const prefersReducedMotionRef = useRef(false);

  const clearDimTimer = useCallback(() => {
    if (dimTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(dimTimerRef.current);
      dimTimerRef.current = null;
    }
  }, []);

  const activateBright = useCallback(() => {
    clearDimTimer();
    setIsBright(true);
  }, [clearDimTimer]);

  const scheduleAutoDim = useCallback(
    (delayMs: number = AUTO_DIM_DELAY_MS) => {
      clearDimTimer();
      if (typeof window === 'undefined') {
        setIsBright(false);
        return;
      }
      if (delayMs <= 0) {
        setIsBright(false);
        return;
      }
      dimTimerRef.current = window.setTimeout(() => {
        dimTimerRef.current = null;
        setIsBright(false);
      }, delayMs);
    },
    [clearDimTimer]
  );

  const closeCard = useCallback(() => {
    setIsOpen(false);
    scheduleAutoDim(AUTO_DIM_DELAY_MS);
  }, [scheduleAutoDim]);

  const snapToEdge = useCallback(
    (side: DockSide, targetY: number, animated: boolean) => {
      const bounds = getSafeViewportBounds();
      const clampedY = clampY(targetY, bounds);
      const nextDock: DockedPosition = { side, y: clampedY };
      const target = getDockCoordinates(nextDock, bounds);
      activeDockRef.current = nextDock;
      persistDock(nextDock);

      if (animated && !prefersReducedMotionRef.current) {
        animate(dragX, target.x, SNAP_SPRING);
        // Only animate Y if elastic drag pulled it outside safe top/bottom bounds
        if (Math.abs(dragY.get() - target.y) > 1) {
          animate(dragY, target.y, SNAP_SPRING);
        } else {
          dragY.set(target.y);
        }
      } else {
        dragX.set(target.x);
        dragY.set(target.y);
      }
    },
    [dragX, dragY]
  );

  // Keep docked cleanly to active edge & safe Y when viewport resizes or rotates
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleViewportResize = () => {
      const nextBounds = getSafeViewportBounds();
      setViewportBounds(nextBounds);
      const nextPos = getDockCoordinates(activeDockRef.current, nextBounds);
      activeDockRef.current = {
        side: activeDockRef.current.side,
        y: nextPos.y,
      };
      dragX.set(nextPos.x);
      dragY.set(nextPos.y);
    };

    window.addEventListener('resize', handleViewportResize);
    window.addEventListener('orientationchange', handleViewportResize);
    return () => {
      window.removeEventListener('resize', handleViewportResize);
      window.removeEventListener('orientationchange', handleViewportResize);
    };
  }, [dragX, dragY]);

  const handleDragStart = useCallback(() => {
    setIsDragging(true);
    activateBright();
  }, [activateBright]);

  const handleDrag = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (Math.hypot(info.offset.x, info.offset.y) >= DRAG_THRESHOLD_PX) {
        didDragRef.current = true;
      }
    },
    []
  );

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      setIsDragging(false);

      const bounds = getSafeViewportBounds();
      setViewportBounds(bounds);

      const movedDistance = Math.hypot(info.offset.x, info.offset.y);
      if (didDragRef.current || movedDistance >= DRAG_THRESHOLD_PX) {
        didDragRef.current = true;
        lastDragEndTsRef.current = performance.now();
      }

      // Preserve exact vertical Y release coordinate (clamped to safe bounds)
      // and snap horizontally to nearest screen edge (left or right)
      const projectedX = dragX.get() + info.velocity.x * 0.06;
      const nearestSide = resolveNearestSide(projectedX, bounds);
      const releaseY = clampY(dragY.get(), bounds);

      snapToEdge(nearestSide, releaseY, true);
      scheduleAutoDim(AUTO_DIM_DELAY_MS);
    },
    [dragX, dragY, scheduleAutoDim, snapToEdge]
  );

  const handleFloatingClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      // Ignore synthetic click emitted immediately after a drag gesture
      if (
        didDragRef.current ||
        performance.now() - lastDragEndTsRef.current < 250
      ) {
        didDragRef.current = false;
        return;
      }
      activateBright();
      setIsOpen(true);
    },
    [activateBright]
  );

  const playSoftClickSound = useCallback((reachedTarget: boolean) => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (
          window as unknown as {
            webkitAudioContext?: typeof AudioContext;
          }
        ).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const now = ctx.currentTime;

      // 1. Soft wooden-tasbih tactile click body
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(720, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(310, now + 0.042);

      bodyGain.gain.setValueAtTime(0.001, now);
      bodyGain.gain.linearRampToValueAtTime(0.16, now + 0.004);
      bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.048);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.052);

      // 2. Crisp micro-transient tap for tactile definition
      const tapOsc = ctx.createOscillator();
      const tapGain = ctx.createGain();
      tapOsc.type = 'triangle';
      tapOsc.frequency.setValueAtTime(1650, now);
      tapOsc.frequency.exponentialRampToValueAtTime(820, now + 0.014);

      tapGain.gain.setValueAtTime(0.001, now);
      tapGain.gain.linearRampToValueAtTime(0.055, now + 0.002);
      tapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.016);

      tapOsc.connect(tapGain);
      tapGain.connect(ctx.destination);
      tapOsc.start(now);
      tapOsc.stop(now + 0.02);

      // 3. Gentle warm two-note chime when exact target is reached
      if (reachedTarget) {
        const notes = [523.25, 659.25];
        notes.forEach((freq, idx) => {
          const chimeOsc = ctx.createOscillator();
          const chimeGain = ctx.createGain();
          const start = now + 0.05 + idx * 0.075;
          chimeOsc.type = 'sine';
          chimeOsc.frequency.setValueAtTime(freq, start);

          chimeGain.gain.setValueAtTime(0.0008, start);
          chimeGain.gain.linearRampToValueAtTime(0.09, start + 0.015);
          chimeGain.gain.exponentialRampToValueAtTime(0.0008, start + 0.32);

          chimeOsc.connect(chimeGain);
          chimeGain.connect(ctx.destination);
          chimeOsc.start(start);
          chimeOsc.stop(start + 0.34);
        });
      }
    } catch {
      // Ignore Web Audio restrictions or unsupported browsers
    }
  }, []);

  // Clean up AudioContext and pulse timer on unmount
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotionRef.current = mql.matches;
    const handleChange = (event: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = event.matches;
    };
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', handleChange);
      return () => mql.removeEventListener('change', handleChange);
    }
    mql.addListener(handleChange);
    return () => mql.removeListener(handleChange);
  }, []);

  useEffect(() => {
    return () => {
      clearDimTimer();
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {
          // Ignore close error
        });
      }
    };
  }, [clearDimTimer]);

  const triggerHapticFeedback = useCallback((reachedTarget: boolean) => {
    // Respect OS / browser Reduced Motion accessibility preference
    if (prefersReducedMotionRef.current) return;
    if (
      typeof navigator === 'undefined' ||
      typeof navigator.vibrate !== 'function'
    ) {
      return;
    }
    try {
      // Crisp 15ms tactile click pulse, or gentle double-pulse when target is reached
      navigator.vibrate(reachedTarget ? [18, 45, 28] : 15);
    } catch {
      // Ignore restricted or unsupported vibration API errors
    }
  }, []);

  // Persist to localStorage whenever count, target, or sound setting changes
  useEffect(() => {
    persistTikrarState(tikrar);
  }, [tikrar]);

  // Close/minimize modal with Escape key or pointer press outside cardRef
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCard();
      }
    };
    const handleDocumentPointerDown = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        closeCard();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handleDocumentPointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handleDocumentPointerDown);
    };
  }, [closeCard, isOpen]);

  const handleIncrement = useCallback(() => {
    const nextCount = tikrar.count + 1;
    const reachedTarget = nextCount === tikrar.target;

    if (tikrar.soundEnabled) {
      playSoftClickSound(reachedTarget);
    }
    triggerHapticFeedback(reachedTarget);

    setTikrar((prev) => ({ ...prev, count: prev.count + 1 }));

    if (!prefersReducedMotionRef.current) {
      setJustIncremented(true);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      pulseTimerRef.current = window.setTimeout(() => {
        pulseTimerRef.current = null;
        setJustIncremented(false);
      }, 160);
    }
  }, [
    playSoftClickSound,
    tikrar.count,
    tikrar.soundEnabled,
    tikrar.target,
    triggerHapticFeedback,
  ]);

  const handleDecrement = useCallback(() => {
    setTikrar((prev) => ({
      ...prev,
      count: Math.max(0, prev.count - 1),
    }));
  }, []);

  const handleReset = useCallback(() => {
    setTikrar((prev) => ({ ...prev, count: 0 }));
  }, []);

  const handleSelectTarget = useCallback((nextTarget: TikrarTarget) => {
    setTikrar((prev) => ({ ...prev, target: nextTarget }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setTikrar((prev) => {
      const nextEnabled = !prev.soundEnabled;
      if (nextEnabled) {
        playSoftClickSound(false);
      }
      return { ...prev, soundEnabled: nextEnabled };
    });
  }, [playSoftClickSound]);

  if (typeof document === 'undefined') return null;

  const progressRatio =
    tikrar.target > 0 ? Math.min(1, tikrar.count / tikrar.target) : 0;
  const isTargetReached = tikrar.count >= tikrar.target;
  const badgeDigitClass =
    tikrar.count >= 1000
      ? 'text-[10px]'
      : tikrar.count >= 100
        ? 'text-[11px]'
        : 'text-sm';

  const isActiveBright = isOpen || isDragging || isBright;

  return createPortal(
    <>
      {/* Mode 1: Freely Draggable Mini Floating Trigger (Free Y + Left/Right Edge Docking + Auto-Dim) */}
      {!isOpen && !hidden && (
        <motion.button
          type="button"
          drag
          dragConstraints={viewportBounds}
          dragElastic={0.1}
          dragMomentum={false}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          whileDrag={{ scale: 1.08 }}
          onDragStart={handleDragStart}
          onDrag={handleDrag}
          onDragEnd={handleDragEnd}
          onPointerEnter={activateBright}
          onPointerLeave={() => {
            if (!isDragging) scheduleAutoDim(AUTO_DIM_DELAY_MS);
          }}
          onPointerDown={(e) => {
            e.stopPropagation();
            didDragRef.current = false;
            activateBright();
          }}
          onPointerUp={() => {
            if (!isDragging && !isOpen) {
              scheduleAutoDim(AUTO_DIM_DELAY_MS);
            }
          }}
          onFocus={activateBright}
          onBlur={() => {
            if (!isDragging && !isOpen) {
              scheduleAutoDim(AUTO_DIM_DELAY_MS);
            }
          }}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={handleFloatingClick}
          style={{ x: dragX, y: dragY, touchAction: 'none' }}
          aria-hidden={overlayHidden}
          tabIndex={overlayHidden ? -1 : 0}
          aria-label={t.tikrar.floatingAria}
          title={`${t.tikrar.floatingTitle} · ${tikrar.count}/${tikrar.target}×`}
          className={`fixed left-0 top-0 z-[56] touch-none select-none flex h-[50px] w-[50px] items-center justify-center rounded-2xl border border-[#C3D3BF]/85 bg-[#EDF2EA]/95 backdrop-blur-md transition-[opacity,box-shadow] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 ${
            overlayHidden
              ? 'opacity-0 pointer-events-none'
              : isDragging
                ? 'opacity-100 cursor-grabbing shadow-[0_12px_28px_rgba(45,106,79,0.28),inset_0_1px_1px_rgba(255,255,255,0.95)]'
                : isActiveBright
                  ? 'opacity-100 cursor-grab shadow-[0_6px_20px_rgba(45,106,79,0.2),inset_0_1px_1px_rgba(255,255,255,0.92)]'
                  : 'opacity-80 cursor-grab shadow-[0_4px_14px_rgba(45,106,79,0.16),inset_0_1px_1px_rgba(255,255,255,0.88)]'
          }`}
        >
          <span
            className={`pointer-events-none flex h-9 w-9 items-center justify-center rounded-full bg-[#9AB09A] text-white font-bold tabular-nums leading-none shadow-[inset_0_1px_2px_rgba(255,255,255,0.35)] ${badgeDigitClass}`}
          >
            {tikrar.count}
          </span>
        </motion.button>
      )}

      {/* Mode 2: Full Panel ("Tikrar Mandiri") Modal Card with Click-Outside Transparent Backdrop */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tikrar-mandiri-title"
          onPointerDown={(e) => {
            if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
              e.preventDefault();
              e.stopPropagation();
              closeCard();
            }
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              e.stopPropagation();
              closeCard();
            }
          }}
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#1C2C23]/20 backdrop-blur-[1px] p-4"
        >
          <div
            ref={cardRef}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] overflow-hidden rounded-[22px] border border-[#C7D4C3]/75 bg-[#FAF7F0] shadow-[0_24px_60px_rgba(25,58,43,0.28)] transition-transform duration-200 ease-out"
          >
            {/* Panel Header (#2D6A4F Deep Green) */}
            <div className="flex items-start justify-between gap-3 bg-[#2D6A4F] px-4 sm:px-5 py-3.5 sm:py-4 text-[#FAF7F0]">
              {/* Left: Repeat Icon + Title + Badge + Dynamic Subtext */}
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  aria-hidden="true"
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 border border-white/15 text-[#FAF7F0]"
                >
                  <Repeat className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2
                      id="tikrar-mandiri-title"
                      className="text-sm sm:text-base font-bold tracking-tight text-white leading-tight whitespace-nowrap"
                    >
                      {t.tikrar.title}
                    </h2>
                    <span className="inline-flex items-center rounded-md bg-white/18 px-2 py-0.5 text-[10px] font-semibold text-[#EAF6EF] whitespace-nowrap shrink-0">
                      {t.tikrar.badge}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[#D4ECE0] tabular-nums">
                    {t.tikrar.countStatus(tikrar.count, tikrar.target)}
                  </p>
                </div>
              </div>

              {/* Right: Sound Toggle Only */}
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-pressed={tikrar.soundEnabled}
                  aria-label={
                    tikrar.soundEnabled
                      ? t.tikrar.soundOnAria
                      : t.tikrar.soundOffAria
                  }
                  title={
                    tikrar.soundEnabled
                      ? t.tikrar.soundOnTitle
                      : t.tikrar.soundOffTitle
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/22 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  {tikrar.soundEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4 opacity-70" />
                  )}
                </button>
              </div>
            </div>

            {/* Panel Body (#FAF7F0 Soft Cream) */}
            <div className="bg-[#FAF7F0] p-4 sm:p-5 space-y-4">
              {/* Top Row: Large Counter Left + Target Latihan Selector Right */}
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1 tabular-nums">
                    <span
                      className={`text-4xl sm:text-[42px] font-extrabold tracking-tight text-[#1F4E3A] leading-none transition-transform duration-150 ${
                        justIncremented ? 'scale-110' : 'scale-100'
                      }`}
                    >
                      {tikrar.count}
                    </span>
                    <span className="text-base sm:text-lg font-semibold text-[#6F8277]">
                      /{tikrar.target}×
                    </span>
                  </div>
                  {isTargetReached && (
                    <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D6A4F]">
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                      <span>{t.tikrar.targetReached}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-[11px] font-semibold text-[#5E7065]">
                    {t.tikrar.targetLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={t.tikrar.targetSelectAria}
                    className="flex flex-wrap justify-end gap-1"
                  >
                    {TARGET_OPTIONS.map((option) => {
                      const active = tikrar.target === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleSelectTarget(option)}
                          aria-pressed={active}
                          className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] ${
                            active
                              ? 'bg-[#2D6A4F] text-white shadow-xs'
                              : 'bg-[#ECE7DA] text-[#3F5348] border border-[#D8D2C3]/80 hover:bg-[#E1ECDF] hover:text-[#2D6A4F]'
                          }`}
                        >
                          {option}×
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Middle: Horizontal Progress Bar */}
              <div
                role="progressbar"
                aria-label={t.tikrar.progressAria}
                aria-valuenow={tikrar.count}
                aria-valuemin={0}
                aria-valuemax={tikrar.target}
                className="h-2.5 w-full overflow-hidden rounded-full bg-[#E3DDD0]"
              >
                <div
                  className="h-full w-full origin-start rounded-full bg-[#2D6A4F] transition-transform duration-200 ease-out"
                  style={{ transform: `scaleX(${progressRatio})` }}
                />
              </div>

              {/* Bottom Control Row: - 1 | + +1 Putaran | Reset */}
              <div className="flex items-center gap-2.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={tikrar.count === 0}
                  aria-label={t.tikrar.minusOneAria}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D4CEBE] bg-[#F2EDE2] px-3.5 sm:px-4 text-sm font-bold text-[#3B4C42] tabular-nums whitespace-nowrap transition-all duration-150 hover:bg-[#E8E2D3] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]"
                >
                  <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>1</span>
                </button>

                <button
                  type="button"
                  onClick={handleIncrement}
                  className="inline-flex flex-1 min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#2D6A4F] px-4 text-sm sm:text-base font-bold text-white shadow-[0_6px_16px_rgba(45,106,79,0.28)] whitespace-nowrap transition-all duration-150 hover:bg-[#245740] active:scale-[0.97] active:bg-[#1E4A36] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2"
                >
                  <Plus className="h-4.5 w-4.5 stroke-[2.75]" />
                  <span>{t.tikrar.plusOneBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={tikrar.count === 0}
                  aria-label={t.tikrar.resetAria}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D4CEBE] bg-[#F2EDE2] px-3.5 sm:px-4 text-xs sm:text-sm font-semibold text-[#5B524A] whitespace-nowrap transition-all duration-150 hover:bg-[#F3E5E3] hover:border-[#CFA8A3] hover:text-[#6B1F27] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.tikrar.resetBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body
  );
};
