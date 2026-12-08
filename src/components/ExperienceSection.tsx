'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Award, Briefcase, GraduationCap, MapPin } from 'lucide-react';
import { CERTIFICATIONS, EDUCATION, EXPERIENCES } from '@/data/portfolioData';

const ROLE_META: Record<string, { duration: string; tags: string[] }> = {
  CLOUDINNTECH: {
    duration: 'REMOTE · 6 MOS',
    tags: ['n8n', 'AI Chatbots', 'Webhooks', 'REST APIs', 'JSON'],
  },
  'INFOSYS SPRINGBOARD': {
    duration: 'REMOTE · 2 MOS',
    tags: [
      'Azure Data Factory',
      'Azure Databricks',
      'PySpark',
      'Azure Data Lake Gen2',
      'Power BI',
      'Prophet',
      'XGBoost',
      'Random Forest',
      'ARIMA',
      'Holt-Winters',
    ],
  },
};

export function ExperienceSection() {
  const [selectedCompany, setSelectedCompany] = useState<string>('ALL');

  const visibleExperiences =
    selectedCompany === 'ALL'
      ? EXPERIENCES
      : EXPERIENCES.filter((exp) => exp.company === selectedCompany);

  return (
    <section
      id="experience"
      className="relative border-t border-[#1A1A1A] bg-[#090909] py-16 md:py-24 px-5 md:px-10 lg:pr-52"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header + Filter Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00] mb-4">
              04 // EXPERIENCE &amp; CREDENTIALS
            </p>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F5F5F5]">
              APPLIED IN <span className="text-[#C8FF00]">PRODUCTION &amp; CLOUD.</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {['ALL', ...EXPERIENCES.map((e) => e.company)].map((item) => {
              const active = selectedCompany === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSelectedCompany(item)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] transition ${
                    active
                      ? 'bg-[#C8FF00] text-[#090909] font-semibold'
                      : 'border border-[#242424] bg-[#111111] text-[#999999] hover:border-[#444444] hover:text-[#F5F5F5]'
                  }`}
                >
                  {item === 'ALL' ? 'ALL ROLES' : item}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Interactive Vertical Timeline */}
        <div className="relative space-y-8 border-l border-[#242424] pl-6 md:pl-10">
          {visibleExperiences.map((exp, idx) => {
            const meta = ROLE_META[exp.company];
            return (
              <motion.div
                key={exp.company}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group relative rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 md:p-8 transition duration-300 hover:border-[#C8FF00]/50"
              >
                {/* Glowing timeline dot */}
                <span className="absolute -left-[31px] md:-left-[47px] top-8 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#C8FF00] ring-4 ring-[#090909] shadow-[0_0_12px_rgba(200,255,0,0.6)]" />

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-[#1E1E1E] pb-5">
                  <div>
                    <span className="font-mono text-xs tracking-widest text-[#C8FF00] flex items-center gap-2">
                      <Briefcase className="h-3.5 w-3.5" />
                      {exp.number} — {exp.company}
                    </span>
                    <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
                      {exp.role}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {meta && (
                      <span className="rounded-full border border-[#C8FF00]/35 bg-[#C8FF00]/10 px-3 py-1 font-mono text-[10px] font-semibold text-[#C8FF00]">
                        {meta.duration}
                      </span>
                    )}
                    <span className="rounded-full border border-[#282828] bg-[#0B0B0B] px-3.5 py-1 font-mono text-xs text-[#CCCCCC]">
                      {exp.period}
                    </span>
                  </div>
                </div>

                <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {exp.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#B5B5B5] leading-relaxed"
                    >
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#C8FF00] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {meta && (
                  <div className="mt-6 flex flex-wrap gap-2 border-t border-[#1A1A1A] pt-4">
                    {meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[#242424] bg-[#0B0B0B] px-2.5 py-1 font-mono text-[11px] text-[#CCCCCC] transition group-hover:border-[#333333]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Education & Certifications Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Education */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 md:p-7 flex flex-col justify-between transition hover:border-[#C8FF00]/40"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="font-mono text-xs tracking-widest text-[#C8FF00]">EDUCATION</span>
                <GraduationCap className="h-5 w-5 text-[#C8FF00]" />
              </div>

              <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
                {EDUCATION.degree}
              </h3>
              <p className="mt-1.5 font-display text-lg text-[#C8FF00]">{EDUCATION.major}</p>
              <p className="mt-3 text-sm text-[#999999] leading-relaxed">
                {EDUCATION.institution}
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#777777]">
                <MapPin className="h-3 w-3 text-[#C8FF00]" />
                Pune, India
              </p>
            </div>

            <div className="mt-6 border-t border-[#1E1E1E] pt-4 flex items-center justify-between font-mono text-xs text-[#999999]">
              <span>TIMELINE</span>
              <span className="text-[#F5F5F5]">{EDUCATION.period}</span>
            </div>
          </motion.div>

          {/* Certifications */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7 rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 md:p-7"
          >
            <div className="flex items-center justify-between mb-5">
              <span className="font-mono text-xs tracking-widest text-[#C8FF00]">
                CERTIFICATIONS
              </span>
              <Award className="h-5 w-5 text-[#C8FF00]" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CERTIFICATIONS.map((cert) => {
                const url = cert.url?.trim();
                const cardContent = (
                  <>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-widest text-[#C8FF00]">
                          {cert.category}
                        </span>
                        {url && (
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#666666] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C8FF00]" />
                        )}
                      </div>
                      <h4 className="mt-1.5 font-display text-sm font-semibold text-[#F5F5F5] leading-snug transition group-hover:text-[#C8FF00]">
                        {cert.title}
                      </h4>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="text-[#888888]">{cert.issuer}</span>
                      {url && (
                        <span className="text-[10px] text-[#C8FF00]/80 transition group-hover:text-[#C8FF00]">
                          VIEW CERT
                        </span>
                      )}
                    </div>
                  </>
                );

                return url ? (
                  <a
                    key={cert.title}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`View ${cert.title}`}
                    className="group flex flex-col justify-between rounded-xl border border-[#222222] bg-[#0B0B0B] p-4 transition hover:border-[#C8FF00]/60"
                  >
                    {cardContent}
                  </a>
                ) : (
                  <div
                    key={cert.title}
                    className="group flex flex-col justify-between rounded-xl border border-[#222222] bg-[#0B0B0B] p-4 transition hover:border-[#C8FF00]/45"
                  >
                    {cardContent}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
