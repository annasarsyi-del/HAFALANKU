export type OfflineModelStatus =
  | 'not_downloaded'
  | 'downloading'
  | 'ready'
  | 'error';

export interface OfflineAsrSnapshot {
  status: OfflineModelStatus;
  isCachedOnDevice: boolean;
  isWorkerWarm: boolean;
  progress: number;
  loadedBytes: number;
  totalBytes: number;
  modelId: string | null;
  errorMessage: string | null;
}

const CACHED_MODEL_STORAGE_KEY = 'hafalanku_offline_quran_asr_model_v1';

type SnapshotListener = (snapshot: OfflineAsrSnapshot) => void;
type TranscriptListener = (text: string) => void;

class OfflineQuranAsrManager {
  private worker: Worker | null = null;
  private snapshotListeners = new Set<SnapshotListener>();
  private transcriptListeners = new Set<TranscriptListener>();
  private snapshot: OfflineAsrSnapshot = {
    status: 'not_downloaded',
    isCachedOnDevice: false,
    isWorkerWarm: false,
    progress: 0,
    loadedBytes: 0,
    totalBytes: 0,
    modelId: null,
    errorMessage: null,
  };
  private loadPromise: Promise<boolean> | null = null;
  private loadResolvers: ((ok: boolean) => void)[] = [];

  constructor() {
    this.hydrateCachedStatusSync();
  }

  private hydrateCachedStatusSync(): void {
    if (typeof window === 'undefined') return;
    try {
      const savedModelId = window.localStorage.getItem(CACHED_MODEL_STORAGE_KEY);
      if (savedModelId) {
        this.snapshot = {
          ...this.snapshot,
          status: 'ready',
          isCachedOnDevice: true,
          progress: 100,
          modelId: savedModelId,
        };
      }
    } catch {
      // Ignore storage access errors
    }
  }

  async verifyCachePresence(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    let savedModelId: string | null = null;
    try {
      savedModelId = window.localStorage.getItem(CACHED_MODEL_STORAGE_KEY);
    } catch {
      savedModelId = null;
    }

    if (typeof caches === 'undefined') {
      return Boolean(savedModelId);
    }

    try {
      const cacheNames = await caches.keys();
      const tfCacheName = cacheNames.find((name) =>
        name.toLowerCase().includes('transformers')
      );
      if (tfCacheName) {
        const cache = await caches.open(tfCacheName);
        const keys = await cache.keys();
        const hasOnnx = keys.some((req) => req.url.includes('.onnx'));
        if (hasOnnx) {
          const resolvedId =
            savedModelId ?? 'Mustanad/whisper-base-ar-quran-onnx';
          this.updateSnapshot({
            status: 'ready',
            isCachedOnDevice: true,
            progress: 100,
            modelId: resolvedId,
            errorMessage: null,
          });
          return true;
        }
      }
    } catch {
      // Fall back to localStorage flag
    }

    if (savedModelId && this.snapshot.status !== 'downloading') {
      this.updateSnapshot({
        status: 'not_downloaded',
        isCachedOnDevice: false,
        progress: 0,
        modelId: null,
      });
    }
    return false;
  }

  getSnapshot(): OfflineAsrSnapshot {
    return this.snapshot;
  }

