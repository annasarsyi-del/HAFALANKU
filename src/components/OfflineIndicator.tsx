import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useLanguage } from '../i18n/LanguageContext';

export const OfflineIndicator: React.FC = () => {
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 left-4 z-40 flex items-center gap-2 rounded-xl border border-[#CDB89E]/50 bg-[#4A1D24] px-3.5 py-2 text-xs font-medium text-[#FDFBF7] shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#D8C4A9] shrink-0" />
      <span>{t.offline.message}</span>
    </div>
  );
};
