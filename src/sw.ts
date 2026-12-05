import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import {
  getTodayDateStr,
  parseTimeMinutes,
  readReminderFromIDB,
  writeReminderToIDB,
  type ReminderScheduleRecord,
} from './lib/reminderDb';

interface SWNotificationAction {
  action: string;
  title: string;
}

interface SWNotificationOptions extends NotificationOptions {
  renotify?: boolean;
  vibrate?: number[];
  actions?: SWNotificationAction[];
  showTrigger?: unknown;
}

interface SWWindowClient {
  url: string;
  focused: boolean;
  focus: () => Promise<SWWindowClient>;
  postMessage: (message: unknown) => void;
}

interface SWRegistration {
  showNotification: (
    title: string,
    options?: SWNotificationOptions
  ) => Promise<void>;
  getNotifications: (filter?: {
    tag?: string;
  }) => Promise<Array<{ close: () => void }>>;
}

interface SWExtendableEvent extends Event {
  waitUntil: (promise: Promise<unknown>) => void;
}

interface SWNotificationEvent extends SWExtendableEvent {
  action: string;
  notification: {
    close: () => void;
    data?: {
      url?: string;
      playTilawah?: boolean;
      message?: string;
      time?: string;
    };
  };
}

interface SWPeriodicSyncEvent extends SWExtendableEvent {
  tag: string;
}

declare global {
  interface Window {
    __WB_MANIFEST?: Array<string | { url: string; revision: string | null }>;
  }
}

interface SWGlobal {
  registration: SWRegistration;
  clients: {
    matchAll: (options?: {
      type?: string;
      includeUncontrolled?: boolean;
    }) => Promise<SWWindowClient[]>;
    openWindow: (url: string) => Promise<SWWindowClient | null>;
    claim: () => Promise<void>;
  };
  skipWaiting: () => Promise<void>;
  location: Location;
  addEventListener: (
    type: string,
    listener: (event: Event) => void
  ) => void;
}

const sw = self as unknown as SWGlobal;
const REMINDER_TAG = 'hafalanku-daily-reminder';

precacheAndRoute(self.__WB_MANIFEST || []);
cleanupOutdatedCaches();

