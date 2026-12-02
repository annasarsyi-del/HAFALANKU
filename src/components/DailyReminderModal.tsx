import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  ExternalLink,
  Lock,
  ShieldCheck,
  Volume2,
  X,
} from 'lucide-react';
import type {
  DailyReminderConfig,
  DeviceNotificationPermission,
} from '../hooks/useDailyReminder';
import { useLanguage } from '../i18n/LanguageContext';
import { getProPaymentUrl, useProAccess } from '../lib/proAccess';
import { ProUpgradeModal } from './ProUpgradeModal';

interface DailyReminderModalProps {
  isOpen: boolean;
  userEmail?: string | null;
  config: DailyReminderConfig;
  permission: DeviceNotificationPermission;
  needsIOSHomeScreen: boolean;
  nextScheduleLabel: string;
  onClose: () => void;
  onRequestPermission: () => Promise<DeviceNotificationPermission>;
  onSave: (updates: {
    enabled: boolean;
    time: string;
    message: string;
    playTilawah: boolean;
  }) => Promise<void> | void;
  onTestToast: (
    draftTime: string,
    draftMessage: string,
    draftPlayTilawah: boolean
  ) => Promise<void> | void;
}

export const DailyReminderModal: React.FC<DailyReminderModalProps> = ({
  isOpen,
  userEmail,
  config,
  permission,
  needsIOSHomeScreen,
  nextScheduleLabel,
  onClose,
  onRequestPermission,
  onSave,
  onTestToast,
}) => {
  const { t, language } = useLanguage();
  const { canAccessFeature } = useProAccess(userEmail);
  const canUseReminders = canAccessFeature('reminders');
  const paymentUrl = getProPaymentUrl(language);
  const [showProModal, setShowProModal] = useState(false);
  const [enabled, setEnabled] = useState(config.enabled);
  const [time, setTime] = useState(config.time);
  const [message, setMessage] = useState(config.message);
  const [playTilawah, setPlayTilawah] = useState(config.playTilawah);
  const [requestingPermission, setRequestingPermission] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const timePresets = [
    { label: t.reminder.presetSubuh, time: '05:30' },
    { label: t.reminder.presetMaghrib, time: '18:15' },
    { label: t.reminder.presetIsya, time: '20:00' },
  ];

  useEffect(() => {
    if (!isOpen) return;
    setEnabled(config.enabled);
    setTime(config.time);
    setMessage(config.message);
    setPlayTilawah(config.playTilawah);
    setSavedFeedback(false);
  }, [
    isOpen,
    config.enabled,
    config.time,
    config.message,
    config.playTilawah,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleRequestDevicePermission = async () => {
    if (!canUseReminders) {
      setShowProModal(true);
      return;
    }
    setRequestingPermission(true);
    try {
      await onRequestPermission();
    } finally {
      setRequestingPermission(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUseReminders) {
      setShowProModal(true);
      return;
    }
    await onSave({ enabled, time, message, playTilawah });
    setSavedFeedback(true);
    window.setTimeout(() => {
      onClose();
    }, 350);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.reminder.modalTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-2xl border border-[#CDB89E]/70 bg-[#FAF6EE] p-6 text-[#2D1A1F] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-[#D8C4A9]">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#4A0E17]">
                {t.reminder.modalTitle}
              </h3>
              <p className="mt-0.5 text-xs text-[#5A4A4F]">
                {nextScheduleLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.reminder.closeAria}
            className="btn-liquid-ghost flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#4A0E17] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {!canUseReminders && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-2.5 text-xs text-amber-950">
              <div className="flex items-start gap-2">
                <Lock className="h-4 w-4 shrink-0 text-[#4A0E17] mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold text-[#4A0E17]">
                    {t.proModal.featureLockedTitle}
                  </p>
                  <p className="text-[11px] text-[#5A4A4F] leading-relaxed">
                    {t.proModal.featureLockedDesc}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={paymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-[#4A0E17] px-3 py-1.5 text-xs font-bold text-[#FAF6EE] hover:bg-[#3A0B12] transition-colors cursor-pointer"
                >
                  <span>{t.proModal.buyProBtn}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#E5C158]" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowProModal(true)}
                  className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#4A0E17]/30 bg-white px-3 py-1.5 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D6] transition-colors cursor-pointer"
                >
                  {t.proModal.infoAndCodeBtn}
                </button>
              </div>
            </div>
          )}

          {/* Enable Switch */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#CDB89E]/60 bg-white/80 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-[#2D1A1F]">
                {t.reminder.enableTitle}
              </p>
              <p className="text-xs text-[#5A4A4F]">{t.reminder.enableDesc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label={t.reminder.enableTitle}
              onClick={() => setEnabled((prev) => !prev)}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                enabled
                  ? 'border-[#4A0E17] bg-[#4A0E17]'
                  : 'border-[#CDB89E] bg-[#EAE0D0]'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 rounded-full bg-white shadow-xs transition-transform ${
                  enabled
                    ? 'translate-x-7 rtl:-translate-x-7'
                    : 'translate-x-1 rtl:-translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Device Permission Binding */}
          <div className="rounded-xl border border-[#CDB89E]/60 bg-white/80 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#4A0E17]" />
                <p className="text-xs font-bold text-[#4A0E17]">
                  {t.reminder.permissionTitle}
                </p>
              </div>
              <span
                className={`text-xs font-semibold shrink-0 ${
                  permission === 'granted'
                    ? 'text-emerald-800'
                    : permission === 'denied'
                      ? 'text-rose-800'
                      : 'text-[#8C6D33]'
                }`}
              >
                {permission === 'granted'
                  ? t.reminder.permGranted
                  : permission === 'denied'
                    ? t.reminder.permDenied
                    : permission === 'unsupported'
                      ? t.reminder.permUnsupported
                      : t.reminder.permDefault}
              </span>
            </div>

            {needsIOSHomeScreen ? (
              <p className="text-xs leading-relaxed text-[#5A4A4F]">
                {t.reminder.iosGuide}
              </p>
            ) : permission === 'granted' ? (
              <p className="text-xs leading-relaxed text-[#5A4A4F]">
                {t.reminder.grantedDesc}
              </p>
            ) : permission === 'denied' ? (
              <div className="flex items-start gap-2 text-xs leading-relaxed text-rose-900">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-700" />
                <p>{t.reminder.deniedDesc}</p>
              </div>
            ) : permission === 'unsupported' ? (
              <p className="text-xs leading-relaxed text-[#5A4A4F]">
                {t.reminder.unsupportedDesc}
              </p>
            ) : (
              <button
                type="button"
                disabled={requestingPermission}
                onClick={handleRequestDevicePermission}
                className="btn-liquid-maroon w-full min-h-[44px] rounded-full px-4 py-2 text-xs font-semibold text-[#FDFBF7] cursor-pointer"
              >
                {requestingPermission
                  ? t.reminder.requestingPermissionBtn
                  : t.reminder.connectPermissionBtn}
              </button>
            )}
          </div>

          {/* Tilawah QS. Al-Hijr: 9 Toggle */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#CDB89E]/60 bg-white/80 px-4 py-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Volume2 className="h-4 w-4 shrink-0 text-[#8C6D33] mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#2D1A1F]">
                  {t.reminder.tilawahTitle}
                </p>
                <p className="text-xs text-[#5A4A4F]">
                  {t.reminder.tilawahDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={playTilawah}
              aria-label={t.reminder.tilawahTitle}
              onClick={() => setPlayTilawah((prev) => !prev)}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                playTilawah
                  ? 'border-[#8C6D33] bg-[#8C6D33]'
                  : 'border-[#CDB89E] bg-[#EAE0D0]'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 rounded-full bg-white shadow-xs transition-transform ${
                  playTilawah
                    ? 'translate-x-7 rtl:-translate-x-7'
                    : 'translate-x-1 rtl:-translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Time Picker & Presets */}
          <div className="space-y-2.5">
            <label
              htmlFor="daily-reminder-time"
              className="block text-sm font-bold text-[#4A0E17]"
            >
              {t.reminder.timeLabel}
            </label>
            <input
              id="daily-reminder-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#CDB89E] bg-white px-3.5 text-base font-semibold text-[#2D1A1F] tabular-nums focus:border-[#4A0E17] focus:outline-none focus:ring-2 focus:ring-[#4A0E17]/15"
            />

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {timePresets.map((preset) => {
                const active = time === preset.time;
                return (
                  <button
                    key={preset.time}
                    type="button"
                    onClick={() => setTime(preset.time)}
                    className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'btn-liquid-maroon text-[#FDFBF7]'
                        : 'btn-liquid-glass text-[#4A0E17]'
                    }`}
                  >
                    {preset.label} · {preset.time}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Message */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="daily-reminder-message"
                className="text-sm font-bold text-[#4A0E17]"
              >
                {t.reminder.messageLabel}
              </label>
              <span className="text-xs text-[#6A5A5F] tabular-nums">
                {message.length} / 140
              </span>
            </div>
            <textarea
              id="daily-reminder-message"
              rows={2}
              maxLength={140}
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 140))}
              placeholder={t.reminder.messagePlaceholder}
              className="w-full rounded-xl border border-[#CDB89E] bg-white px-3.5 py-2.5 text-sm text-[#2D1A1F] placeholder:text-[#8E9690] focus:border-[#4A0E17] focus:outline-none focus:ring-2 focus:ring-[#4A0E17]/15"
            />
          </div>

          <p className="text-[11px] leading-relaxed text-[#6A5A5F]">
            {t.reminder.deviceNote}
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                if (!canUseReminders) {
                  setShowProModal(true);
                  return;
                }
                void onTestToast(time, message, playTilawah);
              }}
              className="btn-liquid-glass inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-[#4A0E17] whitespace-nowrap cursor-pointer"
            >
              <BellRing className="h-4 w-4 text-[#8C6D33]" />
              <span>{t.reminder.testBtn}</span>
            </button>
            <button
              type="submit"
              className="btn-liquid-maroon inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-[#FDFBF7] whitespace-nowrap cursor-pointer"
            >
              {savedFeedback ? (
                <>
                  <Check className="h-4 w-4 text-[#D8C4A9]" />
                  <span>{t.reminder.savedBtn}</span>
                </>
              ) : (
                <span>{t.reminder.saveBtn}</span>
              )}
            </button>
          </div>
        </form>
      </div>
      <ProUpgradeModal
        isOpen={showProModal}
        contextMessage={t.proModal.benefit4Title}
        userEmail={userEmail}
        onClose={() => setShowProModal(false)}
      />
    </div>,
    document.body
  );
};
