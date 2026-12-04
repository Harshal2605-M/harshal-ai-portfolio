'use client';

import { motion } from 'framer-motion';
import { Award, Briefcase, GraduationCap } from 'lucide-react';
import { CERTIFICATIONS, EDUCATION, EXPERIENCES } from '../data/portfolioData';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative border-t border-[#1A1A1A] bg-[#090909] py-24 md:py-32 px-5 md:px-10 lg:pr-56"
    >
      <div className="mx-auto max-w-6xl">
        {/* Professional Experience Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00] mb-4">
            04 // EXPERIENCE &amp; CREDENTIALS
          </p>
          <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F5F5F5]">
            APPLIED IN <span className="text-[#999999]">PRODUCTION &amp; CLOUD.</span>
          </h2>
        </motion.div>

        {/* Interactive Vertical Timeline */}
        <div className="relative space-y-10 border-l border-[#242424] pl-6 md:pl-10">
          {EXPERIENCES.map((exp, idx) => (
            <motion.div
              key={exp.company}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="group relative rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 md:p-8 transition hover:border-[#C8FF00]/45"
            >
              {/* Timeline dot */}
              <span className="absolute -left-[31px] md:-left-[47px] top-8 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#C8FF00] ring-4 ring-[#090909]" />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#1E1E1E] pb-5">
                <div>
                  <span className="font-mono text-xs tracking-widest text-[#C8FF00] flex items-center gap-2">
                    <Briefcase className="h-3.5 w-3.5" />
                    {exp.number} — {exp.company}
                  </span>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F5F5F5]">
                    {exp.role}
                  </h3>
                </div>

                <span className="inline-block w-fit rounded-full border border-[#282828] bg-[#0B0B0B] px-3.5 py-1.5 font-mono text-xs text-[#CCCCCC]">
                  {exp.period}
                </span>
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
            </motion.div>
          ))}
        </div>

        {/* Education & Certifications Editorial Grid */}
        <div className="mt-20 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Education */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 rounded-2xl border border-[#1E1E1E] bg-[#111111] p-7 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-xs tracking-widest text-[#C8FF00]">
                  EDUCATION
                </span>
                <GraduationCap className="h-5 w-5 text-[#C8FF00]" />
              </div>

              <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
                {EDUCATION.degree}
              </h3>
              <p className="mt-2 font-display text-lg text-[#C8FF00]">{EDUCATION.major}</p>
              <p className="mt-4 text-sm text-[#999999] leading-relaxed">
                {EDUCATION.institution}
              </p>
            </div>

            <div className="mt-8 border-t border-[#1E1E1E] pt-4 flex items-center justify-between font-mono text-xs text-[#999999]">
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
            className="lg:col-span-7 rounded-2xl border border-[#1E1E1E] bg-[#111111] p-7"
          >
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono text-xs tracking-widest text-[#C8FF00]">
                CERTIFICATIONS
              </span>
              <Award className="h-5 w-5 text-[#C8FF00]" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CERTIFICATIONS.map((cert) => (
                <div
                  key={cert.title}
                  className="rounded-xl border border-[#222222] bg-[#0B0B0B] p-4 transition hover:border-[#C8FF00]/40"
                >
                  <span className="font-mono text-[10px] tracking-widest text-[#C8FF00]">
                    {cert.category}
                  </span>
                  <h4 className="mt-1.5 font-display text-sm font-semibold text-[#F5F5F5] leading-snug">
                    {cert.title}
                  </h4>
                  <p className="mt-2 font-mono text-[11px] text-[#888888]">{cert.issuer}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
