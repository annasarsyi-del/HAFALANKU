import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import {
  applyDocumentLanguage,
  getStoredLanguage,
  LanguageProvider,
} from './i18n/LanguageContext';
import './index.css';

registerSW({ immediate: true });

applyDocumentLanguage(getStoredLanguage());

// Lock viewport scale against browser pinch-to-zoom & double-tap zoom (iOS Safari & Android Chrome)
// while keeping 1-finger horizontal swipe and vertical scroll completely intact.
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const preventGesture = (e: Event) => {
    e.preventDefault();
  };

  document.addEventListener('gesturestart', preventGesture, { passive: false });
  document.addEventListener('gesturechange', preventGesture, { passive: false });
  document.addEventListener('gestureend', preventGesture, { passive: false });

  document.addEventListener(
    'touchmove',
    (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Prevent trackpad / browser Ctrl+Wheel zoom
  window.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Prevent iOS Safari double-tap zoom on non-interactive surfaces
  let lastTouchEndTs = 0;
  document.addEventListener(
    'touchend',
    (e: TouchEvent) => {
      if (e.touches.length > 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, button, a, label, [role="button"]')) {
        lastTouchEndTs = 0;
        return;
      }
      const now = Date.now();
      if (now - lastTouchEndTs > 0 && now - lastTouchEndTs <= 300) {
        e.preventDefault();
      }
      lastTouchEndTs = now;
    },
    { passive: false }
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>
);
