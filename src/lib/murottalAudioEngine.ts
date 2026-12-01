import { ALL_PAGES, SURAH_BY_NUM } from '../data/mushaf';
import {
  buildQariFallbackTrackUrl,
  buildQariTrackUrl,
  DEFAULT_QARI_ID,
  getAvailableSurahsForQari,
  getQariById,
  isSurahAvailableForQari,
  QARI_OPTIONS,
  type QariPlaybackMode,
} from '../data/qaris';
import { resolveOfflineAudioBlobUrl } from './offlineMediaDb';

export type TilawahRepeatMode = 'off' | 'ayah' | 'surah' | 'page';
export type TilawahCrossSurahMode = 'continuous' | 'single' | 'range';
export type TilawahRangeRepeatTarget = 'off' | number | 'infinite';
export type TilawahAyahRepeatTarget = 'off' | number;

export interface TilawahSurahRange {
  startSurahId: number;
  startAyahNumber: number;
  endSurahId: number;
  endAyahNumber: number;
  loopRange: boolean;
  rangeRepeat: TilawahRangeRepeatTarget;
}

export type MurottalPlaybackStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'error';

export interface MurottalTrack {
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
  mode: QariPlaybackMode;
}

export interface MurottalEngineSnapshot {
  isPlayerOpen: boolean;
  status: MurottalPlaybackStatus;
  qariId: string;
  repeatMode: TilawahRepeatMode;
  ayahRepeatTarget: TilawahAyahRepeatTarget;
  ayahIteration: number;
  rangeIteration: number;
  crossSurahMode: TilawahCrossSurahMode;
  surahRange: TilawahSurahRange;
  currentTrack: MurottalTrack | null;
  currentTime: number;
  duration: number;
  isOfflineSource: boolean;
  errorMessage: string | null;
}

const QARI_STORAGE_KEY = 'hafalanku_qari_v1';
const CROSS_SURAH_STORAGE_KEY = 'hafalanku_cross_surah_v2';

const DEFAULT_SURAH_RANGE: TilawahSurahRange = {
  startSurahId: 1,
  startAyahNumber: 1,
  endSurahId: 1,
  endAyahNumber: 7,
  loopRange: false,
  rangeRepeat: 'off',
};

// Quick lookup from `${surahId}:${ayahNumber}` -> Mushaf page number (1..604)
const AYAH_TO_PAGE_MAP: Record<string, number> = (() => {
  const map: Record<string, number> = {};
  for (const pg of ALL_PAGES) {
    for (const ay of pg.a) {
      const key = `${ay.s}:${ay.n}`;
      if (map[key] === undefined) {
        map[key] = pg.p;
      }
    }
  }
  return map;
})();

export function findPageForAyah(surahId: number, ayahNumber: number): number {
  return (
    AYAH_TO_PAGE_MAP[`${surahId}:${ayahNumber}`] ??
    SURAH_BY_NUM[surahId]?.startPage ??
    1
  );
}

function loadSavedQariId(): string {
  if (typeof window === 'undefined') return DEFAULT_QARI_ID;
  try {
    const saved = window.localStorage.getItem(QARI_STORAGE_KEY);
    if (saved && QARI_OPTIONS.some((q) => q.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_QARI_ID;
}

function persistQariId(qariId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QARI_STORAGE_KEY, qariId);
  } catch {
    // Ignore storage write errors
  }
}

function clampSurahId(n: number): number {
  return Math.max(1, Math.min(114, Math.round(Number.isFinite(n) ? n : 1)));
}

function clampAyahForSurah(surahId: number, ayahNumber: number): number {
  const maxAyah = SURAH_BY_NUM[surahId]?.ayahCount ?? 1;
  return Math.max(
    1,
    Math.min(maxAyah, Math.round(Number.isFinite(ayahNumber) ? ayahNumber : 1))
  );
}

function compareAyahPos(
  s1: number,
  a1: number,
  s2: number,
  a2: number
): number {
  if (s1 !== s2) return s1 - s2;
  return a1 - a2;
}

function normalizeRangeRepeat(
  value: unknown,
  legacyLoopRange?: boolean
): TilawahRangeRepeatTarget {
  if (value === 'infinite') return 'infinite';
  if (value === 'off') return 'off';
  if (typeof value === 'number' && Number.isFinite(value)) {
    const rounded = Math.round(value);
    if (rounded >= 1 && rounded <= 10) return rounded;
    if (rounded > 10) return 10;
    return 'off';
  }
  return legacyLoopRange ? 'infinite' : 'off';
}

function normalizeAyahRepeat(value: unknown): TilawahAyahRepeatTarget {
  if (value === 'off' || value === undefined || value === null) return 'off';
  if (typeof value === 'number' && Number.isFinite(value)) {
    const rounded = Math.round(value);
    if (rounded >= 1 && rounded <= 10) return rounded;
    if (rounded > 10) return 10;
  }
  return 'off';
}

function normalizeSurahRange(
  range: Partial<TilawahSurahRange>
): TilawahSurahRange {
  let startSurahId = clampSurahId(range.startSurahId ?? 1);
  let endSurahId = clampSurahId(range.endSurahId ?? startSurahId);
  let startAyahNumber = clampAyahForSurah(
    startSurahId,
    range.startAyahNumber ?? 1
  );
  let endAyahNumber = clampAyahForSurah(
    endSurahId,
    range.endAyahNumber ?? (SURAH_BY_NUM[endSurahId]?.ayahCount ?? 1)
  );

  if (
    compareAyahPos(startSurahId, startAyahNumber, endSurahId, endAyahNumber) > 0
  ) {
    const tmpSurah = startSurahId;
    const tmpAyah = startAyahNumber;
    startSurahId = endSurahId;
    startAyahNumber = endAyahNumber;
    endSurahId = tmpSurah;
    endAyahNumber = tmpAyah;
  }

  const rangeRepeat = normalizeRangeRepeat(range.rangeRepeat, range.loopRange);

  return {
    startSurahId,
    startAyahNumber,
    endSurahId,
    endAyahNumber,
    loopRange: rangeRepeat !== 'off',
    rangeRepeat,
  };
}

function loadSavedCrossSurahConfig(): {
  crossSurahMode: TilawahCrossSurahMode;
  surahRange: TilawahSurahRange;
  ayahRepeatTarget: TilawahAyahRepeatTarget;
  hasCustomRange: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      crossSurahMode: 'range',
      surahRange: { ...DEFAULT_SURAH_RANGE },
      ayahRepeatTarget: 'off',
      hasCustomRange: false,
    };
  }
  try {
    const raw = window.localStorage.getItem(CROSS_SURAH_STORAGE_KEY);
    if (!raw) {
      return {
        crossSurahMode: 'range',
        surahRange: { ...DEFAULT_SURAH_RANGE },
        ayahRepeatTarget: 'off',
        hasCustomRange: false,
      };
    }
    const parsed = JSON.parse(raw) as {
      crossSurahMode?: string;
      hasCustomRange?: boolean;
      ayahRepeatTarget?: unknown;
      surahRange?: Partial<TilawahSurahRange>;
    };
    const crossSurahMode: TilawahCrossSurahMode =
      parsed.crossSurahMode === 'single' || parsed.crossSurahMode === 'continuous'
        ? parsed.crossSurahMode
        : 'range';
    return {
      crossSurahMode,
      surahRange: normalizeSurahRange(parsed.surahRange ?? DEFAULT_SURAH_RANGE),
      ayahRepeatTarget: normalizeAyahRepeat(parsed.ayahRepeatTarget),
      hasCustomRange: Boolean(parsed.hasCustomRange),
    };
  } catch {
    return {
      crossSurahMode: 'range',
      surahRange: { ...DEFAULT_SURAH_RANGE },
      ayahRepeatTarget: 'off',
      hasCustomRange: false,
    };
  }
}

