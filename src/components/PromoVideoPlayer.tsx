import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getPromoVideoContent } from '../i18n/promoVideoContent';
import {
  getPromoPosterPath,
  getPromoVideoObjectUrl,
  getPromoVideoPath,
  PROMO_AUDIO_PATH,
} from '../utils/promoVideoDownload';
import { QcfAyahText } from './QcfAyahText';

interface PromoVideoPlayerProps {
  onWillPlay?: () => void;
  autoPlayOnMount?: boolean;
  className?: string;
}

type PlaybackMode = 'blob-video' | 'direct-video' | 'interactive-fallback';

interface FallbackScene {
  start: number;
  end: number;
  type: 'hero' | 'feature' | 'closing';
  kicker?: string;
  title: string;
  subtitle: string;
  footer?: string;
  gifSrc?: string;
  orientation?: 'landscape' | 'portrait';
}

const TOTAL_FALLBACK_DURATION = 21.5;

const FEATURE_MEDIA: Array<{
  start: number;
  end: number;
  gifSrc: string;
  orientation: 'landscape' | 'portrait';
}> = [
  { start: 3.8, end: 7.3, gifSrc: '/assets/showcase/mushaf-flip.gif', orientation: 'landscape' },
  { start: 7.3, end: 10.4, gifSrc: '/assets/showcase/uji-hafalan.gif', orientation: 'portrait' },
  { start: 10.4, end: 13.5, gifSrc: '/assets/showcase/audio-tilawah.gif', orientation: 'portrait' },
  { start: 13.5, end: 16.4, gifSrc: '/assets/showcase/tafsir-kitab.gif', orientation: 'portrait' },
  { start: 16.4, end: 19.0, gifSrc: '/assets/showcase/progress-dashboard.gif', orientation: 'portrait' },
];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export const PromoVideoPlayer: React.FC<PromoVideoPlayerProps> = ({
  onWillPlay,
  autoPlayOnMount = false,
  className = '',
}) => {
  const { language } = useLanguage();
  const content = useMemo(() => getPromoVideoContent(language), [language]);
  const posterPath = useMemo(() => getPromoPosterPath(language), [language]);
  const directVideoPath = useMemo(() => getPromoVideoPath(language), [language]);

  const fallbackScenes = useMemo<FallbackScene[]>(() => {
    return [
      {
        start: 0,
        end: 3.8,
        type: 'hero',
        title: content.brandTitle,
        subtitle: content.heroHook,
      },
      ...content.featureScenes.map((scene, idx) => ({
        start: FEATURE_MEDIA[idx].start,
        end: FEATURE_MEDIA[idx].end,
        type: 'feature' as const,
        kicker: scene.kicker,
        title: scene.title,
        subtitle: scene.subtitle,
        footer: scene.footer,
        gifSrc: FEATURE_MEDIA[idx].gifSrc,
        orientation: FEATURE_MEDIA[idx].orientation,
      })),
      {
        start: 19.0,
        end: TOTAL_FALLBACK_DURATION + 0.5,
        type: 'closing',
        title: content.brandTitle,
        subtitle: content.closingCta,
      },
    ];
  }, [content]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const fallbackStartTsRef = useRef<number>(0);

  const [mode, setMode] = useState<PlaybackMode>('blob-video');
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [isLoadingSource, setIsLoadingSource] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [fallbackTime, setFallbackTime] = useState(0);
  const [posterFailed, setPosterFailed] = useState(false);

  const stopFallbackPlayback = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.pause();
    }
    setIsPlaying(false);
  }, []);

  // Reload localized MP4 blob whenever active app language changes
  useEffect(() => {
    let cancelled = false;
    stopFallbackPlayback();
    setHasStarted(false);
    setIsPlaying(false);
    setFallbackTime(0);
    setIsLoadingSource(true);
    setVideoSrc(null);
    setMode('blob-video');
    setPosterFailed(false);

    void getPromoVideoObjectUrl(language).then((objUrl) => {
      if (cancelled) return;
      if (objUrl) {
        setVideoSrc(objUrl);
        setMode('blob-video');
      } else {
        setVideoSrc(directVideoPath);
        setMode('direct-video');
      }
      setIsLoadingSource(false);
    });

    return () => {
      cancelled = true;
    };
  }, [directVideoPath, language, stopFallbackPlayback]);

  // Cleanup fallback animation loop & audio on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (fallbackAudioRef.current) {
        fallbackAudioRef.current.pause();
      }
    };
  }, []);

  const startFallbackPlayback = useCallback(
    (fromSeconds = 0) => {
      onWillPlay?.();
      setMode('interactive-fallback');
      setHasStarted(true);
      setIsPlaying(true);

      const startFrom =
        fromSeconds >= TOTAL_FALLBACK_DURATION - 0.2 ? 0 : fromSeconds;
      setFallbackTime(startFrom);
      fallbackStartTsRef.current = performance.now() - startFrom * 1000;

      const audio = fallbackAudioRef.current;
      if (audio) {
        audio.muted = isMuted;
        audio.currentTime = Math.min(startFrom, 19.0);
        void audio.play().catch(() => {
          // Audio may remain silent if blocked; visual playback still runs smoothly
        });
      }

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      const tick = (now: number) => {
        const elapsed = (now - fallbackStartTsRef.current) / 1000;
        if (elapsed >= TOTAL_FALLBACK_DURATION) {
          setFallbackTime(TOTAL_FALLBACK_DURATION);
          setIsPlaying(false);
          if (fallbackAudioRef.current) {
            fallbackAudioRef.current.pause();
          }
          rafRef.current = null;
          return;
        }
        setFallbackTime(elapsed);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [isMuted, onWillPlay]
  );

  const handleNativeVideoError = useCallback(() => {
    if (mode === 'blob-video') {
      setMode('direct-video');
      setVideoSrc(directVideoPath);
      return;
    }
    setMode('interactive-fallback');
    if (hasStarted) {
      startFallbackPlayback(0);
    }
  }, [directVideoPath, hasStarted, mode, startFallbackPlayback]);

  const handlePlayTrigger = useCallback(async () => {
    onWillPlay?.();
    setHasStarted(true);

    if (mode === 'interactive-fallback') {
      if (isPlaying) {
        stopFallbackPlayback();
      } else {
        startFallbackPlayback(fallbackTime);
      }
      return;
    }

    const vid = videoRef.current;
    if (!vid) {
      startFallbackPlayback(0);
      return;
    }

    try {
      vid.muted = false;
      await vid.play();
      setIsPlaying(true);
    } catch {
      startFallbackPlayback(0);
    }
  }, [
    fallbackTime,
    isPlaying,
    mode,
    onWillPlay,
    startFallbackPlayback,
    stopFallbackPlayback,
  ]);

  const autoPlayedLangRef = useRef<string | null>(null);
  useEffect(() => {
    if (!autoPlayOnMount || isLoadingSource) return;
    if (autoPlayedLangRef.current === language) return;
    autoPlayedLangRef.current = language;
    void handlePlayTrigger();
  }, [autoPlayOnMount, handlePlayTrigger, isLoadingSource, language]);

  const toggleFallbackMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.muted = next;
    }
  };

  const activeFallbackScene =
    fallbackScenes.find(
      (s) => fallbackTime >= s.start && fallbackTime < s.end
    ) ?? fallbackScenes[fallbackScenes.length - 1];

  return (
    <div
      data-no-splash-dismiss="true"
      dir={content.dir}
      className={`relative aspect-[9/16] overflow-hidden rounded-[28px] border-[6px] border-[#351C21] bg-[#27070D] shadow-[0_22px_52px_rgba(42,18,22,0.24)] ring-1 ring-[#B68F40]/40 select-none ${className}`}
    >
      <audio ref={fallbackAudioRef} src={PROMO_AUDIO_PATH} preload="auto" />

      {mode !== 'interactive-fallback' ? (
        <>
          {!posterFailed ? (
            <img
              src={posterPath}
              alt={content.ui.modalTitle}
              onError={() => setPosterFailed(true)}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                hasStarted && isPlaying ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            />
          ) : (
            <div
              className={`absolute inset-0 flex h-full w-full flex-col items-center justify-start bg-[radial-gradient(circle_at_50%_28%,#5E1723_0%,#3E0D16_58%,#27070D_100%)] px-4 pt-6 text-center text-[#FAF6EB] transition-opacity duration-300 ${
                hasStarted && isPlaying ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <div className="h-12 w-12 rounded-full p-0.5 bg-gradient-to-br from-[#E5C98B] to-[#9C7A3C] shadow-md">
                <img
                  src="/assets/aistudio/logo-hafalanku-centered.png"
                  alt={content.brandTitle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <p className="mt-2 text-xs font-extrabold tracking-wide text-[#FAF6EB]">
                {content.brandTitle}
              </p>
              <div className="mt-2.5 rounded-xl border border-[#E3C992]/30 bg-[#FAF6EB]/10 px-2.5 py-2">
                <QcfAyahText
                  as="p"
                  surahId={15}
                  ayahNumber={9}
                  pageNumber={262}
                  fallbackText="إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ"
                  className="text-[16px] leading-[1.85] text-[#FFF9EC]"
                />
                <p className="mt-0.5 text-[8.5px] font-semibold text-[#DFC080]">
                  {content.ayahRef}
                </p>
              </div>
            </div>
          )}

          {videoSrc && (
            <video
              ref={videoRef}
              key={`${language}-${mode}-${videoSrc}`}
              src={videoSrc}
              poster={posterPath}
              playsInline
              controls={hasStarted}
              preload="auto"
              crossOrigin={mode === 'direct-video' ? 'use-credentials' : undefined}
              onPlay={() => {
                onWillPlay?.();
                setHasStarted(true);
                setIsPlaying(true);
              }}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onError={handleNativeVideoError}
              className={`relative z-10 h-full w-full object-cover transition-opacity duration-300 ${
                hasStarted ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          )}

          {!hasStarted && (
            <button
              type="button"
              onClick={() => void handlePlayTrigger()}
              aria-label={content.ui.playAria}
              className="group absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-t from-[#27070D]/80 via-[#27070D]/20 to-transparent cursor-pointer"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#E5C98B] bg-[#4A1D24]/95 text-[#FAF6EB] shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                {isLoadingSource ? (
                  <Loader2 className="h-7 w-7 animate-spin text-[#E5C98B]" />
                ) : (
                  <Play className="h-7 w-7 translate-x-0.5 fill-current rtl:-translate-x-0.5 rtl:rotate-180" />
                )}
              </span>
              <span className="mt-3 rounded-full border border-[#E5C98B]/50 bg-[#27070D]/85 px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#FAF6EB] backdrop-blur-xs">
                {isLoadingSource
                  ? content.ui.preparingLabel
                  : content.ui.playDurationLabel}
              </span>
            </button>
          )}
        </>
      ) : (
        <div
          onClick={() => {
            if (isPlaying) stopFallbackPlayback();
            else startFallbackPlayback(fallbackTime);
          }}
          className="relative flex h-full w-full flex-col justify-between cursor-pointer"
        >
          {activeFallbackScene.type === 'hero' ||
          activeFallbackScene.type === 'closing' ? (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_34%,#5E1723_0%,#3E0D16_55%,#27070D_100%)] px-4 text-center text-[#FAF6EB]">
              <div className="h-16 w-16 rounded-full p-0.5 bg-gradient-to-br from-[#E5C98B] to-[#9C7A3C] shadow-lg">
                <img
                  src="/assets/aistudio/logo-hafalanku-centered.png"
                  alt={content.brandTitle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <p className="mt-3 text-base font-extrabold text-[#FAF6EB]">
                {activeFallbackScene.title}
              </p>
              {activeFallbackScene.type === 'hero' ? (
                <>
                  <div className="mt-3 rounded-xl border border-[#E3C992]/35 bg-[#FAF6EB]/10 px-3 py-2.5">
                    <QcfAyahText
                      as="p"
                      surahId={15}
                      ayahNumber={9}
                      pageNumber={262}
                      fallbackText="إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ"
                      className="text-[18px] leading-[1.9] text-[#FFF9EC]"
                    />
                    <p className="mt-1 text-[9.5px] leading-snug text-[#F0E4CE]">
                      {content.ayahTranslation}
                    </p>
                    <p className="mt-1 text-[9px] font-semibold text-[#DFC080]">
                      {content.ayahRef}
                    </p>
                  </div>
                  <p className="mt-3 text-xs font-bold leading-snug text-[#FAF6EB]">
                    {activeFallbackScene.subtitle}
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-2 text-[10px] leading-relaxed text-[#EFE4D0]">
                    {content.closingPointsLine1}
                    <br />
                    {content.closingPointsLine2}
                  </p>
                  <span className="mt-4 rounded-full bg-[#FAF6EB] px-4 py-1.5 text-[11px] font-extrabold text-[#4A0E17] shadow-md">
                    {activeFallbackScene.subtitle}
                  </span>
                </>
              )}
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_18%,#FFFDF8_0%,#F5EEE1_55%,#EAE0CE_100%)] px-3 pt-4 pb-12 text-center text-[#241C15]">
              <p className="text-[9px] font-extrabold text-[#9C7A3C]">
                {activeFallbackScene.kicker}
              </p>
              <h3 className="mt-1 text-sm font-extrabold leading-tight text-[#4A0E17]">
                {activeFallbackScene.title}
              </h3>
              <p className="mt-1 text-[10px] leading-snug text-[#544146]">
                {activeFallbackScene.subtitle}
              </p>
              {activeFallbackScene.gifSrc && (
                <div
                  className={`mt-2.5 overflow-hidden rounded-xl border-[3px] border-[#351C21] bg-[#FAF6EB] shadow-lg ${
                    activeFallbackScene.orientation === 'landscape'
                      ? 'w-[94%]'
                      : 'w-[58%]'
                  }`}
                >
                  <img
                    src={activeFallbackScene.gifSrc}
                    alt={activeFallbackScene.title}
                    className="block h-auto w-full object-contain"
                  />
                </div>
              )}
              {activeFallbackScene.footer && (
                <p className="mt-2 text-[9px] font-bold text-[#2D6A4F]">
                  {activeFallbackScene.footer}
                </p>
              )}
            </div>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            dir="ltr"
            className="absolute inset-x-0 bottom-0 z-20 flex flex-col gap-1.5 bg-gradient-to-t from-[#1F070B]/95 via-[#1F070B]/80 to-transparent px-3 pt-5 pb-2.5 text-[#FAF6EB]"
          >
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C8A158] to-[#F2DCA4] transition-[width] duration-75"
                style={{
                  width: `${Math.min(100, (fallbackTime / TOTAL_FALLBACK_DURATION) * 100)}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (isPlaying) stopFallbackPlayback();
                    else startFallbackPlayback(fallbackTime);
                  }}
                  aria-label={isPlaying ? content.ui.pauseAria : content.ui.resumeAria}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : fallbackTime >= TOTAL_FALLBACK_DURATION - 0.2 ? (
                    <RotateCcw className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-0.5 fill-current" />
                  )}
                </button>
                <span className="text-[10px] font-semibold tabular-nums text-[#F0E4CE]">
                  {formatTime(fallbackTime)} / {formatTime(TOTAL_FALLBACK_DURATION)}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleFallbackMute}
                aria-label={isMuted ? content.ui.unmuteAria : content.ui.muteAria}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
