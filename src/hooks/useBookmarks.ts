import { useCallback, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { useLanguage } from '../i18n/LanguageContext';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

const GUEST_BOOKMARKS_KEY = 'hafalanq_guest_bookmarks_v1';
const USER_BOOKMARKS_CACHE_PREFIX = 'hafalanq_bookmarks_cache_v1_';
const USER_BOOKMARKS_PENDING_PREFIX = 'hafalanq_bookmarks_pending_v1_';

type PendingBookmarkOp = 'add' | 'remove';

function readBookmarkCache(key: string): Set<number> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const valid = new Set<number>();
    for (const item of parsed) {
      const p = Number(item);
      if (Number.isInteger(p) && p >= 1 && p <= 604) {
        valid.add(p);
      }
    }
    return valid;
  } catch {
    return new Set();
  }
}

function writeBookmarkCache(key: string, pages: Set<number>) {
  try {
    const sorted = Array.from(pages).sort((a, b) => a - b);
    localStorage.setItem(key, JSON.stringify(sorted));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function readPendingBookmarkOps(uid: string): Record<number, PendingBookmarkOp> {
  try {
    const raw = localStorage.getItem(`${USER_BOOKMARKS_PENDING_PREFIX}${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const valid: Record<number, PendingBookmarkOp> = {};
    for (const [k, op] of Object.entries(parsed)) {
      const pageNum = Number(k);
      if (
        Number.isInteger(pageNum) &&
        pageNum >= 1 &&
        pageNum <= 604 &&
        (op === 'add' || op === 'remove')
      ) {
        valid[pageNum] = op;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function writePendingBookmarkOps(
  uid: string,
  ops: Record<number, PendingBookmarkOp>
) {
  try {
    if (Object.keys(ops).length === 0) {
      localStorage.removeItem(`${USER_BOOKMARKS_PENDING_PREFIX}${uid}`);
    } else {
      localStorage.setItem(
        `${USER_BOOKMARKS_PENDING_PREFIX}${uid}`,
        JSON.stringify(ops)
      );
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface UseBookmarksOptions {
  onError?: (message: string) => void;
}

export function useBookmarks(
  userUid: string | null,
  authReady: boolean,
  options?: UseBookmarksOptions
) {
  const { t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;
  const onErrorRef = useRef(options?.onError);
  onErrorRef.current = options?.onError;

  const [bookmarkedPages, setBookmarkedPages] = useState<Set<number>>(() =>
    readBookmarkCache(GUEST_BOOKMARKS_KEY)
  );
  const [bookmarksLoading, setBookmarksLoading] = useState(false);

  const bookmarkedRef = useRef<Set<number>>(bookmarkedPages);
  const pendingOpsRef = useRef<Record<number, PendingBookmarkOp>>({});
  const activeUidRef = useRef<string | null>(null);
  const inFlightRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    bookmarkedRef.current = bookmarkedPages;
  }, [bookmarkedPages]);

  const flushPendingBookmarks = useCallback(async (uid: string) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const entries = Object.entries(pendingOpsRef.current);
    if (entries.length === 0) return;

    for (const [k, op] of entries) {
      const pageNumber = Number(k);
      if (inFlightRef.current.has(pageNumber)) continue;
      inFlightRef.current.add(pageNumber);

      const docId = `${uid}_${pageNumber}`;
      const docRef = doc(db, 'bookmarks', docId);
      try {
        if (op === 'remove') {
          await deleteDoc(docRef);
        } else {
          await setDoc(docRef, {
            userId: uid,
            pageNumber,
            createdAt: serverTimestamp(),
          });
        }
        if (pendingOpsRef.current[pageNumber] === op) {
          delete pendingOpsRef.current[pageNumber];
          writePendingBookmarkOps(uid, pendingOpsRef.current);
        }
      } catch {
        // Keep in pending queue until connectivity restores
      } finally {
        inFlightRef.current.delete(pageNumber);
      }
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;

    const uidChanged = activeUidRef.current !== userUid;
    activeUidRef.current = userUid;

    if (!userUid) {
      pendingOpsRef.current = {};
      if (uidChanged) {
        const guest = readBookmarkCache(GUEST_BOOKMARKS_KEY);
        bookmarkedRef.current = guest;
        setBookmarkedPages(guest);
      }
      setBookmarksLoading(false);
      return;
    }

    if (uidChanged) {
      const cached = readBookmarkCache(
        `${USER_BOOKMARKS_CACHE_PREFIX}${userUid}`
      );
      const pending = readPendingBookmarkOps(userUid);
      pendingOpsRef.current = pending;
      const merged = new Set(cached);
      for (const [k, op] of Object.entries(pending)) {
        const p = Number(k);
        if (op === 'add') merged.add(p);
        else merged.delete(p);
      }
      bookmarkedRef.current = merged;
      setBookmarkedPages(merged);
    }

    void flushPendingBookmarks(userUid);

    const handleOnline = () => {
      void flushPendingBookmarks(userUid);
    };
    window.addEventListener('online', handleOnline);

    setBookmarksLoading(true);
    const bookmarksQuery = query(
      collection(db, 'bookmarks'),
      where('userId', '==', userUid)
    );

    const unsubscribe = onSnapshot(
      bookmarksQuery,
      (snapshot) => {
        const nextSet = new Set<number>();
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Record<string, unknown>;
          const pageNum = Number(data.pageNumber);
          if (Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= 604) {
            nextSet.add(pageNum);
          }
        });

        // Overlay any offline-queued bookmark toggles until synced to server
        let pendingChanged = false;
        for (const [k, op] of Object.entries(pendingOpsRef.current)) {
          const p = Number(k);
          const serverHas = nextSet.has(p);
          if (
            !snapshot.metadata.hasPendingWrites &&
            ((op === 'add' && serverHas) || (op === 'remove' && !serverHas))
          ) {
            delete pendingOpsRef.current[p];
            pendingChanged = true;
          } else if (op === 'add') {
            nextSet.add(p);
          } else {
            nextSet.delete(p);
          }
        }
        if (pendingChanged) {
          writePendingBookmarkOps(userUid, pendingOpsRef.current);
        }

        bookmarkedRef.current = nextSet;
        setBookmarkedPages(nextSet);
        writeBookmarkCache(`${USER_BOOKMARKS_CACHE_PREFIX}${userUid}`, nextSet);
        setBookmarksLoading(false);
      },
      (error) => {
        setBookmarksLoading(false);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          return;
        }
        const msg = error instanceof Error ? error.message : String(error);
        if (msg.includes('Quota exceeded')) {
          onErrorRef.current?.(tRef.current.misc.quotaSyncError);
        } else {
          onErrorRef.current?.(tRef.current.misc.syncError);
        }
        try {
          handleFirestoreError(error, OperationType.LIST, 'bookmarks');
        } catch {
          // Structured error already logged by handleFirestoreError
        }
      }
    );

    return () => {
      window.removeEventListener('online', handleOnline);
      unsubscribe();
    };
  }, [authReady, userUid, flushPendingBookmarks]);

  const toggleBookmark = useCallback(
    async (pageNumber: number): Promise<boolean> => {
      if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 604) {
        return false;
      }

      const wasBookmarked = bookmarkedRef.current.has(pageNumber);
      const nextSet = new Set(bookmarkedRef.current);
      if (wasBookmarked) {
        nextSet.delete(pageNumber);
      } else {
        nextSet.add(pageNumber);
      }

      const activeUser = auth.currentUser;
      const uid = activeUser?.uid ?? userUid;

      // Optimistic local state update
      bookmarkedRef.current = nextSet;
      setBookmarkedPages(nextSet);

      if (!uid) {
        writeBookmarkCache(GUEST_BOOKMARKS_KEY, nextSet);
        return true;
      }

      const op: PendingBookmarkOp = wasBookmarked ? 'remove' : 'add';
      pendingOpsRef.current[pageNumber] = op;
      writePendingBookmarkOps(uid, pendingOpsRef.current);
      writeBookmarkCache(`${USER_BOOKMARKS_CACHE_PREFIX}${uid}`, nextSet);

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return true;
      }

      if (inFlightRef.current.has(pageNumber)) {
        return true;
      }
      inFlightRef.current.add(pageNumber);

      const docId = `${uid}_${pageNumber}`;
      const docPath = `bookmarks/${docId}`;
      const docRef = doc(db, 'bookmarks', docId);

      try {
        if (wasBookmarked) {
          await deleteDoc(docRef);
        } else {
          await setDoc(docRef, {
            userId: uid,
            pageNumber,
            createdAt: serverTimestamp(),
          });
        }
        if (pendingOpsRef.current[pageNumber] === op) {
          delete pendingOpsRef.current[pageNumber];
          writePendingBookmarkOps(uid, pendingOpsRef.current);
        }
        return true;
      } catch (error) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          return true;
        }
        const msg = error instanceof Error ? error.message : String(error);
        if (msg.includes('Quota exceeded')) {
          onErrorRef.current?.(tRef.current.misc.quotaWriteError);
        } else {
          // Keep locally cached pending op so offline/transient failures never lose the user's bookmark
          onErrorRef.current?.(tRef.current.misc.writeError);
        }
        try {
          handleFirestoreError(
            error,
            wasBookmarked ? OperationType.DELETE : OperationType.CREATE,
            docPath
          );
        } catch {
          // Structured error already logged by handleFirestoreError
        }
        return false;
      } finally {
        inFlightRef.current.delete(pageNumber);
      }
    },
    [userUid]
  );

  return {
    bookmarkedPages,
    bookmarkCount: bookmarkedPages.size,
    bookmarksLoading,
    toggleBookmark,
  };
}
