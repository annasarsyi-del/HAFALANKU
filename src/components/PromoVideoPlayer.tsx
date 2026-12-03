import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getPromoVideoContent } from '../i18n/promoVideoContent';
import { PROMO_AUDIO_PATH } from '../utils/promoVideoDownload';
import { QcfAyahText } from './QcfAyahText';

interface PromoVideoPlayerProps {
  onWillPlay?: () => void;
  autoPlayOnMount?: boolean;
  className?: string;
}

interface PromoScene {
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

const TOTAL_PROMO_DURATION = 28.0;

const FEATURE_MEDIA: Array<{
  start: number;
  end: number;
  gifSrc: string;
  orientation: 'landscape' | 'portrait';
}> = [
  { start: 3.8, end: 7.4, gifSrc: '/assets/showcase/mushaf-flip.gif', orientation: 'landscape' },
  { start: 7.4, end: 10.6, gifSrc: '/assets/showcase/uji-hafalan.gif?v=2', orientation: 'portrait' },
  { start: 10.6, end: 13.8, gifSrc: '/assets/showcase/mutasyabihat.gif', orientation: 'portrait' },
  { start: 13.8, end: 17.2, gifSrc: '/assets/showcase/tafsir-kitab.gif', orientation: 'portrait' },
  { start: 17.2, end: 20.4, gifSrc: '/assets/showcase/cari-ayat.gif', orientation: 'portrait' },
  { start: 20.4, end: 23.4, gifSrc: '/assets/showcase/audio-tilawah.gif?v=2', orientation: 'portrait' },
  { start: 23.4, end: 26.0, gifSrc: '/assets/showcase/progress-dashboard.gif?v=2', orientation: 'portrait' },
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

  const scenes = useMemo<PromoScene[]>(() => {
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
        start: 26.0,
        end: TOTAL_PROMO_DURATION + 0.5,
        type: 'closing',
        title: content.brandTitle,
        subtitle: content.closingCta,
      },
    ];
  }, [content]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTsRef = useRef<number>(0);

  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const stopPlayback = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }, []);

  // Reset timeline whenever active app language changes
  useEffect(() => {
    stopPlayback();
    setHasStarted(false);
    setCurrentTime(0);
  }, [language, stopPlayback]);

  // Cleanup animation loop & audio on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const startPlayback = useCallback(
    (fromSeconds = 0) => {
      onWillPlay?.();
      setHasStarted(true);
      setIsPlaying(true);

      const startFrom =
        fromSeconds >= TOTAL_PROMO_DURATION - 0.2 ? 0 : fromSeconds;
      setCurrentTime(startFrom);
      startTsRef.current = performance.now() - startFrom * 1000;

      const audio = audioRef.current;
      if (audio) {
        audio.muted = isMuted;
        const audioDur =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : 21;
        if (startFrom < audioDur - 0.3) {
          audio.currentTime = startFrom;
          void audio.play().catch(() => {
            // Audio may remain silent if blocked; visual playback still runs smoothly
          });
        }
      }

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      const tick = (now: number) => {
        const elapsed = (now - startTsRef.current) / 1000;
        if (elapsed >= TOTAL_PROMO_DURATION) {
          setCurrentTime(TOTAL_PROMO_DURATION);
          setIsPlaying(false);
          if (audioRef.current) {
            audioRef.current.pause();
          }
          rafRef.current = null;
          return;
        }
        setCurrentTime(elapsed);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [isMuted, onWillPlay]
  );

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback(currentTime);
    }
  }, [currentTime, isPlaying, startPlayback, stopPlayback]);

  const autoPlayedLangRef = useRef<string | null>(null);
  useEffect(() => {
    if (!autoPlayOnMount) return;
    if (autoPlayedLangRef.current === language) return;
    autoPlayedLangRef.current = language;
    startPlayback(0);
  }, [autoPlayOnMount, language, startPlayback]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
    }
  };

  const activeScene =
    scenes.find((s) => currentTime >= s.start && currentTime < s.end) ??
    scenes[scenes.length - 1];

  const isLatinScript = content.scriptFamily === 'latin';
  const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
  const heroLogoOpacity = clamp01((currentTime - 0.08) / 0.44);
  const heroTitleOpacity = clamp01((currentTime - 0.16) / 0.38);
  const heroSubOpacity = clamp01((currentTime - 0.38) / 0.42);
  const heroCardOpacity = clamp01((currentTime - 0.55) / 0.55);
  const heroHookOpacity = clamp01((currentTime - 1.22) / 0.48);

  return (
    <div
      data-no-splash-dismiss="true"
      dir={content.dir}
      className={`relative aspect-[9/16] overflow-hidden rounded-[28px] border-[6px] border-[#351C21] bg-[#27070D] shadow-[0_22px_52px_rgba(42,18,22,0.24)] ring-1 ring-[#B68F40]/40 select-none ${className}`}
    >
      <audio ref={audioRef} src={PROMO_AUDIO_PATH} preload="auto" />

      {!hasStarted ? (
        <div className="relative flex h-full w-full flex-col items-center justify-start bg-gradient-to-b from-[#3B0B13] to-[#27070D] px-3.5 pt-[16%] text-center text-[#FAF6EB]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(128,46,56,0.58)_0%,rgba(128,46,56,0)_56%)]" />
          <div className="pointer-events-none absolute inset-[7px] rounded-[20px] border border-[#E5C98B]/25" />

          <div className="relative z-10 flex w-full flex-col items-center">
            <div className="h-[62px] w-[62px] rounded-full bg-gradient-to-b from-[#EAD29D] to-[#9E7838] p-[3px] shadow-[0_8px_22px_rgba(0,0,0,0.45)]">
              <div className="h-full w-full rounded-full border border-[#4F1520] bg-[#DFC080] p-[1.5px]">
                <img
                  src="/assets/aistudio/logo-hafalanku-centered.png"
                  alt={content.brandTitle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
            </div>

            <p className="mt-2.5 text-[18px] font-extrabold leading-none tracking-[0.11em] text-[#FAF6EB]">
              {content.brandTitle}
            </p>
            <p
              className={`mt-1.5 text-[7.5px] font-semibold text-[#DFC080] ${
                isLatinScript ? 'uppercase tracking-[0.11em]' : ''
              }`}
            >
              {content.brandSub}
            </p>

            <div className="mt-3 w-full rounded-2xl border border-[#E5C98B]/30 bg-[#FFF8EC]/[0.085] px-2.5 py-2.5">
              <QcfAyahText
                as="p"
                surahId={15}
                ayahNumber={9}
                pageNumber={262}
                fallbackText="إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ"
                className="text-[17px] leading-[1.75] text-[#FFF9EC]"
              />
              <p className="mt-1 text-[8px] leading-snug text-[#EDE3D5]">
                {content.ayahTranslation}
              </p>
              <p className="mt-1 text-[7px] font-semibold text-[#DFC080]">
                {content.ayahRef}
              </p>
            </div>

            <p className="mt-2.5 text-[9.5px] font-bold leading-snug text-[#FAF6EB]">
              {content.heroHook}
            </p>
          </div>

          <button
            type="button"
            onClick={() => startPlayback(0)}
            aria-label={content.ui.playAria}
            className="group absolute inset-0 z-20 flex flex-col items-center justify-end pb-5 bg-gradient-to-t from-[#21050A]/90 via-[#21050A]/15 to-transparent cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#E5C98B] bg-[#4A1D24]/95 text-[#FAF6EB] shadow-[0_12px_30px_rgba(0,0,0,0.5)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
              <Play className="h-5 w-5 translate-x-0.5 fill-current rtl:-translate-x-0.5 rtl:rotate-180" />
            </span>
            <span className="mt-2 rounded-full border border-[#E5C98B]/50 bg-[#27070D]/85 px-3 py-0.5 text-[10px] font-bold tracking-wide text-[#FAF6EB] backdrop-blur-xs">
              {content.ui.playDurationLabel}
            </span>
          </button>
        </div>
      ) : (
        <div
          onClick={handleTogglePlay}
          className="relative flex h-full w-full flex-col justify-between cursor-pointer"
        >
          {activeScene.type === 'hero' || activeScene.type === 'closing' ? (
            <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#3B0B13] to-[#27070D] px-3.5 pb-11 text-center text-[#FAF6EB]">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_31%,rgba(128,46,56,0.58)_0%,rgba(128,46,56,0)_56%)]"
                style={{
                  opacity: activeScene.type === 'hero' ? heroLogoOpacity : 1,
                }}
              />
              <div
                className="pointer-events-none absolute inset-[7px] rounded-[20px] border border-[#E5C98B]/25"
                style={{
                  opacity: activeScene.type === 'hero' ? heroLogoOpacity : 1,
                }}
              />

              <div className="relative z-10 flex w-full flex-col items-center">
                <div
                  className="h-[64px] w-[64px] rounded-full bg-gradient-to-b from-[#EAD29D] to-[#9E7838] p-[3px] shadow-[0_8px_22px_rgba(0,0,0,0.45)]"
                  style={{
                    opacity: activeScene.type === 'hero' ? heroLogoOpacity : 1,
                    transform:
                      activeScene.type === 'hero'
                        ? `scale(${0.94 + 0.06 * heroLogoOpacity})`
                        : undefined,
                  }}
                >
                  <div className="h-full w-full rounded-full border border-[#4F1520] bg-[#DFC080] p-[1.5px]">
                    <img
                      src="/assets/aistudio/logo-hafalanku-centered.png"
                      alt={content.brandTitle}
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>
                </div>

                <p
                  className="mt-3 text-[19px] font-extrabold leading-none tracking-[0.11em] text-[#FAF6EB]"
                  style={{
                    opacity: activeScene.type === 'hero' ? heroTitleOpacity : 1,
                  }}
                >
                  {activeScene.title}
                </p>

                {activeScene.type === 'hero' ? (
                  <>
                    <p
                      className={`mt-1.5 text-[7.5px] font-semibold text-[#DFC080] ${
                        isLatinScript ? 'uppercase tracking-[0.11em]' : ''
                      }`}
                      style={{ opacity: heroSubOpacity }}
                    >
                      {content.brandSub}
                    </p>
                    <div
                      className="mt-3.5 w-full rounded-2xl border border-[#E5C98B]/30 bg-[#FFF8EC]/[0.085] px-2.5 py-2.5"
                      style={{ opacity: heroCardOpacity }}
                    >
                      <QcfAyahText
                        as="p"
                        surahId={15}
                        ayahNumber={9}
                        pageNumber={262}
                        fallbackText="إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ"
                        className="text-[18px] leading-[1.8] text-[#FFF9EC]"
                      />
                      <p className="mt-1 text-[8.5px] leading-snug text-[#EDE3D5]">
                        {content.ayahTranslation}
                      </p>
                      <p className="mt-1 text-[7.5px] font-semibold text-[#DFC080]">
                        {content.ayahRef}
                      </p>
                    </div>
                    <p
                      className="mt-3 text-[10px] font-bold leading-snug text-[#FAF6EB]"
                      style={{ opacity: heroHookOpacity }}
                    >
                      {activeScene.subtitle}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-2.5 text-[9px] leading-relaxed text-[#EFE4D0]">
                      {content.closingPointsLine1}
                      <br />
                      {content.closingPointsLine2}
                    </p>
                    <span className="mt-4 rounded-full border border-[#E5C98B]/55 bg-[#FAF6EB] px-4 py-1.5 text-[10.5px] font-extrabold text-[#4A0E17] shadow-md">
                      {activeScene.subtitle}
                    </span>
                    <p className="mt-2.5 text-[7.5px] font-semibold text-[#DFC080]">
                      {content.closingBadge}
                    </p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="relative flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_18%,#FFFDF8_0%,#F5EEE1_55%,#EDE4D3_100%)] px-3 pt-6 pb-12 text-center text-[#241C15]">
              <div className="pointer-events-none absolute inset-[7px] rounded-[20px] border border-[#4A1D24]/15" />
              <div className="absolute top-3.5 inset-x-0 flex items-center justify-center gap-1.5">
                <span className="h-4 w-4 rounded-full bg-gradient-to-b from-[#EAD29D] to-[#9E7838] p-[1px]">
                  <img
                    src="/assets/aistudio/logo-hafalanku-centered.png"
                    alt=""
                    className="h-full w-full rounded-full object-cover"
                  />
                </span>
                <span className="text-[9px] font-extrabold tracking-[0.12em] text-[#4A0E17]">
                  {content.brandTitle}
                </span>
              </div>

              <p
                className={`text-[8.5px] font-extrabold text-[#9C7A3C] ${
                  isLatinScript ? 'uppercase tracking-[0.06em]' : ''
                }`}
              >
                {activeScene.kicker}
              </p>
              <h3 className="mt-1 text-sm font-extrabold leading-tight text-[#4A0E17]">
                {activeScene.title}
              </h3>
              <p className="mt-1 text-[10px] leading-snug text-[#544146]">
                {activeScene.subtitle}
              </p>
              {activeScene.gifSrc && (
                <div
                  className={`mt-2.5 overflow-hidden rounded-xl border-[3px] border-[#351C21] bg-[#FAF6EB] shadow-lg ${
                    activeScene.orientation === 'landscape'
                      ? 'w-[94%]'
                      : 'w-[56%]'
                  }`}
                >
                  <img
                    src={activeScene.gifSrc}
                    alt={activeScene.title}
                    className="block h-auto w-full object-contain"
                  />
                </div>
              )}
              {activeScene.footer && (
                <p className="mt-2 text-[9px] font-bold text-[#2D6A4F]">
                  {activeScene.footer}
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
                  width: `${Math.min(100, (currentTime / TOTAL_PROMO_DURATION) * 100)}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? content.ui.pauseAria : content.ui.resumeAria}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : currentTime >= TOTAL_PROMO_DURATION - 0.2 ? (
                    <RotateCcw className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-0.5 fill-current" />
                  )}
                </button>
                <span className="text-[10px] font-semibold tabular-nums text-[#F0E4CE]">
                  {formatTime(currentTime)} / {formatTime(TOTAL_PROMO_DURATION)}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleMute}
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
