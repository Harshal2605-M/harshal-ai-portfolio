'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Sparkles } from 'lucide-react';
import { ABOUT_INTERESTS, JOURNEY_TIMELINE, PERSONAL_INFO } from '../data/portfolioData';

const INTEREST_NOTES: Record<string, string> = {
  'Generative AI':
    'Developing AI applications using LLM APIs, prompt engineering, and generative AI workflows.',
  'Large Language Models':
    'Working with LLMs, model integration, embeddings, context management, and response generation.',
  'Agentic AI':
    'Building AI agents with workflow orchestration, tool integration, and task execution.',
  'Retrieval-Augmented Generation':
    'Developing document-based question-answering systems using embeddings, vector databases, and retrieval pipelines.',
  'Machine Learning':
    'Applying machine learning algorithms to data preprocessing, model training, prediction, and evaluation.',
  'Data Engineering':
    'Building data pipelines using Azure Data Factory, Databricks, PySpark, and data transformation workflows.',
  'Intelligent Automation':
    'Creating automated workflows using n8n, webhooks, APIs, and AI-powered integrations.',
};

export function AboutSection() {
  const [activeInterest, setActiveInterest] = useState(0);
  const currentInterest = ABOUT_INTERESTS[activeInterest] ?? ABOUT_INTERESTS[0];

  return (
    <section
      id="about"
      className="relative border-t border-[#1A1A1A] bg-[#090909] py-16 md:py-24 px-5 md:px-10 lg:pr-52"
    >
      <div className="mx-auto max-w-6xl">
        {/* Chapter Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00] mb-4">
            01 // ABOUT ME
          </p>
          <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F5F5F5] leading-[1.05]">
            NOT JUST WRITING CODE.
            <br />
            <span className="text-[#C8FF00]">BUILDING INTELLIGENCE.</span>
          </h2>
        </motion.div>

        {/* Split-Screen Editorial Layout */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Narrative + Interests */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="space-y-4 text-base md:text-lg leading-relaxed text-[#999999]">
              
              <p>
                {"I'm "}
                <span className="text-[#F5F5F5] font-medium">
                  Harshal Mahajan
                </span>
                {", an "}
                <span className="text-[#F5F5F5]">
                  Artificial Intelligence and Data Science
                </span>
                {" undergraduate interested in building practical solutions using Artificial Intelligence and Machine Learning."}
              </p>
              <p>
                My work spans Machine Learning, Generative AI, Retrieval-Augmented Generation,
                and Agentic AI. I have worked on AI-powered applications, multimodal AI
                workflows, and cloud-based data engineering solutions, combining
                experimentation and software development to solve real-world problems.
              </p>

            </div>

            {/* Interactive Core Interests Matrix */}
            <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs tracking-widest text-[#999999] flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-[#C8FF00]" />
                  CORE FOCUS DOMAINS
                </span>
                <span className="font-mono text-[11px] text-[#C8FF00]">
                  0{activeInterest + 1} / 0{ABOUT_INTERESTS.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {ABOUT_INTERESTS.map((interest, idx) => {
                  const selected = idx === activeInterest;
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => setActiveInterest(idx)}
                      className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                        selected
                          ? 'bg-[#C8FF00] text-[#090909] font-semibold'
                          : 'border border-[#262626] bg-[#0D0D0D] text-[#999999] hover:border-[#444444] hover:text-[#F5F5F5]'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>

              {INTEREST_NOTES[currentInterest] && (
                <p className="mt-4 border-t border-[#1D1D1D] pt-3.5 text-xs sm:text-sm leading-relaxed text-[#BBBBBB]">
                  {INTEREST_NOTES[currentInterest]}
                </p>
              )}
            </div>

            {/* Factual Personal Stats (Strictly from verified resume info) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-xl border border-[#1E1E1E] bg-[#111111] p-4 transition hover:border-[#C8FF00]/40">
                <p className="font-display text-2xl md:text-3xl font-bold text-[#F5F5F5]">06</p>
                <p className="mt-1 font-mono text-[11px] text-[#999999]">FEATURED PROJECTS</p>
              </div>
              <div className="rounded-xl border border-[#1E1E1E] bg-[#111111] p-4 transition hover:border-[#C8FF00]/40">
                <p className="font-display text-2xl md:text-3xl font-bold text-[#C8FF00]">02</p>
                <p className="mt-1 font-mono text-[11px] text-[#999999]">INTERNSHIPS</p>
              </div>
              <div className="rounded-xl border border-[#1E1E1E] bg-[#111111] p-4 transition hover:border-[#C8FF00]/40">
                <p className="font-display text-2xl md:text-3xl font-bold text-[#F5F5F5]">04</p>
                <p className="mt-1 font-mono text-[11px] text-[#999999]">CERTIFICATIONS</p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Terminal Identity Card + Animated Journey Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6 space-y-6"
          >
            {/* Terminal-inspired status card */}
            <div className="rounded-2xl border border-[#222222] bg-[#0E0E0E] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#1E1E1E] bg-[#131313] px-4 py-2.5">
                <div className="flex items-center gap-2 font-mono text-xs text-[#999999]">
                  <Terminal className="h-3.5 w-3.5 text-[#C8FF00]" />
                  <span>harshal_profile.json</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A2A]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A2A]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C8FF00]/70" />
                </div>
              </div>
              <pre className="p-4 sm:p-5 font-mono text-[11px] sm:text-xs leading-relaxed text-[#CCCCCC] overflow-x-auto">
{`{
  "name": "Harshal Mahajan",
  "location": "Pune, India",
  "degree": "B.E. AI & Data Science (Aug 2023 – Present)",
  "active_focus": "${currentInterest}",
  "architectures": ["BGE RAG + Reranking", "LangGraph Agents", "Azure Medallion"]
}`}
              </pre>
            </div>

            {/* Animated Journey Timeline */}
            <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6">
              <p className="font-mono text-xs tracking-widest text-[#999999] mb-6">
                JOURNEY // TIMELINE
              </p>

              <div className="relative space-y-6 border-l border-[#262626] pl-6">
                {JOURNEY_TIMELINE.map((item, index) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: index * 0.1 }}
                    className="relative"
                  >
                    <span className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border border-[#090909] bg-[#C8FF00]" />
                    <p className="font-mono text-[11px] text-[#C8FF00]">{item.period}</p>
                    <h3 className="mt-1 font-display text-base font-semibold text-[#F5F5F5]">
                      {item.title}
                    </h3>
                    <p className="font-mono text-xs text-[#999999]">{item.place}</p>
                    <p className="mt-2 text-sm text-[#888888] leading-relaxed">{item.summary}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
