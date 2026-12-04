'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GitBranch, Github, ExternalLink, Activity, Code2, AlertCircle } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

interface RepoInfo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  updated_at: string;
}

interface GitHubResponse {
  configured: boolean;
  available: boolean;
  username?: string;
  profile_url?: string;
  public_repos?: number;
  followers?: number;
  repos?: RepoInfo[];
  languages?: { name: string; count: number }[];
  recent_activity?: { type: string; repo: string; created_at: string }[];
  message?: string;
}

export function GitHubSection() {
  const [data, setData] = useState<GitHubResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchGitHub = async () => {
      try {
        const res = await fetch('/api/github');
        if (!res.ok) throw new Error('GitHub endpoint unavailable');
        const json: GitHubResponse = await res.json();
        if (active) setData(json);
      } catch {
        if (active) {
          setData({
            configured: Boolean(PERSONAL_INFO.githubUsername),
            available: false,
            message:
              'GitHub API is currently unconfigured or unreachable. Showing static fallback without fabricated metrics.',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchGitHub();
    return () => {
      active = false;
    };
  }, []);

  const isLive = Boolean(data?.configured && data?.available);

  return (
    <section
      id="github"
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
              05 // GITHUB ACTIVITY
            </p>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F5F5F5]">
              OPEN SOURCE &amp; <span className="text-[#999999]">COMMITS.</span>
            </h2>
          </div>

          {isLive && data?.profile_url ? (
            <a
              href={data.profile_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#2B2B2B] bg-[#111111] px-5 py-2.5 font-mono text-xs text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
            >
              <Github className="h-4 w-4" />
              @{data.username}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#2F2F2F] bg-[#111111] px-5 py-2.5 font-mono text-xs text-[#999999]">
              <Github className="h-4 w-4 text-[#C8FF00]" />
              GITHUB PROFILE PLACEHOLDER (SET GITHUB_USERNAME)
            </div>
          )}
        </motion.div>

        {loading ? (
          <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-10 font-mono text-xs text-[#999999]">
            QUERYING GITHUB TELEMETRY...
          </div>
        ) : isLive && data ? (
          <div className="space-y-6">
            {/* Live Languages & Profile Stats */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6">
                <p className="font-mono text-xs text-[#999999]">PUBLIC REPOSITORIES</p>
                <p className="mt-2 font-display text-4xl font-bold text-[#C8FF00]">
                  {data.public_repos ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6">
                <p className="font-mono text-xs text-[#999999]">FOLLOWERS</p>
                <p className="mt-2 font-display text-4xl font-bold text-[#F5F5F5]">
                  {data.followers ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6">
                <p className="font-mono text-xs text-[#999999] mb-3 flex items-center gap-2">
                  <Code2 className="h-3.5 w-3.5 text-[#C8FF00]" />
                  LANGUAGES USED
                </p>
                <div className="flex flex-wrap gap-2">
                  {(data.languages ?? []).map((lang) => (
                    <span
                      key={lang.name}
                      className="rounded-md border border-[#262626] bg-[#0B0B0B] px-2.5 py-1 font-mono text-[11px] text-[#F5F5F5]"
                    >
                      {lang.name} ({lang.count})
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Repositories Showcase */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {(data.repos ?? []).map((repo) => (
                <a
                  key={repo.name}
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 transition hover:border-[#C8FF00]/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-display text-lg font-semibold text-[#F5F5F5] group-hover:text-[#C8FF00]">
                      <GitBranch className="h-4 w-4 text-[#C8FF00]" />
                      {repo.name}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#666666] group-hover:text-[#C8FF00]" />
                  </div>
                  <p className="mt-2 text-sm text-[#999999] line-clamp-2">
                    {repo.description || 'No repository description provided.'}
                  </p>
                  <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-[#777777]">
                    <span>{repo.language || 'Mixed'}</span>
                    <span>★ {repo.stargazers_count}</span>
                  </div>
                </a>
              ))}
            </div>

            {/* Recent Activity */}
            {data.recent_activity && data.recent_activity.length > 0 && (
              <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6">
                <p className="font-mono text-xs tracking-widest text-[#C8FF00] mb-4 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  RECENT PUBLIC ACTIVITY
                </p>
                <div className="space-y-2.5">
                  {data.recent_activity.map((ev, i) => (
                    <div
                      key={`${ev.repo}-${i}`}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A] pb-2 font-mono text-xs last:border-none last:pb-0"
                    >
                      <span className="text-[#F5F5F5]">
                        {ev.type} <span className="text-[#999999]">→ {ev.repo}</span>
                      </span>
                      <span className="text-[#777777]">
                        {new Date(ev.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Graceful Static Fallback — Zero Fabricated Metrics */
          <div className="rounded-2xl border border-[#222222] bg-[#111111] p-6 md:p-8 space-y-6">
            <div className="flex items-start gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4">
              <AlertCircle className="h-5 w-5 text-[#C8FF00] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-mono text-xs font-semibold text-[#F5F5F5]">
                  STATIC FALLBACK ACTIVE — NO FABRICATED METRICS
                </p>
                <p className="text-sm text-[#999999]">
                  {data?.message ||
                    'Configure GITHUB_USERNAME in backend/.env to stream live repositories, language breakdowns, and recent public GitHub activity.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-[#1E1E1E] bg-[#0B0B0B] p-5">
                <p className="font-mono text-[11px] tracking-widest text-[#C8FF00]">
                  CONTRIBUTION CALENDAR
                </p>
                <div className="mt-4 grid grid-cols-12 gap-1.5" aria-label="Placeholder calendar grid">
                  {Array.from({ length: 48 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-3 rounded-[2px] border border-[#1D1D1D] bg-[#131313]"
                    />
                  ))}
                </div>
                <p className="mt-3 font-mono text-[11px] text-[#777777]">
                  Awaiting GitHub API username
                </p>
              </div>

              <div className="rounded-xl border border-[#1E1E1E] bg-[#0B0B0B] p-5">
                <p className="font-mono text-[11px] tracking-widest text-[#C8FF00]">
                  PRIMARY STACK FOCUS
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {['Python', 'TypeScript', 'SQL', 'PySpark', 'React'].map((lang) => (
                    <span
                      key={lang}
                      className="rounded border border-[#252525] bg-[#141414] px-2.5 py-1 font-mono text-xs text-[#CCCCCC]"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#1E1E1E] bg-[#0B0B0B] p-5">
                <p className="font-mono text-[11px] tracking-widest text-[#C8FF00]">
                  REPOSITORY SHOWCASE
                </p>
                <p className="mt-3 text-sm text-[#999999] leading-relaxed">
                  Featured systems in Chapter 03 (Enterprise AI Code Assistant, Multimodal Agentic
                  AI, Azure Demand Forecasting) will link directly once repository URLs are added.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
