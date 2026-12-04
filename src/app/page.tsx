'use client';

import { useEffect, useState } from 'react';
import { CHAPTERS } from '@/data/portfolioData';
import { CustomCursor } from '@/components/CustomCursor';
import { LoadingIntro } from '@/components/LoadingIntro';
import { ChapterNav } from '@/components/ChapterNav';
import { HeroSection } from '@/components/HeroSection';
import { AboutSection } from '@/components/AboutSection';
import { StackSection } from '@/components/StackSection';
import { ProjectsSection } from '@/components/ProjectsSection';
import { ExperienceSection } from '@/components/ExperienceSection';
import { GitHubSection } from '@/components/GitHubSection';
import { AIAssistantSection } from '@/components/AIAssistantSection';
import { ContactSection } from '@/components/ContactSection';
import { ResumeView } from '@/components/ResumeView';

export default function HomePage() {
  const [introDone, setIntroDone] = useState(false);
  const [activeChapter, setActiveChapter] = useState('home');
  const [resumeOpen, setResumeOpen] = useState(false);

  // Read initial hash on mount
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'resume') {
        setResumeOpen(true);
        return;
      }
      setResumeOpen(false);
      if (CHAPTERS.some((c) => c.id === hash)) {
        setActiveChapter(hash);
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const initialHash = window.location.hash.replace('#', '');
    if (initialHash === 'resume') {
      setResumeOpen(true);
    } else if (initialHash && CHAPTERS.some((c) => c.id === initialHash)) {
      setActiveChapter(initialHash);
      if (initialHash !== 'home') {
        setTimeout(() => {
          document.getElementById(initialHash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
      }
    }

    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  // Sync URL hash when activeChapter or resumeOpen changes (keep root URL clean on home)
  useEffect(() => {
    if (!resumeOpen && activeChapter === 'home') {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      return;
    }

    const targetHash = resumeOpen ? '#resume' : `#${activeChapter}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [activeChapter, resumeOpen]);

  // Track active chapter on scroll
  useEffect(() => {
    let rafId = 0;

    const updateActiveChapter = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollBottom >= docHeight - 40) {
        setActiveChapter(CHAPTERS[CHAPTERS.length - 1].id);
        return;
      }

      const triggerY = Math.min(window.innerHeight * 0.35, 280);
      let currentId = CHAPTERS[0].id;

      for (const chapter of CHAPTERS) {
        const el = document.getElementById(chapter.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          currentId = chapter.id;
        }
      }

      setActiveChapter(currentId);
    };

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveChapter);
    };

    updateActiveChapter();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleHireMeFromResume = () => {
    setResumeOpen(false);
    setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#F5F5F5] print:min-h-0 print:bg-white print:text-[#111111]">
      <CustomCursor />
      {!introDone && <LoadingIntro onComplete={() => setIntroDone(true)} />}

      <div className={resumeOpen ? 'print:hidden' : undefined}>
        <ChapterNav activeChapter={activeChapter} onOpenResume={() => setResumeOpen(true)} />
      </div>

      <main className={resumeOpen ? 'print:hidden' : undefined}>
        <HeroSection onOpenResume={() => setResumeOpen(true)} />
        <AboutSection />
        <StackSection />
        <ProjectsSection />
        <ExperienceSection />
        <GitHubSection />
        <AIAssistantSection />
      </main>

      <div className={resumeOpen ? 'print:hidden' : undefined}>
        <ContactSection />
      </div>

      {resumeOpen && (
        <ResumeView onClose={() => setResumeOpen(false)} onHireMe={handleHireMeFromResume} />
      )}
    </div>
  );
}
