'use client';

import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Github, Linkedin, Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import LeetcodeIcon from '@thesvg/react/leetcode';
import { PERSONAL_INFO } from '../data/portfolioData';
import { MagneticButton } from './MagneticButton';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setStatus('sending');
    setFeedback('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();
      setStatus('sent');
      setFeedback(data.message || 'Message received successfully.');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback(
        `Backend contact endpoint is offline. You can reach Harshal directly at ${PERSONAL_INFO.email}.`
      );
    }
  };

  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-[#1A1A1A] bg-[#090909] pt-16 md:pt-24 pb-10 px-5 md:px-10 lg:pr-52"
    >
      {/* Subtle animated ambient glow */}
      <motion.div
        animate={{ opacity: [0.25, 0.45, 0.25], scale: [1, 1.08, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-40 right-1/4 h-[400px] w-[400px] rounded-full bg-[#C8FF00]/8 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-14"
        >
          <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00] mb-4">
            07 // CONTACT
          </p>
          <h2 className="font-display text-3xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#F5F5F5] leading-[1.02] sm:leading-[0.98]">
            LET&apos;S BUILD SOMETHING
            <br />
            <span className="text-[#C8FF00]">INTELLIGENT.</span>
          </h2>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-[#999999] leading-relaxed">
            Have an interesting AI idea, a challenging problem, or an opportunity to collaborate?
            Let&apos;s connect.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Direct Contact & Socials */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 space-y-5">
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                className="flex items-center gap-3.5 text-sm text-[#F5F5F5] transition hover:text-[#C8FF00]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#262626] bg-[#0B0B0B] text-[#C8FF00]">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] text-[#888888]">EMAIL</p>
                  <p className="font-mono text-xs sm:text-sm break-all sm:break-normal">{PERSONAL_INFO.email}</p>
                </div>
              </a>

              <a
                href={`tel:${PERSONAL_INFO.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-3.5 text-sm text-[#F5F5F5] transition hover:text-[#C8FF00]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#262626] bg-[#0B0B0B] text-[#C8FF00]">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10px] text-[#888888]">PHONE</p>
                  <p className="font-mono text-xs sm:text-sm">{PERSONAL_INFO.phone}</p>
                </div>
              </a>

              <div className="flex items-center gap-3.5 text-sm text-[#F5F5F5]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#262626] bg-[#0B0B0B] text-[#C8FF00]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10px] text-[#888888]">LOCATION</p>
                  <p className="font-mono text-xs sm:text-sm">{PERSONAL_INFO.location}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <MagneticButton
                href={`mailto:${PERSONAL_INFO.email}`}
                cursorText="EMAIL"
                className="inline-flex items-center gap-2 rounded-full bg-[#C8FF00] px-5 py-3 font-mono text-xs font-semibold text-[#090909] transition hover:bg-[#d8ff4d]"
              >
                <Mail className="h-3.5 w-3.5" />
                SEND DIRECT EMAIL
              </MagneticButton>

              {PERSONAL_INFO.linkedinUrl ? (
                <MagneticButton
                  href={PERSONAL_INFO.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#111111] px-4 py-3 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                  LINKEDIN
                </MagneticButton>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#2F2F2F] bg-[#111111] px-4 py-3 font-mono text-xs text-[#888888]">
                  <Linkedin className="h-3.5 w-3.5" />
                  LINKEDIN PLACEHOLDER
                </span>
              )}

              {PERSONAL_INFO.githubUrl ? (
                <MagneticButton
                  href={PERSONAL_INFO.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#111111] px-4 py-3 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
                >
                  <Github className="h-3.5 w-3.5" />
                  GITHUB
                </MagneticButton>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#2F2F2F] bg-[#111111] px-4 py-3 font-mono text-xs text-[#888888]">
                  <Github className="h-3.5 w-3.5" />
                  GITHUB PLACEHOLDER
                </span>
              )}

              <MagneticButton
                href={PERSONAL_INFO.leetcodeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#111111] px-4 py-3 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
              >
                <LeetcodeIcon className="h-3.5 w-3.5" />
                LEETCODE
              </MagneticButton>
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 md:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block font-mono text-[11px] text-[#999999] mb-2">
                  YOUR NAME
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Recruiter / Collaborator"
                  className="w-full rounded-xl border border-[#262626] bg-[#090909] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#555555] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block font-mono text-[11px] text-[#999999] mb-2">
                  YOUR EMAIL
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-[#262626] bg-[#090909] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#555555] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block font-mono text-[11px] text-[#999999] mb-2">
                MESSAGE
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about the AI role, project, or collaboration..."
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#555555] focus:border-[#C8FF00] focus:outline-none resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <MagneticButton
                type="submit"
                disabled={status === 'sending'}
                cursorText="SEND"
                className="inline-flex items-center gap-2 rounded-full bg-[#C8FF00] px-6 py-3 font-mono text-xs font-semibold text-[#090909] transition hover:bg-[#d8ff4d] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {status === 'sending' ? 'SENDING...' : 'SEND MESSAGE'}
              </MagneticButton>

              {feedback && (
                <p
                  className={`flex items-center gap-2 font-mono text-xs ${
                    status === 'sent' ? 'text-[#C8FF00]' : 'text-amber-400'
                  }`}
                >
                  {status === 'sent' && <CheckCircle2 className="h-4 w-4" />}
                  {feedback}
                </p>
              )}
            </div>
          </form>
        </div>

        {/* Minimal Footer */}
        <div className="mt-20 flex flex-col gap-3 border-t border-[#1A1A1A] pt-8 sm:flex-row sm:items-center sm:justify-between font-mono text-[11px] tracking-wider text-[#777777]">
          <p>DESIGNED &amp; DEVELOPED BY HARSHAL MAHAJAN.</p>
          <p className="text-[#999999]">BUILT WITH CURIOSITY, CODE &amp; INTELLIGENCE.</p>
        </div>
      </div>
    </footer>
  );
}