try {
  registerRoute(
    new NavigationRoute(createHandlerBoundToURL('index.html'), {
      denylist: [/^\/assets\/promo\//, /\.mp4(\?.*)?$/i],
    })
  );
} catch {
  // Dev mode without precached index.html fallback
}

registerRoute(
  ({ url }) =>
    url.origin === sw.location.origin && url.pathname.startsWith('/fonts/'),
  new CacheFirst({
    cacheName: 'hafalanku-local-assets-cache-v2',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
  'GET'
);

registerRoute(
  /^https:\/\/fonts\.googleapis\.com\/.*/i,
  new CacheFirst({
    cacheName: 'google-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
  'GET'
);

registerRoute(
  /^https:\/\/fonts\.gstatic\.com\/.*/i,
  new CacheFirst({
    cacheName: 'gstatic-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 30,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
  'GET'
);

registerRoute(
  /^https:\/\/cdn\.jsdelivr\.net\/npm\/onnxruntime-web@.*/i,
  new CacheFirst({
    cacheName: 'onnx-runtime-wasm-cache-v1',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
  'GET'
);

registerRoute(
  /^https:\/\/(quranenc\.com\/api\/v1\/translation\/|api\.quran\.com\/api\/v4\/(tafsirs|quran\/translations)\/|cdn\.jsdelivr\.net\/gh\/spa5k\/tafsir_api@main\/|api\.alquran\.cloud\/v1\/(ayah|surah)\/).*/i,
  new StaleWhileRevalidate({
    cacheName: 'tafsir-api-cache-v1',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 500,
        maxAgeSeconds: 60 * 60 * 24 * 90,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
  'GET'
);

async function showReminderOSNotification(
  record: Pick<
    ReminderScheduleRecord,
    'time' | 'message' | 'playTilawah' | 'locale'
  >,
  isTest = false
) {
  const title = isTest
    ? record.locale?.testTitle ?? `HAFALANKU · ${record.time}`
    : record.locale?.dueTitle ?? `HAFALANKU · ${record.time}`;

  const options: SWNotificationOptions = {
    body: record.message,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: REMINDER_TAG,
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [250, 120, 250],
    data: {
      url: `/?reminder=1&playTilawah=${record.playTilawah ? '1' : '0'}`,
      playTilawah: record.playTilawah,
      message: record.message,
      time: record.time,
    },
    actions: [
      {
        action: 'open-tilawah',
        title: record.playTilawah
          ? record.locale?.openWithAudio ?? 'Open & Play Al-Hijr: 9'
          : record.locale?.openApp ?? 'Open App',
      },
      {
        action: 'snooze-15',
        title: record.locale?.snooze ?? 'Snooze 15m',
      },
    ],
  };

  await sw.registration.showNotification(title, options);
}

async function scheduleTriggerIfSupported(
  record: ReminderScheduleRecord,
  triggerAtMs: number
) {
  const existing = await sw.registration.getNotifications({
    tag: REMINDER_TAG,
  });
  for (const n of existing) {
    n.close();
  }

  if (!record.enabled) return;

  const TimestampTriggerCtor = (
    globalThis as unknown as {
      TimestampTrigger?: new (timestamp: number) => unknown;
    }
  ).TimestampTrigger;

  if (!TimestampTriggerCtor) return;

  try {
    await sw.registration.showNotification(
      record.locale?.dueTitle ?? `HAFALANKU · ${record.time}`,
      {
        body: record.message,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: REMINDER_TAG,
        renotify: true,
        requireInteraction: true,
        silent: false,
        vibrate: [250, 120, 250],
        showTrigger: new TimestampTriggerCtor(triggerAtMs),
        data: {
          url: `/?reminder=1&playTilawah=${record.playTilawah ? '1' : '0'}`,
          playTilawah: record.playTilawah,
          message: record.message,
          time: record.time,
        },
      }
    );
  } catch {
    // TimestampTrigger not permitted or unavailable on this browser
  }
}

async function checkAndNotifyDueReminder() {
  const record = await readReminderFromIDB();
  if (!record || !record.enabled) return;

  const now = new Date();
  const nowMs = now.getTime();
  const today = getTodayDateStr(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = parseTimeMinutes(record.time);

  const isSnoozeDue =
    typeof record.snoozeUntil === 'number' && nowMs >= record.snoozeUntil;
  const isDailyDue =
    targetMinutes !== null &&
    nowMinutes >= targetMinutes &&
    record.lastTriggeredDate !== today;

  if (!isSnoozeDue && !isDailyDue) return;

  const updated: ReminderScheduleRecord = {
    ...record,
    lastTriggeredDate: isDailyDue ? today : record.lastTriggeredDate,
    snoozeUntil: null,
  };
  await writeReminderToIDB(updated);
  await showReminderOSNotification(updated, false);

  const clients = await sw.clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });
  for (const client of clients) {
    client.postMessage({
      type: 'REMINDER_TRIGGERED_IN_SW',
      time: updated.time,
      message: updated.message,
      playTilawah: updated.playTilawah,
    });
  }
}

sw.addEventListener('install', (event) => {
  const ext = event as SWExtendableEvent;
  ext.waitUntil(sw.skipWaiting());
});

sw.addEventListener('activate', (event) => {
  const ext = event as SWExtendableEvent;
  const purgeLegacyCaches =
    typeof caches !== 'undefined'
      ? Promise.all([
          caches.delete('madinah-mushaf-qcf-v2-pages-cache'),
          caches.delete('madinah-mushaf-qcf-v2-pages-cache-v3'),
          caches.delete('hafalanku-local-assets-cache-v1'),
        ]).catch(() => undefined)
      : Promise.resolve();
  ext.waitUntil(
    Promise.all([
      sw.clients.claim(),
      purgeLegacyCaches,
      checkAndNotifyDueReminder(),
    ])
  );
});

sw.addEventListener('periodicsync', (event) => {
  const syncEvent = event as SWPeriodicSyncEvent;
  if (syncEvent.tag === REMINDER_TAG) {
    syncEvent.waitUntil(checkAndNotifyDueReminder());
  }
});

sw.addEventListener('sync', (event) => {
  const syncEvent = event as SWPeriodicSyncEvent;
  if (syncEvent.tag === REMINDER_TAG) {
    syncEvent.waitUntil(checkAndNotifyDueReminder());
  }
});

sw.addEventListener('message', (event) => {
  const msgEvent = event as MessageEvent<{
    type?: string;
    record?: ReminderScheduleRecord;
    triggerAtMs?: number;
  }>;
  const data = msgEvent.data;
  if (!data || !data.type) return;

  if (data.type === 'CHECK_REMINDER') {
    void checkAndNotifyDueReminder();
  } else if (data.type === 'SHOW_TEST_NOTIFICATION' && data.record) {
    void showReminderOSNotification(data.record, true);
  } else if (data.type === 'SHOW_DUE_NOTIFICATION' && data.record) {
    void showReminderOSNotification(data.record, false);
  } else if (
    data.type === 'SCHEDULE_REMINDER_TRIGGER' &&
    data.record &&
    typeof data.triggerAtMs === 'number'
  ) {
    void scheduleTriggerIfSupported(data.record, data.triggerAtMs);
  }
});

sw.addEventListener('notificationclick', (event) => {
  const notifEvent = event as SWNotificationEvent;
  notifEvent.notification.close();

  const notifData = notifEvent.notification.data ?? {};

  if (notifEvent.action === 'snooze-15') {
    notifEvent.waitUntil(
      (async () => {
        const record = await readReminderFromIDB();
        if (record) {
          await writeReminderToIDB({
            ...record,
            snoozeUntil: Date.now() + 15 * 60 * 1000,
          });
        }
      })()
    );
    return;
  }

  const targetUrl =
    notifData.url ??
    `/?reminder=1&playTilawah=${notifData.playTilawah === false ? '0' : '1'}`;

  notifEvent.waitUntil(
    (async () => {
      const windowClients = await sw.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      for (const client of windowClients) {
        if (client.url.startsWith(sw.location.origin)) {
          await client.focus();
          client.postMessage({
            type: 'NOTIFICATION_CLICKED',
            playTilawah: notifData.playTilawah !== false,
            time: notifData.time,
            message: notifData.message,
          });
          return;
        }
      }

      await sw.clients.openWindow(targetUrl);
    })()
  );
});
