import { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Translations } from '../i18n/translations';
import { BACKDROP_TRANSITION, OVERLAY_SPRING } from '../utils/motionConfig';
import { useBodyScrollLock } from '../utils/motionConfig';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

interface PWAControlsProps {
  t: Translations;
}

export function PWAInstallButton({ t }: PWAControlsProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useBodyScrollLock(showIOSGuide);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold neu-inset text-[#00686E] dark:text-[#C2FE06] hover:text-[#002733] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.pwaInstallBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold neu-inset text-[#00686E] dark:text-[#C2FE06] hover:text-[#002733] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.pwaInstallIosBtn}</span>
        </button>

        <AnimatePresence>
          {showIOSGuide && (
            <motion.div
              key="pwa-ios-guide-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={BACKDROP_TRANSITION}
              onClick={() => setShowIOSGuide(false)}
              className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop-blur p-4"
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={t.pwaIosTitle}
                initial={{ opacity: 0, scale: 0.97, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 6 }}
                transition={OVERLAY_SPRING}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm neu-panel organic-card p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-[#002733] dark:text-white">
                    {t.pwaIosTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    aria-label={t.pwaCloseBtn}
                    className="neu-inset p-1.5 rounded-full text-[#002733]/70 dark:text-[#F0F6F6]/70 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <ol className="space-y-2 text-xs text-[#002733]/80 dark:text-[#F0F6F6]/80 leading-relaxed list-decimal list-inside">
                  <li>{t.pwaIosStep1}</li>
                  <li>{t.pwaIosStep2}</li>
                </ol>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full neu-btn-primary py-2 rounded-full text-xs font-semibold cursor-pointer"
                >
                  {t.pwaCloseBtn}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ t }: PWAControlsProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#002733] dark:bg-[#0D2129] border border-[#C2FE06]/40 px-3.5 py-2 text-xs font-semibold text-[#F0F6F6] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
      <span>{t.pwaOfflineBanner}</span>
    </div>
  );
}
