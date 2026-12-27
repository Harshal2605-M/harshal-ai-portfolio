'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Printer } from 'lucide-react';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PERSONAL_INFO,
} from '../data/portfolioData';

interface ResumeViewProps {
  onClose: () => void;
  onHireMe: () => void;
}

const RESUME_SKILLS = [
  {
    label: 'LLM / GenAI Stack',
    items:
      'RAG, LangGraph, LangChain, Agent Orchestration, MCP, Structured Outputs (Pydantic), Prompt Engineering, Prompt-Injection Defense, Multi-LLM Fallback',
  },
  {
    label: 'Languages',
    items: 'Python, SQL, TypeScript, C++',
  },
  {
    label: 'Machine Learning',
    items:
      'Scikit-learn, Classification, Regression, Time-Series Forecasting, Feature Engineering, F1, RMSE, MAE, MAPE',
  },
  {
    label: 'ML / Data Libraries',
    items: 'Pandas, NumPy, faster-whisper, Tesseract OCR',
  },
  {
    label: 'Data Science & Metrics',
    items:
      'Google Gemini, Groq, Qdrant, BGE Embeddings, Cross-Encoder Reranking, Semantic Search',
  },
  {
    label: 'Cloud & Big Data',
    items: 'Azure Data Factory, Databricks, Azure Data Lake Gen2, PySpark, Power BI, DAX, n8n',
  },
  {
    label: 'Backend & Tools',
    items: 'FastAPI, Flask, Node.js/Express, REST APIs, React, Docker, Render, Vercel, Git, Pytest',
  },
];

const RESUME_PROJECTS = [
  {
    title: 'Multimodal Agentic AI Application',
    meta: 'Complete',
    stack: 'Python, FastAPI, LangGraph, Pydantic, Groq, Gemini, Docker, PyMuPDF, Tesseract, faster-whisper',
    bullets: [
      'Built a multimodal agent that accepts text, PDFs, images, audio, and YouTube URLs, with extraction feeding a LangGraph plan–validate–execute workflow and six allowlisted tools.',
      'Designed Pydantic structured planning, semantic plan validation with bounded repair, executor-resolved references, and prompt-injection boundaries around extracted content.',
      'Implemented Groq with automatic Gemini fallback and Dockerized deployment on Render with pytest unit and integration coverage.',
    ],
  },
  {
    title: 'Basket Lane: Human-in-the-Loop AI Support Agent',
    meta: 'Complete',
    stack: 'Python, FastAPI, React, Vite, Pytest, Render',
    bullets: [
      'Built a rules-first e-commerce support agent for order tracking and refund requests in English and Hinglish, with policy-enforced ownership, refund windows, and manager limits.',
      'Designed a fail-closed approval workflow with passcode protection, safe timeouts, restart and duplicate-decision handling, and prompt-injection defenses.',
      'Validated with 1,548 automated tests, 116/116 golden conversations, mutation testing, and a 9,722-conversation regression comparison.',
    ],
  },
  {
    title: 'Enterprise AI Code Assistant – RAG Pipeline',
    meta: 'In Progress',
    stack: 'Python, Flask, React, Vite, Google Gemini API, Qdrant, Sentence Transformers',
    bullets: [
      'Built a full-stack RAG application enabling natural-language queries over enterprise PDFs using Flask and React + Vite.',
      'Implemented PDF extraction, chunking, BGE-base 768-dim embeddings, Qdrant semantic search, Top-30 candidate retrieval, and BGE Cross-Encoder reranking.',
      'Integrated reranked context with Google Gemini, engineered prompts, and conversation memory; extending toward code-aware repository-level RAG.',
    ],
  },
  {
    title: 'Azure Demand Forecasting & Capacity Optimization System',
    meta: 'Oct 2025 – Nov 2025',
    stack: 'Azure Data Factory, Azure Databricks, Azure Data Lake Gen2, PySpark, Power BI',
    bullets: [
      'Built a Medallion (Bronze-Silver-Gold) ETL pipeline across Data Factory, Databricks, and Data Lake Gen2 unifying Snowflake, GCP, and REST APIs.',
      'Engineered PySpark feature pipelines for regional/service KPIs and trained Prophet, XGBoost, Random Forest, Holt-Winters, and ARIMA with automated MAPE-based selection for daily and 12-month forecasts.',
      'Designed four interactive Power BI dashboards (Cloud Summary, Regional Analysis, Compute Forecast, Storage Forecast) with drill-through navigation.',
    ],
  },
];

