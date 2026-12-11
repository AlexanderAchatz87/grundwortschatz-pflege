import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/lexend';
import '@fontsource-variable/atkinson-hyperlegible-next';
import { App } from './App';
import { FortschrittProvider } from './lib/fortschritt';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FortschrittProvider>
      <App />
    </FortschrittProvider>
  </StrictMode>,
);

// Offline-Betrieb: Service Worker nur in der veröffentlichten Version.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* ohne Offline-Modus weiter */ }); });
}
