import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getNextScheduleTimestamp,
  getTodayDateStr,
  parseTimeMinutes,
  writeReminderToIDB,
  type ReminderLocaleInfo,
  type ReminderScheduleRecord,
} from '../lib/reminderDb';

export interface DailyReminderConfig {
  enabled: boolean;
  time: string; // "HH:mm"
  message: string;
  playTilawah: boolean;
  lastTriggeredDate: string | null; // "YYYY-MM-DD"
}

export interface ActiveReminderToast {
  id: number;
  time: string;
  message: string;
  isTest: boolean;
  playTilawah: boolean;
}

export type DeviceNotificationPermission =
  | 'default'
  | 'granted'
  | 'denied'
  | 'unsupported';

const STORAGE_KEY_PREFIX = 'hafalanq_daily_reminder_v1_';
const DEFAULT_TIME = '05:30';
const REMINDER_TAG = 'hafalanku-daily-reminder';

function getStorageKey(uid: string | null): string {
  return `${STORAGE_KEY_PREFIX}${uid ?? 'guest'}`;
}

function getCurrentMinutes(now = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

function getCurrentNotificationPermission(): DeviceNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function readReminderConfig(
  uid: string | null,
  defaultMessage: string
): DailyReminderConfig {
  const fallback: DailyReminderConfig = {
    enabled: false,
    time: DEFAULT_TIME,
    message: defaultMessage,
    playTilawah: true,
    lastTriggeredDate: null,
  };

  try {
    const raw =
      localStorage.getItem(getStorageKey(uid)) ??
      (uid ? localStorage.getItem(getStorageKey(null)) : null);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DailyReminderConfig>;
    const validTime =
      typeof parsed.time === 'string' && parseTimeMinutes(parsed.time) !== null
        ? parsed.time
        : DEFAULT_TIME;
    const rawMsg =
      typeof parsed.message === 'string' ? parsed.message.trim() : '';
    const validMessage =
      rawMsg.length > 0 ? rawMsg.slice(0, 140) : defaultMessage;
    return {
      enabled: Boolean(parsed.enabled),
      time: validTime,
      message: validMessage,
      playTilawah:
        typeof parsed.playTilawah === 'boolean' ? parsed.playTilawah : true,
      lastTriggeredDate:
        typeof parsed.lastTriggeredDate === 'string'
          ? parsed.lastTriggeredDate
          : null,
    };
  } catch {
    return fallback;
  }
}

function writeReminderConfig(uid: string | null, config: DailyReminderConfig) {
  try {
    localStorage.setItem(getStorageKey(uid), JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

async function syncScheduleWithDeviceWorker(
  config: DailyReminderConfig,
  deferToTomorrow: boolean,
  snoozeUntil: number | null = null,
  locale?: ReminderLocaleInfo
) {
  const record: ReminderScheduleRecord = {
    enabled: config.enabled,
    time: config.time,
    message: config.message,
    playTilawah: config.playTilawah,
    lastTriggeredDate: config.lastTriggeredDate,
    snoozeUntil,
    locale,
  };
  await writeReminderToIDB(record);

  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const triggerAtMs =
      snoozeUntil ?? getNextScheduleTimestamp(config.time, deferToTomorrow);

    if (registration.active && triggerAtMs !== null) {
      registration.active.postMessage({
        type: 'SCHEDULE_REMINDER_TRIGGER',
        record,
        triggerAtMs,
      });
    }

    const periodicSync = (
      registration as ServiceWorkerRegistration & {
        periodicSync?: {
          register: (
            tag: string,
            options: { minInterval: number }
          ) => Promise<void>;
          unregister: (tag: string) => Promise<void>;
        };
      }
    ).periodicSync;

    if (periodicSync) {
      if (config.enabled) {
        await periodicSync
          .register(REMINDER_TAG, { minInterval: 15 * 60 * 1000 })
          .catch(() => {});
      } else {
        await periodicSync.unregister(REMINDER_TAG).catch(() => {});
      }
    }
  } catch {
    // Service worker not active or periodicSync unsupported
  }
}

async function dispatchOSNotification(
  config: Pick<DailyReminderConfig, 'time' | 'message' | 'playTilawah'>,
  title: string,
  isTest: boolean,
  locale?: ReminderLocaleInfo
) {
  if (getCurrentNotificationPermission() !== 'granted') return;

  const swPayload = {
    type: isTest ? 'SHOW_TEST_NOTIFICATION' : 'SHOW_DUE_NOTIFICATION',
    record: {
      enabled: true,
      time: config.time,
      message: config.message,
      playTilawah: config.playTilawah,
      lastTriggeredDate: null,
      snoozeUntil: null,
      locale,
    },
  };

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      if (registration.showNotification) {
        await registration.showNotification(title, {
          body: config.message,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: REMINDER_TAG,
          silent: false,
          requireInteraction: true,
          data: {
            url: `/?reminder=1&playTilawah=${config.playTilawah ? '1' : '0'}`,
            playTilawah: config.playTilawah,
            message: config.message,
            time: config.time,
          },
        });
        return;
      }
      if (registration.active) {
        registration.active.postMessage(swPayload);
        return;
      }
    } catch {
      // Fallback to window Notification below
    }
  }

  try {
    new Notification(title, {
      body: config.message,
      icon: '/pwa-192x192.png',
      tag: REMINDER_TAG,
    });
  } catch {
    // Ignore restricted Notification constructor errors on mobile WebView
  }
}

export function useDailyReminder(
  uid: string | null,
  options?: {
    onPlayTilawah?: () => void;
    onOpenFromNotification?: () => void;
  }
) {
  const { t } = useLanguage();
  const defaultMsg = t.reminder.defaultMessage;

  const [config, setConfig] = useState<DailyReminderConfig>(() =>
    readReminderConfig(uid, defaultMsg)
  );
  const [activeToast, setActiveToast] = useState<ActiveReminderToast | null>(
    null
  );
  const [permission, setPermission] = useState<DeviceNotificationPermission>(
    getCurrentNotificationPermission
  );
  const [needsIOSHomeScreen, setNeedsIOSHomeScreen] = useState(false);

  const snoozeTimerRef = useRef<number | null>(null);
  const configRef = useRef<DailyReminderConfig>(config);
  const defaultMsgRef = useRef<string>(defaultMsg);
  const onPlayTilawahRef = useRef(options?.onPlayTilawah);
  const onOpenFromNotificationRef = useRef(options?.onOpenFromNotification);

  useEffect(() => {
    defaultMsgRef.current = defaultMsg;
  }, [defaultMsg]);

  useEffect(() => {
    onPlayTilawahRef.current = options?.onPlayTilawah;
    onOpenFromNotificationRef.current = options?.onOpenFromNotification;
  }, [options?.onOpenFromNotification, options?.onPlayTilawah]);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const buildLocaleInfo = useCallback(
    (time: string): ReminderLocaleInfo => ({
      dueTitle: t.reminder.osDueTitle(time),
      testTitle: t.reminder.osTestTitle(time),
      openApp: t.reminder.osActionOpen,
      openWithAudio: t.reminder.osActionOpenWithAudio,
      snooze: t.reminder.osActionSnooze,
    }),
    [t.reminder]
  );

  useEffect(() => {
    const loaded = readReminderConfig(uid, defaultMsgRef.current);
    configRef.current = loaded;
    setConfig(loaded);
    const today = getTodayDateStr();
    const targetMinutes = parseTimeMinutes(loaded.time) ?? 0;
    const defer =
      loaded.lastTriggeredDate === today || targetMinutes < getCurrentMinutes();
    void syncScheduleWithDeviceWorker(
      loaded,
      defer,
      null,
      buildLocaleInfo(loaded.time)
    );
  }, [uid, buildLocaleInfo]);

  useEffect(() => {
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(ua);
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setNeedsIOSHomeScreen(isIOS && !isStandalone);

    const refreshPermission = () => {
      setPermission(getCurrentNotificationPermission());
    };
    window.addEventListener('focus', refreshPermission);
    document.addEventListener('visibilitychange', refreshPermission);
    return () => {
      window.removeEventListener('focus', refreshPermission);
      document.removeEventListener('visibilitychange', refreshPermission);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (snoozeTimerRef.current !== null) {
        window.clearTimeout(snoozeTimerRef.current);
      }
    };
  }, []);

  const showToastAndNotify = useCallback(
    (
      time: string,
      message: string,
      playTilawah: boolean,
      isTest: boolean,
      skipOSNotification = false
    ) => {
      const cleanMessage = message.trim() || defaultMsg;
      setActiveToast({
        id: Date.now(),
        time,
        message: cleanMessage,
        isTest,
        playTilawah,
      });

      if (!skipOSNotification) {
        const title = isTest
          ? t.reminder.osTestTitle(time)
          : t.reminder.osDueTitle(time);
        void dispatchOSNotification(
          { time, message: cleanMessage, playTilawah },
          title,
          isTest,
          buildLocaleInfo(time)
        );
      }

      if (playTilawah) {
        onPlayTilawahRef.current?.();
      }
    },
    [buildLocaleInfo, defaultMsg, t.reminder]
  );

  // Listen for launch via ?reminder=1&playTilawah=1 or SW postMessage on notification click
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('reminder') === '1' || params.get('playTilawah') === '1') {
      const current = configRef.current;
      const shouldPlay =
        params.get('playTilawah') !== '0' && current.playTilawah;

      onOpenFromNotificationRef.current?.();
      setActiveToast({
        id: Date.now(),
        time: current.time,
        message: current.message,
        isTest: false,
        playTilawah: shouldPlay,
      });

      if (shouldPlay) {
        window.setTimeout(() => {
          onPlayTilawahRef.current?.();
        }, 120);
      }

      params.delete('reminder');
      params.delete('playTilawah');
      const cleanedSearch = params.toString();
      const nextUrl = `${window.location.pathname}${
        cleanedSearch ? `?${cleanedSearch}` : ''
      }${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    }

    if (!('serviceWorker' in navigator)) return;

    const handleSWMessage = (event: MessageEvent) => {
      const data = event.data as
        | {
            type?: string;
            playTilawah?: boolean;
            time?: string;
            message?: string;
          }
        | undefined;
      if (!data?.type) return;

      const current = configRef.current;
      if (data.type === 'NOTIFICATION_CLICKED') {
        onOpenFromNotificationRef.current?.();
        const shouldPlay = data.playTilawah !== false;
        setActiveToast({
          id: Date.now(),
          time: data.time ?? current.time,
          message: data.message ?? current.message,
          isTest: false,
          playTilawah: shouldPlay,
        });
        if (shouldPlay) {
          onPlayTilawahRef.current?.();
        }
      } else if (data.type === 'REMINDER_TRIGGERED_IN_SW') {
        setActiveToast({
          id: Date.now(),
          time: data.time ?? current.time,
          message: data.message ?? current.message,
          isTest: false,
          playTilawah: Boolean(data.playTilawah),
        });
        if (data.playTilawah) {
          onPlayTilawahRef.current?.();
        }
      }
    };

    navigator.serviceWorker.addEventListener('message', handleSWMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleSWMessage);
    };
  }, []);

  const checkAndTrigger = useCallback(() => {
    const current = configRef.current;
    if (!current.enabled) return;

    const targetMinutes = parseTimeMinutes(current.time);
    if (targetMinutes === null) return;

    const now = new Date();
    const today = getTodayDateStr(now);
    const nowMinutes = getCurrentMinutes(now);

    if (current.lastTriggeredDate === today) return;
    if (nowMinutes < targetMinutes) return;

    const nextConfig: DailyReminderConfig = {
      ...current,
      lastTriggeredDate: today,
    };
    configRef.current = nextConfig;
    setConfig(nextConfig);
    writeReminderConfig(uid, nextConfig);
    void syncScheduleWithDeviceWorker(
      nextConfig,
      true,
      null,
      buildLocaleInfo(nextConfig.time)
    );

    showToastAndNotify(
      current.time,
      current.message,
      current.playTilawah,
      false
    );
  }, [buildLocaleInfo, showToastAndNotify, uid]);

  useEffect(() => {
    if (!config.enabled) return;

    checkAndTrigger();

    const intervalId = window.setInterval(checkAndTrigger, 15000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkAndTrigger();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [config.enabled, config.time, checkAndTrigger]);

  const requestDevicePermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported' as DeviceNotificationPermission;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        const current = configRef.current;
        const today = getTodayDateStr();
        const targetMinutes = parseTimeMinutes(current.time) ?? 0;
        const defer =
          current.lastTriggeredDate === today ||
          targetMinutes < getCurrentMinutes();
        await syncScheduleWithDeviceWorker(
          current,
          defer,
          null,
          buildLocaleInfo(current.time)
        );
      }
      return result as DeviceNotificationPermission;
    } catch {
      const latest = getCurrentNotificationPermission();
      setPermission(latest);
      return latest;
    }
  }, [buildLocaleInfo]);

  const saveReminderConfig = useCallback(
    async (updates: {
      enabled: boolean;
      time: string;
      message: string;
      playTilawah: boolean;
    }) => {
      const validTime =
        parseTimeMinutes(updates.time) !== null ? updates.time : DEFAULT_TIME;
      const cleanMessage =
        updates.message.trim().slice(0, 140) || defaultMsg;

      const now = new Date();
      const today = getTodayDateStr(now);
      const nowMinutes = getCurrentMinutes(now);
      const targetMinutes = parseTimeMinutes(validTime) ?? 0;
      const shouldDeferToTomorrow =
        updates.enabled && targetMinutes < nowMinutes;

      if (snoozeTimerRef.current !== null) {
        window.clearTimeout(snoozeTimerRef.current);
        snoozeTimerRef.current = null;
      }

      if (updates.enabled && getCurrentNotificationPermission() === 'default') {
        await requestDevicePermission();
      }

      const nextConfig: DailyReminderConfig = {
        enabled: updates.enabled,
        time: validTime,
        message: cleanMessage,
        playTilawah: updates.playTilawah,
        lastTriggeredDate: shouldDeferToTomorrow ? today : null,
      };

      configRef.current = nextConfig;
      setConfig(nextConfig);
      writeReminderConfig(uid, nextConfig);
      await syncScheduleWithDeviceWorker(
        nextConfig,
        shouldDeferToTomorrow,
        null,
        buildLocaleInfo(nextConfig.time)
      );
    },
    [buildLocaleInfo, defaultMsg, requestDevicePermission, uid]
  );

  const dismissToast = useCallback(() => {
    setActiveToast(null);
  }, []);

  const snoozeToast = useCallback(
    (minutes = 15) => {
      const current = activeToast ?? {
        time: configRef.current.time,
        message: configRef.current.message,
        playTilawah: configRef.current.playTilawah,
      };
      setActiveToast(null);

      const snoozeUntil = Date.now() + minutes * 60 * 1000;
      void syncScheduleWithDeviceWorker(
        configRef.current,
        true,
        snoozeUntil,
        buildLocaleInfo(configRef.current.time)
      );

      if (snoozeTimerRef.current !== null) {
        window.clearTimeout(snoozeTimerRef.current);
      }

      snoozeTimerRef.current = window.setTimeout(() => {
        snoozeTimerRef.current = null;
        showToastAndNotify(
          current.time,
          current.message,
          current.playTilawah,
          false
        );
      }, minutes * 60 * 1000);
    },
    [activeToast, buildLocaleInfo, showToastAndNotify]
  );

  const triggerTestToast = useCallback(
    async (
      draftTime?: string,
      draftMessage?: string,
      draftPlayTilawah?: boolean
    ) => {
      if (getCurrentNotificationPermission() === 'default') {
        await requestDevicePermission();
      }

      const targetTime =
        draftTime && parseTimeMinutes(draftTime) !== null
          ? draftTime
          : configRef.current.time;
      const targetMsg = draftMessage?.trim() || configRef.current.message;
      const targetPlay =
        typeof draftPlayTilawah === 'boolean'
          ? draftPlayTilawah
          : configRef.current.playTilawah;

      showToastAndNotify(targetTime, targetMsg, targetPlay, true);
    },
    [requestDevicePermission, showToastAndNotify]
  );

  const nextScheduleLabel = (() => {
    if (!config.enabled) return t.reminder.scheduleOff;
    const now = new Date();
    const today = getTodayDateStr(now);
    const nowMinutes = getCurrentMinutes(now);
    const targetMinutes = parseTimeMinutes(config.time) ?? 0;
    const isTomorrow =
      config.lastTriggeredDate === today || targetMinutes < nowMinutes;
    return isTomorrow
      ? t.reminder.scheduleTomorrow(config.time)
      : t.reminder.scheduleToday(config.time);
  })();

  return {
    config,
    activeToast,
    permission,
    needsIOSHomeScreen,
    nextScheduleLabel,
    requestDevicePermission,
    saveReminderConfig,
    dismissToast,
    snoozeToast,
    triggerTestToast,
  };
}
