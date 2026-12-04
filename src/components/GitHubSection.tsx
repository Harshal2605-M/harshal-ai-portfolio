'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertCircle, ArrowRight, Github, RefreshCw } from 'lucide-react';
import LeetcodeIcon from '@thesvg/react/leetcode';
import { PERSONAL_INFO } from '@/data/portfolioData';

interface RepoInfo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  updated_at: string;
}

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

interface GitHubResponse {
  configured: boolean;
  available: boolean;
  username?: string;
  profile_url?: string;
  public_repos?: number;
  stars_earned?: number;
  followers?: number;
  repos?: RepoInfo[];
  languages?: { name: string; count: number; percent: number }[];
  contributions?: { total: number; days: ContributionDay[] } | null;
  recent_activity?: { type: string; repo: string; created_at: string }[];
  synced_at?: string;
  message?: string;
}

interface LeetCodeResponse {
  configured: boolean;
  available: boolean;
  username?: string;
  profile_url?: string;
  ranking?: number | null;
  total_solved?: number;
  easy_solved?: number;
  medium_solved?: number;
  hard_solved?: number;
  easy_total?: number;
  medium_total?: number;
  hard_total?: number;
  total_submissions?: number;
  total_active_days?: number | null;
  max_streak?: number | null;
  calendar_days?: ContributionDay[];
  message?: string;
}

const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#3572A5',
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  'Jupyter Notebook': '#DA5B0B',
  HTML: '#E34C26',
  CSS: '#563D7C',
  C: '#888888',
  'C++': '#F34B7D',
  Java: '#B07219',
  Shell: '#89E051',
};

function getLanguageColor(lang: string | null): string {
  if (!lang) return '#666666';
  return LANGUAGE_COLORS[lang] ?? '#C8FF00';
}

function getLevelClass(level: number): string {
  switch (level) {
    case 1:
      return 'bg-[#C8FF00]/25';
    case 2:
      return 'bg-[#C8FF00]/45';
    case 3:
      return 'bg-[#C8FF00]/70';
    case 4:
      return 'bg-[#C8FF00]';
    default:
      return 'bg-[#171717]';
  }
}

