import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  EyeOff,
  ExternalLink,
  Film,
  Globe,
  Headphones,
  ListChecks,
  Maximize2,
  Pause,
  Repeat,
  Search,
  Share2,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getPromoVideoContent } from '../i18n/promoVideoContent';
import { PromoVideoPlayer } from './PromoVideoPlayer';
import { QcfAyahText } from './QcfAyahText';
import {
  copyPromoCaption,
  detectDeviceBrowser,
  downloadPromoViaChrome,
  shareOrSavePromoVideo,
} from '../utils/promoVideoDownload';

interface ShowcaseLandingProps {
  onOpenApp: (skipSplash?: boolean) => void;
  isTilawahPlaying: boolean;
  onToggleTilawah: () => void;
  onboardingStepMode?: boolean;
  onCompleteOnboarding?: () => void;
  onOnboardingBack?: () => void;
}

interface ShowcaseFeatureItem {
  id: string;
  num: string;
  title: string;
  shortLabel: string;
  desc: string;
  gifSrc: string;
  orientation: 'landscape' | 'portrait';
  spanFull?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  arabicCitation?: string;
}

const MUTASYABIHAT_ARABIC_SOURCE =
  'الجدول الذهبي - مركز تفسير للدراسات القرآنية';

const AL_HIJR_9_FALLBACK =
  'إِنَّا نَحْنُ نَزَّلْنَا ٱلذِّكْرَ وَإِنَّا لَهُۥ لَحَـٰفِظُونَ';

interface GuideGifImageProps {
  src: string;
  alt: string;
  num: string;
  fallbackHint: string;
  icon: React.ComponentType<{ className?: string }>;
  loading?: 'eager' | 'lazy';
  className?: string;
  fallbackHeightClass?: string;
}

