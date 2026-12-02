import React from 'react';
import { toArabicIndicDigits } from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';

interface AyahBadgeProps {
  number: number;
  surahName?: string;
  onClick?: () => void;
  title?: string;
  isMemorized?: boolean;
  isFluent?: boolean;
  isActive?: boolean;
  className?: string;
}

export const AyahBadge: React.FC<AyahBadgeProps> = ({
  number,
  surahName,
  onClick,
  title,
  isMemorized = false,
  isFluent = false,
  isActive = false,
  className = '',
}) => {
  const { t } = useLanguage();
  const arabicDigits = toArabicIndicDigits(number);
  const isThreeDigits = number >= 100;
  const ariaLabel = surahName
    ? `${t.card.surahPrefix} ${surahName} ${t.detail.ayahLabel(number)}`
    : t.detail.ayahLabel(number);
  const resolvedTitle =
    title ??
    (onClick && surahName
      ? `${surahName} ${t.detail.ayahLabel(number)}`
      : undefined);

  const fillColor = isActive
    ? '#EFE3C6'
    : isFluent
      ? '#E7DFC5'
      : isMemorized
        ? '#E6EFE7'
        : '#FAF6EB';

  const strokeColorClass = isActive
    ? 'text-[#4A1D24]'
    : isFluent
      ? 'text-[#8E6F2C]'
      : isMemorized
        ? 'text-[#2D6A4F]'
        : 'text-[#B89B5E]';

  const digitColorClass = isActive
    ? 'text-[#4A1D24]'
    : isMemorized && !isFluent
      ? 'text-[#1F4E3A]'
      : 'text-[#6B5428]';

  const innerContent = (
    <>
      {/* Classic 8-point gold ornate verse medallion with strict 28x28 bounds */}
      <svg
        width="28"
        height="28"
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`w-full h-full block ${strokeColorClass}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M18 1.5L21.8 5.8L27.5 4.8L28.5 10.5L33.5 13.5L31.2 18L33.5 22.5L28.5 25.5L27.5 31.2L21.8 30.2L18 34.5L14.2 30.2L8.5 31.2L7.5 25.5L2.5 22.5L4.8 18L2.5 13.5L7.5 10.5L8.5 4.8L14.2 5.8L18 1.5Z"
          fill={fillColor}
          stroke="currentColor"
          strokeWidth={isActive ? '1.9' : '1.45'}
          strokeLinejoin="round"
        />
        <circle
          cx="18"
          cy="18"
          r="11.2"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeOpacity="0.65"
        />
      </svg>
      <span
        dir="ltr"
        className={`font-arabic absolute inset-0 flex items-center justify-center font-bold leading-none pt-[1px] ${
          isThreeDigits ? 'text-[10px]' : 'text-[11.5px]'
        } ${digitColorClass}`}
      >
        {arabicDigits}
      </span>
    </>
  );

  const baseWrapperClass =
    'inline-flex items-center justify-center relative w-7 h-7 shrink-0 align-middle mx-1 select-none';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        aria-pressed={isActive || undefined}
        title={resolvedTitle}
        className={`${baseWrapperClass} cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-95 ${
          isActive ? 'scale-110' : ''
        } ${className}`}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <span
      aria-label={ariaLabel}
      title={resolvedTitle}
      className={`${baseWrapperClass} ${className}`}
    >
      {innerContent}
    </span>
  );
};
