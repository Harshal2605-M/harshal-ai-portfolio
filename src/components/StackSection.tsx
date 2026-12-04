'use client';

import { useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import {
  Binary,
  Brain,
  Cloud,
  Code2,
  Cpu,
  Database,
  DatabaseZap,
  Pause,
  Play,
  Search,
  Sparkles,
  Terminal,
  Webhook,
  Wrench,
} from 'lucide-react';
import ApacheSpark from '@thesvg/react/apache-spark';
import Azure from '@thesvg/react/azure';
import AzureAzureDatabricks from '@thesvg/react/azure-azure-databricks';
import C from '@thesvg/react/c';
import Cplusplus from '@thesvg/react/cplusplus';
import Docker from '@thesvg/react/docker';
import Fastapi from '@thesvg/react/fastapi';
import Flask from '@thesvg/react/flask';
import Git from '@thesvg/react/git';
import Github from '@thesvg/react/github';
import GoogleGemini from '@thesvg/react/google-gemini';
import Java from '@thesvg/react/java';
import Langchain from '@thesvg/react/langchain';
import Langgraph from '@thesvg/react/langgraph';
import LangsmithLangchain from '@thesvg/react/langsmith-langchain';
import Matplotlib from '@thesvg/react/matplotlib';
import MicrosoftPowerBi from '@thesvg/react/microsoft-power-bi';
import N8nLegacy from '@thesvg/react/n8n-legacy';
import Numpy from '@thesvg/react/numpy';
import Pandas from '@thesvg/react/pandas';
import Python from '@thesvg/react/python';
import Qdrant from '@thesvg/react/qdrant';
import ReactIcon from '@thesvg/react/react';
import ScikitLearn from '@thesvg/react/scikit-learn';
import Seaborn from '@thesvg/react/seaborn';
import Tensorflow from '@thesvg/react/tensorflow';
import { SKILL_CATEGORIES } from '@/data/portfolioData';

const CATEGORY_ICONS: Record<string, typeof Brain> = {
  genai: Brain,
  programming: Code2,
  ml: Cpu,
  cloud: Cloud,
  development: Wrench,
};

type IconComponent = ComponentType<{ className?: string }>;

function TensorflowColor({ className }: { className?: string }) {
  return <Tensorflow variant="mono" className={`${className ?? ''} text-[#FF6F00]`} />;
}

const SKILL_ICONS: Record<string, IconComponent> = {
  RAG: DatabaseZap,
  LLMs: Sparkles,
  Embeddings: Binary,
  'Semantic Search': Search,
  Qdrant,
  'Gemini API': GoogleGemini,
  LangChain: Langchain,
  LangGraph: Langgraph,
  LangSmith: LangsmithLangchain,
  'Prompt Engineering': Terminal,
  Python,
  SQL: Database,
  C,
  'C++': Cplusplus,
  Java,
  'Scikit-learn': ScikitLearn,
  Pandas,
  NumPy: Numpy,
  TensorFlow: TensorflowColor,
  Matplotlib,
  Seaborn,
  'Azure Data Factory': Azure,
  'Azure Databricks': AzureAzureDatabricks,
  'Azure Data Lake Gen2': Azure,
  PySpark: ApacheSpark,
  React: ReactIcon,
  Flask,
  FastAPI: Fastapi,
  Docker,
  'REST APIs': Webhook,
  Git,
  GitHub: Github,
  n8n: N8nLegacy,
  'Power BI': MicrosoftPowerBi,
};

const DARK_ICON_FILTER: Record<string, string> = {
  GitHub: 'brightness-0 invert',
  Flask: 'brightness-0 invert',
  LangChain: 'brightness-0 invert',
  LangGraph: 'brightness-0 invert',
  LangSmith: 'brightness-0 invert',
  Pandas: 'brightness-200 contrast-125 saturate-150',
  'Apache Spark': 'brightness-125',
  PySpark: 'brightness-125',
};

interface OrbitNode {
  skill: string;
  categoryId: string;
}

const ORBIT_RINGS: {
  id: string;
  radiusPct: number;
  duration: number;
  reverse?: boolean;
  nodes: OrbitNode[];
}[] = [
  {
    id: 'inner',
    radiusPct: 24,
    duration: 24,
    nodes: [
      { skill: 'Python', categoryId: 'programming' },
      { skill: 'Gemini API', categoryId: 'genai' },
      { skill: 'LangGraph', categoryId: 'genai' },
      { skill: 'Qdrant', categoryId: 'genai' },
      { skill: 'PySpark', categoryId: 'cloud' },
      { skill: 'FastAPI', categoryId: 'development' },
    ],
  },
  {
    id: 'middle',
    radiusPct: 37,
    duration: 36,
    reverse: true,
    nodes: [
      { skill: 'RAG', categoryId: 'genai' },
      { skill: 'LangChain', categoryId: 'genai' },
      { skill: 'LangSmith', categoryId: 'genai' },
      { skill: 'Scikit-learn', categoryId: 'ml' },
      { skill: 'Pandas', categoryId: 'ml' },
      { skill: 'NumPy', categoryId: 'ml' },
      { skill: 'TensorFlow', categoryId: 'ml' },
      { skill: 'Azure Databricks', categoryId: 'cloud' },
      { skill: 'SQL', categoryId: 'programming' },
    ],
  },
  {
    id: 'outer',
    radiusPct: 48,
    duration: 48,
    nodes: [
      { skill: 'React', categoryId: 'development' },
      { skill: 'Flask', categoryId: 'development' },
      { skill: 'Docker', categoryId: 'development' },
      { skill: 'Git', categoryId: 'development' },
      { skill: 'GitHub', categoryId: 'development' },
      { skill: 'n8n', categoryId: 'development' },
      { skill: 'Power BI', categoryId: 'development' },
      { skill: 'Azure Data Factory', categoryId: 'cloud' },
      { skill: 'C++', categoryId: 'programming' },
      { skill: 'Java', categoryId: 'programming' },
      { skill: 'Matplotlib', categoryId: 'ml' },
      { skill: 'Seaborn', categoryId: 'ml' },
    ],
  },
];

export function StackSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  const visibleCategories =
    selectedCategory === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat.id === selectedCategory);

  const ActiveIcon = activeSkill ? SKILL_ICONS[activeSkill] ?? Code2 : Brain;

  return (
    <section
      id="stack"
      className="relative overflow-hidden border-t border-[#1A1A1A] bg-[#090909] py-16 md:py-24 px-5 md:px-10 lg:pr-52"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10"
        >
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00] mb-4">
              02 // TECHNICAL ARSENAL
            </p>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F5F5F5]">
              ENGINEERED FOR <span className="text-[#C8FF00]">INTELLIGENCE.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="font-mono text-xs text-[#999999] rounded-lg border border-[#222222] bg-[#111111] px-4 py-2">
              {activeSkill ? (
                <span>
                  ACTIVE_NODE: <span className="text-[#C8FF00]">{activeSkill}</span>
                </span>
              ) : (
                <span>HOVER OR CLICK ANY ORBIT NODE</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#242424] bg-[#111111] px-3 py-2 font-mono text-xs text-[#CCCCCC] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {paused ? 'RESUME' : 'PAUSE'}
            </button>
          </div>
        </motion.div>

        {/* Filter Bar */}
        <div className="mb-12 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-4 py-1.5 font-mono text-xs transition ${
              selectedCategory === 'all'
                ? 'bg-[#C8FF00] text-[#090909] font-semibold'
                : 'border border-[#242424] bg-[#111111] text-[#999999] hover:border-[#444444] hover:text-[#F5F5F5]'
            }`}
          >
            ALL CATEGORIES
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-1.5 font-mono text-xs transition ${
                selectedCategory === cat.id
                  ? 'bg-[#C8FF00] text-[#090909] font-semibold'
                  : 'border border-[#242424] bg-[#111111] text-[#999999] hover:border-[#444444] hover:text-[#F5F5F5]'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* Main Split: Orbital Stage + Structured Category List */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left: Interactive Solar Orbit */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative flex h-[320px] w-[320px] sm:h-[440px] sm:w-[440px] md:h-[500px] md:w-[500px] items-center justify-center select-none">
              {/* Ambient core glow */}
              <div
                className="pointer-events-none absolute h-44 w-44 rounded-full bg-[#C8FF00]/12 blur-[70px]"
                aria-hidden="true"
              />

              {/* Center Core */}
              <div className="relative z-20 flex h-24 w-24 sm:h-28 sm:w-28 flex-col items-center justify-center rounded-full border border-[#C8FF00]/70 bg-[#10120C] px-2 text-center shadow-[0_0_35px_rgba(200,255,0,0.18)]">
                <ActiveIcon
                  className={`h-6 w-6 sm:h-7 sm:w-7 shrink-0 text-[#C8FF00] ${
                    activeSkill ? DARK_ICON_FILTER[activeSkill] ?? '' : ''
                  }`}
                />
                <span className="mt-1.5 font-mono text-[8.5px] sm:text-[9.5px] font-semibold leading-[1.15] text-[#F5F5F5] break-words">
                  {activeSkill || 'AI CORE'}
                </span>
              </div>

              {/* Orbit Rings */}
              {ORBIT_RINGS.map((ring) => {
                const diameterPct = ring.radiusPct * 2;
                const ringAnim = ring.reverse ? 'orbit-ccw' : 'orbit-cw';
                const counterAnim = ring.reverse ? 'orbit-cw' : 'orbit-ccw';
                const playState = paused ? 'paused' : 'running';

                return (
                  <div
                    key={ring.id}
                    style={{
                      width: `${diameterPct}%`,
                      height: `${diameterPct}%`,
                      animation: `${ringAnim} ${ring.duration}s linear infinite`,
                      animationPlayState: playState,
                    }}
                    className="pointer-events-none absolute rounded-full border border-dashed border-[#242424] will-change-transform"
                  >
                    {ring.nodes.map((node, i) => {
                      const angle = (i / ring.nodes.length) * Math.PI * 2;
                      const left = (50 + 50 * Math.cos(angle)).toFixed(4);
                      const top = (50 + 50 * Math.sin(angle)).toFixed(4);
                      const Icon = SKILL_ICONS[node.skill] ?? Code2;
                      const isMatch =
                        selectedCategory === 'all' || selectedCategory === node.categoryId;
                      const isSelected = activeSkill === node.skill;

                      return (
                        <div
                          key={node.skill}
                          style={{
                            left: `${left}%`,
                            top: `${top}%`,
                          }}
                          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
                        >
                          <button
                            type="button"
                            onMouseEnter={() => setActiveSkill(node.skill)}
                            onMouseLeave={() => setActiveSkill(null)}
                            onClick={() => setActiveSkill(node.skill)}
                            title={node.skill}
                            aria-label={node.skill}
                            style={{
                              animation: `${counterAnim} ${ring.duration}s linear infinite`,
                              animationPlayState: playState,
                            }}
                            className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full border transition duration-200 will-change-transform ${
                              isSelected
                                ? 'scale-115 border-[#C8FF00] bg-[#16190F] shadow-[0_0_20px_rgba(200,255,0,0.35)]'
                                : isMatch
                                  ? 'border-[#2E2E2E] bg-[#111111]/95 hover:border-[#C8FF00] hover:scale-110'
                                  : 'border-[#1C1C1C] bg-[#0B0B0B]/70 opacity-25'
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 sm:h-5 sm:w-5 ${
                                DARK_ICON_FILTER[node.skill] ?? ''
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Structured Category Breakdown */}
          <div className="lg:col-span-6 space-y-4">
            {visibleCategories.map((category, idx) => {
              const CategoryIcon = CATEGORY_ICONS[category.id] ?? Code2;
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-5 transition hover:border-[#C8FF00]/45"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                      <span className="font-mono text-[10px] tracking-widest text-[#C8FF00]">
                        {category.code}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#F5F5F5]">
                        {category.title}
                      </h3>
                    </div>
                    <CategoryIcon className="h-4 w-4 text-[#C8FF00]" />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill) => {
                      const SkillIcon = SKILL_ICONS[skill] ?? Code2;
                      const isActive = activeSkill === skill;
                      return (
                        <button
                          key={skill}
                          type="button"
                          onMouseEnter={() => setActiveSkill(skill)}
                          onMouseLeave={() => setActiveSkill(null)}
                          onClick={() => setActiveSkill(skill)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition ${
                            isActive
                              ? 'border-[#C8FF00] bg-[#C8FF00]/12 text-[#C8FF00]'
                              : 'border-[#252525] bg-[#0B0B0B] text-[#E0E0E0] hover:border-[#C8FF00]/60 hover:text-[#C8FF00]'
                          }`}
                        >
                          <SkillIcon
                            className={`h-3.5 w-3.5 shrink-0 ${DARK_ICON_FILTER[skill] ?? ''}`}
                          />
                          <span>{skill}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
