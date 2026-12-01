import React, { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  ExternalLink,
  Eye,
  KeyRound,
  ListChecks,
  Mic,
  X,
} from 'lucide-react';
import { PRO_PAYMENT_LINKS, useProAccess } from '../lib/proAccess';

export interface ProUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextMessage?: string;
}

export const ProUpgradeModal: React.FC<ProUpgradeModalProps> = ({
  isOpen,
  onClose,
  contextMessage,
}) => {
  const { isPro, activateWithCode } = useProAccess();
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = activateWithCode(codeInput);
    if (ok) {
      setFeedback({
        type: 'success',
        text: 'Kode Pro berhasil diaktifkan! Seluruh fitur Pro kini terbuka penuh.',
      });
      setCodeInput('');
      window.setTimeout(() => {
        onClose();
      }, 950);
    } else {
      setFeedback({
        type: 'error',
        text: 'Kode aktivasi belum sesuai. Periksa kembali kode Anda.',
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upgrade ke Hafalanku Pro"
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] p-5 sm:p-6 shadow-[0_24px_60px_rgba(36,28,21,0.28)] space-y-4"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#4A1D24] text-[#FAF6EB] shadow-sm">
              <Crown className="h-5 w-5 text-[#E5C158]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#4A1D24]">
                Hafalanku Pro
              </h2>
              <p className="text-xs text-[#6B5A4D]">
                Buka seluruh fitur hafalan & latihan 30 Juz penuh
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal Pro"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E4D8C1] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {contextMessage && (
          <div className="rounded-2xl border border-[#D8CBB8] bg-[#F3ECE0] px-3.5 py-2.5 text-xs font-medium text-[#4A1D24]">
            {contextMessage}
          </div>
        )}

        {/* Pro Benefits List */}
        <div className="space-y-2.5 rounded-2xl border border-[#D8CBB8]/80 bg-[#F6F1E7] p-3.5">
          <div className="flex items-start gap-2.5">
            <ListChecks className="h-4 w-4 text-[#4A1D24] shrink-0 mt-0.5" />
            <div className="text-xs text-[#241C15]">
              <p className="font-bold text-[#4A1D24]">
                Checklist Hafalan per Ayat 30 Juz Penuh (Juz 1–30)
              </p>
              <p className="text-[#6B5A4D] mt-0.5">
                Tandai progres Sudah Hafal & Sudah Lancar secara rinci dari tingkat Juz, Halaman, hingga setiap Ayat.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Eye className="h-4 w-4 text-[#4A1D24] shrink-0 mt-0.5" />
            <div className="text-xs text-[#241C15]">
              <p className="font-bold text-[#4A1D24]">
                Mode Fokus & Uji Hafalan (Sembunyikan Ayat)
              </p>
              <p className="text-[#6B5A4D] mt-0.5">
                Latih kekuatan hafalan dengan menyembunyikan teks ayat atau menampilkan kata awal saja, lengkap dengan fitur intip per ayat.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Mic className="h-4 w-4 text-[#4A1D24] shrink-0 mt-0.5" />
            <div className="text-xs text-[#241C15]">
              <p className="font-bold text-[#4A1D24]">
                Pelacakan Bacaan Suara dengan Liquid Glass
              </p>
              <p className="text-[#6B5A4D] mt-0.5">
                Sorotan kapsul kaca bening per kata secara real-time mengikuti ayat yang sedang Anda baca.
              </p>
            </div>
          </div>
        </div>

        {/* External Payment Links: Trakteer & PayPal.Me */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#4A1D24]">
            Dukung & Dapatkan Kode Aktivasi Pro:
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={PRO_PAYMENT_LINKS.trakteerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#BE1E2D] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#A31926] transition-colors whitespace-nowrap"
            >
              <span>Trakteer</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
            <a
              href={PRO_PAYMENT_LINKS.paypalMeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#0070BA] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#005EA6] transition-colors whitespace-nowrap"
            >
              <span>PayPal.Me</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Activation Code Input Form */}
        <form onSubmit={handleActivate} className="space-y-2 pt-1">
          <label className="block text-xs font-bold text-[#4A1D24]">
            Punya Kode Aktivasi Pro?
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <KeyRound className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8E6F2C]" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="Masukkan kode aktivasi..."
                className="w-full min-h-[40px] rounded-xl border border-[#D8CBB8] bg-white ps-8 pe-3 text-xs font-semibold text-[#241C15] placeholder:text-[#8C7B6E] focus:border-[#4A1D24] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-[40px] rounded-xl bg-[#4A1D24] px-4 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A161C] transition-colors cursor-pointer whitespace-nowrap"
            >
              Aktifkan
            </button>
          </div>

          {feedback && (
            <p
              className={`text-xs font-semibold flex items-center gap-1.5 pt-0.5 ${
                feedback.type === 'success'
                  ? 'text-[#1E5E33]'
                  : 'text-[#8B2635]'
              }`}
            >
              {feedback.type === 'success' && (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </p>
          )}

          {isPro && !feedback && (
            <p className="text-[11px] font-semibold text-[#1E5E33] flex items-center gap-1 pt-0.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Akses Pro saat ini aktif untuk seluruh fitur.</span>
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
