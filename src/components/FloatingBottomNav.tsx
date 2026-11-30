import React from 'react';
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
  const { t } = useLanguage();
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
      <div className="relative overflow-hidden grid grid-cols-4 gap-1 p-1 bg-white/70 backdrop-blur-xl backdrop-saturate-150 border border-white/80 rounded-full shadow-[0_8px_32px_rgba(74,29,36,0.12),inset_0_1.5px_2px_rgba(255,255,255,0.9)]">
        {tabs.map(({ id, label, Icon, onClick }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              tabIndex={isOverlayVisible ? 0 : -1}
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
              aria-pressed={isActive}
              className={`relative flex min-h-[42px] min-w-0 items-center justify-center gap-1 sm:gap-1.5 rounded-full py-1.5 px-1.5 sm:px-2.5 text-[10.5px] sm:text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] ${
                isActive
                  ? 'bg-[#4A1D24] text-[#FDFBF7] shadow-[0_4px_14px_rgba(74,29,36,0.28),inset_0_1px_1px_rgba(255,255,255,0.25)]'
                  : 'text-[#4A1D24]/85 hover:text-[#4A1D24] hover:bg-white/50'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 ${
                  isActive ? 'text-[#FDFBF7]' : 'text-[#9A7B2C]'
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
