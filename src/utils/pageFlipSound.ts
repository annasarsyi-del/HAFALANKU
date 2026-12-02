/**
 * Synthesizes a subtle, natural paper-turn ("page flip") sound using the Web Audio API.
 * Designed to sound like soft parchment rustling without needing an external audio asset,
 * and safely handles browser autoplay/AudioContext restrictions inside try/catch.
 */
export function playMushafPageFlipSound(): void {
  try {
    if (typeof window === 'undefined') return;

    const AudioCtx =
      window.AudioContext ||
      (
        window as unknown as {
          webkitAudioContext?: typeof AudioContext;
        }
      ).webkitAudioContext;

    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const durationSec = 0.26;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);

    // Pink-tinted shaped noise for a warm, organic paper-slide texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      const pink = (b0 + b1 + b2 + white * 0.14) * 0.35;
      channelData[i] = Math.max(-1, Math.min(1, pink));
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;

    // Gentle highpass removes low-frequency rumble
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(520, now);

    // Sweeping bandpass emulates the crisp arc of parchment turning
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(1.15, now);
    bandpass.frequency.setValueAtTime(1150, now);
    bandpass.frequency.exponentialRampToValueAtTime(2400, now + 0.12);
    bandpass.frequency.exponentialRampToValueAtTime(920, now + durationSec);

    // Smooth fade-in and soft fade-out envelope at comfortable volume
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    source.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + durationSec + 0.01);

    source.onended = () => {
      try {
        source.disconnect();
        highpass.disconnect();
        bandpass.disconnect();
        gain.disconnect();
        void ctx.close().catch(() => {});
      } catch {
        // Ignore cleanup errors
      }
    };
  } catch {
    // Safely ignore if Web Audio API is blocked or unsupported
  }
}
