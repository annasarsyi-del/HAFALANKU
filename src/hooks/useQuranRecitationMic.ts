import { useCallback, useEffect, useRef, useState } from 'react';
import {
  advanceRecitationCursor,
  extractUnseenRollingWords,
  tokenizeSpokenArabic,
  type RecitationWordToken,
} from '../lib/quranRecitationMatcher';
import { OfflineAudioCapture } from '../lib/offlineAudioCapture';
import {
  offlineQuranAsrManager,
  type OfflineAsrSnapshot,
} from '../lib/offlineQuranAsrManager';

export type RecitationMicStatus =
  | 'idle'
  | 'preparing'
  | 'listening'
  | 'unsupported'
  | 'error';

export type RecitationEngineKind = 'offline_quran' | 'online_browser';

export type RecitationMicErrorCode =
  | 'unsupported'
  | 'permission_denied'
  | 'no_mic'
  | 'network'
  | 'generic'
  | null;

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onsoundend: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function hasMediaDevicesMic(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices) &&
    typeof navigator.mediaDevices.getUserMedia === 'function' &&
    typeof Worker !== 'undefined'
  );
}

export interface UseQuranRecitationMicOptions {
  tokens: RecitationWordToken[];
  pageSignature: string;
  isOnline: boolean;
  onPageCompleted?: () => void;
  onWillStartListening?: () => void;
}

export interface UseQuranRecitationMicReturn {
  isSupported: boolean;
  status: RecitationMicStatus;
  errorCode: RecitationMicErrorCode;
  isListening: boolean;
  isPreparing: boolean;
  isSpeechActive: boolean;
  activeEngine: RecitationEngineKind;
  offlineAsr: OfflineAsrSnapshot;
  recitedStartIndex: number;
  cursorIndex: number;
  matchedCount: number;
  totalWords: number;
  lastTranscript: string;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  resetPageProgress: () => void;
  jumpToWordKey: (wordKey: string) => void;
  peekNextWord: () => void;
}

