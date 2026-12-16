import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface BootLoaderProps {
  onComplete: () => void;
}

export function BootLoader({ onComplete }: BootLoaderProps) {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem('akg-booted');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(false);
      onComplete();
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem('akg-booted', '1');
      } catch {
        // Ignore storage restrictions
      }
      setVisible(false);
      onComplete();
    }, 260);

    return () => window.clearTimeout(timer);
  }, [onComplete, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09090b] px-6 text-[#fafafa]"
        >
          <div className="w-full max-w-md space-y-5">
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
              <span>AKG // SYSTEM BOOT</span>
              <span className="text-blue-400">READY</span>
            </div>

            <div className="overflow-hidden rounded-full bg-white/10 p-[2px]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="h-1.5 w-full origin-left rounded-full bg-blue-500"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}