const GuideGifImage: React.FC<GuideGifImageProps> = ({
  src,
  alt,
  num,
  fallbackHint,
  icon: Icon,
  loading = 'lazy',
  className = '',
  fallbackHeightClass = 'min-h-[260px]',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#FAF6EB] via-[#F3ECE0] to-[#EAE0CE] px-6 py-10 text-center ${fallbackHeightClass}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB] text-[#4A1D24] shadow-2xs">
          <Icon className="h-5 w-5" />
        </div>
        <div className="space-y-1 max-w-[220px]">
          <p className="text-[11px] font-bold text-[#9C7A3C] tabular-nums">
            {num} · GIF
          </p>
          <p className="text-xs font-bold leading-snug text-[#4A1D24]">
            {alt}
          </p>
          <p className="text-[11px] text-[#6A5A5F]">{fallbackHint}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

export const ShowcaseLanding: React.FC<ShowcaseLandingProps> = ({
  onOpenApp,
  isTilawahPlaying,
  onToggleTilawah,
  onboardingStepMode = false,
  onCompleteOnboarding,
  onOnboardingBack,
}) => {
  const { t, language } = useLanguage();
  const promoContent = getPromoVideoContent(language);
  const promoUi = promoContent.ui;

  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(
    null
  );
  const [activeQuickSection, setActiveQuickSection] = useState<string>(
    'mushaf-flip'
  );
  const [promoCaptionCopied, setPromoCaptionCopied] = useState(false);
  const [promoDownloadStatus, setPromoDownloadStatus] = useState<string | null>(
    null
  );
  const [isDownloadingPromo, setIsDownloadingPromo] = useState(false);

  const { needsChromeRedirect } = detectDeviceBrowser();

  useEffect(() => {
    setPromoDownloadStatus(null);
  }, [language]);

  const handleChromePromoDownload = async () => {
    if (isDownloadingPromo) return;
    setIsDownloadingPromo(true);
    setPromoDownloadStatus(
      needsChromeRedirect
        ? promoUi.statusOpeningChrome
        : promoUi.statusPreparingDownload
    );
    try {
      const result = await downloadPromoViaChrome(language);
      if (result === 'downloaded') {
        setPromoDownloadStatus(promoUi.statusDownloadStarted);
      } else if (result === 'failed') {
        setPromoDownloadStatus(null);
      }
    } finally {
      setIsDownloadingPromo(false);
    }
  };

  const handleShareSavePromo = async () => {
    if (isDownloadingPromo) return;
    setIsDownloadingPromo(true);
    setPromoDownloadStatus(promoUi.statusPreparingFile);
    try {
      const result = await shareOrSavePromoVideo(language);
      if (result === 'shared') {
        setPromoDownloadStatus(promoUi.statusShareHint);
      } else if (result === 'downloaded') {
        setPromoDownloadStatus(promoUi.statusDownloadStarted);
      } else {
        setPromoDownloadStatus(null);
      }
    } finally {
      setIsDownloadingPromo(false);
    }
  };

  const handleCopyPromoCaption = async () => {
    await copyPromoCaption(language);
    setPromoCaptionCopied(true);
    window.setTimeout(() => setPromoCaptionCopied(false), 2500);
  };

  const handleFinishOrExit = () => {
    if (onboardingStepMode && onCompleteOnboarding) {
      onCompleteOnboarding();
      return;
    }
    onOpenApp(true);
  };

  const features: ShowcaseFeatureItem[] = [
    {
      id: 'mushaf-flip',
      num: '01',
      title: t.showcase.card1Title,
      shortLabel: 'Mushaf QCF V2',
      desc: t.showcase.card1Desc,
      gifSrc: '/assets/showcase/mushaf-flip.gif',
      orientation: 'landscape',
      spanFull: true,
      icon: BookOpen,
    },
    {
      id: 'uji-hafalan',
      num: '02',
      title: t.showcase.card2Title,
      shortLabel: t.showcase.previewTestHide,
      desc: t.showcase.card2Desc,
      gifSrc: '/assets/showcase/uji-hafalan.gif?v=2',
      orientation: 'portrait',
      icon: EyeOff,
    },
    {
      id: 'mutasyabihat',
      num: '03',
      title: t.showcase.card9Title,
      shortLabel: 'Mutasyabihat',
      desc: t.showcase.card9Desc,
      gifSrc: '/assets/showcase/mutasyabihat.gif',
      orientation: 'portrait',
      icon: Sparkles,
      arabicCitation: MUTASYABIHAT_ARABIC_SOURCE,
    },
    {
      id: 'tafsir-kitab',
      num: '04',
      title: t.showcase.card4Title,
      shortLabel: 'Tafsir 4 Kitab',
      desc: t.showcase.card4Desc,
      gifSrc: '/assets/showcase/tafsir-kitab.gif',
      orientation: 'portrait',
      icon: BookMarked,
    },
    {
      id: 'cari-ayat',
      num: '05',
      title: t.showcase.card10Title,
      shortLabel: t.mushafReader.searchAyahTitle || 'Cari Ayat',
      desc: t.showcase.card10Desc,
      gifSrc: '/assets/showcase/cari-ayat.gif',
      orientation: 'portrait',
      icon: Search,
    },
    {
      id: 'audio-tilawah',
      num: '06',
      title: t.showcase.card3Title,
      shortLabel: 'Murottal',
      desc: t.showcase.card3Desc,
      gifSrc: '/assets/showcase/audio-tilawah.gif?v=2',
      orientation: 'portrait',
      icon: Headphones,
    },
    {
      id: 'tikrar-mandiri',
      num: '07',
      title: t.showcase.card5Title,
      shortLabel: 'Tikrar',
      desc: t.showcase.card5Desc,
      gifSrc: '/assets/showcase/tikrar-mandiri.gif?v=2',
      orientation: 'portrait',
      icon: Repeat,
    },
    {
      id: 'ceklist-status',
      num: '08',
      title: t.showcase.card6Title,
      shortLabel: '30 Juz',
      desc: t.showcase.card6Desc,
      gifSrc: '/assets/showcase/ceklist-status.gif?v=2',
      orientation: 'portrait',
      icon: ListChecks,
    },
    {
      id: 'progress-dashboard',
      num: '09',
      title: t.showcase.card7Title,
      shortLabel: t.nav.progress,
      desc: t.showcase.card7Desc,
      gifSrc: '/assets/showcase/progress-dashboard.gif?v=2',
      orientation: 'portrait',
      icon: BarChart3,
    },
    {
      id: 'offline-doa-bahasa',
      num: '10',
      title: t.showcase.card8Title,
      shortLabel: `${t.nav.doa} · Offline`,
      desc: t.showcase.card8Desc,
      gifSrc: '/assets/showcase/offline-doa-bahasa.gif?v=2',
      orientation: 'portrait',
      spanFull: true,
      icon: Globe,
    },
  ];

  const handleJumpToFeature = (id: string) => {
    setActiveQuickSection(id);
    const el = document.getElementById(`guide-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeLightboxIndex !== null) {
        if (e.key === 'Escape') {
          setActiveLightboxIndex(null);
        } else if (e.key === 'ArrowRight') {
          setActiveLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % features.length
          );
        } else if (e.key === 'ArrowLeft') {
          setActiveLightboxIndex((prev) =>
            prev === null ? null : (prev - 1 + features.length) % features.length
          );
        }
        return;
      }

      if (e.key === 'Escape') {
        if (onboardingStepMode && onCompleteOnboarding) {
          onCompleteOnboarding();
        } else {
          onOpenApp(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeLightboxIndex,
    features.length,
    onCompleteOnboarding,
    onOpenApp,
    onboardingStepMode,
  ]);

  const activeLightboxFeature =
    activeLightboxIndex !== null ? features[activeLightboxIndex] : null;

  return (
    <div className="min-h-dvh bg-[#F3ECE0] text-[#241C15] selection:bg-[#4A1D24] selection:text-[#FAF6EB]">
      {/* Sticky Top Header with Liquid Glass surface */}
      <header className="sticky top-0 z-40 border-b border-[#D8CBB8]/80 bg-[#FAF6EB]/88 backdrop-blur-xl pt-safe">
        <div className="mx-auto flex h-14 sm:h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={handleFinishOrExit}
            aria-label={t.showcase.backAria}
            className="btn-liquid-glass inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-[#4A1D24] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4.5 w-4.5 shrink-0 rtl:rotate-180" />
            <span>{t.showcase.backBtn}</span>
          </button>

          <span className="text-sm sm:text-base font-bold tracking-tight text-[#4A1D24] whitespace-nowrap truncate">
            {t.showcase.headerTitle}
          </span>

          <button
            type="button"
            onClick={handleFinishOrExit}
            aria-label={t.showcase.closeAria}
            className="btn-liquid-glass flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#4A1D24] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12 pb-16">
        {/* Step 6 of 6 Onboarding Card -> Complete Onboarding & Enter App */}
        {onboardingStepMode && (
          <section
            aria-label={t.onboarding.step6Title}
            className="rounded-3xl border border-[#4A1D24]/45 bg-[#FAF6EB] p-5 sm:p-6 shadow-[0_12px_30px_rgba(74,29,36,0.10)] space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="text-[#8C6D33] tabular-nums">
                {t.onboarding.stepCounter(6, 6)}
              </span>
              <span className="inline-flex items-center gap-1 text-[#2D6A4F]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{t.onboarding.completedTag}</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAE0D0]">
              <div className="h-full w-full rounded-full bg-[#2D6A4F]" />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-bold text-[#4A1D24]">
                  {t.onboarding.step6Title}
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-[#4A3B40]">
                  {t.onboarding.step6Desc}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOnboardingBack && (
                  <button
                    type="button"
                    onClick={onOnboardingBack}
                    className="btn-liquid-glass inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#4A1D24] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
                    <span>{t.onboarding.backBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleFinishOrExit}
                  className="btn-liquid-motion inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#2D6A4F] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] shadow-sm hover:bg-[#235740] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t.onboarding.step6FinishBtn}</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 1. Hero & Identitas Panduan Lengkap (dengan Ayat QCF V2 Mushaf Madinah) */}
        <section className="rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] px-6 py-8 sm:px-10 sm:py-10 text-center shadow-[0_12px_34px_rgba(36,28,21,0.06)]">
          <div className="mx-auto flex max-w-2xl flex-col items-center space-y-4">
            <div className="aspect-square h-24 w-24 rounded-full overflow-hidden flex items-center justify-center shadow-md">
              <img
                src="/assets/aistudio/logo-hafalanku-centered.png"
                alt={t.brandName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-[1.03]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[#2D6A4F]">
                <span>{t.showcase.heroBadge}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#4A1D24] text-balance">
                {t.brandName}
              </h1>
              <p className="text-base sm:text-lg font-bold text-[#4A1D24]/90 text-balance">
                {t.showcase.heroHeadline}
              </p>
            </div>

            {/* Ayat Pembuka QS. Al-Hijr: 9 memakai font Mushaf Madinah (QCF V2) yang identik dengan halaman mushaf */}
            <div className="w-full max-w-xl border-y border-[#D8CBB8]/70 py-3.5 px-2">
              <QcfAyahText
                surahId={15}
                ayahNumber={9}
                pageNumber={262}
                fallbackText={AL_HIJR_9_FALLBACK}
                showEndMarker
                as="p"
                className="text-2xl sm:text-[1.75rem] leading-[2.1] text-[#4A1D24] text-center"
              />
            </div>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#4A3B40]">
              {t.showcase.heroSubline}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleFinishOrExit}
                className="btn-liquid-motion inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#4A1D24] px-6 py-2.5 text-sm font-bold text-[#FAF6EB] shadow-sm hover:bg-[#3A161C] cursor-pointer whitespace-nowrap"
              >
                {onboardingStepMode ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{t.onboarding.step6FinishBtn}</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="h-4 w-4 shrink-0" />
                    <span>{t.showcase.heroCta}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleTilawah}
                className="btn-liquid-glass inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#4A1D24] cursor-pointer whitespace-nowrap"
              >
                {isTilawahPlaying ? (
                  <Pause className="h-4 w-4 shrink-0 text-[#2D6A4F]" />
                ) : (
                  <Volume2 className="h-4 w-4 shrink-0 text-[#8E6F2C]" />
                )}
                <span>
                  {isTilawahPlaying
                    ? t.showcase.pauseHeroAudio
                    : t.showcase.playHeroAudio}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* 2. Panduan Lengkap 10 Fitur Terbaru + Animasi GIF Tiap Bagian */}
        <section aria-labelledby="fitur-terbaru-heading" className="space-y-6">
          <div className="space-y-4">
            <div>
              <h2
                id="fitur-terbaru-heading"
                className="text-xl sm:text-2xl font-bold tracking-tight text-[#4A1D24] text-balance"
              >
                {t.showcase.featuresTitle}
              </h2>
              <p className="mt-1 text-sm text-[#5A4A4F]">
                {t.showcase.featuresSubtitle}
              </p>
            </div>

            {/* Interactive Quick-Jump Bar to jump to any of the 10 guide cards */}
            <nav
              aria-label={t.showcase.quickNavLabel}
              className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
            >
              {features.map((f) => {
                const isSelected = activeQuickSection === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleJumpToFeature(f.id)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'btn-liquid-motion bg-[#4A1D24] text-[#FAF6EB] shadow-xs'
                        : 'btn-liquid-glass text-[#4A1D24] hover:text-[#241C15]'
                    }`}
                  >
                    <span className="tabular-nums opacity-75">{f.num}</span>
                    <span>{f.shortLabel}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {features.map((feature, idx) => {
              const isLandscape = feature.orientation === 'landscape';
              const isHorizontalFull = Boolean(feature.spanFull);
              const isAllFreeCard = feature.id === 'ceklist-status';

              if (isHorizontalFull) {
                return (
                  <article
                    id={`guide-${feature.id}`}
                    key={feature.id}
                    className="scroll-mt-20 lg:col-span-2 grid grid-cols-1 gap-6 lg:grid-cols-12 items-center rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] p-5 sm:p-6 shadow-[0_8px_24px_rgba(36,28,21,0.05)]"
                  >
                    <div
                      className={`${
                        isLandscape ? 'lg:col-span-5' : 'lg:col-span-6'
                      } space-y-3`}
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-[#2D6A4F] tabular-nums">
                          {feature.num}
                        </span>
                        <span aria-hidden="true" className="text-[#C8B79E]">
                          ·
                        </span>
                        <span className="font-semibold text-[#9C7A3C]">
                          {t.showcase.liveGifBadge}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#4A1D24] text-balance">
                        {feature.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#4A3B40]">
                        {feature.desc}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveLightboxIndex(idx)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#4A1D24]/85 hover:text-[#4A1D24] transition-colors cursor-pointer pt-1"
                      >
                        <Maximize2 className="h-3.5 w-3.5 text-[#9C7A3C]" />
                        <span>{t.showcase.tapToZoomHint}</span>
                      </button>
                    </div>

                    <div
                      className={
                        isLandscape ? 'lg:col-span-7' : 'lg:col-span-6'
                      }
                    >
                      <button
                        type="button"
                        onClick={() => setActiveLightboxIndex(idx)}
                        aria-label={`${feature.title} — ${t.showcase.tapToZoomHint}`}
                        className="group relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-[#D8CBB8]/90 bg-[#E9DFCD] p-3 sm:p-4 transition-all hover:border-[#9C7A3C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] cursor-pointer"
                      >
                        {isLandscape ? (
                          <div className="relative w-full overflow-hidden rounded-xl border border-[#D8CBB8] bg-[#FAF6EB] shadow-[0_14px_32px_rgba(36,28,21,0.16)]">
                            <GuideGifImage
                              src={feature.gifSrc}
                              alt={feature.title}
                              num={feature.num}
                              fallbackHint={t.showcase.gifFallbackHint}
                              icon={feature.icon}
                              loading="eager"
                              fallbackHeightClass="min-h-[240px]"
                              className="block w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                            />
                          </div>
                        ) : (
                          <div className="relative mx-auto w-[210px] sm:w-[232px] overflow-hidden rounded-[22px] border-[4px] border-[#3B2629] bg-[#FAF6EB] shadow-[0_14px_34px_rgba(36,28,21,0.18)]">
                            <GuideGifImage
                              src={feature.gifSrc}
                              alt={feature.title}
                              num={feature.num}
                              fallbackHint={t.showcase.gifFallbackHint}
                              icon={feature.icon}
                              loading="lazy"
                              fallbackHeightClass="min-h-[320px]"
                              className="block w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                            />
                          </div>
                        )}
                      </button>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  id={`guide-${feature.id}`}
                  key={feature.id}
                  className="scroll-mt-20 flex flex-col justify-between gap-4 rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] p-5 sm:p-6 shadow-[0_8px_24px_rgba(36,28,21,0.05)]"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#2D6A4F] tabular-nums">
                        {feature.num}
                      </span>
                      <span aria-hidden="true" className="text-[#C8B79E]">
                        ·
                      </span>
                      <span className="font-semibold text-[#9C7A3C]">
                        {t.showcase.liveGifBadge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-[#4A1D24] text-balance">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4A3B40]">
                      {feature.desc}
                    </p>

                    {feature.arabicCitation && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic-quran pt-1 text-base leading-relaxed text-[#5C2B6E]"
                      >
                        {feature.arabicCitation}
                      </p>
                    )}

                    {isAllFreeCard && (
                      <div className="pt-2 border-t border-[#D8CBB8]/70 space-y-1.5">
                        <p className="text-xs font-bold text-[#1E5E33]">
                          {t.showcase.freeAccessTitle}
                        </p>
                        <p className="text-xs leading-relaxed text-[#4A3B40]">
                          {t.showcase.freeAccessSummary}
                        </p>
                        <ol className="space-y-1 text-xs text-[#4A3B40]">
                          {t.showcase.freeAccessItems.map((item, itemIdx) => (
                            <li
                              key={item}
                              className="flex items-baseline gap-2"
                            >
                              <span className="font-bold text-[#1E5E33] tabular-nums shrink-0">
                                {itemIdx + 1}.
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveLightboxIndex(idx)}
                    aria-label={`${feature.title} — ${t.showcase.tapToZoomHint}`}
                    className="group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#D8CBB8]/90 bg-[#EAE0CE] px-4 pt-4 pb-3 transition-all hover:border-[#9C7A3C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] cursor-pointer"
                  >
                    <div className="relative mx-auto w-[212px] sm:w-[228px] overflow-hidden rounded-[22px] border-[4px] border-[#3B2629] bg-[#FAF6EB] shadow-[0_14px_34px_rgba(36,28,21,0.18)]">
                      <GuideGifImage
                        src={feature.gifSrc}
                        alt={feature.title}
                        num={feature.num}
                        fallbackHint={t.showcase.gifFallbackHint}
                        icon={feature.icon}
                        loading="lazy"
                        fallbackHeightClass="min-h-[320px]"
                        className="block w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                      />
                    </div>

                    <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#4A1D24]/80 group-hover:text-[#4A1D24] transition-colors">
                      <Maximize2 className="h-3 w-3 text-[#9C7A3C]" />
                      <span>{t.showcase.tapToZoomHint}</span>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. Video Promosi Resmi (9:16 HD MP4 — 10 Bahasa) */}
        <section
          aria-labelledby="video-promosi-heading"
          className="rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] p-5 sm:p-8 shadow-[0_12px_34px_rgba(36,28,21,0.06)]"
        >
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-7 space-y-4 text-start">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#9C7A3C]">
                <Film className="h-3.5 w-3.5 shrink-0 text-[#4A1D24]" />
                <span>{promoUi.sectionKicker}</span>
                <span aria-hidden="true" className="text-[#C8B79E]">
                  ·
                </span>
                <span className="text-[#2D6A4F] tabular-nums">
                  {promoUi.metaLine}
                </span>
              </div>

              <h2
                id="video-promosi-heading"
                className="text-xl sm:text-2xl font-bold tracking-tight text-[#4A1D24] text-balance"
              >
                {promoUi.sectionTitle}
              </h2>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#4A3B40]">
                {promoUi.sectionDesc}
              </p>

              <p className="text-xs font-semibold text-[#6A5A5F]">
                {promoUi.socialPlatformsLine}
              </p>

              {promoDownloadStatus && (
                <p className="rounded-xl border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 px-3.5 py-2 text-xs font-semibold text-[#2D6A4F]">
                  {promoDownloadStatus}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => void handleChromePromoDownload()}
                  className="btn-liquid-motion inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#4A1D24] px-5 py-2.5 text-sm font-bold text-[#FAF6EB] shadow-sm hover:bg-[#3A161C] cursor-pointer whitespace-nowrap"
                >
                  {needsChromeRedirect ? (
                    <>
                      <ExternalLink className="h-4 w-4 shrink-0" />
                      <span>{promoUi.downloadChromeBtn}</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 shrink-0" />
                      <span>{promoUi.downloadMp4Btn}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleShareSavePromo()}
                  className="btn-liquid-glass inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#4A1D24] cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="h-4 w-4 shrink-0 text-[#2D6A4F]" />
                  <span>{promoUi.shareSaveBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyPromoCaption()}
                  className="btn-liquid-glass inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#4A1D24] cursor-pointer whitespace-nowrap"
                >
                  {promoCaptionCopied ? (
                    <>
                      <Check className="h-4 w-4 shrink-0 text-[#2D6A4F]" />
                      <span className="text-[#2D6A4F]">
                        {promoUi.captionCopiedBtn}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0 text-[#9C7A3C]" />
                      <span>{promoUi.copyCaptionBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="md:col-span-5 flex justify-center">
              <PromoVideoPlayer
                onWillPlay={() => {
                  if (isTilawahPlaying) {
                    onToggleTilawah();
                  }
                }}
                className="w-[240px] sm:w-[264px]"
              />
            </div>
          </div>
        </section>

        {/* Quiet Footer Action */}
        <footer className="flex flex-col items-center gap-4 border-t border-[#D8CBB8]/80 pt-8 text-center">
          <button
            type="button"
            onClick={handleFinishOrExit}
            className="btn-liquid-motion inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2D6A4F] px-6 py-2.5 text-sm font-bold text-[#FAF6EB] shadow-sm hover:bg-[#235740] cursor-pointer whitespace-nowrap"
          >
            {onboardingStepMode ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{t.onboarding.step6FinishBtn}</span>
              </>
            ) : (
              <>
                <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
                <span>{t.showcase.footerCta}</span>
              </>
            )}
          </button>
          <p className="text-xs text-[#6A5A5F]">
            {t.brandName} · {t.showcase.heroBadge}
          </p>
        </footer>
      </main>

      {/* Interactive Lightbox Modal to inspect real feature GIFs full-size */}
      {activeLightboxFeature && activeLightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxFeature.title}
          onClick={() => setActiveLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1517]/80 p-3 sm:p-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] shadow-2xl"
          >
            {/* Lightbox Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#D8CBB8]/80 px-4 py-3.5 sm:px-6">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-bold text-[#2D6A4F] tabular-nums">
                  {activeLightboxFeature.num} /{' '}
                  {String(features.length).padStart(2, '0')} ·{' '}
                  <span className="text-[#9C7A3C]">
                    {t.showcase.liveGifBadge}
                  </span>
                </p>
                <h3 className="text-sm sm:text-base font-bold text-[#4A1D24] truncate">
                  {activeLightboxFeature.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveLightboxIndex(null)}
                aria-label={t.showcase.closeAria}
                className="btn-liquid-glass flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#4A1D24] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Lightbox GIF Viewport */}
            <div className="relative flex flex-1 items-center justify-center overflow-auto bg-[#EAE0CE] p-4 sm:p-6">
              <button
                type="button"
                onClick={() =>
                  setActiveLightboxIndex(
                    (activeLightboxIndex - 1 + features.length) % features.length
                  )
                }
                aria-label="Previous feature"
                className="btn-liquid-glass absolute start-2.5 sm:start-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#4A1D24] shadow-md cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <GuideGifImage
                src={activeLightboxFeature.gifSrc}
                alt={activeLightboxFeature.title}
                num={activeLightboxFeature.num}
                fallbackHint={t.showcase.gifFallbackHint}
                icon={activeLightboxFeature.icon}
                loading="eager"
                fallbackHeightClass="min-h-[320px] max-w-md rounded-2xl border border-[#D8CBB8]"
                className={`block rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB] shadow-xl object-contain ${
                  activeLightboxFeature.orientation === 'landscape'
                    ? 'max-h-[62dvh] w-full max-w-2xl'
                    : 'max-h-[66dvh] w-auto'
                }`}
              />

              <button
                type="button"
                onClick={() =>
                  setActiveLightboxIndex(
                    (activeLightboxIndex + 1) % features.length
                  )
                }
                aria-label="Next feature"
                className="btn-liquid-glass absolute end-2.5 sm:end-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#4A1D24] shadow-md cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Lightbox Caption */}
            <div className="border-t border-[#D8CBB8]/80 bg-[#FAF6EB] px-4 py-3 sm:px-6 space-y-1">
              <p className="text-xs sm:text-sm leading-relaxed text-[#4A3B40]">
                {activeLightboxFeature.desc}
              </p>
              {activeLightboxFeature.arabicCitation && (
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-quran text-sm text-[#5C2B6E]"
                >
                  {activeLightboxFeature.arabicCitation}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
