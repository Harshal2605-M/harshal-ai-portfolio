'use client';

import { useEffect, useState } from 'react';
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
  '01': [
    { value: 'TOP-30', label: 'DENSE RETRIEVAL' },
    { value: 'QDRANT', label: 'VECTOR STORE' },
    { value: 'RERANK', label: 'CROSS-ENCODER' },
  ],
  '02': [
    { value: '5 INPUTS', label: 'TEXT PDF IMG AUD YT' },
    { value: 'LANGGRAPH', label: 'PLAN · EXEC · VAL' },
    { value: 'DOCKER', label: 'LANGSMITH TRACED' },
  ],
  '03': [
    { value: 'MEDALLION', label: 'BRONZE · SILVER · GOLD' },
    { value: '5 MODELS', label: 'MAPE AUTO-SELECT' },
    { value: '4 VIEWS', label: 'POWER BI DASHBOARDS' },
  ],
};

function InteractiveArchitecture({ project }: { project: ProjectItem }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [simulating, setSimulating] = useState(false);

  const runSimulation = () => {
    if (simulating) return;
    setSimulating(true);
    setActiveIndex(0);
    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      if (step >= project.architecture.length) {
        clearInterval(interval);
        setSimulating(false);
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
          return (
            <div key={node.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  isActive
                    ? 'border-[#C8FF00] bg-[#C8FF00]/12 text-[#F5F5F5]'
                    : 'border-[#222222] bg-[#121212] text-[#999999] hover:border-[#444444] hover:text-[#F5F5F5]'
                }`}
              >
                <span className="block font-mono text-[9px] tracking-widest text-[#C8FF00]">
                  {node.tag}
                </span>
                <span className="font-mono text-xs font-medium">{node.label}</span>
              </button>
              {idx < project.architecture.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 text-[#444444] shrink-0" />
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

function PowerBIMockup() {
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
        <span className="flex items-center gap-2 font-mono text-xs text-[#C8FF00]">
          <BarChart3 className="h-4 w-4" />
          POWER BI DASHBOARD PREVIEW (4 INTERACTIVE VIEWS)
        </span>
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
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const total = FEATURED_PROJECTS.length;
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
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

  return (
    <section
      id="projects"
      className="relative overflow-hidden border-t border-[#1A1A1A] bg-[#090909] py-24 md:py-32 px-5 md:px-10 lg:pr-56"
    >
      <div className="mx-auto max-w-6xl">
        {/* Editorial Chapter Header matching reference */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-14 max-w-2xl"
        >
          <div className="flex items-start gap-4">
            <span className="font-display text-5xl sm:text-6xl font-bold leading-none text-[#C8FF00]">
              03
            </span>
            <div>
              <p className="font-mono text-[11px] tracking-[0.28em] text-[#999999]">
                CHAPTER
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F5]">
                Featured Projects
              </h2>
            </div>
          </div>
          <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#999999]">
            Click any card to bring it forward, or open the full case study for the interactive
            architecture pipeline, stack, and system capabilities.
          </p>
        </motion.div>

        {/* Fanned 3D Card Deck (Swipeable on Mobile) */}
        <div className="relative mx-auto flex min-h-[450px] sm:min-h-[470px] items-center justify-center py-4">
          {/* Subtle ambient glow behind center card */}
          <div
            className="pointer-events-none absolute h-64 w-64 sm:h-72 sm:w-72 rounded-full bg-[#C8FF00]/12 blur-[110px]"
            aria-hidden="true"
          />

          {FEATURED_PROJECTS.map((project, idx) => {
            const offset = getRelativeOffset(idx);
            const isCenter = offset === 0;
            const metrics = CARD_METRICS[project.number] ?? [];

            const spread = isMobile ? 22 : isTablet ? 155 : 245;
            const translateX = offset === 0 ? 0 : offset < 0 ? -spread : spread;
            const scale = isCenter ? 1 : isMobile ? 0.92 : 0.88;
            const rotateY = isMobile ? 0 : offset === 0 ? 0 : offset < 0 ? 8 : -8;
            const zIndex = isCenter ? 30 : 20;
            const opacity = isCenter ? 1 : isMobile ? 0.35 : 0.58;

            return (
              <motion.article
                key={project.number}
                drag={isCenter ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={isCenter ? handleDragEnd : undefined}
                onClick={() => {
                  if (isCenter) {
                    setModalProject(project);
                  } else {
                    setActiveIndex(idx);
                  }
                }}
                animate={{
                  x: translateX,
                  scale,
                  rotateY,
                  opacity,
                  zIndex,
                }}
                transition={{ type: 'spring', stiffness: 240, damping: 26 }}
                style={{ perspective: 1200 }}
                data-cursor="pointer"
                data-cursor-text={isCenter ? 'OPEN' : 'FOCUS'}
                className={`absolute w-[92%] max-w-[350px] sm:max-w-[380px] lg:max-w-[400px] cursor-pointer rounded-2xl border p-5 sm:p-6 backdrop-blur-md transition-colors ${
                  isCenter
                    ? 'border-[#C8FF00]/80 bg-[#0F110C]/95 shadow-[0_0_50px_rgba(200,255,0,0.14)]'
                    : 'border-[#252525] bg-[#101010]/90 hover:border-[#3A3A3A]'
                }`}
              >
                {/* Card Top Eyebrow */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#C8FF00] uppercase">
                    PROJECT {project.number} · {project.category}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold ${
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

                {/* 3-Column Factual Highlights */}
                <div className="mt-5 grid grid-cols-3 gap-2 border-y border-[#1E1E1E] py-3.5">
                  {metrics.map((m) => (
                    <div key={m.value}>
                      <p className="font-display text-sm sm:text-base font-bold text-[#F5F5F5]">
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
                <div className="mt-5 flex items-center justify-between border-t border-[#1E1E1E] pt-3.5 font-mono text-[11px]">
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

                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#999999] hover:text-[#F5F5F5]"
                    >
                      GITHUB ↗
                    </a>
                  ) : (
                    <span className="text-[#666666]">REPO PENDING</span>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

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

          <div className="flex items-center gap-2">
            {FEATURED_PROJECTS.map((p, idx) => (
              <button
                key={p.number}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full px-3 py-1 font-mono text-xs transition ${
                  idx === activeIndex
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
      </div>

      {/* Full Case Study & Interactive Architecture Modal */}
      <AnimatePresence>
        {modalProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalProject(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#090909]/85 p-4 md:p-8 backdrop-blur-md"
          >
            <motion.div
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

              {modalProject.number === '03' && <PowerBIMockup />}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E1E1E] pt-5">
                <span className="font-mono text-xs text-[#777777]">
                  {modalProject.githubUrl
                    ? 'REPOSITORY & DEMO AVAILABLE'
                    : 'GITHUB & LIVE DEMO LINKS — CONFIGURABLE PLACEHOLDERS'}
                </span>
                <div className="flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#2F2F2F] bg-[#121212] px-4 py-2 font-mono text-xs text-[#888888]">
                    <Github className="h-3.5 w-3.5" />
                    GITHUB LINK PLACEHOLDER
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#2F2F2F] bg-[#121212] px-4 py-2 font-mono text-xs text-[#888888]">
                    <ExternalLink className="h-3.5 w-3.5" />
                    LIVE DEMO PLACEHOLDER
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
