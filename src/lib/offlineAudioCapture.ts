/**
 * Lightweight 16 kHz mono microphone audio capture with RMS Voice Activity Detection (VAD)
 * and rolling overlap buffer for smooth on-device Whisper Quran transcription.
 */

const TARGET_SAMPLE_RATE = 16000;
const CHUNK_INTERVAL_MS = 1600; // Emit rolling window every 1.6s when voice is present
const WINDOW_DURATION_S = 3.2; // 3.2s rolling context window (1.6s overlap prevents mid-word cuts)
const VAD_RMS_THRESHOLD = 0.011; // Filters ambient room silence while catching soft recitation

function resampleTo16k(
  input: Float32Array,
  sourceRate: number
): Float32Array {
  if (sourceRate === TARGET_SAMPLE_RATE || sourceRate <= 0) {
    return input;
  }
  const ratio = sourceRate / TARGET_SAMPLE_RATE;
  const outLength = Math.max(1, Math.round(input.length / ratio));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const srcIdx = i * ratio;
    const idx0 = Math.floor(srcIdx);
    const idx1 = Math.min(input.length - 1, idx0 + 1);
    const frac = srcIdx - idx0;
    out[i] = input[idx0] * (1 - frac) + input[idx1] * frac;
  }
  return out;
}

function computeRms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i];
    sumSq += v * v;
  }
  return Math.sqrt(sumSq / samples.length);
}

export interface OfflineAudioCaptureCallbacks {
  onAudioWindow: (pcm16k: Float32Array) => void;
  onSpeechActivity: (active: boolean) => void;
  onError: (code: 'permission_denied' | 'no_mic' | 'generic') => void;
}

export class OfflineAudioCapture {
  private stream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private silentGainNode: GainNode | null = null;
  private emitTimer: number | null = null;

  private ringBuffer: Float32Array = new Float32Array(
    Math.round(TARGET_SAMPLE_RATE * WINDOW_DURATION_S)
  );
  private writeOffset = 0;
  private filledSamples = 0;
  private hasSpeechSinceLastEmit = false;
  private isRunning = false;

  async start(callbacks: OfflineAudioCaptureCallbacks): Promise<boolean> {
    this.stop();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      callbacks.onError('no_mic');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

      if (!AudioCtxCtor) {
        stream.getTracks().forEach((t) => t.stop());
        callbacks.onError('generic');
        return false;
      }

      const audioCtx = new AudioCtxCtor();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume().catch(() => undefined);
      }

      const sourceNode = audioCtx.createMediaStreamSource(stream);
      // ScriptProcessorNode has universal iOS Safari / Android Chrome / Desktop support
      const processorNode = audioCtx.createScriptProcessor(4096, 1, 1);
      const silentGainNode = audioCtx.createGain();
      silentGainNode.gain.value = 0;

      this.stream = stream;
      this.audioCtx = audioCtx;
      this.sourceNode = sourceNode;
      this.processorNode = processorNode;
      this.silentGainNode = silentGainNode;
      this.writeOffset = 0;
      this.filledSamples = 0;
      this.hasSpeechSinceLastEmit = false;
      this.isRunning = true;

      processorNode.onaudioprocess = (ev) => {
        if (!this.isRunning) return;
        const raw = ev.inputBuffer.getChannelData(0);
        const rms = computeRms(raw);
        const speaking = rms >= VAD_RMS_THRESHOLD;
        if (speaking) {
          this.hasSpeechSinceLastEmit = true;
          callbacks.onSpeechActivity(true);
        }

        const resampled = resampleTo16k(raw, audioCtx.sampleRate);
        const cap = this.ringBuffer.length;
        for (let i = 0; i < resampled.length; i++) {
          this.ringBuffer[this.writeOffset] = resampled[i];
          this.writeOffset = (this.writeOffset + 1) % cap;
        }
        this.filledSamples = Math.min(cap, this.filledSamples + resampled.length);
      };

      sourceNode.connect(processorNode);
      processorNode.connect(silentGainNode);
      silentGainNode.connect(audioCtx.destination);

      this.emitTimer = window.setInterval(() => {
        if (!this.isRunning) return;
        if (!this.hasSpeechSinceLastEmit || this.filledSamples < TARGET_SAMPLE_RATE * 0.6) {
          callbacks.onSpeechActivity(false);
          return;
        }
        this.hasSpeechSinceLastEmit = false;
        const snapshot = this.readOrderedWindow();
        callbacks.onAudioWindow(snapshot);
      }, CHUNK_INTERVAL_MS);

      return true;
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        callbacks.onError('permission_denied');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        callbacks.onError('no_mic');
      } else {
        callbacks.onError('generic');
      }
      this.stop();
      return false;
    }
  }

  private readOrderedWindow(): Float32Array {
    const cap = this.ringBuffer.length;
    const len = this.filledSamples;
    const out = new Float32Array(len);
    if (len < cap) {
      out.set(this.ringBuffer.subarray(0, len));
      return out;
    }
    const tailLen = cap - this.writeOffset;
    out.set(this.ringBuffer.subarray(this.writeOffset, cap), 0);
    out.set(this.ringBuffer.subarray(0, this.writeOffset), tailLen);
    return out;
  }

  stop(): void {
    this.isRunning = false;
    if (this.emitTimer !== null) {
      window.clearInterval(this.emitTimer);
      this.emitTimer = null;
    }
    if (this.processorNode) {
      this.processorNode.onaudioprocess = null;
      try {
        this.processorNode.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this.processorNode = null;
    }
    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this.sourceNode = null;
    }
    if (this.silentGainNode) {
      try {
        this.silentGainNode.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this.silentGainNode = null;
    }
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => undefined);
      this.audioCtx = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    this.writeOffset = 0;
    this.filledSamples = 0;
    this.hasSpeechSinceLastEmit = false;
  }
}
