'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowDown, FileText, Github, Linkedin, Mail, MapPin, GraduationCap } from 'lucide-react';
import LeetcodeIcon from '@thesvg/react/leetcode';
import { PERSONAL_INFO } from '../data/portfolioData';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  onOpenResume: () => void;
}

export function HeroSection({ onOpenResume }: HeroSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (headlineRef.current) {
      gsap.fromTo(
        headlineRef.current.querySelectorAll('.hero-line'),
        { y: 48, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.14,
          ease: 'power3.out',
          delay: 0.15,
        }
      );
    }
  }, []);

  // Interactive neural-network particle field
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const mouse = { x: -9999, y: -9999 };
    const particleCount = Math.min(64, Math.floor((width * height) / 22000));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 1.6 + 0.8,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const dxMouse = p.x - mouse.x;
        const dyMouse = p.y - mouse.y;
        const distMouse = Math.hypot(dxMouse, dyMouse);

        ctx.beginPath();
        ctx.arc(p.x, p.y, distMouse < 140 ? p.radius * 1.7 : p.radius, 0, Math.PI * 2);
        ctx.fillStyle = distMouse < 140 ? 'rgba(200, 255, 0, 0.85)' : 'rgba(245, 245, 245, 0.35)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            const alpha = (1 - dist / 135) * 0.16;
            ctx.strokeStyle =
              distMouse < 150 ? `rgba(200, 255, 0, ${alpha * 1.8})` : `rgba(255, 255, 255, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#090909] bg-editorial-grid pt-24 pb-10 px-5 md:px-10 lg:pr-56"
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
        aria-hidden="true"
      />

      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute -top-32 left-1/4 h-[420px] w-[420px] rounded-full bg-[#C8FF00]/6 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl pt-6 md:pt-12">
        {/* Top Metadata Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E1E1E] pb-5"
        >
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00]">
              00 // {PERSONAL_INFO.name}
            </p>
            <p className="mt-1 font-mono text-xs tracking-[0.2em] text-[#999999]">
              {PERSONAL_INFO.role}
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#242424] bg-[#111111]/90 px-4 py-1.5 font-mono text-[11px] text-[#F5F5F5]">
            <span className="h-2 w-2 rounded-full bg-[#C8FF00] animate-pulse" />
            <span>{PERSONAL_INFO.availability}</span>
          </div>
        </motion.div>

        {/* Main Editorial Name & Headline */}
        <div className="mt-10 md:mt-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="mb-5 flex flex-wrap items-center gap-3"
          >
            <span className="h-[2px] w-8 bg-[#C8FF00]" aria-hidden="true" />
            <p className="font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-[0.08em] text-[#F5F5F5]">
              HARSHAL <span className="text-[#C8FF00]">MAHAJAN</span>
            </p>
          </motion.div>

          <h1
            ref={headlineRef}
            className="font-display text-4xl sm:text-6xl md:text-8xl lg:text-[6.25rem] font-bold leading-[0.98] sm:leading-[0.94] tracking-tight text-[#F5F5F5] break-words"
          >
            <span className="hero-line block">{PERSONAL_INFO.headlineTop}</span>
            <span className="hero-line block text-[#999999] mt-2">
              Engineering <span className="text-[#C8FF00]">Possibilities.</span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-8 max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-[#999999]"
          >
            {PERSONAL_INFO.intro}
          </motion.p>
        </div>

        {/* Info & Action Row */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.48 }}
          className="mt-10 flex flex-col gap-8 border-t border-[#1E1E1E] pt-8 md:flex-row md:items-center md:justify-between"
        >
          <div className="flex flex-col gap-2.5 font-mono text-xs text-[#999999]">
            <span className="flex items-center gap-2 text-[#F5F5F5]">
              <MapPin className="h-3.5 w-3.5 text-[#C8FF00]" />
              {PERSONAL_INFO.location}
            </span>
            <span className="flex items-center gap-2">
              <GraduationCap className="h-3.5 w-3.5 text-[#C8FF00]" />
              {PERSONAL_INFO.educationShort}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton
              onClick={() => scrollTo('projects')}
              cursorText="VIEW"
              className="inline-flex items-center gap-2 rounded-full bg-[#C8FF00] px-6 py-3 font-mono text-xs font-semibold tracking-wider text-[#090909] transition hover:bg-[#d8ff4d]"
            >
              EXPLORE PROJECTS
            </MagneticButton>

            <MagneticButton
              onClick={onOpenResume}
              cursorText="CV"
              className="inline-flex items-center gap-2 rounded-full border border-[#C8FF00]/60 bg-[#111111] px-5 py-3 font-mono text-xs font-semibold text-[#C8FF00] transition hover:bg-[#C8FF00] hover:text-[#090909]"
            >
              <FileText className="h-3.5 w-3.5" />
              RESUME
            </MagneticButton>

            <MagneticButton
              href={`mailto:${PERSONAL_INFO.email}`}
              cursorText="MAIL"
              className="inline-flex items-center gap-2 rounded-full border border-[#2B2B2B] bg-[#111111] px-4 py-3 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              <Mail className="h-3.5 w-3.5" />
              EMAIL
            </MagneticButton>

            <MagneticButton
              href={PERSONAL_INFO.linkedinUrl || '#contact'}
              target={PERSONAL_INFO.linkedinUrl ? '_blank' : undefined}
              rel={PERSONAL_INFO.linkedinUrl ? 'noreferrer' : undefined}
              className="inline-flex items-center gap-2 rounded-full border border-[#2B2B2B] bg-[#111111] px-4 py-3 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              {PERSONAL_INFO.linkedinUrl ? 'LINKEDIN' : 'LINKEDIN (ADD URL)'}
            </MagneticButton>

            <MagneticButton
              href={PERSONAL_INFO.githubUrl || '#activity'}
              target={PERSONAL_INFO.githubUrl ? '_blank' : undefined}
              rel={PERSONAL_INFO.githubUrl ? 'noreferrer' : undefined}
              className="inline-flex items-center gap-2 rounded-full border border-[#2B2B2B] bg-[#111111] px-4 py-3 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              <Github className="h-3.5 w-3.5" />
              {PERSONAL_INFO.githubUrl ? 'GITHUB' : 'GITHUB (ADD URL)'}
            </MagneticButton>

            <MagneticButton
              href={PERSONAL_INFO.leetcodeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#2B2B2B] bg-[#111111] px-4 py-3 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              <LeetcodeIcon className="h-3.5 w-3.5" />
              LEETCODE
            </MagneticButton>
          </div>
        </motion.div>
      </div>

      {/* Interactive Scroll Indicator */}
      <div className="relative z-10 mx-auto mt-12 flex w-full max-w-6xl items-center justify-between">
        <button
          type="button"
          onClick={() => scrollTo('about')}
          className="group inline-flex items-center gap-3 font-mono text-xs tracking-[0.22em] text-[#999999] transition hover:text-[#C8FF00]"
        >
          <span>SCROLL TO EXPLORE</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="text-[#C8FF00]"
          >
            <ArrowDown className="h-4 w-4" />
          </motion.span>
        </button>

        <span className="hidden sm:block font-mono text-[11px] text-[#555555]">
          LAT 18.5204° N // LON 73.8567° E
        </span>
      </div>
    </section>
  );
}
