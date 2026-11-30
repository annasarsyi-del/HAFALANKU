import React from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { useLanguage, type AppLanguageCode } from '../i18n/LanguageContext';

interface LanguageSelectorProps {
  variant?: 'compact' | 'panel';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const { language, setLanguage, languageMeta, languages, t } = useLanguage();

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  if (variant === 'panel') {
    return (
      <section
        aria-label={t.language.sectionTitle}
        data-no-splash-dismiss="true"
        onClick={stopBubble}
        className={`space-y-2.5 ${className}`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-[#8C6D33]">
            {t.language.sectionTitle}
          </h3>
          <span className="rounded-full bg-[#4A0E17]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#4A0E17]">
            {languageMeta.shortLabel} · {languageMeta.nativeName}
          </span>
        </div>

        <div className="rounded-2xl border border-[#CDB89E]/70 bg-white/85 p-3.5 shadow-xs space-y-2">
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#4A0E17]">
              <Globe className="h-3.5 w-3.5 text-[#8C6D33] shrink-0" />
              <span>{t.language.label}</span>
            </span>

            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguageCode)}
                onClick={stopBubble}
                onKeyDown={stopBubble}
                aria-label={t.language.selectAria}
                data-no-splash-dismiss="true"
                className="w-full appearance-none rounded-xl border border-[#CDB89E]/80 bg-[#FAF6EE] px-3.5 py-2.5 pe-9 text-xs font-bold text-[#4A0E17] focus:border-[#4A0E17] focus:outline-none cursor-pointer"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.shortLabel})
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A0E17]/75"
              />
            </div>
          </label>

          <p className="text-[11px] leading-relaxed text-[#5A4A4F]">
            {t.language.hint}
          </p>
        </div>
      </section>
    );
  }

  return (
    <div
      data-no-splash-dismiss="true"
      onClick={stopBubble}
      onMouseDown={stopBubble}
      onTouchStart={stopBubble}
      className={`relative inline-flex items-center ${className}`}
    >
      <div className="btn-liquid-glass inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 rounded-full border border-[#CDB89E]/80 bg-[#FAF6EE]/92 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-[#4A0E17] shadow-xs pointer-events-none select-none">
        <Globe className="h-3.5 w-3.5 text-[#8C6D33] shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">
          {languageMeta.nativeName}
        </span>
        <span className="sm:hidden whitespace-nowrap">
          {languageMeta.shortLabel}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-[#4A0E17]/75 shrink-0" />
      </div>

      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value as AppLanguageCode)}
        onClick={stopBubble}
        onKeyDown={stopBubble}
        aria-label={t.language.selectAria}
        data-no-splash-dismiss="true"
        className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName} ({lang.shortLabel})
          </option>
        ))}
      </select>
    </div>
  );
};
