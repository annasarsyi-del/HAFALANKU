import React from 'react';
import { createPortal } from 'react-dom';
import { BellRing, Clock, Pause, Volume2, X } from 'lucide-react';
import type { ActiveReminderToast } from '../hooks/useDailyReminder';
import { useLanguage } from '../i18n/LanguageContext';

interface DailyReminderToastProps {
  toast: ActiveReminderToast | null;
  isTilawahPlaying: boolean;
  onToggleTilawah: () => void;
  onDismiss: () => void;
  onSnooze: () => void;
}

export const DailyReminderToast: React.FC<DailyReminderToastProps> = ({
  toast,
  isTilawahPlaying,
  onToggleTilawah,
  onDismiss,
  onSnooze,
}) => {
  const { t } = useLanguage();
  if (!toast || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[4.25rem] right-4 left-4 sm:left-auto sm:w-[420px] z-[60] rounded-2xl border border-[#CDB89E] bg-[#FAF6EE]/95 backdrop-blur-md p-4 text-[#2D1A1F] shadow-xl"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-[#D8C4A9]">
          <BellRing className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#4A0E17] truncate">
              {toast.isTest
                ? t.reminder.toastPreviewTitle
                : t.reminder.toastDueTitle}
            </p>
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t.reminder.closeAria}
              className="btn-liquid-ghost flex min-h-[36px] min-w-[36px] -mr-1.5 -mt-1.5 items-center justify-center rounded-full text-[#5A4A4F] hover:text-[#4A0E17] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-0.5 text-xs font-semibold text-[#8C6D33] tabular-nums">
            {t.reminder.toastDailySchedule(toast.time)}
          </p>

          <p className="mt-1.5 text-sm leading-relaxed text-[#2D1A1F]">
            {toast.message}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onDismiss}
              className="btn-liquid-maroon inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-xs font-semibold text-[#FDFBF7] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.reminder.toastAckBtn}
            </button>

            <button
              type="button"
              onClick={onToggleTilawah}
              className="btn-liquid-glass inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#4A0E17] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isTilawahPlaying ? (
                <Pause className="h-3.5 w-3.5 text-[#4A0E17]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#8C6D33]" />
              )}
              <span>
                {isTilawahPlaying
                  ? t.reminder.toastPauseTilawah
                  : t.reminder.toastPlayTilawah}
              </span>
            </button>

            <button
              type="button"
              onClick={onSnooze}
              className="btn-liquid-glass inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#4A0E17] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5 text-[#8C6D33]" />
              <span>{t.reminder.toastSnoozeBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
