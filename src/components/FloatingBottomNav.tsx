import React, { startTransition, useEffect, useState } from 'react';
import { BookHeart, BookOpen, ListChecks, PieChart } from 'lucide-react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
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
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  // Optimistic active tab so the sliding pill glides immediately on tap
  // without waiting for heavier tab content (e.g. Mushaf/Checklist) to mount.
  const [visualTab, setVisualTab] = useState<BottomNavTab>(activeTab);

  useEffect(() => {
    setVisualTab(activeTab);
  }, [activeTab]);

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

  if (hidden) return null;

  const isDarkGlass = visualTab === 'mushaf' && mushafNightMode;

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

  const pillTransition = prefersReducedMotion
    ? { duration: 0.14, ease: 'easeOut' as const }
    : {
        type: 'spring' as const,
        stiffness: 360,
        damping: 28,
        mass: 0.85,
      };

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
      <LayoutGroup id="floating-bottom-nav">
        <div
          className={`relative overflow-hidden grid grid-cols-4 gap-1 p-1 rounded-full border transition-colors duration-250 ${
            isDarkGlass ? 'lg-bar-night' : 'lg-bar-day'
          }`}
        >
          {tabs.map(({ id, label, Icon, onClick }) => {
            const isActive = visualTab === id;
            return (
              <div key={id} className="relative min-w-0">
                {isActive && (
                  <motion.span
                    layoutId="floating-bottom-nav-sliding-pill"
                    aria-hidden="true"
                    transition={pillTransition}
                    style={{ borderRadius: 9999 }}
                    className={`lg-sliding-pill-motion inset-0 ${
                      isDarkGlass
                        ? 'lg-sliding-pill--night'
                        : 'lg-sliding-pill--day'
                    }`}
                  />
                )}
                <button
                  type="button"
                  tabIndex={isOverlayVisible ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (id !== visualTab) {
                      setVisualTab(id);
                    }
                    startTransition(() => {
                      onClick();
                    });
                  }}
                  aria-pressed={isActive}
                  className={`relative z-10 flex w-full min-h-[42px] min-w-0 items-center justify-center gap-1 sm:gap-1.5 rounded-full py-1.5 px-1.5 sm:px-2.5 text-[10.5px] sm:text-xs font-semibold whitespace-nowrap transition-[color,transform,background-color] duration-200 ease-out active:scale-[0.955] cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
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
                  <motion.span
                    aria-hidden="true"
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : isActive
                          ? { scale: 1.08, y: -0.5 }
                          : { scale: 1, y: 0 }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 460,
                      damping: 26,
                    }}
                    className="inline-flex shrink-0 items-center justify-center"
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
                  </motion.span>
                  <span className="truncate">{label}</span>
                </button>
              </div>
            );
          })}
        </div>
      </LayoutGroup>
    </nav>
  );
};

