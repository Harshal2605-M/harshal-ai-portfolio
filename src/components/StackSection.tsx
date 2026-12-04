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
import N8n from '@thesvg/react/n8n';
import Numpy from '@thesvg/react/numpy';
import Pandas from '@thesvg/react/pandas';
import Python from '@thesvg/react/python';
import Qdrant from '@thesvg/react/qdrant';
import ReactIcon from '@thesvg/react/react';
import ScikitLearn from '@thesvg/react/scikit-learn';
import Seaborn from '@thesvg/react/seaborn';
import Tensorflow from '@thesvg/react/tensorflow';
import { SKILL_CATEGORIES } from '../data/portfolioData';

const CATEGORY_ICONS: Record<string, typeof Brain> = {
  genai: Brain,
  programming: Code2,
  ml: Cpu,
  cloud: Cloud,
  development: Wrench,
};

type IconComponent = ComponentType<{ className?: string }>;

const SKILL_ICONS: Record<string, IconComponent> = {
  // Generative AI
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

  // Programming
  Python,
  SQL: Database,
  C,
  'C++': Cplusplus,
  Java,

  // Machine Learning
  'Scikit-learn': ScikitLearn,
  Pandas,
  NumPy: Numpy,
  TensorFlow: Tensorflow,
  Matplotlib,
  Seaborn,

  // Cloud & Data
  'Azure Data Factory': Azure,
  'Azure Databricks': AzureAzureDatabricks,
  'Azure Data Lake Gen2': Azure,
  PySpark: ApacheSpark,

  // Development
  React: ReactIcon,
  Flask,
  FastAPI: Fastapi,
  Docker,
  'REST APIs': Webhook,
  Git,
  GitHub: Github,
  n8n: N8n,
  'Power BI': MicrosoftPowerBi,
};

export function StackSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  const visibleCategories =
    selectedCategory === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat.id === selectedCategory);

  return (
    <section
      id="stack"
      className="relative border-t border-[#1A1A1A] bg-[#090909] py-24 md:py-32 px-5 md:px-10 lg:pr-56"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-12"
        >
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00] mb-4">
              02 // TECHNICAL ARSENAL
            </p>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F5F5F5]">
              ENGINEERED FOR <span className="text-[#999999]">INTELLIGENCE.</span>
            </h2>
          </div>

          <div className="font-mono text-xs text-[#999999] rounded-lg border border-[#222222] bg-[#111111] px-4 py-2.5">
            {hoveredSkill ? (
              <span>
                ACTIVE_MODULE: <span className="text-[#C8FF00]">{hoveredSkill}</span>
              </span>
            ) : (
              <span>HOVER ANY MODULE TO INSPECT</span>
            )}
          </div>
        </motion.div>

        {/* Filter Bar */}
        <div className="mb-10 flex flex-wrap gap-2">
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

        {/* Category Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleCategories.map((category, idx) => {
            const CategoryIcon = CATEGORY_ICONS[category.id] ?? Code2;
            const isFullSpan = category.id === 'genai' && visibleCategories.length > 1;
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className={`group rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 md:p-8 transition duration-300 hover:border-[#C8FF00]/50 ${
                  isFullSpan ? 'md:col-span-2' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <span className="font-mono text-[11px] tracking-widest text-[#C8FF00]">
                      {category.code}
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-bold text-[#F5F5F5]">
                      {category.title}
                    </h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#262626] bg-[#0B0B0B] text-[#C8FF00] transition group-hover:border-[#C8FF00]/60">
                    <CategoryIcon className="h-5 w-5" />
                  </div>
                </div>

                <p className="mb-6 text-sm text-[#999999] leading-relaxed">
                  {category.description}
                </p>

                <div className="flex flex-wrap gap-2.5">
                  {category.skills.map((skill) => {
                    const SkillIcon = SKILL_ICONS[skill] ?? Code2;
                    return (
                      <motion.span
                        key={skill}
                        whileHover={{ y: -2, scale: 1.03 }}
                        onMouseEnter={() => setHoveredSkill(skill)}
                        onMouseLeave={() => setHoveredSkill(null)}
                        className="inline-flex cursor-default items-center gap-2 rounded-lg border border-[#262626] bg-[#0B0B0B] px-3.5 py-2 font-mono text-xs text-[#E5E5E5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
                      >
                        <SkillIcon className="h-4 w-4 shrink-0" />
                        <span>{skill}</span>
                      </motion.span>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
