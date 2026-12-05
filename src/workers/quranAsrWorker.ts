import { env, pipeline } from '@huggingface/transformers';

// Fetch on first use and cache permanently in Browser Cache Storage (models + WASM)
env.allowLocalModels = false;
env.useBrowserCache = true;
env.useWasmCache = true;

const PRIMARY_QURAN_MODEL = 'Mustanad/whisper-base-ar-quran-onnx';
const FALLBACK_ARABIC_MODEL = 'onnx-community/whisper-tiny';

type AsrPipelineFn = (
  audio: Float32Array,
  options?: Record<string, unknown>
) => Promise<{ text?: string } | { text?: string }[]>;

let transcriber: AsrPipelineFn | null = null;
let loadedModelId: string | null = null;
let isLoading = false;
let isTranscribing = false;
let queuedAudio: Float32Array | null = null;
let supportsLangOptions = true;

interface ProgressItem {
  status?: string;
  file?: string;
  loaded?: number;
  total?: number;
  progress?: number;
}

const fileProgressMap = new Map<string, { loaded: number; total: number }>();

function emitAggregateProgress(info: ProgressItem) {
  if (!info.file) return;
  if (typeof info.total === 'number' && info.total > 0) {
    fileProgressMap.set(info.file, {
      loaded: Math.min(info.total, info.loaded ?? 0),
      total: info.total,
    });
  } else if (info.status === 'done') {
    const existing = fileProgressMap.get(info.file);
    if (existing) {
      fileProgressMap.set(info.file, {
        loaded: existing.total,
        total: existing.total,
      });
    }
  }

  let totalLoaded = 0;
  let totalBytes = 0;
  for (const entry of fileProgressMap.values()) {
    totalLoaded += entry.loaded;
    totalBytes += entry.total;
  }

  const pct =
    totalBytes > 0
      ? Math.min(99, Math.round((totalLoaded / totalBytes) * 100))
      : typeof info.progress === 'number'
        ? Math.min(99, Math.round(info.progress))
        : 0;

  self.postMessage({
    type: 'progress',
    progress: pct,
    loadedBytes: totalLoaded,
    totalBytes,
  });
}

async function loadPipeline(modelId: string): Promise<AsrPipelineFn> {
  fileProgressMap.clear();
  try {
    const instance = await pipeline('automatic-speech-recognition', modelId, {
      dtype: 'q8',
      device: 'wasm',
      progress_callback: (info: ProgressItem) => {
        emitAggregateProgress(info);
      },
    });
    return instance as unknown as AsrPipelineFn;
  } catch {
    // Retry with repository default dtype if q8 variant is unavailable
    fileProgressMap.clear();
    const fallbackInstance = await pipeline(
      'automatic-speech-recognition',
      modelId,
      {
        device: 'wasm',
        progress_callback: (info: ProgressItem) => {
          emitAggregateProgress(info);
        },
      }
    );
    return fallbackInstance as unknown as AsrPipelineFn;
  }
}

async function ensureModelLoaded(preferredModelId?: string) {
  if (transcriber) {
    self.postMessage({
      type: 'ready',
      modelId: loadedModelId ?? PRIMARY_QURAN_MODEL,
    });
    return;
  }
  if (isLoading) return;
  isLoading = true;
  self.postMessage({ type: 'loading', progress: 1 });

  const candidates = preferredModelId
    ? [
        preferredModelId,
        preferredModelId === PRIMARY_QURAN_MODEL
          ? FALLBACK_ARABIC_MODEL
          : PRIMARY_QURAN_MODEL,
      ]
    : [PRIMARY_QURAN_MODEL, FALLBACK_ARABIC_MODEL];

  let lastError: unknown = null;
  for (const modelId of candidates) {
    try {
      transcriber = await loadPipeline(modelId);
      loadedModelId = modelId;
      supportsLangOptions = true;
      isLoading = false;
      self.postMessage({ type: 'ready', modelId });
      return;
    } catch (err) {
      lastError = err;
    }
  }

  isLoading = false;
  self.postMessage({
    type: 'error',
    message:
      lastError instanceof Error
        ? lastError.message
        : 'Failed to load local Quran ASR model',
  });
}

function extractText(
  result: { text?: string } | { text?: string }[] | undefined
): string {
  if (!result) return '';
  return Array.isArray(result)
    ? result
        .map((r) => r.text ?? '')
        .join(' ')
        .trim()
    : (result.text ?? '').trim();
}

async function runTranscription(pcm16k: Float32Array) {
  if (!transcriber) return;
  isTranscribing = true;
  try {
    let result: { text?: string } | { text?: string }[];
    if (supportsLangOptions) {
      try {
        result = await transcriber(pcm16k, {
          language: 'arabic',
          task: 'transcribe',
          chunk_length_s: 15,
          return_timestamps: false,
        });
      } catch {
        // Fine-tuned monolingual Arabic models may reject multilingual language/task flags
        supportsLangOptions = false;
        result = await transcriber(pcm16k, {
          chunk_length_s: 15,
          return_timestamps: false,
        });
      }
    } else {
      result = await transcriber(pcm16k, {
        chunk_length_s: 15,
        return_timestamps: false,
      });
    }

    const text = extractText(result);
    if (text) {
      self.postMessage({ type: 'transcript', text });
    }
  } catch (err) {
    // Non-fatal chunk error; keep session alive
    self.postMessage({
      type: 'chunk_error',
      message: err instanceof Error ? err.message : 'Chunk transcription failed',
    });
  } finally {
    isTranscribing = false;
    if (queuedAudio) {
      const next = queuedAudio;
      queuedAudio = null;
      void runTranscription(next);
    }
  }
}

self.addEventListener(
  'message',
  (
    event: MessageEvent<{
      type: 'load' | 'transcribe' | 'reset';
      audio?: Float32Array;
      modelId?: string;
    }>
  ) => {
    const msg = event.data;
    if (!msg) return;

    if (msg.type === 'load') {
      void ensureModelLoaded(msg.modelId);
      return;
    }

    if (msg.type === 'reset') {
      queuedAudio = null;
      return;
    }

    if (msg.type === 'transcribe' && msg.audio instanceof Float32Array) {
      if (!transcriber) return;
      if (isTranscribing) {
        // Keep only the freshest rolling window so transcription never falls behind
        queuedAudio = msg.audio;
        return;
      }
      void runTranscription(msg.audio);
    }
  }
);
