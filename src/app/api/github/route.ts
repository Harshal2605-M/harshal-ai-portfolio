import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface GitHubRepo {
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

// In-memory cache to avoid hitting GitHub's 60 req/hr unauthenticated rate limit
let cachedPayload: { data: Record<string, unknown>; timestamp: number } | null = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function GET(request: Request) {
  const username = (process.env.GITHUB_USERNAME ?? 'Harshal2605-M').trim();
  if (!username) {
    return NextResponse.json({
      configured: false,
      available: false,
      message: 'GITHUB_USERNAME is not configured. Showing static fallback without fabricated metrics.',
    });
  }

  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get('refresh') === '1';

  if (!forceRefresh && cachedPayload && Date.now() - cachedPayload.timestamp < CACHE_TTL_MS) {
    return NextResponse.json(cachedPayload.data);
  }

  const token = (process.env.GITHUB_TOKEN ?? '').trim();
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Harshal-Portfolio-NextJS',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const [userRes, reposRes, contribRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        cache: 'no-store',
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`,
        { headers, cache: 'no-store' }
      ),
      fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
        { cache: 'no-store' }
      ).catch(() => null),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=5`,
        { headers, cache: 'no-store' }
      ).catch(() => null),
    ]);

    if (!userRes.ok) {
      if (cachedPayload) {
        return NextResponse.json(cachedPayload.data);
      }
      return NextResponse.json({
        configured: true,
        available: false,
        message:
          userRes.status === 403
            ? 'GitHub API rate limit reached (60/hr unauthenticated). Add GITHUB_TOKEN in .env.local for 5,000/hr.'
            : `GitHub API returned status ${userRes.status}. Showing static fallback.`,
      });
    }

    const userData = (await userRes.json()) as {
      html_url?: string;
      public_repos?: number;
      followers?: number;
    };
    const allRepos: GitHubRepo[] = reposRes.ok ? await reposRes.json() : [];

    const starsEarned = allRepos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);

    const langMap = new Map<string, number>();
    for (const repo of allRepos) {
      if (repo.language) {
        langMap.set(repo.language, (langMap.get(repo.language) ?? 0) + 1);
      }
    }
    const totalLangCount = Array.from(langMap.values()).reduce((a, b) => a + b, 0);
    const languages = Array.from(langMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({
        name,
        count,
        percent: totalLangCount > 0 ? Math.round((count / totalLangCount) * 100) : 0,
      }));

    const topRepos = [...allRepos]
      .sort((a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0))
      .slice(0, 6)
      .map((r) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        stargazers_count: r.stargazers_count ?? 0,
        html_url: r.html_url,
        updated_at: r.updated_at,
      }));

    let contributions: { total: number; days: ContributionDay[] } | null = null;
    if (contribRes && contribRes.ok) {
      const contribJson = (await contribRes.json()) as {
        total?: { lastYear?: number };
        contributions?: ContributionDay[];
      };
      if (Array.isArray(contribJson.contributions) && contribJson.contributions.length > 0) {
        contributions = {
          total:
            typeof contribJson.total?.lastYear === 'number'
              ? contribJson.total.lastYear
              : contribJson.contributions.reduce((s, d) => s + (d.count ?? 0), 0),
          days: contribJson.contributions,
        };
      }
    }

    const eventsData =
      eventsRes && eventsRes.ok
        ? ((await eventsRes.json()) as {
            type?: string;
            repo?: { name?: string };
            created_at?: string;
          }[])
        : [];

    const payload = {
      configured: true,
      available: true,
      username,
      profile_url: userData.html_url,
      public_repos: userData.public_repos ?? 0,
      stars_earned: starsEarned,
      followers: userData.followers ?? 0,
      repos: topRepos,
      languages,
      contributions,
      recent_activity: eventsData.map((ev) => ({
        type: ev.type ?? 'Event',
        repo: ev.repo?.name ?? '',
        created_at: ev.created_at ?? '',
      })),
      synced_at: new Date().toISOString(),
    };

    cachedPayload = { data: payload, timestamp: Date.now() };
    return NextResponse.json(payload);
  } catch {
    if (cachedPayload) {
      return NextResponse.json(cachedPayload.data);
    }
    return NextResponse.json({
      configured: true,
      available: false,
      message: 'Unable to reach GitHub API right now. Showing static fallback.',
    });
  }
}
