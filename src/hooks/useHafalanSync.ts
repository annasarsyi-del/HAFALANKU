import { useCallback, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { useLanguage } from '../i18n/LanguageContext';
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { PageProgress } from '../types/quran';

const GUEST_STORAGE_KEY = 'hafalanq_guest_progress_v1';
const USER_CACHE_PREFIX = 'hafalanq_cloud_cache_v1_';
const USER_PENDING_PREFIX = 'hafalanq_pending_sync_v1_';

interface PendingEntry {
  entry: PageProgress;
  seq: number;
  acked: boolean;
  ackedAt: number | null;
}

function normalizeAyahKeyList(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      /^\d{1,3}:\d{1,3}$/.test(item) &&
      !seen.has(item)
    ) {
      seen.add(item);
      result.push(item);
      if (result.length >= 50) break;
    }
  }
  return result;
}

function readLocalCache(key: string): Record<number, PageProgress> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, PageProgress>;
    const normalized: Record<number, PageProgress> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const p = Number(k);
      if (p >= 1 && p <= 604 && v) {
        const isFluent = Boolean(v.isFluent);
        const isMemorized = Boolean(v.isMemorized) || isFluent;
        const fluentAyahs = normalizeAyahKeyList(v.fluentAyahs);
        let memorizedAyahs = normalizeAyahKeyList(v.memorizedAyahs);
        if (fluentAyahs && fluentAyahs.length > 0 && memorizedAyahs) {
          const mergedMem = new Set(memorizedAyahs);
          for (const item of fluentAyahs) {
            if (mergedMem.size >= 50) break;
            mergedMem.add(item);
          }
          memorizedAyahs = Array.from(mergedMem);
        }
        normalized[p] = {
          pageNumber: p,
          isMemorized,
          isFluent,
          notes: typeof v.notes === 'string' ? v.notes.slice(0, 1000) : '',
          memorizedAyahs,
          fluentAyahs,
          rawKeys: Array.isArray(v.rawKeys) ? v.rawKeys : undefined,
        };
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

function writeLocalCache(key: string, data: Record<number, PageProgress>) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function readPendingEntries(uid: string): Record<number, PendingEntry> {
  const cached = readLocalCache(`${USER_PENDING_PREFIX}${uid}`);
  const result: Record<number, PendingEntry> = {};
  for (const [k, entry] of Object.entries(cached)) {
    const pageNum = Number(k);
    result[pageNum] = {
      entry,
      seq: 0,
      acked: false,
      ackedAt: null,
    };
  }
  return result;
}

function writePendingEntries(
  uid: string,
  pendingMap: Record<number, PendingEntry>
) {
  const plain: Record<number, PageProgress> = {};
  for (const [k, pending] of Object.entries(pendingMap)) {
    if (!pending.acked) {
      plain[Number(k)] = pending.entry;
    }
  }
  try {
    if (Object.keys(plain).length === 0) {
      localStorage.removeItem(`${USER_PENDING_PREFIX}${uid}`);
    } else {
      localStorage.setItem(`${USER_PENDING_PREFIX}${uid}`, JSON.stringify(plain));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function extractUpdatedMillis(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (
    val &&
    typeof val === 'object' &&
    typeof (val as { toMillis?: unknown }).toMillis === 'function'
  ) {
    try {
      return (val as { toMillis: () => number }).toMillis();
    } catch {
      return 0;
    }
  }
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

function ayahListsEqual(a?: string[], b?: string[]): boolean {
  if (a === undefined && b === undefined) return true;
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function entriesMatch(a: PageProgress, b: PageProgress): boolean {
  return (
    a.isMemorized === b.isMemorized &&
    a.isFluent === b.isFluent &&
    a.notes === b.notes &&
    ayahListsEqual(a.memorizedAyahs, b.memorizedAyahs) &&
    ayahListsEqual(a.fluentAyahs, b.fluentAyahs)
  );
}

function buildFirestorePayload(
  uid: string,
  entry: PageProgress
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    userId: uid,
    pageNumber: entry.pageNumber,
    isMemorized: entry.isMemorized,
    isFluent: entry.isFluent,
    notes: entry.notes,
    updatedAt: serverTimestamp(),
  };

  if (entry.memorizedAyahs !== undefined) {
    payload.memorizedAyahs = entry.memorizedAyahs;
  }
  if (entry.fluentAyahs !== undefined) {
    payload.fluentAyahs = entry.fluentAyahs;
  }

  // Preserve Android alias fields if the document already uses them
  const rawKeys = entry.rawKeys ?? [];
  if (rawKeys.includes('memorized')) payload.memorized = entry.isMemorized;
  if (rawKeys.includes('hafal')) payload.hafal = entry.isMemorized;
  if (rawKeys.includes('fluent')) payload.fluent = entry.isFluent;
  if (rawKeys.includes('lancar')) payload.lancar = entry.isFluent;
  if (rawKeys.includes('note')) payload.note = entry.notes;
  if (rawKeys.includes('catatan')) payload.catatan = entry.notes;
  if (rawKeys.includes('page')) payload.page = entry.pageNumber;

  return payload;
}

function normalizeDocData(
  docId: string,
  data: Record<string, unknown>
): PageProgress | null {
  const numMatch = docId.match(/(\d+)/);
  const pageNum = Number(
    data.pageNumber ?? data.page ?? (numMatch ? numMatch[1] : NaN)
  );
  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 604) {
    return null;
  }

  const isFluent = Boolean(
    data.isFluent ?? data.fluent ?? data.lancar ?? false
  );
  const isMemorized =
    Boolean(data.isMemorized ?? data.memorized ?? data.hafal ?? false) ||
    isFluent;
  const rawNotes = data.notes ?? data.note ?? data.catatan ?? '';
  const notes = typeof rawNotes === 'string' ? rawNotes.slice(0, 1000) : '';
  const fluentAyahs = normalizeAyahKeyList(data.fluentAyahs);
  let memorizedAyahs = normalizeAyahKeyList(data.memorizedAyahs);
  if (fluentAyahs && fluentAyahs.length > 0 && memorizedAyahs) {
    const mergedMem = new Set(memorizedAyahs);
    for (const item of fluentAyahs) {
      if (mergedMem.size >= 50) break;
      mergedMem.add(item);
    }
    memorizedAyahs = Array.from(mergedMem);
  }

  return {
    pageNumber: pageNum,
    isMemorized,
    isFluent,
    notes,
    memorizedAyahs,
    fluentAyahs,
    updatedAt: data.updatedAt,
    rawKeys: Object.keys(data),
  };
}

export function useHafalanSync() {
  const { t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<number, PageProgress>>(
    () => readLocalCache(GUEST_STORAGE_KEY)
  );

  const progressMapRef = useRef<Record<number, PageProgress>>(progressMap);
  const pendingLocalRef = useRef<Record<number, PendingEntry>>({});
  const activeUidRef = useRef<string | null>(null);
  const seqRef = useRef<number>(0);

  useEffect(() => {
    progressMapRef.current = progressMap;
  }, [progressMap]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      const nextUid = nextUser?.uid ?? null;
      const uidChanged = activeUidRef.current !== nextUid;
      activeUidRef.current = nextUid;

      setUser(nextUser);
      setAuthReady(true);

      if (!uidChanged) {
        return;
      }

      setErrorMessage(null);
      if (!nextUser) {
        pendingLocalRef.current = {};
        const guest = readLocalCache(GUEST_STORAGE_KEY);
        progressMapRef.current = guest;
        setProgressMap(guest);
        setSyncLoading(false);
      } else {
        const cached = readLocalCache(`${USER_CACHE_PREFIX}${nextUser.uid}`);
        const pending = readPendingEntries(nextUser.uid);
        pendingLocalRef.current = pending;
        const merged: Record<number, PageProgress> = { ...cached };
        for (const [pageKey, pEntry] of Object.entries(pending)) {
          merged[Number(pageKey)] = pEntry.entry;
        }
        progressMapRef.current = merged;
        setProgressMap(merged);
      }
    });
    return () => unsubscribe();
  }, []);

  const userUid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !userUid) return;

    setSyncLoading(true);
    setErrorMessage(null);
    const pagesPath = `users/${userUid}/pages`;
    const pagesRef = collection(db, 'users', userUid, 'pages');

    const flushPendingEntries = () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      const pendingEntries = Object.entries(pendingLocalRef.current);
      for (const [pageKey, pendingItem] of pendingEntries) {
        if (!pendingItem.acked) {
          const pageNum = Number(pageKey);
          const retrySeq = ++seqRef.current;
          pendingItem.seq = retrySeq;
          const docRef = doc(db, 'users', userUid, 'pages', String(pageNum));
          const payload = buildFirestorePayload(userUid, pendingItem.entry);
          void setDoc(docRef, payload, { merge: true })
            .then(() => {
              const currentPending = pendingLocalRef.current[pageNum];
              if (currentPending && currentPending.seq === retrySeq) {
                currentPending.acked = true;
                currentPending.ackedAt = Date.now();
                writePendingEntries(userUid, pendingLocalRef.current);
              }
            })
            .catch(() => {
              // Keep in pending queue for next retry
            });
        }
      }
    };

    // Flush any pending unsynced writes persisted from a previous offline session
    flushPendingEntries();
    window.addEventListener('online', flushPendingEntries);

    const unsubscribe = onSnapshot(
      pagesRef,
      (snapshot) => {
        const bestDocs: Record<
          number,
          { isCanonical: boolean; updatedMs: number; entry: PageProgress }
        > = {};

        snapshot.forEach((docSnap) => {
          const raw = docSnap.data() as Record<string, unknown>;
          const normalized = normalizeDocData(docSnap.id, raw);
          if (!normalized) return;

          const isCanonical = docSnap.id === String(normalized.pageNumber);
          const updatedMs = extractUpdatedMillis(raw.updatedAt);
          const prev = bestDocs[normalized.pageNumber];

          if (!prev) {
            bestDocs[normalized.pageNumber] = {
              isCanonical,
              updatedMs,
              entry: normalized,
            };
            return;
          }

          const shouldReplace =
            (isCanonical &&
              !prev.isCanonical &&
              (updatedMs >= prev.updatedMs ||
                prev.updatedMs === 0 ||
                updatedMs === 0)) ||
            (isCanonical === prev.isCanonical && updatedMs >= prev.updatedMs) ||
            (!isCanonical &&
              prev.isCanonical &&
              updatedMs > prev.updatedMs &&
              prev.updatedMs > 0);

          if (shouldReplace) {
            bestDocs[normalized.pageNumber] = {
              isCanonical,
              updatedMs,
              entry: normalized,
            };
          }
        });

        const nextMap: Record<number, PageProgress> = {};
        for (const [pageKey, item] of Object.entries(bestDocs)) {
          nextMap[Number(pageKey)] = item.entry;
        }

        const now = Date.now();
        let pendingChanged = false;
        for (const [pageKey, pendingItem] of Object.entries(
          pendingLocalRef.current
        )) {
          const pageNum = Number(pageKey);
          const serverEntry = nextMap[pageNum];
          const confirmedByServer =
            pendingItem.acked &&
            !snapshot.metadata.hasPendingWrites &&
            ((serverEntry && entriesMatch(serverEntry, pendingItem.entry)) ||
              (pendingItem.ackedAt !== null && now - pendingItem.ackedAt > 5000));

          if (confirmedByServer) {
            delete pendingLocalRef.current[pageNum];
            pendingChanged = true;
          } else {
            nextMap[pageNum] = {
              ...pendingItem.entry,
              rawKeys: serverEntry?.rawKeys ?? pendingItem.entry.rawKeys,
            };
          }
        }

        if (pendingChanged) {
          writePendingEntries(userUid, pendingLocalRef.current);
        }

        progressMapRef.current = nextMap;
        setProgressMap(nextMap);
        writeLocalCache(`${USER_CACHE_PREFIX}${userUid}`, nextMap);
        setSyncLoading(false);
      },
      (error) => {
        setSyncLoading(false);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          return;
        }
        const msg = error instanceof Error ? error.message : String(error);
        if (msg.includes('Quota exceeded')) {
          setErrorMessage(tRef.current.misc.quotaSyncError);
        } else {
          setErrorMessage(tRef.current.misc.syncError);
        }
        try {
          handleFirestoreError(error, OperationType.GET, pagesPath);
        } catch {
          // Structured error already logged by handleFirestoreError
        }
      }
    );

    return () => {
      window.removeEventListener('online', flushPendingEntries);
      unsubscribe();
    };
  }, [authReady, userUid]);

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setErrorMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-blocked') {
        setErrorMessage(tRef.current.auth.popupBlocked);
      } else if (
        code !== 'auth/popup-closed-by-user' &&
        code !== 'auth/cancelled-popup-request'
      ) {
        setErrorMessage(tRef.current.auth.signInError);
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setErrorMessage(null);
    try {
      await signOut(auth);
    } catch {
      setErrorMessage(tRef.current.auth.signOutError);
    }
  }, []);

  const savePageProgress = useCallback(
    async (
      pageNumber: number,
      updates: Partial<
        Pick<
          PageProgress,
          'isMemorized' | 'isFluent' | 'notes' | 'memorizedAyahs' | 'fluentAyahs'
        >
      >
    ): Promise<boolean> => {
      if (pageNumber < 1 || pageNumber > 604) return false;

      const activeUser = auth.currentUser ?? user;
      const current = progressMapRef.current[pageNumber] ?? {
        pageNumber,
        isMemorized: false,
        isFluent: false,
        notes: '',
      };

      const sanitizedNotes =
        updates.notes !== undefined
          ? updates.notes.slice(0, 1000)
          : current.notes.slice(0, 1000);

      let nextMemorizedAyahs =
        updates.memorizedAyahs !== undefined
          ? normalizeAyahKeyList(updates.memorizedAyahs) ?? []
          : current.memorizedAyahs;

      let nextFluentAyahs =
        updates.fluentAyahs !== undefined
          ? normalizeAyahKeyList(updates.fluentAyahs) ?? []
          : current.fluentAyahs;

      let nextIsMemorized =
        updates.isMemorized !== undefined
          ? updates.isMemorized
          : current.isMemorized;

      let nextIsFluent =
        updates.isFluent !== undefined ? updates.isFluent : current.isFluent;

      if (updates.isFluent === true) {
        nextIsMemorized = true;
      }
      if (updates.isMemorized === false && updates.isFluent === undefined) {
        nextIsFluent = false;
        if (nextFluentAyahs !== undefined) {
          nextFluentAyahs = [];
        }
      }
      if (nextIsFluent && !nextIsMemorized) {
        nextIsMemorized = true;
      }

      if (
        updates.fluentAyahs !== undefined &&
        nextFluentAyahs &&
        nextFluentAyahs.length > 0 &&
        nextMemorizedAyahs !== undefined
      ) {
        const mergedMem = new Set(nextMemorizedAyahs);
        for (const item of nextFluentAyahs) {
          if (mergedMem.size >= 50) break;
          mergedMem.add(item);
        }
        nextMemorizedAyahs = Array.from(mergedMem);
      }

      if (
        updates.memorizedAyahs !== undefined &&
        updates.fluentAyahs === undefined &&
        nextFluentAyahs !== undefined
      ) {
        const memSet = new Set(nextMemorizedAyahs ?? []);
        nextFluentAyahs = nextFluentAyahs.filter((item) => memSet.has(item));
      }

      const nextEntry: PageProgress = {
        pageNumber,
        isMemorized: nextIsMemorized,
        isFluent: nextIsFluent,
        notes: sanitizedNotes,
        memorizedAyahs: nextMemorizedAyahs,
        fluentAyahs: nextFluentAyahs,
        rawKeys: current.rawKeys,
      };

      const updatedMap: Record<number, PageProgress> = {
        ...progressMapRef.current,
        [pageNumber]: nextEntry,
      };
      progressMapRef.current = updatedMap;

      const seq = ++seqRef.current;

      if (activeUser) {
        pendingLocalRef.current[pageNumber] = {
          entry: nextEntry,
          seq,
          acked: false,
          ackedAt: null,
        };
        writeLocalCache(`${USER_CACHE_PREFIX}${activeUser.uid}`, updatedMap);
        writePendingEntries(activeUser.uid, pendingLocalRef.current);
      } else {
        writeLocalCache(GUEST_STORAGE_KEY, updatedMap);
      }

      // Optimistic local state update for responsive UI
      setProgressMap(updatedMap);

      if (!activeUser) {
        return true;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return true;
      }

      const docPath = `users/${activeUser.uid}/pages/${pageNumber}`;
      const docRef = doc(db, 'users', activeUser.uid, 'pages', String(pageNumber));
      const payload = buildFirestorePayload(activeUser.uid, nextEntry);

      try {
        await setDoc(docRef, payload, { merge: true });
        const pendingItem = pendingLocalRef.current[pageNumber];
        if (pendingItem && pendingItem.seq === seq) {
          pendingItem.acked = true;
          pendingItem.ackedAt = Date.now();
          writePendingEntries(activeUser.uid, pendingLocalRef.current);
        }
        return true;
      } catch (error) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          return true;
        }
        const msg = error instanceof Error ? error.message : String(error);
        if (msg.includes('Quota exceeded')) {
          setErrorMessage(tRef.current.misc.quotaWriteError);
        } else {
          setErrorMessage(tRef.current.misc.writeError);
        }
        try {
          handleFirestoreError(error, OperationType.WRITE, docPath);
        } catch {
          // Structured error already logged by handleFirestoreError
        }
        return false;
      }
    },
    [user]
  );

  const clearError = useCallback(() => setErrorMessage(null), []);

  return {
    user,
    authReady,
    authLoading,
    syncLoading,
    errorMessage,
    clearError,
    progressMap,
    signInWithGoogle,
    signOutUser,
    savePageProgress,
  };
}
