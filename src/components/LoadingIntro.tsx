'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface LoadingIntroProps {
  onComplete: () => void;
}

export function LoadingIntro({ onComplete }: LoadingIntroProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 1250;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          setTimeout(onComplete, 450);
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onComplete, 200);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[9990] flex flex-col justify-between bg-[#090909] p-6 md:p-12 border-b border-[#222222]"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[#999999]">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#C8FF00] animate-pulse" />
              BOOTING // HARSHAL_MAHAJAN.PORTFOLIO
            </span>
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-full border border-[#2A2A2A] px-3 py-1 text-[11px] text-[#999999] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              SKIP INTRO →
            </button>
          </div>

          <div className="my-auto max-w-4xl">
            <p className="font-mono text-xs tracking-[0.25em] text-[#C8FF00] mb-4">
              CHAPTER 00 // INITIALIZING INTELLIGENCE
            </p>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#F5F5F5]">
              BUILDING INTELLIGENCE.
              <br />
              <span className="text-[#999999]">ENGINEERING POSSIBILITIES.</span>
            </h1>
          </div>

          <div className="space-y-3">
            <div className="flex items-end justify-between font-mono">
              <span className="text-xs text-[#999999]">
                LOADING MODULES: GENAI / RAG / AGENTIC SYSTEMS
              </span>
              <span className="text-3xl md:text-5xl font-bold text-[#C8FF00] tabular-nums">
                {String(progress).padStart(3, '0')}%
              </span>
            </div>
            <div className="h-[2px] w-full bg-[#1C1C1C] overflow-hidden">
              <motion.div
                className="h-full bg-[#C8FF00]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