export function useQuranRecitationMic({
  tokens,
  pageSignature,
  isOnline,
  onPageCompleted,
  onWillStartListening,
}: UseQuranRecitationMicOptions): UseQuranRecitationMicReturn {
  const hasWebSpeech = getSpeechRecognitionCtor() !== null;
  const hasOfflineCapableMic = hasMediaDevicesMic();
  const isSupported = hasWebSpeech || hasOfflineCapableMic;

  const [offlineAsr, setOfflineAsr] = useState<OfflineAsrSnapshot>(() =>
    offlineQuranAsrManager.getSnapshot()
  );
  const [status, setStatus] = useState<RecitationMicStatus>(
    isSupported ? 'idle' : 'unsupported'
  );
  const [errorCode, setErrorCode] = useState<RecitationMicErrorCode>(
    isSupported ? null : 'unsupported'
  );
  const [activeEngine, setActiveEngine] = useState<RecitationEngineKind>(() =>
    hasWebSpeech && isOnline ? 'online_browser' : 'offline_quran'
  );
  const [isSpeechActive, setIsSpeechActive] = useState(false);
  const [recitedStartIndex, setRecitedStartIndex] = useState(0);
  const [cursorIndex, setCursorIndex] = useState(0);
  const [lastTranscript, setLastTranscript] = useState('');

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const offlineCaptureRef = useRef<OfflineAudioCapture | null>(null);
  const wantListeningRef = useRef(false);
  const activeEngineRef = useRef<RecitationEngineKind>(activeEngine);
  const isOnlineRef = useRef(isOnline);
  const restartTimerRef = useRef<number | null>(null);
  const speechPulseTimerRef = useRef<number | null>(null);
  const pageCompleteFiredRef = useRef(false);
  const onlineNetworkRetriesRef = useRef(0);
  const onlineSessionStartedAtRef = useRef(0);
  const onlineGotResultInSessionRef = useRef(false);
  const consecutiveEmptyOnlineEndsRef = useRef(0);

  // Refs to prevent stale closures in worker / SpeechRecognition callbacks
  const tokensRef = useRef<RecitationWordToken[]>(tokens);
  const cursorRef = useRef<number>(cursorIndex);
  const recitedStartRef = useRef<number>(recitedStartIndex);
  const hasMatchedOnPageRef = useRef<boolean>(false);
  const onPageCompletedRef = useRef(onPageCompleted);
  const onWillStartListeningRef = useRef(onWillStartListening);

  // Per-utterance consumed word tracker for Web Speech API (prevents re-matching repeated words)
  const lastFinalResultIndexRef = useRef<number>(-1);
  const consumedByResultIndexRef = useRef<Map<number, number>>(new Map());
  // Rolling-window overlap deduplication for on-device Whisper ASR
  const lastOfflineWindowWordsRef = useRef<string[]>([]);

  // Late-bound engine launcher refs to avoid circular useCallback dependencies
  const launchOnlineRef = useRef<() => void>(() => undefined);
  const startOfflineRef = useRef<() => Promise<void>>(async () => undefined);

  useEffect(() => {
    tokensRef.current = tokens;
  }, [tokens]);

  useEffect(() => {
    cursorRef.current = cursorIndex;
  }, [cursorIndex]);

  useEffect(() => {
    recitedStartRef.current = recitedStartIndex;
  }, [recitedStartIndex]);

  useEffect(() => {
    isOnlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    activeEngineRef.current = activeEngine;
  }, [activeEngine]);

  useEffect(() => {
    onPageCompletedRef.current = onPageCompleted;
  }, [onPageCompleted]);

  useEffect(() => {
    onWillStartListeningRef.current = onWillStartListening;
  }, [onWillStartListening]);

  // Subscribe to local Quran ASR manager & check existing browser cache on mount
  useEffect(() => {
    const unsub = offlineQuranAsrManager.subscribe(setOfflineAsr);
    void offlineQuranAsrManager.verifyCachePresence();
    return unsub;
  }, []);

  const clearProgressState = useCallback(() => {
    cursorRef.current = 0;
    recitedStartRef.current = 0;
    hasMatchedOnPageRef.current = false;
    pageCompleteFiredRef.current = false;
    consumedByResultIndexRef.current.clear();
    lastOfflineWindowWordsRef.current = [];
    setRecitedStartIndex(0);
    setCursorIndex(0);
    setLastTranscript('');
    offlineQuranAsrManager.resetQueue();
  }, []);

  // Reset cursor when the visible Mushaf page(s) change
  useEffect(() => {
    clearProgressState();
  }, [pageSignature, clearProgressState]);

  const pulseSpeechActivity = useCallback(() => {
    setIsSpeechActive(true);
    if (speechPulseTimerRef.current !== null) {
      window.clearTimeout(speechPulseTimerRef.current);
    }
    speechPulseTimerRef.current = window.setTimeout(() => {
      setIsSpeechActive(false);
      speechPulseTimerRef.current = null;
    }, 950);
  }, []);

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const stopOnlineRecognition = useCallback(() => {
    clearRestartTimer();
    const rec = recognitionRef.current;
    if (rec) {
      rec.onstart = null;
      rec.onsoundstart = null;
      rec.onsoundend = null;
      rec.onspeechstart = null;
      rec.onspeechend = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        try {
          rec.abort();
        } catch {
          // Ignore stop errors
        }
      }
      recognitionRef.current = null;
    }
  }, [clearRestartTimer]);

  const stopOfflineCapture = useCallback(() => {
    if (offlineCaptureRef.current) {
      offlineCaptureRef.current.stop();
      offlineCaptureRef.current = null;
    }
    offlineQuranAsrManager.resetQueue();
  }, []);

  const stopAllCaptureEngines = useCallback(() => {
    stopOnlineRecognition();
    stopOfflineCapture();
    setIsSpeechActive(false);
  }, [stopOfflineCapture, stopOnlineRecognition]);

  const commitCursorAdvance = useCallback(
    (nextCursor: number, anchoredStartIndex: number | null) => {
      const activeTokens = tokensRef.current;
      if (anchoredStartIndex !== null && !hasMatchedOnPageRef.current) {
        recitedStartRef.current = anchoredStartIndex;
        setRecitedStartIndex(anchoredStartIndex);
      }
      hasMatchedOnPageRef.current = true;
      cursorRef.current = nextCursor;
      setCursorIndex(nextCursor);

      if (
        nextCursor >= activeTokens.length &&
        activeTokens.length > 0 &&
        !pageCompleteFiredRef.current
      ) {
        pageCompleteFiredRef.current = true;
        window.setTimeout(() => {
          onPageCompletedRef.current?.();
        }, 700);
      }
    },
    []
  );

  /**
   * Matches unseen spoken word alternatives from a single utterance/window against
   * the visible Mushaf page and returns how many spoken words were consumed.
   */
  const applySpokenWordLists = useCallback(
    (wordLists: string[][]): number => {
      const activeTokens = tokensRef.current;
      if (activeTokens.length === 0) return 0;

      let bestNextCursor = cursorRef.current;
      let bestAnchor: number | null = null;
      let bestConsumed = 0;
      let anyMatched = false;

      const allowPageAnchor = !hasMatchedOnPageRef.current;

      for (const words of wordLists) {
        if (words.length === 0) continue;
        const trimmedPrefix = words.length > 14 ? words.length - 14 : 0;
        const windowWords = trimmedPrefix > 0 ? words.slice(trimmedPrefix) : words;
        const res = advanceRecitationCursor(
          activeTokens,
          cursorRef.current,
          windowWords,
          { allowPageAnchor }
        );
        if (res.matchedAny && res.nextCursor > bestNextCursor) {
          bestNextCursor = res.nextCursor;
          bestAnchor = res.anchoredStartIndex;
          bestConsumed = trimmedPrefix + res.consumedSpokenCount;
          anyMatched = true;
        }
      }

      if (anyMatched && bestNextCursor > cursorRef.current) {
        commitCursorAdvance(bestNextCursor, bestAnchor);
        return bestConsumed;
      }
      return 0;
    },
    [commitCursorAdvance]
  );

  // Subscribe to on-device Whisper transcripts while local ASR engine is active
  useEffect(() => {
    return offlineQuranAsrManager.subscribeTranscripts((text) => {
      if (
        !wantListeningRef.current ||
        activeEngineRef.current !== 'offline_quran'
      ) {
        return;
      }
      const trimmed = text.trim();
      if (!trimmed) return;
      pulseSpeechActivity();

      const displayWords = trimmed.split(/\s+/);
      setLastTranscript(displayWords.slice(-6).join(' '));

      const normalizedWords = tokenizeSpokenArabic(trimmed);
      if (normalizedWords.length === 0) return;

      // Strip rolling 1.6s overlap so previously matched words never re-trigger phantom jumps
      const unseenWords = extractUnseenRollingWords(
        lastOfflineWindowWordsRef.current,
        normalizedWords
      );
      lastOfflineWindowWordsRef.current = normalizedWords.slice(-12);

      if (unseenWords.length > 0) {
        applySpokenWordLists([unseenWords]);
      }
    });
  }, [applySpokenWordLists, pulseSpeechActivity]);

  const startOfflineEngineSession = useCallback(async () => {
    if (!hasOfflineCapableMic) {
      wantListeningRef.current = false;
      setStatus('error');
      setErrorCode('no_mic');
      return;
    }

    stopAllCaptureEngines();
    activeEngineRef.current = 'offline_quran';
    setActiveEngine('offline_quran');
    setErrorCode(null);
    lastOfflineWindowWordsRef.current = [];

    const snap = offlineQuranAsrManager.getSnapshot();
    if (!snap.isWorkerWarm) {
      setStatus('preparing');
      const ok = await offlineQuranAsrManager.downloadAndWarmModel();
      if (!wantListeningRef.current) return;
      if (!ok) {
        // Fallback to browser speech if online and available
        if (isOnlineRef.current && getSpeechRecognitionCtor()) {
          launchOnlineRef.current();
          return;
        }
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode(isOnlineRef.current ? 'generic' : 'network');
        return;
      }
    }

    if (!wantListeningRef.current) return;

    const capture = new OfflineAudioCapture();
    offlineCaptureRef.current = capture;
    const started = await capture.start({
      onAudioWindow: (pcm16k) => {
        if (!wantListeningRef.current) return;
        offlineQuranAsrManager.transcribeWindow(pcm16k);
      },
      onSpeechActivity: (active) => {
        if (!wantListeningRef.current) return;
        if (active) {
          pulseSpeechActivity();
        }
      },
      onError: (code) => {
        wantListeningRef.current = false;
        stopOfflineCapture();
        setStatus('error');
        setErrorCode(code);
      },
    });

    if (started && wantListeningRef.current) {
      setStatus('listening');
      setErrorCode(null);
    }
  }, [
    hasOfflineCapableMic,
    pulseSpeechActivity,
    stopAllCaptureEngines,
    stopOfflineCapture,
  ]);

  const launchOnlineRecognitionSession = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      // Browser lacks Web Speech API (e.g. Firefox) -> seamlessly use local Whisper engine
      if (hasOfflineCapableMic) {
        void startOfflineRef.current();
        return;
      }
      setStatus('unsupported');
      setErrorCode('unsupported');
      wantListeningRef.current = false;
      return;
    }

    stopAllCaptureEngines();
    activeEngineRef.current = 'online_browser';
    setActiveEngine('online_browser');
    lastFinalResultIndexRef.current = -1;
    consumedByResultIndexRef.current.clear();

    const rec = new Ctor();
    rec.lang = 'ar-SA';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 3;

    rec.onstart = () => {
      if (!wantListeningRef.current) return;
      onlineNetworkRetriesRef.current = 0;
      onlineSessionStartedAtRef.current = Date.now();
      onlineGotResultInSessionRef.current = false;
      setStatus('listening');
      setErrorCode(null);
      // Silently pre-warm local ASR cache in background so offline use works automatically later
      offlineQuranAsrManager.warmCacheSilently();
    };

    rec.onspeechstart = () => {
      pulseSpeechActivity();
    };

    rec.onsoundstart = () => {
      pulseSpeechActivity();
    };

    rec.onresult = (event: SpeechRecognitionEventLike) => {
      if (!wantListeningRef.current) return;
      onlineGotResultInSessionRef.current = true;
      consecutiveEmptyOnlineEndsRef.current = 0;
      pulseSpeechActivity();

      const results = event.results;
      if (!results || results.length === 0) return;

      // iOS Safari / Chrome iOS WebKit frequently resets results array back to length 1
      // while keeping the same session object; reset trackers so subsequent speech is never dropped.
      if (results.length <= lastFinalResultIndexRef.current) {
        lastFinalResultIndexRef.current = -1;
        consumedByResultIndexRef.current.clear();
      }

      let latestDisplayTranscript = '';

      const startIdx = Math.max(
        event.resultIndex ?? 0,
        lastFinalResultIndexRef.current + 1
      );

      for (let r = startIdx; r < results.length; r++) {
        const result = results[r];
        if (!result || result.length === 0) continue;

        const primary = (result[0]?.transcript || '').trim();
        if (primary) {
          latestDisplayTranscript = primary;
        }

        const alreadyConsumed = consumedByResultIndexRef.current.get(r) ?? 0;
        const candidateWordLists: string[][] = [];

        for (let a = 0; a < Math.min(result.length, 3); a++) {
          const altText = (result[a]?.transcript || '').trim();
          if (!altText) continue;
          const fullWords = tokenizeSpokenArabic(altText);
          if (fullWords.length === 0) continue;
          // Feed ONLY newly spoken words in this utterance slot so already-matched
          // words cannot cause phantom jumps on repeated Qur'an words
          const sliceStart = Math.min(alreadyConsumed, fullWords.length);
          const deltaWords = fullWords.slice(sliceStart);
          if (deltaWords.length > 0) {
            candidateWordLists.push(deltaWords);
          }
        }

        if (candidateWordLists.length > 0) {
          const consumedDelta = applySpokenWordLists(candidateWordLists);
          if (consumedDelta > 0) {
            consumedByResultIndexRef.current.set(
              r,
              alreadyConsumed + consumedDelta
            );
          }
        }

        if (result.isFinal) {
          lastFinalResultIndexRef.current = r;
          consumedByResultIndexRef.current.delete(r);
        }
      }

      if (latestDisplayTranscript) {
        const displayWords = latestDisplayTranscript.trim().split(/\s+/);
        setLastTranscript(displayWords.slice(-6).join(' '));
      }
    };

    rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
      const err = event.error || '';
      if (err === 'no-speech' || err === 'aborted') {
        return;
      }
      if (err === 'service-not-allowed') {
        // Common on iOS Safari / Chrome iOS when Siri Dictation is disabled or blocked in iframes:
        // seamlessly switch to getUserMedia + local Whisper ASR instead of failing.
        if (hasOfflineCapableMic) {
          void startOfflineRef.current();
          return;
        }
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode('permission_denied');
        stopOnlineRecognition();
        return;
      }
      if (err === 'not-allowed') {
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode('permission_denied');
        stopOnlineRecognition();
        return;
      }
      if (err === 'audio-capture') {
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode('no_mic');
        stopOnlineRecognition();
        return;
      }
      if (err === 'network') {
        // Seamlessly switch to local Whisper engine if available on device or offline
        if (
          hasOfflineCapableMic &&
          (!isOnlineRef.current ||
            offlineQuranAsrManager.getSnapshot().isCachedOnDevice ||
            onlineNetworkRetriesRef.current >= 1)
        ) {
          void startOfflineRef.current();
          return;
        }
        // Transient Chrome Web Speech network blip while online -> retry once smoothly
        if (isOnlineRef.current && onlineNetworkRetriesRef.current < 1) {
          onlineNetworkRetriesRef.current += 1;
          stopOnlineRecognition();
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            if (wantListeningRef.current) {
              launchOnlineRef.current();
            }
          }, 400);
          return;
        }
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode('network');
        stopOnlineRecognition();
        return;
      }
      wantListeningRef.current = false;
      setStatus('error');
      setErrorCode('generic');
      stopOnlineRecognition();
    };

    rec.onend = () => {
      if (recognitionRef.current === rec) {
        recognitionRef.current = null;
      }
      if (
        wantListeningRef.current &&
        activeEngineRef.current === 'online_browser'
      ) {
        const sessionDurationMs = Date.now() - onlineSessionStartedAtRef.current;
        if (!onlineGotResultInSessionRef.current && sessionDurationMs < 1600) {
          consecutiveEmptyOnlineEndsRef.current += 1;
          if (consecutiveEmptyOnlineEndsRef.current >= 3 && hasOfflineCapableMic) {
            consecutiveEmptyOnlineEndsRef.current = 0;
            void startOfflineRef.current();
            return;
          }
        } else {
          consecutiveEmptyOnlineEndsRef.current = 0;
        }
        clearRestartTimer();
        restartTimerRef.current = window.setTimeout(() => {
          restartTimerRef.current = null;
          if (
            wantListeningRef.current &&
            activeEngineRef.current === 'online_browser'
          ) {
            launchOnlineRef.current();
          }
        }, 250);
      } else if (!wantListeningRef.current) {
        setIsSpeechActive(false);
        setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setStatus('listening');
      setErrorCode(null);
    } catch {
      if (hasOfflineCapableMic) {
        void startOfflineRef.current();
      } else {
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode('generic');
      }
    }
  }, [
    applySpokenWordLists,
    clearRestartTimer,
    hasOfflineCapableMic,
    pulseSpeechActivity,
    stopAllCaptureEngines,
    stopOnlineRecognition,
  ]);

  useEffect(() => {
    launchOnlineRef.current = launchOnlineRecognitionSession;
  }, [launchOnlineRecognitionSession]);

  useEffect(() => {
    startOfflineRef.current = startOfflineEngineSession;
  }, [startOfflineEngineSession]);

  // Seamless automatic failover if network drops mid-recitation
  useEffect(() => {
    if (
      !isOnline &&
      wantListeningRef.current &&
      activeEngineRef.current === 'online_browser'
    ) {
      if (hasOfflineCapableMic) {
        void startOfflineRef.current();
      } else {
        wantListeningRef.current = false;
        stopAllCaptureEngines();
        setStatus('error');
        setErrorCode('network');
      }
    }
  }, [isOnline, hasOfflineCapableMic, stopAllCaptureEngines]);

  const resolvePreferredEngine = useCallback((): RecitationEngineKind => {
    // 1. Offline -> always use on-device Whisper ASR
    if (!isOnlineRef.current) return 'offline_quran';
    // 2. Online with browser Web Speech API -> instant low-latency streaming recognition
    if (hasWebSpeech) return 'online_browser';
    // 3. Browser without Web Speech API (e.g. Firefox) -> on-device Whisper ASR
    return 'offline_quran';
  }, [hasWebSpeech]);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setStatus('unsupported');
      setErrorCode('unsupported');
      return;
    }

    const engine = resolvePreferredEngine();
    onWillStartListeningRef.current?.();
    wantListeningRef.current = true;
    onlineNetworkRetriesRef.current = 0;
    consecutiveEmptyOnlineEndsRef.current = 0;
    setErrorCode(null);

    if (engine === 'offline_quran') {
      void startOfflineRef.current();
    } else {
      launchOnlineRef.current();
    }
  }, [isSupported, resolvePreferredEngine]);

  const stopListening = useCallback(() => {
    wantListeningRef.current = false;
    stopAllCaptureEngines();
    clearProgressState();
    setErrorCode(null);
    setStatus(isSupported ? 'idle' : 'unsupported');
  }, [clearProgressState, isSupported, stopAllCaptureEngines]);

  const toggleListening = useCallback(() => {
    if (
      wantListeningRef.current ||
      status === 'listening' ||
      status === 'preparing'
    ) {
      stopListening();
    } else {
      startListening();
    }
  }, [startListening, status, stopListening]);

  const resetPageProgress = useCallback(() => {
    clearProgressState();
  }, [clearProgressState]);

  const jumpToWordKey = useCallback((wordKey: string) => {
    const idx = tokensRef.current.findIndex((tok) => tok.key === wordKey);
    if (idx < 0) return;
    recitedStartRef.current = idx;
    cursorRef.current = idx;
    hasMatchedOnPageRef.current = true;
    pageCompleteFiredRef.current = false;
    consumedByResultIndexRef.current.clear();
    lastOfflineWindowWordsRef.current = [];
    setRecitedStartIndex(idx);
    setCursorIndex(idx);
    offlineQuranAsrManager.resetQueue();
  }, []);

  const peekNextWord = useCallback(() => {
    const activeTokens = tokensRef.current;
    if (cursorRef.current >= activeTokens.length) return;
    const next = cursorRef.current + 1;
    commitCursorAdvance(next, null);
  }, [commitCursorAdvance]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      wantListeningRef.current = false;
      stopAllCaptureEngines();
      if (speechPulseTimerRef.current !== null) {
        window.clearTimeout(speechPulseTimerRef.current);
      }
    };
  }, [stopAllCaptureEngines]);

  const matchedCount = Math.max(
    0,
    Math.min(cursorIndex, tokens.length) -
      Math.min(recitedStartIndex, tokens.length)
  );

  return {
    isSupported,
    status,
    errorCode,
    isListening: status === 'listening',
    isPreparing: status === 'preparing',
    isSpeechActive,
    activeEngine,
    offlineAsr,
    recitedStartIndex,
    cursorIndex,
    matchedCount,
    totalWords: tokens.length,
    lastTranscript,
    startListening,
    stopListening,
    toggleListening,
    resetPageProgress,
    jumpToWordKey,
    peekNextWord,
  };
}