  subscribe(listener: SnapshotListener): () => void {
    this.snapshotListeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.snapshotListeners.delete(listener);
    };
  }

  subscribeTranscripts(listener: TranscriptListener): () => void {
    this.transcriptListeners.add(listener);
    return () => {
      this.transcriptListeners.delete(listener);
    };
  }

  private updateSnapshot(patch: Partial<OfflineAsrSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.snapshotListeners) {
      listener(this.snapshot);
    }
  }

  private ensureWorker(): Worker | null {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') {
      return null;
    }
    if (this.worker) return this.worker;

    const worker = new Worker(
      new URL('../workers/quranAsrWorker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (
      event: MessageEvent<{
        type: 'loading' | 'progress' | 'ready' | 'transcript' | 'error' | 'chunk_error';
        progress?: number;
        loadedBytes?: number;
        totalBytes?: number;
        modelId?: string;
        text?: string;
        message?: string;
      }>
    ) => {
      const msg = event.data;
      if (!msg) return;

      if (msg.type === 'loading') {
        this.updateSnapshot({
          status: 'downloading',
          progress: Math.max(this.snapshot.progress, msg.progress ?? 1),
          errorMessage: null,
        });
        return;
      }

      if (msg.type === 'progress') {
        this.updateSnapshot({
          status: 'downloading',
          progress: Math.max(this.snapshot.progress, msg.progress ?? 0),
          loadedBytes: msg.loadedBytes ?? this.snapshot.loadedBytes,
          totalBytes: msg.totalBytes ?? this.snapshot.totalBytes,
          errorMessage: null,
        });
        return;
      }

      if (msg.type === 'ready') {
        const modelId = msg.modelId ?? 'Mustanad/whisper-base-ar-quran-onnx';
        try {
          window.localStorage.setItem(CACHED_MODEL_STORAGE_KEY, modelId);
        } catch {
          // Ignore storage write errors
        }
        this.updateSnapshot({
          status: 'ready',
          isCachedOnDevice: true,
          isWorkerWarm: true,
          progress: 100,
          modelId,
          errorMessage: null,
        });
        this.resolvePendingLoads(true);
        return;
      }

      if (msg.type === 'transcript' && msg.text) {
        for (const listener of this.transcriptListeners) {
          listener(msg.text);
        }
        return;
      }

      if (msg.type === 'error') {
        this.updateSnapshot({
          status: this.snapshot.isCachedOnDevice ? 'ready' : 'error',
          errorMessage: msg.message ?? 'Model load error',
        });
        this.resolvePendingLoads(false);
      }
    };

    worker.onerror = (err) => {
      this.updateSnapshot({
        status: this.snapshot.isCachedOnDevice ? 'ready' : 'error',
        errorMessage: err.message || 'Worker error',
      });
      this.resolvePendingLoads(false);
    };

    this.worker = worker;
    return worker;
  }

  private resolvePendingLoads(ok: boolean): void {
    this.loadPromise = null;
    const resolvers = this.loadResolvers.splice(0);
    for (const resolve of resolvers) {
      resolve(ok);
    }
  }

  downloadAndWarmModel(): Promise<boolean> {
    if (this.snapshot.isWorkerWarm) {
      return Promise.resolve(true);
    }
    if (this.loadPromise) {
      return this.loadPromise;
    }

    const worker = this.ensureWorker();
    if (!worker) {
      this.updateSnapshot({
        status: 'error',
        errorMessage: 'Web Worker unavailable',
      });
      return Promise.resolve(false);
    }

    this.updateSnapshot({
      status: 'downloading',
      progress: this.snapshot.isCachedOnDevice ? 85 : 2,
      errorMessage: null,
    });

    this.loadPromise = new Promise<boolean>((resolve) => {
      this.loadResolvers.push(resolve);
      worker.postMessage({
        type: 'load',
        modelId: this.snapshot.modelId ?? undefined,
      });
    });

    return this.loadPromise;
  }

  /**
   * Silently pre-caches the local Quran ASR model in the background when online
   * (skipping metered/saveData connections) so the mic seamlessly works offline
   * without requiring any manual download UI.
   */
  warmCacheSilently(): void {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    if (!navigator.onLine) return;
    if (this.snapshot.isWorkerWarm || this.snapshot.isCachedOnDevice || this.loadPromise) {
      return;
    }
    const conn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (
      conn?.saveData ||
      conn?.effectiveType === 'slow-2g' ||
      conn?.effectiveType === '2g'
    ) {
      return;
    }
    void this.downloadAndWarmModel().catch(() => undefined);
  }

  transcribeWindow(pcm16k: Float32Array): void {
    if (!this.worker || !this.snapshot.isWorkerWarm) return;
    // Transfer the buffer for zero-copy messaging to the worker
    this.worker.postMessage({ type: 'transcribe', audio: pcm16k }, [
      pcm16k.buffer,
    ]);
  }

  resetQueue(): void {
    this.worker?.postMessage({ type: 'reset' });
  }
}

export const offlineQuranAsrManager = new OfflineQuranAsrManager();
