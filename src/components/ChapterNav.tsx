'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { CHAPTERS } from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';

interface ChapterNavProps {
  activeChapter: string;
  onOpenResume: () => void;
}

export function ChapterNav({ activeChapter, onOpenResume }: ChapterNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToChapter = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const current = CHAPTERS.find((c) => c.id === activeChapter) ?? CHAPTERS[0];

  return (
    <>
      {/* Top minimal bar */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#1A1A1A] bg-[#090909]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 md:px-10">
          <button
            type="button"
            onClick={() => scrollToChapter('home')}
            className="flex items-center gap-3 text-left group"
          >
            <BrandLogo />
          </button>

          {/* Active chapter indicator in header */}
          <div className="hidden lg:flex items-center gap-2 font-mono text-xs text-[#999999]">
            <span className="text-[#C8FF00]">{current.number}</span>
            <span>—</span>
            <span className="text-[#F5F5F5]">{current.label}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenResume}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#111111] px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-[#CCCCCC] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              RESUME
            </button>

            <button
              type="button"
              onClick={() => scrollToChapter('assistant')}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#111111] px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF00] animate-pulse" />
              ASK HARSHAL AI
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#111111] text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Fixed Right-Side Chapter Rail */}
      <nav
        aria-label="Chapter Navigation"
        className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 lg:flex flex-col items-end gap-2.5"
      >
        {CHAPTERS.map((chapter) => {
          const isActive = activeChapter === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => scrollToChapter(chapter.id)}
              className="group flex items-center gap-3 py-1 text-right focus:outline-none"
            >
              <span
                className={`font-mono text-[11px] tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'text-[#C8FF00] opacity-100 translate-x-0'
                    : 'text-[#999999] opacity-60 group-hover:opacity-100 group-hover:text-[#F5F5F5]'
                }`}
              >
                {chapter.number} — {chapter.label}
              </span>
              <span
                className={`block h-[2px] transition-all duration-300 ${
                  isActive
                    ? 'w-7 bg-[#C8FF00]'
                    : 'w-3 bg-[#333333] group-hover:w-5 group-hover:bg-[#999999]'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 flex flex-col justify-center overflow-y-auto bg-[#090909]/95 px-6 py-20 backdrop-blur-lg lg:hidden"
          >
            <div className="space-y-4">
              <p className="font-mono text-xs tracking-[0.25em] text-[#999999]">
                CHAPTERS // INDEX
              </p>
              <div className="flex flex-col gap-3">
                {CHAPTERS.map((chapter) => {
                  const isActive = activeChapter === chapter.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => scrollToChapter(chapter.id)}
                      className={`flex items-center justify-between border-b border-[#1D1D1D] pb-3 text-left font-display text-2xl font-semibold transition ${
                        isActive ? 'text-[#C8FF00]' : 'text-[#F5F5F5]'
                      }`}
                    >
                      <span>{chapter.label}</span>
                      <span className="font-mono text-sm text-[#999999]">{chapter.number}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
