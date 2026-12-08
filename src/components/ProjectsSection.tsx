'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Play,
  X,
} from 'lucide-react';
import { FEATURED_PROJECTS, type ProjectItem } from '../data/portfolioData';

const CARD_METRICS: Record<string, { value: string; label: string }[]> = {
  'ENTERPRISE AI CODE ASSISTANT': [
    { value: 'TOP-30', label: 'DENSE RETRIEVAL' },
    { value: 'QDRANT', label: 'VECTOR STORE' },
    { value: 'RERANK', label: 'CROSS-ENCODER' },
  ],
  'MULTIMODAL AGENTIC AI APPLICATION': [
    { value: '5 INPUTS', label: 'TEXT PDF IMG AUD YT' },
    { value: 'LANGGRAPH', label: 'PLAN · VAL · EXEC' },
    { value: '6 TOOLS', label: 'DOCKER · RENDER' },
  ],
  'MLPILOT – AGENTIC ML EXPERIMENTATION PLATFORM': [
    { value: 'LANGGRAPH', label: 'POSTGRES CHECKPOINT' },
    { value: '9 MODELS', label: '4 ALEMBIC MIGRATIONS' },
    { value: 'M1 – M5', label: 'HITL · FASTAPI' },
  ],
  'POWER BI MCP AI ANALYST': [
    { value: 'MCP + DAX', label: 'POWER BI · FABRIC' },
    { value: 'GEMINI AI', label: 'SCHEMA-GROUNDED' },
    { value: 'PBIX / XMLA', label: 'SVG ANALYTICS' },
  ],
  'AZURE DEMAND FORECASTING & CAPACITY OPTIMIZATION': [
    { value: 'MEDALLION', label: 'BRONZE · SILVER · GOLD' },
    { value: '5 MODELS', label: 'MAPE AUTO-SELECT' },
    { value: '4 VIEWS', label: 'POWER BI DASHBOARDS' },
  ],
  'BASKET LANE – AI CUSTOMER SUPPORT AGENT': [
    { value: '1,548 TESTS', label: '0 FAILURES · PYTEST' },
    { value: '116 / 116', label: 'GOLDEN DATASET EVAL' },
    { value: 'HITL FLOW', label: 'RULES-FIRST · 4/4 MUT' },
  ],
};

function getCardMetrics(project: ProjectItem) {
  const byName = CARD_METRICS[project.name.toUpperCase()];
  if (byName) {
    return byName;
  }
  return [
    { value: `${project.architecture.length} STAGES`, label: 'PIPELINE FLOW' },
    { value: `${project.technologies.length} TECHS`, label: 'CORE STACK' },
    { value: project.status, label: 'PROJECT STATUS' },
  ];
}

function getCardTransform(offset: number, isMobile: boolean, isTablet: boolean) {
  const absOffset = Math.abs(offset);
  const sign = offset === 0 ? 0 : offset < 0 ? -1 : 1;

  if (absOffset === 0) {
    return { x: 0, scale: 1, rotateY: 0, zIndex: 30, opacity: 1, interactive: true };
  }
  if (absOffset === 1) {
    const spread = isMobile ? 22 : isTablet ? 155 : 235;
    return {
      x: sign * spread,
      scale: isMobile ? 0.92 : 0.88,
      rotateY: isMobile ? 0 : sign * -8,
      zIndex: 20,
      opacity: isMobile ? 0.35 : 0.62,
      interactive: true,
    };
  }
  if (absOffset === 2) {
    const spread = isMobile ? 38 : isTablet ? 245 : 390;
    return {
      x: sign * spread,
      scale: isMobile ? 0.84 : 0.76,
      rotateY: isMobile ? 0 : sign * -14,
      zIndex: 10,
      opacity: isMobile ? 0.16 : 0.34,
      interactive: true,
    };
  }
  return {
    x: 0,
    scale: 0.72,
    rotateY: 0,
    zIndex: 0,
    opacity: 0,
    interactive: false,
  };
}

