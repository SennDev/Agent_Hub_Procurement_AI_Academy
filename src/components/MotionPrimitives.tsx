import { ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getStaggerDelay, MICRO_FADE_EASE } from '../utils/motionConfig';

interface AnimatedCopyIconProps {
  copied: boolean;
  className?: string;
  copyClassName?: string;
  checkClassName?: string;
}

export function AnimatedCopyIcon({
  copied,
  className = 'w-3.5 h-3.5',
  copyClassName = '',
  checkClassName = 'text-[#008C82] dark:text-[#C2FE06]',
}: AnimatedCopyIconProps) {
  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.72 }}
            transition={{ duration: 0.14, ease: MICRO_FADE_EASE }}
            className="inline-flex items-center justify-center"
          >
            <Check className={`${className} ${checkClassName}`} aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.12, ease: MICRO_FADE_EASE }}
            className="inline-flex items-center justify-center"
          >
            <Copy className={`${className} ${copyClassName}`} aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

interface AnimatedBadgeCountProps {
  value: number | string;
  className?: string;
}

export function AnimatedBadgeCount({
  value,
  className = '',
}: AnimatedBadgeCountProps) {
  return (
    <motion.span
      key={String(value)}
      initial={{ opacity: 0.55, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18, ease: MICRO_FADE_EASE }}
      className={`inline-block font-mono-tabular ${className}`}
    >
      {value}
    </motion.span>
  );
}

interface FirstViewportRevealProps {
  index?: number;
  children: ReactNode;
  className?: string;
}

export function FirstViewportReveal({
  index,
  children,
  className = '',
}: FirstViewportRevealProps) {
  const shouldStagger = typeof index === 'number' && index >= 0 && index < 6;
  const delay = shouldStagger ? getStaggerDelay(index) : 0;

  if (!shouldStagger) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay, ease: MICRO_FADE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