function persistCrossSurahConfig(
  crossSurahMode: TilawahCrossSurahMode,
  surahRange: TilawahSurahRange,
  hasCustomRange: boolean,
  ayahRepeatTarget: TilawahAyahRepeatTarget = 'off'
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CROSS_SURAH_STORAGE_KEY,
      JSON.stringify({
        crossSurahMode,
        surahRange,
        hasCustomRange,
        ayahRepeatTarget,
      })
    );
  } catch {
    // Ignore storage write errors
  }
}

const INITIAL_CROSS_SURAH_CONFIG = loadSavedCrossSurahConfig();

function deriveInitialRepeatMode(
  qariId: string,
  ayahRepeatTarget: TilawahAyahRepeatTarget
): TilawahRepeatMode {
  if (ayahRepeatTarget === 'off') return 'off';
  return getQariById(qariId).mode === 'surah' ? 'surah' : 'ayah';
}

const INITIAL_QARI_ID = loadSavedQariId();

/**
 * Persistent singleton Murottal audio engine.
 * Keeps audio playback uninterrupted across page turns, screen rotations,
 * opening/closing the edge menu, and tab switches.
 */
class MurottalAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private activeBlobUrl: string | null = null;
  private playRequestToken = 0;
  private triedFallbackForCurrentLoad = false;
  private hasCustomRange = INITIAL_CROSS_SURAH_CONFIG.hasCustomRange;
  private pagePlaylist: {
    pageNumber: number;
    surahId: number;
    ayahNumber: number;
  }[] = [];
  private onAutoAdvancePage: ((pageNumber: number) => void) | null = null;

  private snapshot: MurottalEngineSnapshot = {
    isPlayerOpen: false,
    status: 'idle',
    qariId: INITIAL_QARI_ID,
    repeatMode: deriveInitialRepeatMode(
      INITIAL_QARI_ID,
      INITIAL_CROSS_SURAH_CONFIG.ayahRepeatTarget
    ),
    ayahRepeatTarget: INITIAL_CROSS_SURAH_CONFIG.ayahRepeatTarget,
    ayahIteration: 1,
    rangeIteration: 1,
    crossSurahMode: INITIAL_CROSS_SURAH_CONFIG.crossSurahMode,
    surahRange: INITIAL_CROSS_SURAH_CONFIG.surahRange,
    currentTrack: null,
    currentTime: 0,
    duration: 0,
    isOfflineSource: false,
    errorMessage: null,
  };

  private listeners = new Set<(snap: MurottalEngineSnapshot) => void>();

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (this.audio) return this.audio;

    const audio = new Audio();
    audio.preload = 'auto';

    audio.addEventListener('playing', () => {
      this.emit({ status: 'playing', errorMessage: null });
    });

    audio.addEventListener('waiting', () => {
      if (this.snapshot.status !== 'idle') {
        this.emit({ status: 'loading' });
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      this.emit({ duration: dur });
    });

    audio.addEventListener('durationchange', () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      this.emit({ duration: dur });
    });

    audio.addEventListener('timeupdate', () => {
      const cur = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      const dur = Number.isFinite(audio.duration) ? audio.duration : this.snapshot.duration;
      this.emit({ currentTime: cur, duration: dur });
    });

    audio.addEventListener('pause', () => {
      if (!audio.ended) {
        if (
          this.snapshot.status === 'playing' ||
          this.snapshot.status === 'loading'
        ) {
          this.emit({ status: 'paused' });
        }
      }
    });

    audio.addEventListener('error', () => {
      const track = this.snapshot.currentTrack;
      const qari = getQariById(this.snapshot.qariId);

      // Attempt fallback URL once for full-surah Qaris (e.g. Idris Abkar / Rif'at)
      if (
        track &&
        !this.snapshot.isOfflineSource &&
        !this.triedFallbackForCurrentLoad
      ) {
        const fallback = buildQariFallbackTrackUrl(qari.id, track.surahId);
        if (fallback && audio.src !== fallback) {
          this.triedFallbackForCurrentLoad = true;
          audio.src = fallback;
          void audio.play().catch(() => {
            this.emit({
              status: 'error',
              errorMessage: this.buildUnavailableMessage(qari.id, track.surahId),
            });
          });
          return;
        }
      }

      this.emit({
        status: 'error',
        errorMessage: track
          ? this.buildUnavailableMessage(qari.id, track.surahId)
          : 'Audio gagal dimuat. Periksa koneksi internet atau unduh untuk mode offline.',
      });
    });

    audio.addEventListener('ended', () => {
      this.handleTrackEnded();
    });

    this.audio = audio;
    return audio;
  }

  private buildUnavailableMessage(qariId: string, surahId: number): string {
    const qari = getQariById(qariId);
    const surahName = SURAH_BY_NUM[surahId]?.id ?? `Surat ${surahId}`;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return `${surahName} (${qari.shortName}) belum diunduh. Unduh di Menu Tepi → Murottal Offline untuk memutar saat offline.`;
    }
    return `Sumber audio ${surahName} untuk ${qari.shortName} sedang tidak tersedia. Coba ulangi atau pilih Qari lain.`;
  }

  private revokeActiveBlobUrl() {
    if (this.activeBlobUrl) {
      try {
        URL.revokeObjectURL(this.activeBlobUrl);
      } catch {
        // Ignore revoke errors
      }
      this.activeBlobUrl = null;
    }
  }

  getSnapshot(): MurottalEngineSnapshot {
    return this.snapshot;
  }

  subscribe(listener: (snap: MurottalEngineSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<MurottalEngineSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) {
      listener(this.snapshot);
    }
  }

  /** Called by the Mushaf reader so page-repeat and auto-turn know the active visible page ayahs */
  setVisiblePageContext(
    playlist: { pageNumber: number; surahId: number; ayahNumber: number }[],
    onAutoAdvancePage?: (pageNumber: number) => void
  ): void {
    this.pagePlaylist = playlist;
    this.onAutoAdvancePage = onAutoAdvancePage ?? null;
  }

  openPlayer(defaultPosition?: { surahId: number; ayahNumber: number }): void {
    if (!this.hasCustomRange && !this.snapshot.currentTrack) {
      const target = defaultPosition ?? this.pagePlaylist[0];
      if (target) {
        const startSurahId = clampSurahId(target.surahId);
        const startAyahNumber = clampAyahForSurah(
          startSurahId,
          target.ayahNumber
        );
        const endAyahNumber = SURAH_BY_NUM[startSurahId]?.ayahCount ?? 1;
        this.emit({
          isPlayerOpen: true,
          surahRange: {
            startSurahId,
            startAyahNumber,
            endSurahId: startSurahId,
            endAyahNumber,
            loopRange: this.snapshot.surahRange.loopRange,
            rangeRepeat: this.snapshot.surahRange.rangeRepeat,
          },
        });
        return;
      }
    }
    this.emit({ isPlayerOpen: true });
  }

  closePlayer(): void {
    const isActivelyPlaying =
      this.snapshot.status === 'playing' || this.snapshot.status === 'loading';
    if (!isActivelyPlaying) {
      this.stop();
    }
    this.emit({ isPlayerOpen: false });
  }

  stop(): void {
    this.playRequestToken += 1;
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    this.revokeActiveBlobUrl();
    this.emit({
      status: 'idle',
      currentTrack: null,
      currentTime: 0,
      duration: 0,
      isOfflineSource: false,
      errorMessage: null,
      ayahIteration: 1,
      rangeIteration: 1,
    });
  }

  async playTrack(
    target: { pageNumber: number; surahId: number; ayahNumber: number },
    qariOverride?: string,
    openPlayerOnStart = true
  ): Promise<void> {
    const audio = this.ensureAudio();
    if (!audio) return;

    const qariId = qariOverride ?? this.snapshot.qariId;
    const qari = getQariById(qariId);
    const requestToken = ++this.playRequestToken;
    this.triedFallbackForCurrentLoad = false;
    const nextIsPlayerOpen = openPlayerOnStart
      ? true
      : this.snapshot.isPlayerOpen;

    const track: MurottalTrack = {
      pageNumber: target.pageNumber,
      surahId: target.surahId,
      ayahNumber: qari.mode === 'surah' ? 1 : target.ayahNumber,
      mode: qari.mode,
    };

    if (!isSurahAvailableForQari(qari, track.surahId)) {
      audio.pause();
      const surahName = SURAH_BY_NUM[track.surahId]?.id ?? `Surat ${track.surahId}`;
      this.emit({
        isPlayerOpen: true,
        currentTrack: track,
        status: 'error',
        currentTime: 0,
        duration: 0,
        isOfflineSource: false,
        ayahIteration: 1,
        errorMessage: `Rekaman arsip ${qari.name} tidak memiliki ${surahName}. Pilih Qari lain atau tekan Berikutnya untuk surat yang tersedia.`,
      });
      return;
    }

    const remoteUrl = buildQariTrackUrl(qari.id, track.surahId, track.ayahNumber);
    const fallbackUrl = buildQariFallbackTrackUrl(qari.id, track.surahId);

    this.emit({
      isPlayerOpen: nextIsPlayerOpen,
      currentTrack: track,
      status: 'loading',
      currentTime: 0,
      duration: 0,
      ayahIteration: 1,
      errorMessage: null,
    });

    // 1. Offline-first check: resolve locally cached Blob URL if downloaded
    const offlineBlobUrl = await resolveOfflineAudioBlobUrl(
      remoteUrl,
      fallbackUrl
    );
    if (requestToken !== this.playRequestToken) {
      if (offlineBlobUrl) URL.revokeObjectURL(offlineBlobUrl);
      return;
    }

    if (offlineBlobUrl) {
      this.revokeActiveBlobUrl();
      this.activeBlobUrl = offlineBlobUrl;
      audio.src = offlineBlobUrl;
      audio.currentTime = 0;
      this.emit({ isOfflineSource: true });
      try {
        await audio.play();
      } catch {
        if (requestToken === this.playRequestToken) {
          this.emit({
            status: 'paused',
            errorMessage: null,
          });
        }
      }
      return;
    }

    // 2. If offline and not downloaded, show clear guidance instead of hanging
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      audio.pause();
      this.revokeActiveBlobUrl();
      this.emit({
        status: 'error',
        isOfflineSource: false,
        errorMessage: this.buildUnavailableMessage(qari.id, track.surahId),
      });
      return;
    }

    // 3. Stream online from verified CDN
    this.revokeActiveBlobUrl();
    this.emit({ isOfflineSource: false });
    if (audio.src !== remoteUrl) {
      audio.src = remoteUrl;
    } else {
      audio.currentTime = 0;
    }

    try {
      await audio.play();
    } catch {
      if (requestToken === this.playRequestToken) {
        this.emit({
          status: 'error',
          errorMessage: this.buildUnavailableMessage(qari.id, track.surahId),
        });
      }
    }
  }

  togglePlayPause(fallbackTarget?: {
    pageNumber: number;
    surahId: number;
    ayahNumber: number;
  }): void {
    const audio = this.ensureAudio();
    if (!audio) return;

    if (this.snapshot.currentTrack) {
      if (
        this.snapshot.status === 'playing' ||
        this.snapshot.status === 'loading'
      ) {
        audio.pause();
        this.emit({ status: 'paused' });
      } else if (this.snapshot.status === 'error') {
        void this.playTrack(this.snapshot.currentTrack);
      } else {
        this.emit({ status: 'loading', errorMessage: null });
        void audio.play().catch(() => {
          this.emit({
            status: 'error',
            errorMessage: this.snapshot.currentTrack
              ? this.buildUnavailableMessage(
                  this.snapshot.qariId,
                  this.snapshot.currentTrack.surahId
                )
              : 'Audio gagal diputar.',
          });
        });
      }
      return;
    }

    this.emit({ rangeIteration: 1, ayahIteration: 1 });

    if (this.snapshot.crossSurahMode === 'range') {
      const range = this.snapshot.surahRange;
      const qari = getQariById(this.snapshot.qariId);
      if (qari.mode === 'surah') {
        const firstSurah =
          this.findFirstAvailableSurahInRange(
            qari.id,
            range.startSurahId,
            range.endSurahId
          ) ?? range.startSurahId;
        void this.playSurahAyah(firstSurah, 1, true);
      } else {
        void this.playSurahAyah(range.startSurahId, range.startAyahNumber, true);
      }
      return;
    }

    const initial = fallbackTarget ?? this.pagePlaylist[0];
    if (initial) {
      void this.playTrack(initial);
    }
  }

  seekTo(seconds: number): void {
    const audio = this.audio;
    if (!audio || !Number.isFinite(seconds)) return;
    const max = Number.isFinite(audio.duration) ? audio.duration : 0;
    const clamped = Math.max(0, Math.min(max || seconds, seconds));
    audio.currentTime = clamped;
    this.emit({ currentTime: clamped });
  }

  selectQari(qariId: string): void {
    const nextQari = getQariById(qariId);
    persistQariId(nextQari.id);
    const wasActive =
      this.snapshot.status === 'playing' || this.snapshot.status === 'loading';
    const current = this.snapshot.currentTrack;

    let nextRepeatMode = this.snapshot.repeatMode;
    if (nextQari.mode === 'surah') {
      if (nextRepeatMode === 'ayah') nextRepeatMode = 'surah';
      else if (nextRepeatMode === 'page') nextRepeatMode = 'off';
    }

    this.emit({
      qariId: nextQari.id,
      repeatMode: nextRepeatMode,
      errorMessage: null,
    });

    if (current) {
      if (wasActive) {
        void this.playTrack(current, nextQari.id);
      } else {
        // Keep track ready for next play press
        this.emit({
          currentTrack: {
            ...current,
            mode: nextQari.mode,
            ayahNumber: nextQari.mode === 'surah' ? 1 : current.ayahNumber,
          },
          status: 'paused',
          currentTime: 0,
          duration: 0,
        });
        void this.preloadOrCheckCurrent(current, nextQari.id);
      }
    }
  }

  private async preloadOrCheckCurrent(
    track: MurottalTrack,
    qariId: string
  ): Promise<void> {
    const qari = getQariById(qariId);
    if (!isSurahAvailableForQari(qari, track.surahId)) {
      const surahName = SURAH_BY_NUM[track.surahId]?.id ?? `Surat ${track.surahId}`;
      this.emit({
        status: 'error',
        errorMessage: `Rekaman arsip ${qari.name} tidak memiliki ${surahName}.`,
      });
      return;
    }
    const url = buildQariTrackUrl(
      qari.id,
      track.surahId,
      qari.mode === 'surah' ? 1 : track.ayahNumber
    );
    const fallbackUrl = buildQariFallbackTrackUrl(qari.id, track.surahId);
    const blobUrl = await resolveOfflineAudioBlobUrl(url, fallbackUrl);
    if (this.audio) {
      if (blobUrl) {
        this.revokeActiveBlobUrl();
        this.activeBlobUrl = blobUrl;
        this.audio.src = blobUrl;
        this.emit({ isOfflineSource: true });
      } else {
        this.revokeActiveBlobUrl();
        this.audio.src = url;
        this.emit({ isOfflineSource: false });
      }
    }
  }

  cycleRepeatMode(): void {
    const qari = getQariById(this.snapshot.qariId);

    if (this.snapshot.crossSurahMode === 'range') {
      if (qari.mode === 'surah') {
        const nextLoop = !this.snapshot.surahRange.loopRange;
        const nextRange: TilawahSurahRange = {
          ...this.snapshot.surahRange,
          loopRange: nextLoop,
        };
        persistCrossSurahConfig('range', nextRange, this.hasCustomRange);
        this.emit({ surahRange: nextRange, repeatMode: 'off' });
        return;
      }

      // 3-step cycle in range mode: Off -> Loop Range -> Repeat Single Ayah -> Off
      if (
        this.snapshot.repeatMode === 'off' &&
        !this.snapshot.surahRange.loopRange
      ) {
        const nextRange: TilawahSurahRange = {
          ...this.snapshot.surahRange,
          loopRange: true,
        };
        persistCrossSurahConfig('range', nextRange, this.hasCustomRange);
        this.emit({ surahRange: nextRange, repeatMode: 'off' });
        return;
      }

      if (
        this.snapshot.repeatMode === 'off' &&
        this.snapshot.surahRange.loopRange
      ) {
        const nextRange: TilawahSurahRange = {
          ...this.snapshot.surahRange,
          loopRange: false,
        };
        persistCrossSurahConfig('range', nextRange, this.hasCustomRange);
        this.emit({ surahRange: nextRange, repeatMode: 'ayah' });
        return;
      }

      const nextRange: TilawahSurahRange = {
        ...this.snapshot.surahRange,
        loopRange: false,
      };
      persistCrossSurahConfig('range', nextRange, this.hasCustomRange);
      this.emit({ surahRange: nextRange, repeatMode: 'off' });
      return;
    }

    if (qari.mode === 'surah') {
      const next: TilawahRepeatMode =
        this.snapshot.repeatMode === 'surah' ? 'off' : 'surah';
      this.emit({ repeatMode: next });
      return;
    }

    const next: TilawahRepeatMode =
      this.snapshot.repeatMode === 'off'
        ? 'ayah'
        : this.snapshot.repeatMode === 'ayah'
          ? 'surah'
          : this.snapshot.repeatMode === 'surah'
            ? 'page'
            : 'off';
    this.emit({ repeatMode: next });
  }

  setRangeRepeat(target: TilawahRangeRepeatTarget): void {
    const normalized = normalizeRangeRepeat(target);
    const nextRange: TilawahSurahRange = {
      ...this.snapshot.surahRange,
      loopRange: normalized !== 'off',
      rangeRepeat: normalized,
    };

    const nextRangeIteration =
      normalized === 'off'
        ? 1
        : typeof normalized === 'number'
          ? Math.min(this.snapshot.rangeIteration, normalized)
          : this.snapshot.rangeIteration;

    persistCrossSurahConfig(
      'range',
      nextRange,
      this.hasCustomRange,
      this.snapshot.ayahRepeatTarget
    );
    this.emit({
      crossSurahMode: 'range',
      surahRange: nextRange,
      rangeIteration: nextRangeIteration,
      errorMessage: null,
    });
  }

  setAyahRepeat(target: TilawahAyahRepeatTarget): void {
    const normalized = normalizeAyahRepeat(target);
    const qari = getQariById(this.snapshot.qariId);
    const nextRepeatMode: TilawahRepeatMode =
      normalized === 'off'
        ? 'off'
        : qari.mode === 'surah'
          ? 'surah'
          : 'ayah';

    const nextAyahIteration =
      normalized === 'off'
        ? 1
        : Math.min(this.snapshot.ayahIteration, normalized);

    persistCrossSurahConfig(
      this.snapshot.crossSurahMode,
      this.snapshot.surahRange,
      this.hasCustomRange,
      normalized
    );
    this.emit({
      ayahRepeatTarget: normalized,
      ayahIteration: nextAyahIteration,
      repeatMode: nextRepeatMode,
      errorMessage: null,
    });
  }

  toggleLoopRange(): void {
    const current = this.snapshot.surahRange.rangeRepeat;
    this.setRangeRepeat(current === 'off' ? 'infinite' : 'off');
  }

  toggleRepeatAyah(): void {
    const current = this.snapshot.ayahRepeatTarget;
    this.setAyahRepeat(current === 'off' ? 1 : 'off');
  }

  setCrossSurahMode(
    mode: TilawahCrossSurahMode,
    defaultPosition?: { surahId: number; ayahNumber: number }
  ): void {
    let nextRange = this.snapshot.surahRange;
    if (mode === 'range' && !this.hasCustomRange) {
      const pos =
        this.snapshot.currentTrack ?? defaultPosition ?? this.pagePlaylist[0];
      if (pos) {
        const sId = clampSurahId(pos.surahId);
        nextRange = {
          startSurahId: sId,
          startAyahNumber: clampAyahForSurah(sId, pos.ayahNumber),
          endSurahId: sId,
          endAyahNumber: SURAH_BY_NUM[sId]?.ayahCount ?? 1,
          loopRange: this.snapshot.surahRange.loopRange,
          rangeRepeat: this.snapshot.surahRange.rangeRepeat,
        };
      }
    }

    persistCrossSurahConfig(
      mode,
      nextRange,
      this.hasCustomRange,
      this.snapshot.ayahRepeatTarget
    );
    this.emit({
      crossSurahMode: mode,
      surahRange: nextRange,
      errorMessage: null,
    });
  }

  syncRangeToPosition(pos?: { surahId: number; ayahNumber: number }): void {
    const target = this.snapshot.currentTrack ?? pos ?? this.pagePlaylist[0];
    if (!target) return;
    const surahId = clampSurahId(target.surahId);
    const ayahNumber = clampAyahForSurah(surahId, target.ayahNumber);
    const nextRange: TilawahSurahRange = {
      startSurahId: surahId,
      startAyahNumber: ayahNumber,
      endSurahId: surahId,
      endAyahNumber: SURAH_BY_NUM[surahId]?.ayahCount ?? 1,
      loopRange: this.snapshot.surahRange.loopRange,
      rangeRepeat: this.snapshot.surahRange.rangeRepeat,
    };
    this.hasCustomRange = true;
    persistCrossSurahConfig(
      this.snapshot.crossSurahMode,
      nextRange,
      this.hasCustomRange,
      this.snapshot.ayahRepeatTarget
    );
    this.emit({ surahRange: nextRange, rangeIteration: 1, errorMessage: null });
  }

  async setSurahRange(
    patch: Partial<TilawahSurahRange>,
    autoStart = false
  ): Promise<void> {
    const prev = this.snapshot.surahRange;
    this.hasCustomRange = true;

    const startSurahEdited = patch.startSurahId !== undefined;
    const startAyahEdited = patch.startAyahNumber !== undefined;
    const endSurahEdited = patch.endSurahId !== undefined;
    const endAyahEdited = patch.endAyahNumber !== undefined;

    let startSurahId = startSurahEdited
      ? clampSurahId(patch.startSurahId!)
      : prev.startSurahId;
    let endSurahId = endSurahEdited
      ? clampSurahId(patch.endSurahId!)
      : prev.endSurahId;

    let startAyahNumber = startAyahEdited
      ? clampAyahForSurah(startSurahId, patch.startAyahNumber!)
      : startSurahEdited && startSurahId !== prev.startSurahId
        ? 1
        : clampAyahForSurah(startSurahId, prev.startAyahNumber);

    let endAyahNumber = endAyahEdited
      ? clampAyahForSurah(endSurahId, patch.endAyahNumber!)
      : endSurahEdited && endSurahId !== prev.endSurahId
        ? SURAH_BY_NUM[endSurahId]?.ayahCount ?? 1
        : clampAyahForSurah(endSurahId, prev.endAyahNumber);

    const startEdited = startSurahEdited || startAyahEdited;
    const endEdited = endSurahEdited || endAyahEdited;

    if (
      compareAyahPos(startSurahId, startAyahNumber, endSurahId, endAyahNumber) > 0
    ) {
      if (startEdited && !endEdited) {
        if (startSurahId > endSurahId) {
          endSurahId = startSurahId;
          endAyahNumber = SURAH_BY_NUM[endSurahId]?.ayahCount ?? 1;
        } else {
          endAyahNumber = startAyahNumber;
        }
      } else if (endEdited && !startEdited) {
        if (endSurahId < startSurahId) {
          startSurahId = endSurahId;
          startAyahNumber = 1;
        } else {
          startAyahNumber = endAyahNumber;
        }
      } else {
        const tmpS = startSurahId;
        const tmpA = startAyahNumber;
        startSurahId = endSurahId;
        startAyahNumber = endAyahNumber;
        endSurahId = tmpS;
        endAyahNumber = tmpA;
      }
    }

    const nextRangeRepeat: TilawahRangeRepeatTarget =
      patch.rangeRepeat !== undefined
        ? normalizeRangeRepeat(patch.rangeRepeat)
        : patch.loopRange !== undefined
          ? patch.loopRange
            ? prev.rangeRepeat === 'off'
              ? 'infinite'
              : prev.rangeRepeat
            : 'off'
          : prev.rangeRepeat;

    const nextRange: TilawahSurahRange = {
      startSurahId,
      startAyahNumber,
      endSurahId,
      endAyahNumber,
      loopRange: nextRangeRepeat !== 'off',
      rangeRepeat: nextRangeRepeat,
    };

    const nextMode: TilawahCrossSurahMode = 'range';

    const shouldResetIdleTrack =
      !autoStart &&
      (startSurahEdited || startAyahEdited) &&
      this.snapshot.status !== 'playing' &&
      this.snapshot.status !== 'loading';

    if (shouldResetIdleTrack && this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.revokeActiveBlobUrl();
    }

    const resetIterations = autoStart || shouldResetIdleTrack || startEdited || endEdited;

    persistCrossSurahConfig(
      nextMode,
      nextRange,
      this.hasCustomRange,
      this.snapshot.ayahRepeatTarget
    );
    this.emit({
      crossSurahMode: nextMode,
      surahRange: nextRange,
      errorMessage: null,
      ...(resetIterations ? { rangeIteration: 1, ayahIteration: 1 } : {}),
      ...(shouldResetIdleTrack
        ? {
            status: 'idle' as MurottalPlaybackStatus,
            currentTrack: null,
            currentTime: 0,
            duration: 0,
            isOfflineSource: false,
          }
        : {}),
    });

    if (autoStart) {
      const qari = getQariById(this.snapshot.qariId);
      if (qari.mode === 'surah') {
        const firstInRange =
          this.findFirstAvailableSurahInRange(
            qari.id,
            nextRange.startSurahId,
            nextRange.endSurahId
          ) ?? nextRange.startSurahId;
        await this.playSurahAyah(firstInRange, 1, true);
      } else {
        await this.playSurahAyah(
          nextRange.startSurahId,
          nextRange.startAyahNumber,
          true
        );
      }
    }
  }

  private findNeighborAvailableSurah(
    qariId: string,
    fromSurahId: number,
    direction: 1 | -1,
    bounds?: { minSurahId: number; maxSurahId: number }
  ): number | null {
    const qari = getQariById(qariId);
    const available = getAvailableSurahsForQari(qari).filter((s) =>
      bounds ? s >= bounds.minSurahId && s <= bounds.maxSurahId : true
    );
    if (available.length === 0) return null;
    if (direction > 0) {
      return available.find((s) => s > fromSurahId) ?? null;
    }
    for (let i = available.length - 1; i >= 0; i -= 1) {
      if (available[i] < fromSurahId) return available[i];
    }
    return null;
  }

  private findFirstAvailableSurahInRange(
    qariId: string,
    minSurahId: number,
    maxSurahId: number
  ): number | null {
    const qari = getQariById(qariId);
    const available = getAvailableSurahsForQari(qari);
    return available.find((s) => s >= minSurahId && s <= maxSurahId) ?? null;
  }

  getNeighborSurahId(direction: 1 | -1): number | null {
    const currentSurah =
      this.snapshot.currentTrack?.surahId ?? this.pagePlaylist[0]?.surahId ?? 1;
    return this.findNeighborAvailableSurah(
      this.snapshot.qariId,
      currentSurah,
      direction
    );
  }

  canGoPrevSurah(): boolean {
    return this.getNeighborSurahId(-1) !== null;
  }

  canGoNextSurah(): boolean {
    return this.getNeighborSurahId(1) !== null;
  }

  stepSurah(direction: 1 | -1): void {
    const targetSurahId = this.getNeighborSurahId(direction);
    if (!targetSurahId) return;
    const current = this.snapshot.currentTrack;
    const wasOnVisiblePage =
      !current ||
      this.pagePlaylist.some((item) => item.pageNumber === current.pageNumber);
    void this.playSurahAyah(targetSurahId, 1, wasOnVisiblePage);
  }

  async playSurahAyah(
    surahId: number,
    ayahNumber = 1,
    syncPage = true
  ): Promise<void> {
    const clampedSurah = Math.max(1, Math.min(114, surahId));
    const maxAyah = SURAH_BY_NUM[clampedSurah]?.ayahCount ?? 1;
    const qari = getQariById(this.snapshot.qariId);
    const clampedAyah =
      qari.mode === 'surah'
        ? 1
        : Math.max(1, Math.min(maxAyah, ayahNumber));
    const pageNumber = findPageForAyah(clampedSurah, clampedAyah);

    if (syncPage && this.onAutoAdvancePage) {
      this.onAutoAdvancePage(pageNumber);
    }

    await this.playTrack({
      pageNumber,
      surahId: clampedSurah,
      ayahNumber: clampedAyah,
    });
  }

  stepAyah(direction: 1 | -1): void {
    const target = this.getNeighborTrack(direction);
    if (!target) return;
    const current = this.snapshot.currentTrack;
    const wasOnVisiblePage =
      !current ||
      this.pagePlaylist.some((item) => item.pageNumber === current.pageNumber);
    if (
      wasOnVisiblePage &&
      (!current || target.pageNumber !== current.pageNumber) &&
      this.onAutoAdvancePage
    ) {
      this.onAutoAdvancePage(target.pageNumber);
    }
    void this.playTrack(target);
  }

  private getNeighborTrack(direction: 1 | -1): MurottalTrack | null {
    const current = this.snapshot.currentTrack;
    const qari = getQariById(this.snapshot.qariId);

    if (!current) {
      const first = this.pagePlaylist[0];
      if (!first) return null;
      return {
        pageNumber: first.pageNumber,
        surahId: first.surahId,
        ayahNumber: qari.mode === 'surah' ? 1 : first.ayahNumber,
        mode: qari.mode,
      };
    }

    // Full-surah Qaris step between available surahs
    if (qari.mode === 'surah') {
      const nextSurahId = this.findNeighborAvailableSurah(
        qari.id,
        current.surahId,
        direction
      );
      if (!nextSurahId) return null;
      return {
        pageNumber: findPageForAyah(nextSurahId, 1),
        surahId: nextSurahId,
        ayahNumber: 1,
        mode: 'surah',
      };
    }

    // EveryAyah Qaris step cleanly across ayahs and surah boundaries (1:1 .. 114:6)
    const surahMeta = SURAH_BY_NUM[current.surahId];
    const maxAyah = surahMeta?.ayahCount ?? 1;

    if (direction > 0) {
      if (current.ayahNumber < maxAyah) {
        const nextAyah = current.ayahNumber + 1;
        return {
          pageNumber: findPageForAyah(current.surahId, nextAyah),
          surahId: current.surahId,
          ayahNumber: nextAyah,
          mode: 'everyayah',
        };
      }
      if (current.surahId < 114) {
        const nextSurah = current.surahId + 1;
        return {
          pageNumber: findPageForAyah(nextSurah, 1),
          surahId: nextSurah,
          ayahNumber: 1,
          mode: 'everyayah',
        };
      }
      return null;
    } else {
      if (current.ayahNumber > 1) {
        const prevAyah = current.ayahNumber - 1;
        return {
          pageNumber: findPageForAyah(current.surahId, prevAyah),
          surahId: current.surahId,
          ayahNumber: prevAyah,
          mode: 'everyayah',
        };
      }
      if (current.surahId > 1) {
        const prevSurah = current.surahId - 1;
        const prevSurahCount = SURAH_BY_NUM[prevSurah]?.ayahCount ?? 1;
        return {
          pageNumber: findPageForAyah(prevSurah, prevSurahCount),
          surahId: prevSurah,
          ayahNumber: prevSurahCount,
          mode: 'everyayah',
        };
      }
      return null;
    }
  }

  canGoPrev(): boolean {
    return this.getNeighborTrack(-1) !== null;
  }

  canGoNext(): boolean {
    return this.getNeighborTrack(1) !== null;
  }

  prevTrack(): void {
    this.stepAyah(-1);
  }

  nextTrack(): void {
    this.stepAyah(1);
  }

  private playNextAndSyncPage(
    current: MurottalTrack,
    next: { pageNumber: number; surahId: number; ayahNumber: number }
  ): void {
    const wasOnVisiblePage = this.pagePlaylist.some(
      (item) => item.pageNumber === current.pageNumber
    );
    if (
      wasOnVisiblePage &&
      next.pageNumber !== current.pageNumber &&
      this.onAutoAdvancePage
    ) {
      this.onAutoAdvancePage(next.pageNumber);
    }
    void this.playTrack(next, undefined, false);
  }

  private handleTrackEnded(): void {
    const current = this.snapshot.currentTrack;

    if (!current || !this.audio) {
      this.emit({ status: 'idle', currentTime: 0, ayahIteration: 1, rangeIteration: 1 });
      return;
    }

    // 1. Single-ayah (or active-track) counted repeat: 1 through 10 (strictly finite)
    const ayahTarget = this.snapshot.ayahRepeatTarget;
    if (typeof ayahTarget === 'number' && this.snapshot.ayahIteration < ayahTarget) {
      const nextAyahIteration = this.snapshot.ayahIteration + 1;
      this.audio.currentTime = 0;
      this.emit({ ayahIteration: nextAyahIteration, currentTime: 0 });
      void this.audio.play().catch(() => {
        this.emit({ status: 'paused' });
      });
      return;
    }

    const crossMode = this.snapshot.crossSurahMode;
    const range = this.snapshot.surahRange;
    const rangeTarget = range.rangeRepeat;

    const shouldLoopRangeAgain =
      rangeTarget === 'infinite' ||
      (typeof rangeTarget === 'number' &&
        this.snapshot.rangeIteration < rangeTarget);

    // 2. Range mode with verse-level start & end boundaries
    if (crossMode === 'range') {
      if (current.mode === 'everyayah') {
        const beforeStart =
          compareAyahPos(
            current.surahId,
            current.ayahNumber,
            range.startSurahId,
            range.startAyahNumber
          ) < 0;

        if (beforeStart) {
          this.playNextAndSyncPage(current, {
            pageNumber: findPageForAyah(
              range.startSurahId,
              range.startAyahNumber
            ),
            surahId: range.startSurahId,
            ayahNumber: range.startAyahNumber,
          });
          return;
        }

        const beforeEnd =
          compareAyahPos(
            current.surahId,
            current.ayahNumber,
            range.endSurahId,
            range.endAyahNumber
          ) < 0;

        if (beforeEnd) {
          const currentMaxAyah = SURAH_BY_NUM[current.surahId]?.ayahCount ?? 1;
          if (current.ayahNumber < currentMaxAyah) {
            const nextAyah = current.ayahNumber + 1;
            this.playNextAndSyncPage(current, {
              pageNumber: findPageForAyah(current.surahId, nextAyah),
              surahId: current.surahId,
              ayahNumber: nextAyah,
            });
            return;
          }
          if (current.surahId < range.endSurahId) {
            const nextSurah = current.surahId + 1;
            this.playNextAndSyncPage(current, {
              pageNumber: findPageForAyah(nextSurah, 1),
              surahId: nextSurah,
              ayahNumber: 1,
            });
            return;
          }
        }

        // Reached or passed range end: check counted (1–10) or infinite range repeat
        if (shouldLoopRangeAgain) {
          const nextRangeIter = this.snapshot.rangeIteration + 1;
          this.emit({ rangeIteration: nextRangeIter, ayahIteration: 1 });
          this.playNextAndSyncPage(current, {
            pageNumber: findPageForAyah(
              range.startSurahId,
              range.startAyahNumber
            ),
            surahId: range.startSurahId,
            ayahNumber: range.startAyahNumber,
          });
          return;
        }

        this.audio.currentTime = 0;
        this.revokeActiveBlobUrl();
        this.emit({
          status: 'idle',
          currentTrack: null,
          currentTime: 0,
          duration: 0,
          isOfflineSource: false,
          ayahIteration: 1,
          rangeIteration: 1,
        });
        return;
      }

      // Full-surah Qari in range mode
      let nextSurahId: number | null = null;
      if (current.surahId < range.startSurahId) {
        nextSurahId = this.findFirstAvailableSurahInRange(
          this.snapshot.qariId,
          range.startSurahId,
          range.endSurahId
        );
      } else {
        nextSurahId = this.findNeighborAvailableSurah(
          this.snapshot.qariId,
          current.surahId,
          1,
          { minSurahId: range.startSurahId, maxSurahId: range.endSurahId }
        );
      }

      if (nextSurahId !== null) {
        this.playNextAndSyncPage(current, {
          pageNumber: findPageForAyah(nextSurahId, 1),
          surahId: nextSurahId,
          ayahNumber: 1,
        });
        return;
      }

      if (shouldLoopRangeAgain) {
        const firstInRange = this.findFirstAvailableSurahInRange(
          this.snapshot.qariId,
          range.startSurahId,
          range.endSurahId
        );
        if (firstInRange !== null) {
          const nextRangeIter = this.snapshot.rangeIteration + 1;
          this.emit({ rangeIteration: nextRangeIter, ayahIteration: 1 });
          this.playNextAndSyncPage(current, {
            pageNumber: findPageForAyah(firstInRange, 1),
            surahId: firstInRange,
            ayahNumber: 1,
          });
          return;
        }
      }

      this.audio.currentTime = 0;
      this.revokeActiveBlobUrl();
      this.emit({
        status: 'idle',
        currentTrack: null,
        currentTime: 0,
        duration: 0,
        isOfflineSource: false,
        ayahIteration: 1,
        rangeIteration: 1,
      });
      return;
    }

    // Continue within the same surah first for per-ayah Qaris (single or continuous mode)
    const maxAyah = SURAH_BY_NUM[current.surahId]?.ayahCount ?? 1;
    if (current.mode === 'everyayah' && current.ayahNumber < maxAyah) {
      const nextAyah = current.ayahNumber + 1;
      this.playNextAndSyncPage(current, {
        pageNumber: findPageForAyah(current.surahId, nextAyah),
        surahId: current.surahId,
        ayahNumber: nextAyah,
      });
      return;
    }

    if (crossMode === 'single') {
      this.audio.currentTime = 0;
      this.emit({ status: 'paused', currentTime: 0 });
      return;
    }

    // Default 'continuous': advance to the next available surah (even across pages)
    const nextSurahId = this.findNeighborAvailableSurah(
      this.snapshot.qariId,
      current.surahId,
      1
    );
    if (nextSurahId !== null) {
      this.playNextAndSyncPage(current, {
        pageNumber: findPageForAyah(nextSurahId, 1),
        surahId: nextSurahId,
        ayahNumber: 1,
      });
      return;
    }

    this.audio.currentTime = 0;
    this.emit({ status: 'paused', currentTime: 0 });
  }
}

export const murottalAudioEngine = new MurottalAudioEngine();
