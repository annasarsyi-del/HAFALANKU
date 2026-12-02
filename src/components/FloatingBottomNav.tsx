import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BookHeart, BookOpen, ListChecks, PieChart } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export type BottomNavTab = 'progress' | 'doa' | 'checklist' | 'mushaf';

interface FloatingBottomNavProps {
  activeTab: BottomNavTab;
  onSelectProgress: () => void;
  onSelectDoa: () => void;
  onSelectChecklist: () => void;
  onSelectMushaf: () => void;
  hidden?: boolean;
  isOverlayVisible?: boolean;
}

export const FloatingBottomNav: React.FC<FloatingBottomNavProps> = ({
  activeTab,
  onSelectProgress,
  onSelectDoa,
  onSelectChecklist,
  onSelectMushaf,
  hidden = false,
  isOverlayVisible = true,
}) => {
  const { language, t } = useLanguage();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<BottomNavTab, HTMLButtonElement | null>>({
    progress: null,
    doa: null,
    checklist: null,
    mushaf: null,
  });

  // Sync smoothly with Mushaf Night Mode when viewing the Mushaf tab
  const [mushafNightMode, setMushafNightMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('hafalanku_mushaf_night_mode') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleNightChange = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setMushafNightMode(detail);
      }
    };
    window.addEventListener('hafalanku:mushaf-night-mode', handleNightChange);
    return () => {
      window.removeEventListener(
        'hafalanku:mushaf-night-mode',
        handleNightChange
      );
    };
  }, []);

  const isDarkGlass = activeTab === 'mushaf' && mushafNightMode;

  // Measure active button geometry so the Liquid Glass pill glides seamlessly in both LTR and Arabic RTL
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    ready: boolean;
  }>({ left: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    if (hidden) return;
    const measure = () => {
      const trackEl = trackRef.current;
      const activeEl = btnRefs.current[activeTab];
      if (!trackEl || !activeEl) return;
      const left = activeEl.offsetLeft;
      const width = activeEl.offsetWidth;
      if (width <= 0) return;
      setPillStyle((prev) =>
        prev.ready &&
        Math.abs(prev.left - left) < 0.5 &&
        Math.abs(prev.width - width) < 0.5
          ? prev
          : { left, width, ready: true }
      );
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    const ro =
      typeof ResizeObserver !== 'undefined' && trackRef.current
        ? new ResizeObserver(measure)
        : null;
    if (ro && trackRef.current) {
      ro.observe(trackRef.current);
    }
    window.addEventListener('resize', measure);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activeTab, hidden, language]);

  if (hidden) return null;

  const tabs: {
    id: BottomNavTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }[] = [
    {
      id: 'progress',
      label: t.nav.progress,
      Icon: PieChart,
      onClick: onSelectProgress,
    },
    {
      id: 'doa',
      label: t.nav.doa,
      Icon: BookHeart,
      onClick: onSelectDoa,
    },
    {
      id: 'checklist',
      label: t.nav.checklist,
      Icon: ListChecks,
      onClick: onSelectChecklist,
    },
    {
      id: 'mushaf',
      label: t.nav.mushaf,
      Icon: BookOpen,
      onClick: onSelectMushaf,
    },
  ];

  return (
    <nav
      aria-label={t.nav.ariaLabel}
      aria-hidden={!isOverlayVisible}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className={`fixed bottom-[calc(0.5rem+env(safe-area-inset-bottom,0px))] inset-x-2.5 sm:inset-x-4 max-w-[520px] mx-auto z-[55] transition-all duration-200 ease-out ${
        isOverlayVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <div
        ref={trackRef}
        className={`relative overflow-hidden grid grid-cols-4 gap-1 p-1 rounded-full border transition-colors duration-250 ${
          isDarkGlass ? 'lg-bar-night' : 'lg-bar-day'
        }`}
      >
        {/* Smoothly Gliding iOS Liquid Glass Active Capsule */}
        <span
          aria-hidden="true"
          className={`lg-sliding-pill top-1 bottom-1 left-0 rounded-full ${
            isDarkGlass ? 'lg-sliding-pill--night' : 'lg-sliding-pill--day'
          }`}
          style={{
            width: `${pillStyle.width}px`,
            transform: `translate3d(${pillStyle.left}px, 0, 0)`,
            opacity: pillStyle.ready ? 1 : 0,
          }}
        />

        {tabs.map(({ id, label, Icon, onClick }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              ref={(el) => {
                btnRefs.current[id] = el;
              }}
              type="button"
              tabIndex={isOverlayVisible ? 0 : -1}
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
              aria-pressed={isActive}
              className={`relative z-10 flex min-h-[42px] min-w-0 items-center justify-center gap-1 sm:gap-1.5 rounded-full py-1.5 px-1.5 sm:px-2.5 text-[10.5px] sm:text-xs font-semibold whitespace-nowrap transition-[color,transform,background-color] duration-200 ease-out active:scale-[0.955] cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                isDarkGlass
                  ? 'focus-visible:ring-[#D4B475]'
                  : 'focus-visible:ring-[#4A1D24]'
              } ${
                isActive
                  ? 'text-[#FDFBF7]'
                  : isDarkGlass
                    ? 'text-[#E8E1D3]/85 hover:text-[#FDFBF7] hover:bg-white/[0.06]'
                    : 'text-[#4A1D24]/82 hover:text-[#4A1D24] hover:bg-white/45'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#FDFBF7]'
                    : isDarkGlass
                      ? 'text-[#D4B475]'
                      : 'text-[#9A7B2C]'
                }`}
              />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