export function ResumeView({ onClose, onHireMe }: ResumeViewProps) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Harshal Mahajan Resume"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-[#090909] text-[#F5F5F5] px-5 py-10 md:px-10 md:py-14 print:static print:inset-auto print:overflow-visible print:bg-white print:text-[#111111] print:p-0"
    >
      <div className="mx-auto max-w-3xl print:max-w-none">
        {/* Back link */}
        <button
          type="button"
          onClick={onClose}
          className="mb-8 inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#999999] transition hover:text-[#C8FF00] print:hidden"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          BACK TO PORTFOLIO
        </button>

        {/* Header */}
        <header className="border-b border-[#222222] pb-7 print:border-b-2 print:border-[#111111] print:pb-1.5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F5] print:text-[18.5pt] print:leading-tight print:text-[#111111]">
              Harshal Mahajan
            </h1>
            <p className="text-sm sm:text-base text-[#999999] print:text-[9.2pt] print:font-medium print:text-[#444444]">
              AI &amp; Generative AI Developer · {PERSONAL_INFO.location}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[#888888] print:mt-0.5 print:gap-x-2.5 print:text-[7.8pt] print:text-[#333333]">
            <a href={`mailto:${PERSONAL_INFO.email}`} className="hover:text-[#C8FF00]">
              {PERSONAL_INFO.email}
            </a>
            <span className="hidden print:inline text-[#999999]">|</span>
            <span>{PERSONAL_INFO.phone}</span>
            <span className="hidden print:inline text-[#999999]">|</span>
            <a
              href={PERSONAL_INFO.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#C8FF00]"
            >
              github.com/Harshal2605-M
            </a>
            <span className="hidden print:inline text-[#999999]">|</span>
            <a
              href={PERSONAL_INFO.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#C8FF00]"
            >
              linkedin.com/in/harshal260105
            </a>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 print:hidden">
            <button
              type="button"
              onClick={onHireMe}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C8FF00] px-4 py-2 font-mono text-xs font-semibold text-[#090909] transition hover:bg-[#d8ff4d]"
            >
              Hire me <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <a
              href="/Gen_AI_Resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2B2B2B] bg-[#111111] px-4 py-2 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              PDF version <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2B2B2B] bg-[#111111] px-4 py-2 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </header>

        {/* Summary */}
        <section className="mt-8 space-y-2 print:mt-1.5 print:space-y-0.5 print:break-inside-avoid">
          <h2 className="font-mono text-[11px] tracking-[0.25em] text-[#C8FF00] print:border-b print:border-[#DDDDDD] print:pb-0.5 print:text-[8.2pt] print:font-bold print:tracking-[0.18em] print:text-[#111111]">
            SUMMARY
          </h2>
          <p className="text-sm leading-relaxed text-[#CCCCCC] print:text-[8pt] print:leading-[1.24] print:text-[#222222]">
            AI &amp; Data Science undergraduate who builds and deploys Generative AI systems: RAG pipelines,
            LangGraph agents, and multimodal LLM applications in Python, FastAPI, and Docker.
            Shipped three live AI applications and seeking GenAI / LLM Engineer and AI/ML Engineer roles.
          </p>
        </section>

        {/* Technical Skills */}
        <section className="mt-8 space-y-3 print:mt-1.5 print:space-y-0.5 print:break-inside-avoid">
          <h2 className="font-mono text-[11px] tracking-[0.25em] text-[#C8FF00] print:border-b print:border-[#DDDDDD] print:pb-0.5 print:text-[8.2pt] print:font-bold print:tracking-[0.18em] print:text-[#111111]">
            TECHNICAL SKILLS
          </h2>
          <div className="space-y-2 print:space-y-0.5">
            {RESUME_SKILLS.map((group) => (
              <div
                key={group.label}
                className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:items-baseline print:leading-[1.22]"
              >
                <span className="sm:col-span-3 font-mono text-[11px] text-[#888888] print:text-[7.8pt] print:font-semibold print:text-[#111111]">
                  {group.label}
                </span>
                <p className="sm:col-span-9 text-xs sm:text-sm text-[#DDDDDD] print:text-[7.9pt] print:text-[#222222]">
                  {group.items}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section className="mt-8 space-y-5 print:mt-1.5 print:space-y-1 print:break-inside-avoid">
          <h2 className="font-mono text-[11px] tracking-[0.25em] text-[#C8FF00] print:border-b print:border-[#DDDDDD] print:pb-0.5 print:text-[8.2pt] print:font-bold print:tracking-[0.18em] print:text-[#111111]">
            PROJECTS
          </h2>
          <div className="space-y-5 print:space-y-1">
            {RESUME_PROJECTS.map((proj) => (
              <div key={proj.title} className="space-y-1.5 print:space-y-0 print:break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-[#F5F5F5] print:text-[8.8pt] print:text-[#111111]">
                    {proj.title}
                  </h3>
                  <span className="font-mono text-[11px] text-[#C8FF00] print:text-[7.6pt] print:font-medium print:text-[#444444]">
                    {proj.meta}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-[#888888] print:text-[7.5pt] print:italic print:text-[#555555]">
                  {proj.stack}
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#BBBBBB] print:pl-4 print:space-y-0 print:text-[7.8pt] print:leading-[1.22] print:text-[#222222]">
                  {proj.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section className="mt-8 space-y-4 print:mt-1.5 print:space-y-1 print:break-inside-avoid">
          <h2 className="font-mono text-[11px] tracking-[0.25em] text-[#C8FF00] print:border-b print:border-[#DDDDDD] print:pb-0.5 print:text-[8.2pt] print:font-bold print:tracking-[0.18em] print:text-[#111111]">
            EXPERIENCE
          </h2>
          <div className="space-y-5 print:space-y-1">
            {EXPERIENCES.map((exp) => (
              <div key={exp.company} className="space-y-1.5 print:space-y-0 print:break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-[#F5F5F5] print:text-[8.8pt] print:text-[#111111]">
                    {exp.role} —{' '}
                    <span className="text-[#999999] print:font-medium print:text-[#333333]">
                      {exp.company}
                    </span>
                  </h3>
                  <span className="font-mono text-xs text-[#888888] print:text-[7.6pt] print:text-[#555555]">
                    {exp.period}
                  </span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#BBBBBB] print:pl-4 print:space-y-0 print:text-[7.8pt] print:leading-[1.22] print:text-[#222222]">
                  {exp.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Education */}
        <section className="mt-8 space-y-2.5 print:mt-1.5 print:space-y-0.5 print:break-inside-avoid">
          <h2 className="font-mono text-[11px] tracking-[0.25em] text-[#C8FF00] print:border-b print:border-[#DDDDDD] print:pb-0.5 print:text-[8.2pt] print:font-bold print:tracking-[0.18em] print:text-[#111111]">
            EDUCATION
          </h2>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[#F5F5F5] print:text-[8.8pt] print:text-[#111111]">
                {EDUCATION.degree} in {EDUCATION.major}
              </h3>
              <p className="text-xs sm:text-sm text-[#999999] print:text-[7.9pt] print:text-[#333333]">
                {EDUCATION.institution} · {PERSONAL_INFO.location}
              </p>
            </div>
            <span className="font-mono text-xs text-[#888888] print:text-[7.6pt] print:text-[#555555]">
              {EDUCATION.period}
            </span>
          </div>
        </section>

        {/* Certifications */}
        <section className="mt-8 space-y-3 pb-10 print:mt-1.5 print:space-y-0.5 print:pb-0 print:break-inside-avoid">
          <h2 className="font-mono text-[11px] tracking-[0.25em] text-[#C8FF00] print:border-b print:border-[#DDDDDD] print:pb-0.5 print:text-[8.2pt] print:font-bold print:tracking-[0.18em] print:text-[#111111]">
            CERTIFICATIONS
          </h2>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs sm:text-sm text-[#CCCCCC] print:gap-x-4 print:gap-y-0 print:list-disc print:pl-4 print:text-[7.8pt] print:leading-[1.22] print:text-[#222222]">
            {CERTIFICATIONS.map((cert) => (
              <li
                key={cert.title}
                className="rounded-lg border border-[#1E1E1E] bg-[#111111] px-3.5 py-2.5 print:border-0 print:bg-transparent print:p-0"
              >
                {cert.title}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </motion.div>
  );
}
