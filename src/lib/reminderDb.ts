export interface ReminderLocaleInfo {
  dueTitle: string;
  testTitle: string;
  openApp: string;
  openWithAudio: string;
  snooze: string;
}

export interface ReminderScheduleRecord {
  enabled: boolean;
  time: string; // "HH:mm"
  message: string;
  playTilawah: boolean;
  lastTriggeredDate: string | null; // "YYYY-MM-DD"
  snoozeUntil: number | null; // Epoch ms
  locale?: ReminderLocaleInfo;
}

const DB_NAME = 'hafalanku-reminder-db';
const DB_VERSION = 1;
const STORE_NAME = 'schedules';
const ACTIVE_KEY = 'active';

export function getTodayDateStr(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseTimeMinutes(timeStr: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeStr.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function getNextScheduleTimestamp(
  timeStr: string,
  deferToTomorrow: boolean
): number | null {
  const mins = parseTimeMinutes(timeStr);
  if (mins === null) return null;
  const target = new Date();
  target.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  if (deferToTomorrow || target.getTime() <= Date.now()) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

function openReminderDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IDB'));
  });
}

export async function readReminderFromIDB(): Promise<ReminderScheduleRecord | null> {
  try {
    const db = await openReminderDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(ACTIVE_KEY);
      req.onsuccess = () => {
        resolve((req.result as ReminderScheduleRecord | undefined) ?? null);
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function writeReminderToIDB(
  record: ReminderScheduleRecord
): Promise<void> {
  try {
    const db = await openReminderDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record, ACTIVE_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore IDB errors in restricted private browsing modes
  }
}
