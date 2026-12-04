import { useCallback, useEffect, useRef, useState } from 'react';
import {
  advanceRecitationCursor,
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
  | 'preparing_offline'
  | 'listening'
  | 'unsupported'
  | 'error';

export type RecitationEngineKind = 'offline_quran' | 'online_browser';

export type RecitationMicErrorCode =
  | 'unsupported'
  | 'permission_denied'
  | 'no_mic'
  | 'network'
  | 'offline_model_required'
  | 'model_load_failed'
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
  isPreparingOffline: boolean;
  isSpeechActive: boolean;
  activeEngine: RecitationEngineKind;
  offlineAsr: OfflineAsrSnapshot;
  cursorIndex: number;
  matchedCount: number;
  totalWords: number;
  lastTranscript: string;
  startListening: (forceEngine?: RecitationEngineKind) => void;
  stopListening: () => void;
  toggleListening: () => void;
  downloadOfflineModel: () => Promise<boolean>;
  switchEngine: (engine: RecitationEngineKind) => void;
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
    offlineQuranAsrManager.getSnapshot().isCachedOnDevice
      ? 'offline_quran'
      : 'online_browser'
  );
  const [isSpeechActive, setIsSpeechActive] = useState(false);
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

  // Refs to prevent stale closures in worker / SpeechRecognition callbacks
  const tokensRef = useRef<RecitationWordToken[]>(tokens);
  const cursorRef = useRef<number>(cursorIndex);
  const onPageCompletedRef = useRef(onPageCompleted);
  const onWillStartListeningRef = useRef(onWillStartListening);

  const lastFinalResultIndexRef = useRef<number>(-1);
  const lastInterimProcessedTextRef = useRef<string>('');

  useEffect(() => {
    tokensRef.current = tokens;
  }, [tokens]);

  useEffect(() => {
    cursorRef.current = cursorIndex;
  }, [cursorIndex]);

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

  // Subscribe to offline Quran ASR manager & verify browser cache on mount
  useEffect(() => {
    const unsub = offlineQuranAsrManager.subscribe(setOfflineAsr);
    void offlineQuranAsrManager.verifyCachePresence();
    return unsub;
  }, []);

  // Reset cursor when the visible Mushaf page(s) change
  useEffect(() => {
    setCursorIndex(0);
    cursorRef.current = 0;
    pageCompleteFiredRef.current = false;
    lastInterimProcessedTextRef.current = '';
    offlineQuranAsrManager.resetQueue();
  }, [pageSignature]);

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

  const applySpokenAlternatives = useCallback((alternatives: string[]) => {
    const activeTokens = tokensRef.current;
    if (activeTokens.length === 0) return;

    let bestNextCursor = cursorRef.current;
    let anyMatched = false;

    for (const alt of alternatives) {
      const words = tokenizeSpokenArabic(alt);
      if (words.length === 0) continue;
      // Trailing 12-word window balances full phrase context with strict local alignment
      const windowWords = words.length > 12 ? words.slice(-12) : words;
      const res = advanceRecitationCursor(
        activeTokens,
        cursorRef.current,
        windowWords
      );
      if (res.matchedAny && res.nextCursor > bestNextCursor) {
        bestNextCursor = res.nextCursor;
        anyMatched = true;
      }
    }

    if (anyMatched && bestNextCursor !== cursorRef.current) {
      cursorRef.current = bestNextCursor;
      setCursorIndex(bestNextCursor);

      if (
        bestNextCursor >= activeTokens.length &&
        activeTokens.length > 0 &&
        !pageCompleteFiredRef.current
      ) {
        pageCompleteFiredRef.current = true;
        window.setTimeout(() => {
          onPageCompletedRef.current?.();
        }, 700);
      }
    }
  }, []);

  // Subscribe to offline Whisper transcripts while offline engine is listening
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
      applySpokenAlternatives([trimmed]);
    });
  }, [applySpokenAlternatives, pulseSpeechActivity]);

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

    const snap = offlineQuranAsrManager.getSnapshot();
    if (!snap.isWorkerWarm) {
      if (!snap.isCachedOnDevice && !isOnlineRef.current) {
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode('offline_model_required');
        return;
      }
      setStatus('preparing_offline');
      const ok = await offlineQuranAsrManager.downloadAndWarmModel();
      if (!wantListeningRef.current) return;
      if (!ok) {
        // Fallback to online browser speech if available & online
        if (isOnlineRef.current && getSpeechRecognitionCtor()) {
          launchOnlineRecognitionSession();
          return;
        }
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode('model_load_failed');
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
      // Browser lacks Web Speech API (e.g. Firefox) -> use on-device Whisper AI!
      if (hasOfflineCapableMic) {
        void startOfflineEngineSession();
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
    lastInterimProcessedTextRef.current = '';

    const rec = new Ctor();
    rec.lang = 'ar-SA';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 3;

    rec.onstart = () => {
      if (!wantListeningRef.current) return;
      setStatus('listening');
      setErrorCode(null);
    };

    rec.onspeechstart = () => {
      pulseSpeechActivity();
    };

    rec.onsoundstart = () => {
      pulseSpeechActivity();
    };

    rec.onresult = (event: SpeechRecognitionEventLike) => {
      if (!wantListeningRef.current) return;
      pulseSpeechActivity();

      const results = event.results;
      if (!results || results.length === 0) return;

      let latestDisplayTranscript = '';
      const candidatePhrases: string[] = [];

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

        if (result.isFinal) {
          lastFinalResultIndexRef.current = r;
          lastInterimProcessedTextRef.current = '';
          for (let a = 0; a < Math.min(result.length, 3); a++) {
            const altText = (result[a]?.transcript || '').trim();
            if (altText) candidatePhrases.push(altText);
          }
        } else if (primary && primary !== lastInterimProcessedTextRef.current) {
          lastInterimProcessedTextRef.current = primary;
          for (let a = 0; a < Math.min(result.length, 3); a++) {
            const altText = (result[a]?.transcript || '').trim();
            if (altText) candidatePhrases.push(altText);
          }
        }
      }

      if (latestDisplayTranscript) {
        const displayWords = latestDisplayTranscript.trim().split(/\s+/);
        setLastTranscript(displayWords.slice(-6).join(' '));
      }

      if (candidatePhrases.length > 0) {
        applySpokenAlternatives(candidatePhrases);
      }
    };

    rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
      const err = event.error || '';
      if (err === 'no-speech' || err === 'aborted') {
        return;
      }
      if (err === 'not-allowed' || err === 'service-not-allowed') {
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
        // Auto-failover to cached offline Quran AI model if available!
        if (offlineQuranAsrManager.getSnapshot().isCachedOnDevice) {
          void startOfflineEngineSession();
          return;
        }
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode(
          isOnlineRef.current ? 'network' : 'offline_model_required'
        );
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
        clearRestartTimer();
        restartTimerRef.current = window.setTimeout(() => {
          restartTimerRef.current = null;
          if (
            wantListeningRef.current &&
            activeEngineRef.current === 'online_browser'
          ) {
            launchOnlineRecognitionSession();
          }
        }, 280);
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
      wantListeningRef.current = false;
      setStatus('error');
      setErrorCode('generic');
    }
  }, [
    applySpokenAlternatives,
    clearRestartTimer,
    hasOfflineCapableMic,
    pulseSpeechActivity,
    startOfflineEngineSession,
    stopAllCaptureEngines,
    stopOnlineRecognition,
  ]);

  // Automatic hybrid failover if network drops mid-recitation while offline model is cached
  useEffect(() => {
    if (
      !isOnline &&
      wantListeningRef.current &&
      activeEngineRef.current === 'online_browser'
    ) {
      if (offlineQuranAsrManager.getSnapshot().isCachedOnDevice) {
        void startOfflineEngineSession();
      } else {
        wantListeningRef.current = false;
        stopAllCaptureEngines();
        setStatus('error');
        setErrorCode('offline_model_required');
      }
    }
  }, [isOnline, startOfflineEngineSession, stopAllCaptureEngines]);

  const resolvePreferredEngine = useCallback(
    (forced?: RecitationEngineKind): RecitationEngineKind => {
      if (forced) return forced;
      const snap = offlineQuranAsrManager.getSnapshot();
      // Hybrid strategy:
      // 1. Offline device -> always use offline Quran AI model
      // 2. Cached local Quran AI model -> prefer it for superior Quranic accuracy (or if no Web Speech API)
      // 3. Online without downloaded model yet -> instant browser SpeechRecognition
      if (!isOnlineRef.current) return 'offline_quran';
      if (snap.isCachedOnDevice) return 'offline_quran';
      if (!hasWebSpeech) return 'offline_quran';
      return 'online_browser';
    },
    [hasWebSpeech]
  );

  const startListening = useCallback(
    (forceEngine?: RecitationEngineKind) => {
      if (!isSupported) {
        setStatus('unsupported');
        setErrorCode('unsupported');
        return;
      }

      const engine = resolvePreferredEngine(forceEngine);
      if (
        engine === 'offline_quran' &&
        !offlineQuranAsrManager.getSnapshot().isCachedOnDevice &&
        !isOnlineRef.current
      ) {
        wantListeningRef.current = false;
        setStatus('error');
        setErrorCode('offline_model_required');
        return;
      }

      onWillStartListeningRef.current?.();
      wantListeningRef.current = true;
      setErrorCode(null);

      if (engine === 'offline_quran') {
        void startOfflineEngineSession();
      } else {
        launchOnlineRecognitionSession();
      }
    },
    [
      isSupported,
      launchOnlineRecognitionSession,
      resolvePreferredEngine,
      startOfflineEngineSession,
    ]
  );

  const stopListening = useCallback(() => {
    wantListeningRef.current = false;
    stopAllCaptureEngines();
    setStatus(isSupported ? 'idle' : 'unsupported');
  }, [isSupported, stopAllCaptureEngines]);

  const toggleListening = useCallback(() => {
    if (
      wantListeningRef.current ||
      status === 'listening' ||
      status === 'preparing_offline'
    ) {
      stopListening();
    } else {
      startListening();
    }
  }, [startListening, status, stopListening]);

  const downloadOfflineModel = useCallback(async (): Promise<boolean> => {
    const ok = await offlineQuranAsrManager.downloadAndWarmModel();
    if (ok && wantListeningRef.current) {
      // Automatically upgrade active session to the newly downloaded Quran AI model
      void startOfflineEngineSession();
    }
    return ok;
  }, [startOfflineEngineSession]);

  const switchEngine = useCallback(
    (engine: RecitationEngineKind) => {
      setActiveEngine(engine);
      activeEngineRef.current = engine;
      if (wantListeningRef.current) {
        startListening(engine);
      }
    },
    [startListening]
  );

  const resetPageProgress = useCallback(() => {
    cursorRef.current = 0;
    setCursorIndex(0);
    setLastTranscript('');
    pageCompleteFiredRef.current = false;
    lastInterimProcessedTextRef.current = '';
    offlineQuranAsrManager.resetQueue();
  }, []);

  const jumpToWordKey = useCallback((wordKey: string) => {
    const idx = tokensRef.current.findIndex((tok) => tok.key === wordKey);
    if (idx < 0) return;
    cursorRef.current = idx;
    setCursorIndex(idx);
    pageCompleteFiredRef.current = false;
    lastInterimProcessedTextRef.current = '';
    offlineQuranAsrManager.resetQueue();
  }, []);

  const peekNextWord = useCallback(() => {
    const activeTokens = tokensRef.current;
    if (cursorRef.current >= activeTokens.length) return;
    const next = cursorRef.current + 1;
    cursorRef.current = next;
    setCursorIndex(next);
    if (
      next >= activeTokens.length &&
      activeTokens.length > 0 &&
      !pageCompleteFiredRef.current
    ) {
      pageCompleteFiredRef.current = true;
      window.setTimeout(() => {
        onPageCompletedRef.current?.();
      }, 700);
    }
  }, []);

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

  return {
    isSupported,
    status,
    errorCode,
    isListening: status === 'listening',
    isPreparingOffline: status === 'preparing_offline',
    isSpeechActive,
    activeEngine,
    offlineAsr,
    cursorIndex,
    matchedCount: Math.min(cursorIndex, tokens.length),
    totalWords: tokens.length,
    lastTranscript,
    startListening,
    stopListening,
    toggleListening,
    downloadOfflineModel,
    switchEngine,
    resetPageProgress,
    jumpToWordKey,
    peekNextWord,
  };
}
