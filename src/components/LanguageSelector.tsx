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
        className={`space-y-2 ${className}`}
      >
        <h3 className="text-xs font-bold text-[#8C6D33]">
          {t.language.sectionTitle}
        </h3>

        <div className="rounded-2xl border border-[#CDB89E]/70 bg-white/85 p-2.5 shadow-xs">
          <div className="relative flex items-center">
            <Globe
              aria-hidden="true"
              className="pointer-events-none absolute start-3.5 h-3.5 w-3.5 text-[#8C6D33]"
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as AppLanguageCode)}
              onClick={stopBubble}
              onKeyDown={stopBubble}
              aria-label={t.language.selectAria}
              data-no-splash-dismiss="true"
              className="w-full appearance-none rounded-xl border border-[#CDB89E]/80 bg-[#FAF6EE] py-2 ps-9 pe-8 text-xs font-bold text-[#4A0E17] focus:border-[#4A0E17] focus:outline-none cursor-pointer"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.shortLabel})
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute end-3 h-4 w-4 text-[#4A0E17]/75"
            />
          </div>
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
