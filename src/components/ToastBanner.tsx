import { CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface ToastBannerProps {
  message: string | null;
}

export function ToastBanner({ message }: ToastBannerProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key="toast-banner"
          role="status"
          aria-live="polite"
          data-testid="copy-toast-banner"
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
          className="fixed bottom-5 right-5 z-50 pointer-events-none max-w-[calc(100vw-2.5rem)]"
        >
          <div className="liquid-glass-pill rounded-full px-4 py-2.5 flex items-center gap-2.5 shadow-xl">
            <CheckCircle2
              className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs sm:text-sm font-semibold text-[#002733] dark:text-white truncate">
              {message}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