export function GitHubSection() {
  const [data, setData] = useState<GitHubResponse | null>(null);
  const [leetCode, setLeetCode] = useState<LeetCodeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchGitHub = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const [ghRes, lcRes] = await Promise.all([
        fetch(manual ? '/api/github?refresh=1' : '/api/github', { cache: 'no-store' }),
        fetch('/api/leetcode', { cache: 'no-store' }).catch(() => null),
      ]);

      if (!ghRes.ok) throw new Error('GitHub endpoint unavailable');
      const json: GitHubResponse = await ghRes.json();
      setData(json);

      if (lcRes && lcRes.ok) {
        const lcJson: LeetCodeResponse = await lcRes.json();
        setLeetCode(lcJson);
      }
    } catch {
      setData({
        configured: Boolean(PERSONAL_INFO.githubUsername),
        available: false,
        message:
          'GitHub API is currently unconfigured or unreachable. Showing static fallback without fabricated metrics.',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchGitHub();
    const interval = setInterval(() => fetchGitHub(), 300000);
    return () => clearInterval(interval);
  }, [fetchGitHub]);

  const isLive = Boolean(data?.configured && data?.available);

  // Group GitHub contribution days into 7-day week columns & monthly totals
  const weeks: ContributionDay[][] = [];
  const monthlyTotals: { month: string; count: number }[] = [];
  if (data?.contributions?.days) {
    const days = data.contributions.days;
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    const monthMap = new Map<string, number>();
    for (const day of days) {
      const label = new Date(day.date).toLocaleString('en-US', { month: 'short' });
      monthMap.set(label, (monthMap.get(label) ?? 0) + day.count);
    }
    for (const [month, count] of monthMap.entries()) {
      monthlyTotals.push({ month, count });
    }
  }

  const maxMonthlyCount = Math.max(1, ...monthlyTotals.map((m) => m.count));

  // Group LeetCode calendar days by month (each month as 7-row week columns, matching LeetCode UI)
  const lcMonths: { label: string; weeks: (ContributionDay | null)[][] }[] = [];
  if (leetCode?.calendar_days && leetCode.calendar_days.length > 0) {
    const monthBuckets = new Map<string, { label: string; days: ContributionDay[] }>();
    for (const day of leetCode.calendar_days) {
      const d = new Date(`${day.date}T00:00:00Z`);
      const key = day.date.slice(0, 7); // YYYY-MM
      const label = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
      const existing = monthBuckets.get(key);
      if (existing) {
        existing.days.push(day);
      } else {
        monthBuckets.set(key, { label, days: [day] });
      }
    }

    for (const bucket of monthBuckets.values()) {
      const firstWeekday = new Date(`${bucket.days[0].date}T00:00:00Z`).getUTCDay();
      const padded: (ContributionDay | null)[] = [
        ...Array.from({ length: firstWeekday }, () => null),
        ...bucket.days,
      ];
      const monthWeeks: (ContributionDay | null)[][] = [];
      for (let i = 0; i < padded.length; i += 7) {
        monthWeeks.push(padded.slice(i, i + 7));
      }
      lcMonths.push({ label: bucket.label, weeks: monthWeeks });
    }
  }

  // LeetCode donut ring geometry
  const lcTotal = Math.max(1, leetCode?.total_solved ?? 0);
  const easyPct = ((leetCode?.easy_solved ?? 0) / lcTotal) * 100;
  const medPct = ((leetCode?.medium_solved ?? 0) / lcTotal) * 100;
  const hardPct = ((leetCode?.hard_solved ?? 0) / lcTotal) * 100;

  return (
    <section
      id="activity"
      className="relative border-t border-[#1A1A1A] bg-[#090909] py-24 md:py-32 px-5 md:px-10 lg:pr-56"
    >
      <div className="mx-auto max-w-6xl">
        {/* Editorial Chapter Header matching reference */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-2xl">
            <div className="flex items-start gap-4">
              <span className="font-display text-5xl sm:text-6xl font-bold leading-none text-[#C8FF00]">
                05
              </span>
              <div>
                <p className="font-mono text-[11px] tracking-[0.28em] text-[#999999]">CHAPTER</p>
                <h2 className="mt-1 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F5]">
                  Live Code Activity
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#999999]">
              Not hardcoded. Pulled in real time from the GitHub API, reflecting live repositories,
              languages, and contribution activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#242424] bg-[#101010] px-3.5 py-1.5 font-mono text-[11px] text-[#CCCCCC]">
              <span className="h-2 w-2 rounded-full bg-[#C8FF00] animate-pulse" />
              {data?.synced_at
                ? `LIVE · ${new Date(data.synced_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : 'REAL-TIME SYNC'}
            </span>
            <button
              type="button"
              onClick={() => fetchGitHub(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] bg-[#101010] px-3.5 py-1.5 font-mono text-[11px] text-[#F5F5F5] transition hover:border-[#C8FF00] hover:text-[#C8FF00] disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin text-[#C8FF00]' : ''}`} />
              {refreshing ? 'SYNCING' : 'REFRESH'}
            </button>
          </div>
        </motion.div>

        {loading ? (
          <div className="rounded-2xl border border-[#1E1E1E] bg-[#101010] p-10 font-mono text-xs text-[#999999]">
            QUERYING GITHUB TELEMETRY...
          </div>
        ) : (
          <div className="space-y-6">
            {isLive && data ? (
              <>
            {/* 3-Column KPI Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#1E1E1E] bg-[#101010] p-6">
                <p className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
                  {data.public_repos ?? 0}
                </p>
                <p className="mt-1.5 font-mono text-[11px] tracking-widest text-[#777777]">
                  PUBLIC REPOS
                </p>
              </div>

              <div className="rounded-xl border border-[#1E1E1E] bg-[#101010] p-6">
                <p className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
                  {data.stars_earned ?? 0}
                </p>
                <p className="mt-1.5 font-mono text-[11px] tracking-widest text-[#777777]">
                  STARS EARNED
                </p>
              </div>

              <div className="rounded-xl border border-[#1E1E1E] bg-[#101010] p-6">
                <p className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
                  {data.followers ?? 0}
                </p>
                <p className="mt-1.5 font-mono text-[11px] tracking-widest text-[#777777]">
                  FOLLOWERS
                </p>
              </div>
            </div>

            {/* Contributions Heatmap */}
            <div className="rounded-xl border border-[#1E1E1E] bg-[#101010] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="font-mono text-[11px] tracking-widest text-[#999999]">
                  CONTRIBUTIONS · LAST YEAR
                </span>
                {data.contributions ? (
                  <span className="font-mono text-xs font-semibold text-[#C8FF00]">
                    {data.contributions.total} contributions
                  </span>
                ) : (
                  <span className="font-mono text-[11px] text-[#666666]">
                    CALENDAR UNAVAILABLE
                  </span>
                )}
              </div>

              {weeks.length > 0 ? (
                <>
                  <div className="overflow-x-auto pb-2">
                    <div className="inline-flex gap-[3px] min-w-max">
                      {weeks.map((week, wIdx) => (
                        <div key={wIdx} className="flex flex-col gap-[3px]">
                          {week.map((day) => (
                            <div
                              key={day.date}
                              title={`${day.date}: ${day.count} contributions`}
                              className={`h-[10px] w-[10px] rounded-[2px] ${getLevelClass(
                                day.level
                              )}`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-[#777777]">
                    <span>less</span>
                    {[0, 1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className={`inline-block h-2.5 w-2.5 rounded-[2px] ${getLevelClass(lvl)}`}
                      />
                    ))}
                    <span>more</span>
                  </div>

                  {/* Monthly GitHub Contributions Bar Graph */}
                  {monthlyTotals.length > 0 && (
                    <div className="mt-6 border-t border-[#1C1C1C] pt-5">
                      <p className="font-mono text-[10px] tracking-widest text-[#888888] mb-3">
                        MONTHLY CONTRIBUTION TREND
                      </p>
                      <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 items-end h-20">
                        {monthlyTotals.slice(-12).map((m) => (
                          <div key={m.month} className="flex flex-col items-center gap-1 h-full justify-end">
                            <div
                              title={`${m.month}: ${m.count} contributions`}
                              style={{ height: `${Math.max(8, Math.round((m.count / maxMonthlyCount) * 100))}%` }}
                              className="w-full max-w-[24px] rounded-t bg-gradient-to-t from-[#C8FF00]/30 to-[#C8FF00]"
                            />
                            <span className="font-mono text-[9px] text-[#777777]">{m.month}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="font-mono text-xs text-[#777777]">
                  Live contribution calendar could not be fetched right now.
                </p>
              )}
            </div>

            {/* Bottom Split: Top Repositories + Language Mix */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Top Repositories (2x3 grid) */}
              <div className="lg:col-span-8">
                <p className="font-mono text-[11px] tracking-widest text-[#999999] mb-4">
                  TOP REPOSITORIES
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(data.repos ?? []).map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex flex-col justify-between rounded-xl border border-[#1E1E1E] bg-[#101010] p-5 transition hover:border-[#C8FF00]/50"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-semibold text-[#F5F5F5] group-hover:text-[#C8FF00] truncate">
                            {repo.name}
                          </h3>
                          <span className="shrink-0 font-mono text-xs text-[#888888]">
                            ★ {repo.stargazers_count}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#888888] line-clamp-2">
                          {repo.description || 'No description yet'}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2 font-mono text-[11px] text-[#AAAAAA]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: getLanguageColor(repo.language) }}
                        />
                        <span>{repo.language || 'Mixed'}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Right: Language Mix + Profile CTA */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] tracking-widest text-[#999999] mb-4">
                    LANGUAGE MIX
                  </p>
                  <div className="rounded-xl border border-[#1E1E1E] bg-[#101010] p-5 space-y-4">
                    {(data.languages ?? []).length > 0 ? (
                      data.languages!.map((lang) => (
                        <div key={lang.name} className="space-y-1.5">
                          <div className="flex items-center justify-between font-mono text-xs">
                            <span className="text-[#F5F5F5]">{lang.name}</span>
                            <span className="text-[#888888]">{lang.percent}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#1C1C1C] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(4, lang.percent)}%`,
                                backgroundColor: getLanguageColor(lang.name),
                              }}
                            />
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="font-mono text-xs text-[#777777]">No language data available.</p>
                    )}
                  </div>
                </div>

                <a
                  href={data.profile_url || PERSONAL_INFO.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#C8FF00]/60 bg-[#101010] px-5 py-3.5 font-mono text-xs font-semibold tracking-wider text-[#C8FF00] transition hover:bg-[#C8FF00] hover:text-[#090909]"
                >
                  <Github className="h-4 w-4" />
                  @{(data.username || PERSONAL_INFO.githubUsername).toUpperCase()}
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {data.recent_activity && data.recent_activity.length > 0 && (
              <div className="rounded-xl border border-[#1E1E1E] bg-[#101010] p-5">
                <p className="font-mono text-[11px] tracking-widest text-[#C8FF00] mb-3 flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5" />
                  RECENT PUBLIC EVENTS
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {data.recent_activity.map((ev, i) => (
                    <div
                      key={`${ev.repo}-${i}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#1B1B1B] bg-[#0B0B0B] px-3 py-2 font-mono text-[11px]"
                    >
                      <span className="truncate text-[#CCCCCC]">
                        <span className="text-[#C8FF00]">{ev.type.replace('Event', '')}</span> ·{' '}
                        {ev.repo.split('/')[1] || ev.repo}
                      </span>
                      <span className="shrink-0 text-[#666666]">
                        {ev.created_at ? new Date(ev.created_at).toLocaleDateString() : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
              </>
            ) : (
              /* Graceful Static Fallback for GitHub — Zero Fabricated Metrics */
              <div className="rounded-2xl border border-[#222222] bg-[#111111] p-6 md:p-8 space-y-6">
                <div className="flex items-start gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4">
                  <AlertCircle className="h-5 w-5 text-[#C8FF00] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-mono text-xs font-semibold text-[#F5F5F5]">
                      STATIC FALLBACK ACTIVE — NO FABRICATED METRICS
                    </p>
                    <p className="text-sm text-[#999999]">
                      {data?.message ||
                        'GitHub API is currently unreachable. Visit the profile directly below.'}
                    </p>
                  </div>
                </div>

                <a
                  href={PERSONAL_INFO.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#C8FF00]/60 bg-[#0B0B0B] px-5 py-3 font-mono text-xs font-semibold text-[#C8FF00] transition hover:bg-[#C8FF00] hover:text-[#090909]"
                >
                  <Github className="h-4 w-4" />
                  @{PERSONAL_INFO.githubUsername.toUpperCase()} →
                </a>
              </div>
            )}

            {/* LeetCode Live Problem Solving (Always independent of GitHub status) */}
            <div className="rounded-xl border border-[#1E1E1E] bg-[#101010] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <LeetcodeIcon className="h-4 w-4 shrink-0" />
                  <span className="font-mono text-[11px] tracking-widest text-[#F5F5F5]">
                    LEETCODE // PROBLEM SOLVING
                  </span>
                </div>

                <a
                  href={leetCode?.profile_url || PERSONAL_INFO.leetcodeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#C8FF00] hover:underline"
                >
                  @{leetCode?.username || PERSONAL_INFO.leetcodeUsername}
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {leetCode?.available ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
                    {/* LeetCode Difficulty Donut Ring Graph */}
                    <div className="md:col-span-4 flex items-center gap-5 rounded-xl border border-[#1B1B1B] bg-[#0B0B0B] p-4">
                      <div className="relative h-24 w-24 shrink-0">
                        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                          <circle
                            cx="18"
                            cy="18"
                            r="15.915"
                            fill="transparent"
                            stroke="#1D1D1D"
                            strokeWidth="3.2"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="15.915"
                            fill="transparent"
                            stroke="#34D399"
                            strokeWidth="3.2"
                            strokeDasharray={`${easyPct} ${100 - easyPct}`}
                            strokeDashoffset="0"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="15.915"
                            fill="transparent"
                            stroke="#FBBF24"
                            strokeWidth="3.2"
                            strokeDasharray={`${medPct} ${100 - medPct}`}
                            strokeDashoffset={`-${easyPct}`}
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="15.915"
                            fill="transparent"
                            stroke="#FB7185"
                            strokeWidth="3.2"
                            strokeDasharray={`${hardPct} ${100 - hardPct}`}
                            strokeDashoffset={`-${easyPct + medPct}`}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-display text-lg font-bold text-[#F5F5F5]">
                            {leetCode.total_solved ?? 0}
                          </span>
                          <span className="font-mono text-[8px] text-[#888888]">SOLVED</span>
                        </div>
                      </div>

                      <div>
                        <p className="font-mono text-[10px] text-[#888888]">GLOBAL RANK</p>
                        <p className="mt-1 font-display text-xl font-bold text-[#C8FF00]">
                          {leetCode.ranking ? `#${leetCode.ranking.toLocaleString()}` : '—'}
                        </p>
                        {typeof leetCode.total_submissions === 'number' && (
                          <p className="mt-1 font-mono text-[10px] text-[#777777]">
                            {leetCode.total_submissions} submissions (1y)
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Easy / Medium / Hard Progress Bars */}
                    <div className="md:col-span-8 space-y-3 rounded-xl border border-[#1B1B1B] bg-[#0B0B0B] p-4">
                      {[
                        {
                          label: 'EASY',
                          solved: leetCode.easy_solved ?? 0,
                          total: leetCode.easy_total ?? 0,
                          color: 'bg-emerald-400',
                          text: 'text-emerald-400',
                        },
                        {
                          label: 'MEDIUM',
                          solved: leetCode.medium_solved ?? 0,
                          total: leetCode.medium_total ?? 0,
                          color: 'bg-amber-400',
                          text: 'text-amber-400',
                        },
                        {
                          label: 'HARD',
                          solved: leetCode.hard_solved ?? 0,
                          total: leetCode.hard_total ?? 0,
                          color: 'bg-rose-400',
                          text: 'text-rose-400',
                        },
                      ].map((row) => {
                        const pct = row.total > 0 ? Math.min(100, (row.solved / row.total) * 100) : 0;
                        return (
                          <div key={row.label} className="space-y-1">
                            <div className="flex items-center justify-between font-mono text-[11px]">
                              <span className={row.text}>{row.label}</span>
                              <span className="text-[#CCCCCC]">
                                {row.solved}
                                {row.total > 0 ? ` / ${row.total}` : ''}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#1C1C1C] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${row.color}`}
                                style={{ width: `${Math.max(row.solved > 0 ? 3 : 0, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* LeetCode Month-Grouped Submission Activity Heatmap */}
                  {lcMonths.length > 0 && (
                    <div className="border-t border-[#1C1C1C] pt-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                        <p className="text-sm text-[#CCCCCC]">
                          <span className="font-display text-lg font-bold text-[#F5F5F5]">
                            {leetCode.total_submissions ?? 0}
                          </span>{' '}
                          <span className="text-xs text-[#999999]">
                            submissions in the past one year
                          </span>
                        </p>

                        <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#888888]">
                          {typeof leetCode.total_active_days === 'number' && (
                            <span>
                              Total active days:{' '}
                              <span className="text-[#F5F5F5] font-semibold">
                                {leetCode.total_active_days}
                              </span>
                            </span>
                          )}
                          {typeof leetCode.max_streak === 'number' && (
                            <span>
                              Max streak:{' '}
                              <span className="text-[#C8FF00] font-semibold">
                                {leetCode.max_streak}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="overflow-x-auto pb-1">
                        <div className="inline-flex gap-3 min-w-max">
                          {lcMonths.map((month, mIdx) => (
                            <div key={`${month.label}-${mIdx}`} className="flex flex-col items-center gap-2">
                              <div className="flex gap-[3px]">
                                {month.weeks.map((week, wIdx) => (
                                  <div key={wIdx} className="flex flex-col gap-[3px]">
                                    {Array.from({ length: 7 }).map((_, dIdx) => {
                                      const day = week[dIdx] ?? null;
                                      if (!day) {
                                        return <div key={dIdx} className="h-[10px] w-[10px]" />;
                                      }
                                      return (
                                        <div
                                          key={day.date}
                                          title={`${day.date}: ${day.count} submissions`}
                                          className={`h-[10px] w-[10px] rounded-[2px] ${getLevelClass(
                                            day.level
                                          )}`}
                                        />
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                              <span className="font-mono text-[10px] text-[#777777]">
                                {month.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="font-mono text-xs text-[#888888]">
                  View verified DSA &amp; algorithmic problem-solving profile at{' '}
                  <a
                    href={PERSONAL_INFO.leetcodeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#C8FF00] hover:underline"
                  >
                    leetcode.com/u/{PERSONAL_INFO.leetcodeUsername}
                  </a>
                  .
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
