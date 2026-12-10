import { CheckCircle2 } from 'lucide-react';

interface ToastBannerProps {
  message: string | null;
}

export function ToastBanner({ message }: ToastBannerProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="copy-toast-banner"
      className="fixed bottom-5 right-5 z-50 pointer-events-none max-w-[calc(100vw-2.5rem)]"
    >
      <div className="liquid-glass-pill rounded-full px-4 py-2.5 flex items-center gap-2.5 shadow-xl view-settle">
        <CheckCircle2
          className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] shrink-0"
          aria-hidden="true"
        />
        <span className="text-xs sm:text-sm font-semibold text-[#002733] dark:text-white truncate">
          {message}
        </span>
      </div>
    </div>
  );
}
