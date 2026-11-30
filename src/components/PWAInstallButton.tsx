import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';

export const PWAInstallButton: React.FC = () => {
  const { t } = useLanguage();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  const isModalOpen = showIOSGuide || showAndroidGuide;

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowIOSGuide(false);
        setShowAndroidGuide(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="btn-liquid-maroon inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 rounded-full px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold text-[#FDFBF7] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#D8C4A9]" />
        <span className="hidden sm:inline">{t.pwa.installBtn}</span>
        <span className="sm:hidden">{t.pwa.installShortBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="btn-liquid-maroon inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-[#FDFBF7] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <PlusSquare className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#D8C4A9]" />
          <span className="hidden sm:inline">{t.pwa.saveOnIphoneBtn}</span>
          <span className="sm:hidden">{t.pwa.installShortBtn}</span>
        </button>

        {showIOSGuide &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t.pwa.iosModalTitle}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
              onClick={() => setShowIOSGuide(false)}
            >
              <div
                className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-2xl border border-[#CDB89E]/70 bg-[#FAF6EE] p-6 shadow-2xl text-[#2D1A1F]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#4A0E17]">
                      {t.pwa.iosModalTitle}
                    </h3>
                    <p className="mt-1 text-sm text-[#5A4A4F]">
                      {t.pwa.iosModalDesc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    aria-label={t.pwa.closeAria}
                    className="btn-liquid-ghost flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#4A0E17] cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <ol className="mt-5 space-y-4 text-sm text-[#2D1A1F]">
                  <li className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#D8C4A9] tabular-nums">
                      1
                    </span>
                    <span className="pt-0.5 leading-relaxed flex items-center gap-1.5 flex-wrap">
                      <Share className="inline h-4 w-4 text-[#8C6D33] shrink-0" />
                      <span>{t.pwa.iosStep1}</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#D8C4A9] tabular-nums">
                      2
                    </span>
                    <span className="pt-0.5 leading-relaxed flex items-center gap-1.5 flex-wrap">
                      <PlusSquare className="inline h-4 w-4 text-[#8C6D33] shrink-0" />
                      <span>{t.pwa.iosStep2}</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#D8C4A9] tabular-nums">
                      3
                    </span>
                    <span className="pt-0.5 leading-relaxed">
                      {t.pwa.iosStep3}
                    </span>
                  </li>
                </ol>

                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="btn-liquid-maroon mt-6 w-full min-h-[44px] rounded-full py-3 text-sm font-semibold text-[#FDFBF7] cursor-pointer"
                >
                  {t.pwa.understood}
                </button>
              </div>
            </div>,
            document.body
          )}
      </>
    );
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure in restricted iframes
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowAndroidGuide(true)}
        className="btn-liquid-maroon inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-[#FDFBF7] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Smartphone className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#D8C4A9]" />
        <span className="hidden sm:inline">{t.pwa.installOnAndroidBtn}</span>
        <span className="sm:hidden">{t.pwa.installShortBtn}</span>
      </button>

      {showAndroidGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.pwa.androidModalTitle}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
            onClick={() => setShowAndroidGuide(false)}
          >
            <div
              className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-2xl border border-[#CDB89E]/70 bg-[#FAF6EE] p-6 shadow-2xl text-[#2D1A1F]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-[#4A0E17]">
                    {t.pwa.androidModalTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[#5A4A4F]">
                    {t.pwa.androidModalDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAndroidGuide(false)}
                  aria-label={t.pwa.closeAria}
                  className="btn-liquid-ghost flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#4A0E17] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <ol className="mt-5 space-y-4 text-sm text-[#2D1A1F]">
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#D8C4A9] tabular-nums">
                    1
                  </span>
                  <span className="pt-0.5 leading-relaxed">
                    {t.pwa.androidStep1}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#D8C4A9] tabular-nums">
                    2
                  </span>
                  <span className="pt-0.5 leading-relaxed flex items-center gap-1.5 flex-wrap">
                    <MoreVertical className="inline h-4 w-4 text-[#8C6D33] shrink-0" />
                    <span>{t.pwa.androidStep2}</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#D8C4A9] tabular-nums">
                    3
                  </span>
                  <span className="pt-0.5 leading-relaxed">
                    {t.pwa.androidStep3}
                  </span>
                </li>
              </ol>

              <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn-liquid-glass flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-[#4A0E17] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" />
                      <span>{t.pwa.linkCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#8C6D33]" />
                      <span>{t.pwa.copyLink}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAndroidGuide(false)}
                  className="btn-liquid-maroon flex-1 min-h-[44px] rounded-full px-4 py-2.5 text-xs font-semibold text-[#FDFBF7] cursor-pointer"
                >
                  {t.pwa.understood}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
