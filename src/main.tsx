import './fonts.css';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { resolvePublicAssetUrl } from './utils/catalogLogic';

createRoot(document.getElementById('root')!).render(<App />);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = resolvePublicAssetUrl('/sw.js');
    navigator.serviceWorker.register(swUrl).catch(() => {
      // Service worker registration is non-blocking; ignore unsupported environments
    });
  });
}