function InteractiveArchitecture({ project }: { project: ProjectItem }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [simulating, setSimulating] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopSimulation = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setSimulating(false);
  };

  useEffect(() => {
    setActiveIndex(0);
    stopSimulation();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [project.number]);

  const runSimulation = () => {
    if (simulating) {
      stopSimulation();
      return;
    }
    stopSimulation();
    setSimulating(true);
    setActiveIndex(0);
    let step = 0;
    intervalRef.current = setInterval(() => {
      step += 1;
      if (step >= project.architecture.length) {
        stopSimulation();
      } else {
        setActiveIndex(step);
      }
    }, 420);
  };

  const activeNode = project.architecture[activeIndex] ?? project.architecture[0];

  return (
    <div className="rounded-2xl border border-[#222222] bg-[#0B0B0B] p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#999999]">
          <Layers className="h-3.5 w-3.5 text-[#C8FF00]" />
          <span>INTERACTIVE ARCHITECTURE PIPELINE</span>
        </div>
        <button
          type="button"
          onClick={runSimulation}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#141414] px-3 py-1 font-mono text-[11px] text-[#C8FF00] transition hover:border-[#C8FF00]"
        >
          <Play className="h-3 w-3" />
          {simulating ? 'TRACING FLOW...' : 'TRACE FLOW'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {project.architecture.map((node, idx) => {
          const isActive = idx === activeIndex;
          const isVisited = idx < activeIndex;
          return (
            <div key={node.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopSimulation();
                  setActiveIndex(idx);
                }}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  isActive
                    ? 'border-[#C8FF00] bg-[#C8FF00]/12 text-[#F5F5F5]'
                    : isVisited
                      ? 'border-[#C8FF00]/40 bg-[#12160D] text-[#E5E5E5]'
                      : 'border-[#222222] bg-[#121212] text-[#999999] hover:border-[#444444] hover:text-[#F5F5F5]'
                }`}
              >
                <span className="block font-mono text-[9px] tracking-widest text-[#C8FF00]">
                  {node.tag}
                </span>
                <span className="font-mono text-xs font-medium">{node.label}</span>
              </button>
              {idx < project.architecture.length - 1 && (
                <ArrowRight
                  className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                    isVisited ? 'text-[#C8FF00]/70' : 'text-[#444444]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#1E1E1E] bg-[#121212] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="rounded bg-[#C8FF00] px-2 py-0.5 font-mono text-[10px] font-bold text-[#090909]">
            STEP {String(activeIndex + 1).padStart(2, '0')}
          </span>
          <span className="font-display text-sm font-semibold text-[#F5F5F5]">
            {activeNode.label}
          </span>
        </div>
        <p className="font-mono text-xs text-[#999999]">{activeNode.detail}</p>
      </div>
    </div>
  );
}

function PowerBIMockup({ liveDemoUrl }: { liveDemoUrl?: string }) {
  const [selectedDash, setSelectedDash] = useState(0);
  const dashboards = [
    {
      name: 'Cloud Summary',
      series: [42, 58, 51, 74, 68, 86, 92],
      note: 'Unified Snowflake, GCP & REST API KPIs from Medallion Gold layer',
    },
    {
      name: 'Regional Analysis',
      series: [78, 84, 69, 91, 88, 76, 95],
      note: 'Usage units, peak usage, cloud demand index & WoW growth by region',
    },
    {
      name: 'Compute Forecast',
      series: [60, 64, 72, 70, 81, 85, 89],
      note: 'Automated MAPE-selected daily & 12-month compute capacity forecasts',
    },
    {
      name: 'Storage Forecast',
      series: [35, 48, 44, 59, 63, 71, 77],
      note: 'Drill-through storage demand projections for capacity optimization',
    },
  ];

  const active = dashboards[selectedDash];

  return (
    <div className="rounded-2xl border border-[#222222] bg-[#0B0B0B] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex items-center gap-2 font-mono text-xs text-[#C8FF00]">
            <BarChart3 className="h-4 w-4" />
            POWER BI DASHBOARD PREVIEW (4 INTERACTIVE VIEWS)
          </span>
          {liveDemoUrl && (
            <a
              href={liveDemoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#C8FF00] transition hover:bg-[#C8FF00] hover:text-[#090909]"
            >
              OPEN LIVE POWER BI ↗
            </a>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {dashboards.map((dash, idx) => (
            <button
              key={dash.name}
              type="button"
              onClick={() => setSelectedDash(idx)}
              className={`rounded-md px-2.5 py-1 font-mono text-[10px] transition ${
                selectedDash === idx
                  ? 'bg-[#C8FF00] text-[#090909] font-semibold'
                  : 'border border-[#252525] bg-[#131313] text-[#999999] hover:text-[#F5F5F5]'
              }`}
            >
              0{idx + 1}. {dash.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end rounded-xl border border-[#1B1B1B] bg-[#111111] p-4">
        <div className="md:col-span-2 flex items-end gap-2.5 h-28 pt-2">
          {active.series.map((val, i) => (
            <motion.div
              key={`${selectedDash}-${i}`}
              initial={{ height: 0 }}
              animate={{ height: `${val}%` }}
              transition={{ duration: 0.45, delay: i * 0.05 }}
              className="flex-1 rounded-t bg-gradient-to-t from-[#C8FF00]/30 to-[#C8FF00]"
            />
          ))}
        </div>
        <div className="space-y-2 border-t md:border-t-0 md:border-l border-[#222222] pt-3 md:pt-0 md:pl-4">
          <p className="font-display text-sm font-semibold text-[#F5F5F5]">{active.name}</p>
          <p className="font-mono text-[11px] text-[#999999] leading-relaxed">{active.note}</p>
        </div>
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const [activeIndex, setActiveIndex] = useState(1);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(1280);
  const sectionRef = useRef<HTMLElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeModalBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const draggingCenterRef = useRef(false);
  const wheelDeltaRef = useRef(0);
  const lastWheelSwitchRef = useRef(0);
  const lastWheelMagnitudeRef = useRef(0);
  const lastWheelDirRef = useRef(0);
  const wheelResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!modalProject) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      closeModalBtnRef.current?.focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalProject(null);
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      lastFocusedRef.current?.focus();
    };
  }, [modalProject]);

  const total = FEATURED_PROJECTS.length;
  const safeActiveIndex = total > 0 ? activeIndex % total : 0;
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || modalProject || total <= 1) return;

    const handleWheel = (e: WheelEvent) => {
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 320 : 1;
      const dx = e.deltaX * scale;
      const dy = e.deltaY * scale;

      const horizontalDelta =
        Math.abs(dx) > Math.abs(dy)
          ? dx
          : e.shiftKey && Math.abs(dy) > 0
            ? dy
            : 0;

      if (Math.abs(horizontalDelta) <= 2) return;

      e.preventDefault();

      const now = performance.now();
      const dir = Math.sign(horizontalDelta);
      const mag = Math.abs(horizontalDelta);
      const elapsed = now - lastWheelSwitchRef.current;

      // Ignore trackpad deceleration inertia tail after switching a card
      if (elapsed < 210) {
        wheelDeltaRef.current = 0;
        lastWheelMagnitudeRef.current = mag;
        return;
      }
      if (
        elapsed < 550 &&
        dir === lastWheelDirRef.current &&
        mag <= lastWheelMagnitudeRef.current * 1.15
      ) {
        wheelDeltaRef.current = 0;
        lastWheelMagnitudeRef.current = mag;
        return;
      }

      lastWheelMagnitudeRef.current = mag;
      wheelDeltaRef.current += horizontalDelta;

      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = setTimeout(() => {
        wheelDeltaRef.current = 0;
      }, 150);

      if (Math.abs(wheelDeltaRef.current) >= 28) {
        const goNext = wheelDeltaRef.current > 0;
        wheelDeltaRef.current = 0;
        lastWheelSwitchRef.current = now;
        lastWheelDirRef.current = dir;
        setActiveIndex((prev) => (goNext ? (prev + 1) % total : (prev - 1 + total) % total));
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }
    };
  }, [modalProject, total]);

  const getRelativeOffset = (index: number) => {
    let diff = index - safeActiveIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const prevProject = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const nextProject = () => setActiveIndex((prev) => (prev + 1) % total);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -300) {
      nextProject();
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      prevProject();
    }
  };

  const handleDeckPanEnd = (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (draggingCenterRef.current) return;
    if (Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
    if (info.offset.x < -45 || info.velocity.x < -280) {
      nextProject();
    } else if (info.offset.x > 45 || info.velocity.x > 280) {
      prevProject();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative overflow-hidden overscroll-x-contain border-t border-[#1A1A1A] bg-[#090909] py-16 md:py-24 px-5 md:px-10 lg:pr-52"
    >
      <div className="mx-auto max-w-6xl">
        {/* Editorial Chapter Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-14 max-w-2xl"
        >
          <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00] mb-4">
            03 // FEATURED PROJECTS
          </p>
          <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F5F5F5]">
            SYSTEMS BUILT FOR <span className="text-[#C8FF00]">REAL-WORLD AI.</span>
          </h2>
          <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#999999]">
            Click any card to bring it forward, or open the full case study for the interactive
            architecture pipeline, stack, and system capabilities.
          </p>
        </motion.div>

        {/* Fanned 3D Card Deck (Swipeable & Scrollable) */}
        <motion.div
          onPanEnd={handleDeckPanEnd}
          style={{ perspective: 1200, touchAction: 'pan-y' }}
          className="relative mx-auto flex min-h-[460px] sm:min-h-[480px] items-center justify-center py-4"
        >
          {/* Subtle ambient glow behind center card */}
          <div
            className="pointer-events-none absolute h-64 w-64 sm:h-72 sm:w-72 rounded-full bg-[#C8FF00]/12 blur-[110px]"
            aria-hidden="true"
          />

          {FEATURED_PROJECTS.map((project, idx) => {
            const offset = getRelativeOffset(idx);
            const isCenter = offset === 0;
            const metrics = getCardMetrics(project);
            const transform = getCardTransform(offset, isMobile, isTablet);
            const hasGithub = Boolean(project.githubUrl?.trim());
            const hasLiveDemo = Boolean(project.liveDemoUrl?.trim());

            return (
              <motion.article
                key={project.number}
                tabIndex={transform.interactive ? 0 : -1}
                drag={isCenter ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                dragTransition={{ bounceStiffness: 210, bounceDamping: 26 }}
                onDragStart={() => {
                  draggingCenterRef.current = true;
                }}
                onDragEnd={(e, info) => {
                  draggingCenterRef.current = false;
                  if (isCenter) handleDragEnd(e, info);
                }}
                onClick={() => {
                  if (isCenter) {
                    setModalProject(project);
                  } else {
                    setActiveIndex(idx);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    nextProject();
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    prevProject();
                  } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isCenter) {
                      setModalProject(project);
                    } else {
                      setActiveIndex(idx);
                    }
                  }
                }}
                animate={{
                  x: transform.x,
                  scale: transform.scale,
                  rotateY: transform.rotateY,
                  opacity: transform.opacity,
                  zIndex: transform.zIndex,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 175,
                  damping: 24,
                  mass: 0.85,
                }}
                style={{
                  willChange: 'transform, opacity',
                  pointerEvents: transform.interactive ? 'auto' : 'none',
                }}
                data-cursor="pointer"
                data-cursor-text={isCenter ? 'OPEN' : 'FOCUS'}
                className={`absolute flex min-h-[395px] sm:min-h-[415px] w-[92%] max-w-[350px] sm:max-w-[380px] lg:max-w-[400px] flex-col justify-between cursor-pointer rounded-2xl border p-5 sm:p-6 transition-colors ${
                  isCenter
                    ? 'border-[#C8FF00]/80 bg-[#0F110C]/95 backdrop-blur-md shadow-[0_0_50px_rgba(200,255,0,0.14)]'
                    : 'border-[#252525] bg-[#101010]/95 hover:border-[#3A3A3A]'
                }`}
              >
                <div>
                  {/* Card Top Eyebrow */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#C8FF00] uppercase truncate">
                      PROJECT {project.number} · {project.category}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold ${
                        project.status === 'IN PROGRESS'
                          ? 'bg-[#C8FF00]/15 text-[#C8FF00]'
                          : 'bg-[#1D1D1D] text-[#AAAAAA]'
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F5F5F5] leading-snug">
                    {project.name}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#999999] line-clamp-3">
                    {project.description}
                  </p>
                </div>

                <div>
                  {/* 3-Column Factual Highlights */}
                  <div className="mt-5 grid grid-cols-3 gap-2 border-y border-[#1E1E1E] py-3.5">
                    {metrics.map((m) => (
                      <div key={`${m.value}-${m.label}`}>
                        <p className="font-display text-sm sm:text-base font-bold text-[#F5F5F5] truncate">
                          {m.value}
                        </p>
                        <p className="mt-0.5 font-mono text-[9px] tracking-wider text-[#777777] leading-tight">
                          {m.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Tech Stack Pills */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[#262626] bg-[#151515] px-2 py-0.5 font-mono text-[10px] text-[#CCCCCC]"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.technologies.length > 5 && (
                      <span className="rounded border border-[#262626] bg-[#151515] px-2 py-0.5 font-mono text-[10px] text-[#888888]">
                        +{project.technologies.length - 5}
                      </span>
                    )}
                  </div>

                  {/* Bottom Action Row */}
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#1E1E1E] pt-3.5 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalProject(project);
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#C8FF00] hover:underline"
                    >
                      CASE STUDY &amp; ARCH →
                    </button>

                    <div className="flex items-center gap-3">
                      {hasGithub && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-[#999999] transition hover:text-[#F5F5F5]"
                        >
                          GITHUB ↗
                        </a>
                      )}
                      {hasLiveDemo && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-[#C8FF00] transition hover:underline"
                        >
                          LIVE ↗
                        </a>
                      )}
                      {!hasGithub && !hasLiveDemo && (
                        <span className="text-[#666666]">REPO PENDING</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        {/* Deck Controls */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={prevProject}
            aria-label="Previous project"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#262626] bg-[#111111] text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {FEATURED_PROJECTS.map((p, idx) => (
              <button
                key={p.number}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full px-3 py-1 font-mono text-xs transition ${
                  idx === safeActiveIndex
                    ? 'bg-[#C8FF00] text-[#090909] font-semibold'
                    : 'border border-[#242424] bg-[#111111] text-[#888888] hover:text-[#F5F5F5]'
                }`}
              >
                {p.number}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={nextProject}
            aria-label="Next project"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#262626] bg-[#111111] text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-center font-mono text-[10px] tracking-[0.2em] text-[#666666]">
          SCROLL HORIZONTALLY · DRAG · ← →
        </p>
      </div>

      {/* Full Case Study & Interactive Architecture Modal */}
      <AnimatePresence>
        {modalProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${modalProject.name} Case Study`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalProject(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#090909]/85 p-4 md:p-8 backdrop-blur-md"
          >
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#2A2A2A] bg-[#101010] p-6 sm:p-8 md:p-10 space-y-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#1E1E1E] pb-5">
                <div>
                  <p className="font-mono text-xs tracking-widest text-[#C8FF00]">
                    PROJECT {modalProject.number} // {modalProject.category.toUpperCase()} ·{' '}
                    {modalProject.status}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#F5F5F5]">
                    {modalProject.name}
                  </h3>
                </div>
                <button
                  ref={closeModalBtnRef}
                  type="button"
                  onClick={() => setModalProject(null)}
                  aria-label="Close case study"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#161616] text-[#999999] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-base leading-relaxed text-[#BBBBBB]">{modalProject.description}</p>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-[#1E1E1E] bg-[#0B0B0B] p-5">
                  <p className="font-mono text-[11px] tracking-widest text-[#C8FF00] mb-3">
                    KEY CAPABILITIES
                  </p>
                  <ul className="space-y-2">
                    {modalProject.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-[#CCCCCC]">
                        <CheckCircle2 className="h-4 w-4 text-[#C8FF00] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#1E1E1E] bg-[#0B0B0B] p-5">
                  <p className="font-mono text-[11px] tracking-widest text-[#999999] mb-3">
                    TECHNOLOGY STACK
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {modalProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-[#262626] bg-[#151515] px-3 py-1.5 font-mono text-xs text-[#F5F5F5]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <InteractiveArchitecture project={modalProject} />

              {modalProject.name.toUpperCase().includes('AZURE DEMAND FORECASTING') && (
                <PowerBIMockup liveDemoUrl={modalProject.liveDemoUrl} />
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E1E1E] pt-5">
                <span className="font-mono text-xs text-[#777777]">
                  {modalProject.githubUrl && modalProject.liveDemoUrl
                    ? 'REPOSITORY & LIVE DEMO AVAILABLE'
                    : modalProject.githubUrl
                      ? 'SOURCE REPOSITORY AVAILABLE'
                      : modalProject.liveDemoUrl
                        ? 'LIVE DEPLOYMENT AVAILABLE'
                        : 'GITHUB & LIVE DEMO LINKS PENDING'}
                </span>
                <div className="flex flex-wrap gap-3">
                  {modalProject.githubUrl ? (
                    <a
                      href={modalProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#2F2F2F] bg-[#151515] px-4 py-2 font-mono text-xs font-semibold text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
                    >
                      <Github className="h-3.5 w-3.5" />
                      VIEW ON GITHUB ↗
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#2F2F2F] bg-[#121212] px-4 py-2 font-mono text-xs text-[#666666]">
                      <Github className="h-3.5 w-3.5" />
                      REPO PENDING
                    </span>
                  )}

                  {modalProject.liveDemoUrl ? (
                    <a
                      href={modalProject.liveDemoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#C8FF00] px-4 py-2 font-mono text-xs font-semibold text-[#090909] transition hover:bg-[#d8ff4d]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      OPEN LIVE DEMO ↗
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#2F2F2F] bg-[#121212] px-4 py-2 font-mono text-xs text-[#666666]">
                      <ExternalLink className="h-3.5 w-3.5" />
                      DEMO PENDING
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
