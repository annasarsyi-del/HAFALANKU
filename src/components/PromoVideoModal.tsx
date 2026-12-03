import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Film,
  Share2,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getPromoVideoContent } from '../i18n/promoVideoContent';
import { PromoVideoPlayer } from './PromoVideoPlayer';
import {
  copyPromoCaption,
  detectDeviceBrowser,
  downloadPromoViaChrome,
  shareOrSavePromoVideo,
  triggerDirectPromoDownload,
} from '../utils/promoVideoDownload';

interface PromoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWillPlay?: () => void;
  autoPlayOnOpen?: boolean;
  autoDownloadOnOpen?: boolean;
}

export const PromoVideoModal: React.FC<PromoVideoModalProps> = ({
  isOpen,
  onClose,
  onWillPlay,
  autoPlayOnOpen = true,
  autoDownloadOnOpen = false,
}) => {
  const { language } = useLanguage();
  const content = useMemo(() => getPromoVideoContent(language), [language]);
  const ui = content.ui;

  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [captionCopied, setCaptionCopied] = useState(false);
  const autoDownloadedRef = useRef(false);

  const { needsChromeRedirect } = detectDeviceBrowser();

  useEffect(() => {
    setDownloadStatus(null);
  }, [language]);

  useEffect(() => {
    if (!isOpen) {
      autoDownloadedRef.current = false;
      setDownloadStatus(null);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !autoDownloadOnOpen || autoDownloadedRef.current) return;
    autoDownloadedRef.current = true;
    setDownloadStatus(ui.statusAutoDownloading);
    void triggerDirectPromoDownload(language).then((ok) => {
      setDownloadStatus(ok ? ui.statusChromeDone : null);
    });
  }, [autoDownloadOnOpen, isOpen, language, ui.statusAutoDownloading, ui.statusChromeDone]);

  if (!isOpen) return null;

  const handleChromeDownload = async () => {
    setDownloadStatus(
      needsChromeRedirect ? ui.statusOpeningChrome : ui.statusPreparingDownload
    );
    const result = await downloadPromoViaChrome(language);
    if (result === 'downloaded') {
      setDownloadStatus(ui.statusDownloadStarted);
    } else if (result === 'failed') {
      setDownloadStatus(null);
    }
  };

  const handleShareSave = async () => {
    setDownloadStatus(ui.statusPreparingFile);
    const result = await shareOrSavePromoVideo(language);
    if (result === 'shared') {
      setDownloadStatus(ui.statusShareHint);
    } else if (result === 'downloaded') {
      setDownloadStatus(ui.statusDownloadStarted);
    } else {
      setDownloadStatus(null);
    }
  };

  const handleCopy = async () => {
    await copyPromoCaption(language);
    setCaptionCopied(true);
    window.setTimeout(() => setCaptionCopied(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.modalTitle}
      data-no-splash-dismiss="true"
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1F1215]/80 p-3 sm:p-5 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        dir={content.dir}
        className="relative my-auto flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] text-[#241C15] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#D8CBB8]/80 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <Film className="h-4.5 w-4.5 shrink-0 text-[#4A1D24]" />
            <div className="min-w-0 text-start">
              <h2 className="text-sm sm:text-base font-bold text-[#4A1D24] truncate">
                {ui.modalTitle}
              </h2>
              <p className="text-[11px] font-semibold text-[#8C6D33] tabular-nums">
                {ui.modalSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeAria}
            className="btn-liquid-motion flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#D8CBB8] bg-[#F3ECE0] text-[#4A1D24] hover:bg-[#EAE0D0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-6 flex justify-center">
              <PromoVideoPlayer
                onWillPlay={onWillPlay}
                autoPlayOnMount={autoPlayOnOpen}
                className="w-[228px] sm:w-[248px]"
              />
            </div>

            <div className="sm:col-span-6 flex flex-col gap-3 text-start">
              <p className="text-xs sm:text-sm leading-relaxed text-[#4A3B40]">
                {ui.modalDesc}
              </p>

              {downloadStatus && (
                <p className="rounded-xl border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 px-3 py-2 text-xs font-semibold text-[#2D6A4F]">
                  {downloadStatus}
                </p>
              )}

              <button
                type="button"
                onClick={() => void handleChromeDownload()}
                className="btn-liquid-motion inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#4A1D24] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] shadow-sm hover:bg-[#3A161C] cursor-pointer"
              >
                {needsChromeRedirect ? (
                  <>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    <span>{ui.downloadChromeBtn}</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 shrink-0" />
                    <span>{ui.downloadMp4Btn}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleShareSave()}
                className="btn-liquid-motion inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#D8CBB8] bg-white/90 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#4A1D24] hover:bg-[#EFE7D8] cursor-pointer"
              >
                <Share2 className="h-4 w-4 shrink-0 text-[#2D6A4F]" />
                <span>{ui.shareSaveBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopy()}
                className="btn-liquid-motion inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#D8CBB8] bg-white/80 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#4A1D24] hover:bg-[#EFE7D8] cursor-pointer"
              >
                {captionCopied ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-[#2D6A4F]" />
                    <span className="text-[#2D6A4F]">{ui.captionCopiedBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0 text-[#9C7A3C]" />
                    <span>{ui.copyCaptionBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
